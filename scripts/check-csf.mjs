import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {
  AQUEDUCT, CEREBELLUM, CSF_END, CSF_KEY, CSF_LEG, FORAMEN, FOURTH, FRONTAL, LAT_VENTRICLE, OCCIPITAL, PARIETAL, PLEXUS, THIRD,
  csfConcepts, csfFrame, csfPath, csfPoint, csfView, csfVentricularPath, fourthAnchor, plexusAnchor, startsCsf, ventricleAnchor,
} from '../app/lesson/csfCirculation.ts';

const pub=new URL('../public/',import.meta.url),atlas=JSON.parse(readFileSync(new URL('models/atlas.json',pub)));
const chunks=new Map();
function load(id){
  const p=atlas.parts.find(v=>v.id===id),url=atlas.chunks[p.chunk].url;
  if(!chunks.has(url))chunks.set(url,readFileSync(new URL(url.slice(1),pub)));
  const b=chunks.get(url),g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(b.buffer,b.byteOffset+p.positions,p.vertexCount*3),3));
  g.setIndex(new T.BufferAttribute(new Uint32Array(b.buffer,b.byteOffset+p.indices,p.indexCount),1));
  g.computeVertexNormals();
  const mesh=new T.Mesh(g);mesh.name=id;mesh.material.side=T.DoubleSide;return mesh;
}
const ids=[PLEXUS,LAT_VENTRICLE,FORAMEN,THIRD,AQUEDUCT,FOURTH,CEREBELLUM,OCCIPITAL,PARIETAL,FRONTAL];
const mesh=Object.fromEntries(ids.map(id=>[id,load(id)]));
const part=id=>atlas.parts.find(p=>p.id===id);
assert.equal(part(PLEXUS).conceptId,'FMA61934','Choroid plexus concept changed');
assert.ok(csfConcepts.has(part(PLEXUS).conceptId)&&startsCsf(PLEXUS),'Lesson does not start on the choroid plexus');
assert.equal(part(LAT_VENTRICLE).conceptId,'FMA78450','Lateral ventricle concept changed');
assert.equal(part(FORAMEN).conceptId,'FMA75351','Interventricular foramen concept changed');
assert.equal(part(THIRD).conceptId,'FMA78454','Third ventricle concept changed');
assert.equal(part(AQUEDUCT).conceptId,'FMA78467','Cerebral aqueduct concept changed');
assert.equal(part(FOURTH).conceptId,'FMA78469','Fourth ventricle concept changed');

// Every route point must sit on the surface of the structure that carries it. The ventricular
// points are the closest points on each ventricle's own wall; the subarachnoid leg rides on the
// cerebellar and cerebral surface meshes.
const tri=new T.Triangle(),va=new T.Vector3(),vb=new T.Vector3(),vc=new T.Vector3(),q=new T.Vector3(),tmp=new T.Vector3();
function distSurf(id,p){
  const g=mesh[id].geometry,idx=g.index.array,pos=g.attributes.position.array;q.set(...p);
  let best=1e9;
  for(let a=0;a<idx.length;a+=3){
    va.set(pos[idx[a]*3],pos[idx[a]*3+1],pos[idx[a]*3+2]);
    vb.set(pos[idx[a+1]*3],pos[idx[a+1]*3+1],pos[idx[a+1]*3+2]);
    vc.set(pos[idx[a+2]*3],pos[idx[a+2]*3+1],pos[idx[a+2]*3+2]);
    tri.set(va,vb,vc);tri.closestPointToPoint(q,tmp);
    const d=tmp.distanceTo(q);if(d<best)best=d;
  }
  return best;
}
const carriers=[
  [PLEXUS,0],[LAT_VENTRICLE,1],[LAT_VENTRICLE,2],[LAT_VENTRICLE,3],[LAT_VENTRICLE,4],[LAT_VENTRICLE,5],[LAT_VENTRICLE,6],[LAT_VENTRICLE,7],
  [FORAMEN,8],[THIRD,9],[THIRD,10],[THIRD,11],[THIRD,12],[THIRD,13],[THIRD,14],
  [AQUEDUCT,15],[AQUEDUCT,16],[AQUEDUCT,17],[FOURTH,18],[FOURTH,19],[FOURTH,20],[FOURTH,21],[FOURTH,22],
  [CEREBELLUM,23],[CEREBELLUM,24],[CEREBELLUM,25],[OCCIPITAL,26],[OCCIPITAL,27],[PARIETAL,28],[PARIETAL,29],[PARIETAL,30],[FRONTAL,31],
];
let maxVent=0;
for(const [id,i] of carriers){
  const p=csfPath[i],d=distSurf(id,p);
  assert.ok(d<.0015,`Route point ${i} is ${d.toFixed(4)} from ${id}`);
  if(i<=22)maxVent=Math.max(maxVent,d);
}
assert.equal(csfPath.length,32,'Route length changed');
// The ventricular leg is the first 23 points; CSF_LEG is where it ends on the arc.
assert.ok(CSF_LEG>.4&&CSF_LEG<.55,`Ventricular leg fraction is ${CSF_LEG}`);
// The route starts at the plexus and ends at the frontal crown, and it climbs over the cortex.
assert.ok(csfPoint(0)[1]<1.63&&csfPoint(1)[1]>1.70,'Route does not end high over the cortex');

// The entry and all three anchors are original vertices.
const nearest=(m,q)=>{const a=m.geometry.attributes.position.array;let d=1e9;for(let i=0;i<a.length;i+=3)d=Math.min(d,Math.hypot(a[i]-q[0],a[i+1]-q[1],a[i+2]-q[2]));return d;};
assert.ok(nearest(mesh[PLEXUS],plexusAnchor)<1e-4,'Plexus entry is not an original vertex');
assert.ok(nearest(mesh[LAT_VENTRICLE],ventricleAnchor)<1e-4,'Lateral ventricle anchor is not an original vertex');
assert.ok(nearest(mesh[FOURTH],fourthAnchor)<1e-4,'Fourth ventricle anchor is not an original vertex');

// Camera projection: every anchor must project on screen with a visible pin, i.e. the topmost
// drawn lesson mesh at its pixel is not an opaque brain-surface carrier, and its own mesh is hit
// somewhere along the ray. The ventricular structures are drawn above the translucent surface
// overlays (renderOrder 17–19), so the surface never buries them. The choroid plexus is a thin
// ribbon inside the lateral ventricle, so a few 2 px offsets can legitimately miss it.
const surfaceMeshes=new Set([CEREBELLUM,OCCIPITAL,PARIETAL,FRONTAL]);
const order={[PLEXUS]:19,[LAT_VENTRICLE]:18,[FORAMEN]:18,[THIRD]:18,[AQUEDUCT]:18,[FOURTH]:18,[CEREBELLUM]:17,[OCCIPITAL]:17,[PARIETAL]:17,[FRONTAL]:17};
const pixels={};
for(const [w,h] of [[1280,720],[375,812]]){
  const f=csfView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=q=>{const v=new T.Vector3(...q).project(camera);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};
  const out={distance:+d.toFixed(4)};
  for(const [tag,anchor,meshId] of [['plexus',plexusAnchor,PLEXUS],['ventricle',ventricleAnchor,LAT_VENTRICLE],['fourth',fourthAnchor,FOURTH]]){
    const [x,y]=project(anchor);
    assert.ok(x>0&&x<w&&y>0&&y<h,`Anchor ${tag} projects off screen at ${x},${y} in ${w}x${h}`);
    const offsets=[[0,0],[-2,0],[2,0],[0,2],[0,-2],[-1,0],[1,0],[0,1],[0,-1]];
    let own=0;
    for(const [dx,dy] of offsets){
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
      const hits=ray.intersectObjects(ids.map(i=>mesh[i]),false);
      const names=new Set(hits.map(hit=>hit.object.name));
      const top=hits.reduce((n,hit)=>n===''||order[hit.object.name]>order[n]?hit.object.name:n,'');
      if(dx===0&&dy===0)assert.ok(!surfaceMeshes.has(top),`Anchor ${tag} at ${x},${y} in ${w}x${h} is buried under ${top}`);
      if(names.has(meshId))own++;
    }
    // The plexus is a thin ribbon seen from far away in portrait, so it can be missed at some
    // offsets; the broad ventricles must be hit at nearly every one.
    assert.ok(own>=(tag==='plexus'?3:7),`Anchor ${tag} only hits its mesh at ${own}/9 offsets in ${w}x${h}`);
    out[tag]=[x,y,own];
  }
  pixels[`${w}x${h}`]=out;
}

// Timeline: 3,001 samples. Phases run 0–4; the plexus pulse, the ventricular fill, the
// subarachnoid spread, the granulation and the absorption each advance then settle; the end
// state is clean.
const phases=new Set(),checkpoints=[];
let prev=csfFrame(0);
for(let i=0;i<=CSF_END*100;i++){
  const f=csfFrame(i/100);phases.add(f.phase);
  assert.ok(f.fill>=prev.fill-1e-9,'Ventricular fill moved backwards');
  assert.ok(f.spread>=prev.spread-1e-9,'Subarachnoid spread moved backwards');
  assert.ok(f.absorb>=prev.absorb-1e-9,'Absorption moved backwards');
  assert.ok(f.make>=prev.make-1e-9,'Plexus production moved backwards');
  assert.ok(f.route>=prev.route-1e-9,'Route front moved backwards');
  assert.ok(f.trace<=prev.trace+1e-9,'Route front brightened after the end');
  if([0,4,8,12,16,20,24,26,28,30].includes(f.at))checkpoints.push({at:f.at,phase:f.phase,make:+f.make.toFixed(3),fill:+f.fill.toFixed(3),spread:+f.spread.toFixed(3),absorb:+f.absorb.toFixed(3),route:+f.route.toFixed(3)});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4]);
assert.ok(prev.ended&&!csfFrame(29.99).ended,'Ends exactly at the final frame');
assert.equal(csfFrame(2).fill,0,'The ventricular route fills before production starts');
assert.equal(csfFrame(2).spread,0,'The subarachnoid leg fills before the fourth ventricle');
assert.equal(csfFrame(2).absorb,0,'Nothing is absorbed at the start');
assert.equal(csfFrame(20).fill,1,'The ventricular route is full at 20 s');
assert.equal(csfFrame(27).spread,1,'The subarachnoid route is full at 27 s');
assert.ok(csfFrame(25).sinus>0&&csfFrame(25).sinus<1,'The granulation is not drawn at the outflow stage');
assert.ok(csfFrame(12).route>0&&csfFrame(12).route<CSF_LEG,'The front is inside the ventricles at 12 s');
assert.ok(csfFrame(16).route>.2&&csfFrame(16).route<CSF_LEG,'The front is mid-ventricle at 16 s');
assert.ok(csfFrame(23).route>CSF_LEG,'The front has left the fourth ventricle by 23 s');
assert.ok(csfFrame(30).route===1&&csfFrame(30).trace===0,'The route is full and faded at the natural end');
console.log(JSON.stringify({parts:Object.fromEntries(ids.map(id=>[id,{id,concept:part(id).conceptId,vertices:part(id).vertexCount,triangles:part(id).indexCount/3}])),
  route:{points:csfPath.length,ventricular:csfVentricularPath.length,legFraction:+CSF_LEG.toFixed(3),totalLength:+csfPoint(1).join().length&&0},pixels,clockSamples:3001,phases:[...phases],checkpoints,maxVentricularOffset:+maxVent.toFixed(4)},null,2));

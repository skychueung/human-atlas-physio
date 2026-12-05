import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {
  AORTA, CIRC, CORONARY_APEX, CORONARY_END, CORONARY_KEY, GCV, LAD, LCA, LV_CAVITY, MCV, RA_CAVITY, SINUS,
  SINUS_AT, WALL, coronaryConcepts, coronaryFrame, coronaryPath, coronaryPoint, coronaryView, entryAnchor,
  sinusAnchor, startsCoronary, veinAnchor,
} from '../app/lesson/coronaryCirculation.ts';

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
const ids=[LCA,LAD,CIRC,MCV,GCV,SINUS,LV_CAVITY,RA_CAVITY,AORTA,WALL];
const mesh=Object.fromEntries(ids.map(id=>[id,load(id)]));
const part=id=>atlas.parts.find(p=>p.id===id);
assert.equal(part(LCA).conceptId,'FMA3855','Left coronary trunk concept changed');
assert.ok(coronaryConcepts.has(part(LCA).conceptId)&&startsCoronary(LCA),'Lesson does not start on the left coronary trunk');
assert.equal(part(LAD).conceptId,'FMA74912','Anterior interventricular branch concept changed');
assert.equal(part(CIRC).conceptId,'FMA3895','Circumflex branch concept changed');
assert.equal(part(MCV).conceptId,'FMA4713','Middle cardiac vein concept changed');
assert.equal(part(GCV).conceptId,'FMA4707','Great cardiac vein concept changed');
assert.equal(part(SINUS).conceptId,'FMA4706','Coronary sinus concept changed');
assert.equal(part(RA_CAVITY).conceptId,'FMA11359','Right atrial cavity concept changed');
assert.equal(part(LV_CAVITY).conceptId,'FMA9466','Left ventricular cavity concept changed');
assert.ok(startsCoronary(LAD),'The anterior interventricular branch cannot start the lesson');

// Every route point must sit on the surface of the vessel that carries it: left trunk 0–3,
// anterior interventricular branch 4–24, middle cardiac vein 25–41, coronary sinus 42–48, and the
// last point at the sinus opening into the right atrium.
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
// Points 3 and 24 sit on the seam where one vessel hands over to the next; they are checked
// against both neighbours.
const carriers=[[LCA,0,2],[LCA,3,3],[LAD,3,3],[LAD,4,23],[LAD,24,24],[MCV,24,24],[MCV,25,41],[SINUS,42,48],[RA_CAVITY,49,49]];
let maxOffset=0;
for(const [id,a,b] of carriers)for(let i=a;i<=b;i++){
  const d=distSurf(id,coronaryPath[i]);
  assert.ok(d<.0015,`Route point ${i} is ${d.toFixed(5)} from ${id}`);
  maxOffset=Math.max(maxOffset,d);
}
assert.equal(coronaryPath.length,50,'Route length changed');
// The arterial leg ends at the apex, which is the lowest point of the route; the venous leg then
// climbs back toward the coronary sinus.
assert.ok(CORONARY_APEX>.45&&CORONARY_APEX<.6,`Apex fraction is ${CORONARY_APEX}`);
assert.ok(SINUS_AT>.95,`Sinus fraction is ${SINUS_AT}`);
const lowest=coronaryPath.reduce((n,p,i)=>p[1]<coronaryPath[n][1]?i:n,0);
assert.ok(coronaryPath[lowest][1]-coronaryPoint(CORONARY_APEX)[1]<.005,'Apex is not at the lowest point of the route');
assert.ok(coronaryPoint(.02)[1]>coronaryPoint(CORONARY_APEX)[1]&&coronaryPoint(SINUS_AT)[1]>coronaryPoint(CORONARY_APEX)[1],'Route does not descend to the apex and climb back');
// The venous leg moves back toward the coronary sinus on the posterior surface.
assert.ok(coronaryPoint(SINUS_AT)[0]<coronaryPoint(CORONARY_APEX)[0],'Venous leg does not return medially');

// The entry and both label anchors are original vertices.
const nearest=(m,p)=>{const a=m.geometry.attributes.position.array;let d=1e9;for(let i=0;i<a.length;i+=3)d=Math.min(d,Math.hypot(a[i]-p[0],a[i+1]-p[1],a[i+2]-p[2]));return d;};
assert.ok(Math.min(nearest(mesh[LCA],entryAnchor),nearest(mesh[LAD],entryAnchor))<1e-4,'Entry anchor is not an original vertex');
assert.ok(nearest(mesh[MCV],veinAnchor)<1e-4,'Vein anchor is not an original vertex');
assert.ok(nearest(mesh[SINUS],sinusAnchor)<1e-4,'Sinus anchor is not an original vertex');

// Camera projection: each anchor must land on screen with its own vessel visible. The lesson
// draws the vessels above the translucent chambers and wall (renderOrder 16–21), so a chamber
// never buries a pin.
const order={[LCA]:20,[LAD]:20,[CIRC]:20,[MCV]:20,[GCV]:20,[SINUS]:21,[AORTA]:17,[LV_CAVITY]:17,[RA_CAVITY]:17,[WALL]:16};
const pixels={};
for(const [w,h] of [[1280,720],[375,812]]){
  const f=coronaryView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=p=>{const v=new T.Vector3(...p).project(camera);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};
  const out={distance:+d.toFixed(4)};
  // The entry sits on the bifurcation, so either the trunk or its anterior branch may be on top.
  for(const [tag,anchor,own] of [['entry',entryAnchor,[LCA,LAD]],['vein',veinAnchor,[MCV]],['sinus',sinusAnchor,[SINUS]]]){
    const [x,y]=project(anchor);
    assert.ok(x>0&&x<w&&y>0&&y<h,`Anchor ${tag} projects off screen at ${x},${y} in ${w}x${h}`);
    const offsets=[[0,0],[-2,0],[2,0],[0,2],[0,-2],[-2,-2],[2,2],[-2,2],[2,-2]];
    let hit=0;
    for(const [dx,dy] of offsets){
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
      const hits=ray.intersectObjects(ids.map(i=>mesh[i]),false);
      const top=hits.reduce((n,hit)=>n===''||order[hit.object.name]>order[n]?hit.object.name:n,'');
      if(own.includes(top))hit++;
    }
    assert.ok(hit>=7,`Anchor ${tag} only shows ${own} at ${hit}/9 offsets in ${w}x${h}`);
    out[tag]=[x,y,hit];
  }
  // The whole route must stay inside the framed area in both viewports.
  for(const p of coronaryPath){
    const [x,y]=project(p);
    assert.ok(x>=0&&x<=w&&y>=0&&y<=h,`Route point ${p} projects to ${x},${y} in ${w}x${h}`);
  }
  pixels[`${w}x${h}`]=out;
}

// Timeline: 3,201 samples. The arterial front, the exchange, the venous return and the droplets
// each advance then settle; the end state is clean.
const phases=new Set(),checkpoints=[];
let prev=coronaryFrame(0);
for(let i=0;i<=CORONARY_END*100;i++){
  const f=coronaryFrame(i/100);phases.add(f.phase);
  assert.ok(f.supply>=prev.supply-1e-9,'Arterial supply moved backwards');
  assert.ok(f.exchange>=prev.exchange-1e-9,'Exchange moved backwards');
  assert.ok(f.drain>=prev.drain-1e-9,'Venous return moved backwards');
  assert.ok(f.absorb>=prev.absorb-1e-9,'Droplets moved backwards');
  assert.ok(f.route>=prev.route-1e-9,'Route front moved backwards');
  assert.ok(f.trace<=prev.trace+1e-9,'Route front brightened after the end');
  if([0,4,8,12,16,20,24,26,28,30,32].includes(f.at))checkpoints.push({at:f.at,phase:f.phase,supply:+f.supply.toFixed(3),exchange:+f.exchange.toFixed(3),drain:+f.drain.toFixed(3),absorb:+f.absorb.toFixed(3),route:+f.route.toFixed(3)});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4]);
assert.ok(prev.ended&&!coronaryFrame(31.99).ended,'Ends exactly at the final frame');
assert.equal(coronaryFrame(2).supply,0,'The arterial route fills before supply starts');
assert.equal(coronaryFrame(2).drain,0,'Nothing returns at the start');
assert.equal(coronaryFrame(18).supply,1,'The arterial leg is full at 18 s');
assert.equal(coronaryFrame(24).exchange,1,'Exchange is complete at 24 s');
assert.equal(coronaryFrame(29).drain,1,'The venous leg is full at 29 s');
assert.ok(coronaryFrame(27.75).sinus>0&&coronaryFrame(27.75).sinus<1,'The coronary sinus is not drawn at the return stage');
assert.ok(coronaryFrame(12).route>0&&coronaryFrame(12).route<CORONARY_APEX,'The front is inside the arterial leg at 12 s');
assert.ok(coronaryFrame(22).route>.4&&coronaryFrame(22).route<=CORONARY_APEX+.001,'The front reaches the apex by 22 s');
assert.ok(coronaryFrame(30).route>SINUS_AT-.02,'The front reaches the coronary sinus by 30 s');
assert.equal(coronaryFrame(32).trace,0,'The moving front fades at the natural end');
console.log(JSON.stringify({parts:Object.fromEntries(ids.map(id=>[id,{id,concept:part(id).conceptId,vertices:part(id).vertexCount,triangles:part(id).indexCount/3}])),
  route:{points:coronaryPath.length,apexFraction:+CORONARY_APEX.toFixed(4),sinusFraction:+SINUS_AT.toFixed(4),totalLength:+coronaryPath.reduce((n,p,i)=>i?n+Math.hypot(p[0]-coronaryPath[i-1][0],p[1]-coronaryPath[i-1][1],p[2]-coronaryPath[i-1][2]):0,0).toFixed(4)},
  pixels,clockSamples:3201,phases:[...phases],checkpoints,maxSurfaceOffset:+maxOffset.toFixed(6)},null,2));

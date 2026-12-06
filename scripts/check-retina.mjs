import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {
  CORNEA, LENS, lightPath, lightPoint, NERVE, NERVE2, RETINA, RETINA_END, RETINA_KEY,
  retinaAnchors, retinaConcepts, retinaFrame, retinaView, retinaStages, signalPath, signalPoint, startsRetina,
} from '../app/lesson/retinaSignal.ts';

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
const ids=[RETINA,CORNEA,LENS,NERVE,NERVE2];
const mesh=Object.fromEntries(ids.map(id=>[id,load(id)]));
const part=id=>atlas.parts.find(p=>p.id===id);
assert.equal(part(RETINA).conceptId,'FMA58608','Optic part of the left retina concept changed');
assert.equal(part(CORNEA).conceptId,'FMA58240','Left cornea concept changed');
assert.equal(part(LENS).conceptId,'FMA58243','Left lens concept changed');
assert.equal(part(NERVE).conceptId,'FMA50878','Left optic nerve (first half) concept changed');
assert.equal(part(NERVE2).conceptId,'FMA50878','Left optic nerve (second half) concept changed');
assert.ok(startsRetina(RETINA)&&!startsRetina(CORNEA)&&!startsRetina(LENS)&&!startsRetina(NERVE)&&!startsRetina(NERVE2),'The lesson starts on the retina only');
for(const id of ids)assert.ok(retinaConcepts.has(part(id).conceptId),`${id} is not in the lesson concept set`);
assert.equal(RETINA_KEY,445,'The lesson key changed');
assert.equal(retinaStages.length,6,'Stage count changed');

// Every light-path control point sits on the surface of the piece that carries it: the cornea, the
// lens, and the retina. All three are original vertices of their carrier meshes.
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
function nearestExact(id,p){
  const a=mesh[id].geometry.attributes.position.array;let best=1e9;
  for(let i=0;i<a.length;i+=3)best=Math.min(best,Math.hypot(a[i]-p[0],a[i+1]-p[1],a[i+2]-p[2]));
  return best<1e-4;
}
assert.equal(lightPath.length,3,'Light path length changed');
const lightCarriers=[[CORNEA,0],[LENS,1],[RETINA,2]];
let maxOffset=0;
for(const [id,i] of lightCarriers){
  const d=distSurf(id,lightPath[i]);
  assert.ok(d<.0015,`Light point ${i} is ${d.toFixed(5)} from ${id}`);
  maxOffset=Math.max(maxOffset,d);
  assert.ok(nearestExact(id,lightPath[i]),`Light point ${i} is not an original vertex of ${id}`);
}
// The signal path starts on the retina and leaves along the optic nerve; the two posterior points
// are a declared schematic mirror of the right-side route verified in lesson 8, not mesh samples.
assert.equal(signalPath.length,4,'Signal path length changed');
assert.ok(distSurf(RETINA,signalPath[0])<.0015,'The signal does not start on the retina');
assert.ok(nearestExact(RETINA,signalPath[0]),'The signal does not start at an original retina vertex');
const nerveDist=Math.min(distSurf(NERVE,signalPath[1]),distSurf(NERVE2,signalPath[1]));
assert.ok(nerveDist<.002,`The signal does not leave on the optic nerve (${nerveDist.toFixed(5)})`);
// Direction: the light runs forward from the cornea through the lens onto the back of the globe,
// and the signal runs posteriorly from the retina along the nerve toward the brain.
assert.ok(lightPath[0][2]>lightPath[2][2]+.015,'The light does not travel from the cornea to the back of the eye');
assert.ok(lightPath[1][2]<lightPath[0][2],'The lens is not behind the cornea');
assert.ok(signalPath[1][0]<signalPath[0][0]-.005,'The signal does not run posteriorly along the nerve');
assert.ok(signalPath[1][1]>signalPath[0][1]+.005,'The nerve does not rise from the retina');
assert.ok(signalPath.at(-1)[2]<signalPath[1][2]-.01,'The signal does not continue toward the brain');

// The four label anchors: the retina, cornea and lens anchors are original vertices of their own
// piece; the optic-nerve anchor is a declared schematic mirror that sits on the nerve surface.
const nearest=(m,p)=>{const a=m.geometry.attributes.position.array;let d=1e9;for(let i=0;i<a.length;i+=3)d=Math.min(d,Math.hypot(a[i]-p[0],a[i+1]-p[1],a[i+2]-p[2]));return d;};
assert.ok(nearest(mesh[RETINA],retinaAnchors.retina)<1e-4,'Retina anchor is not an original vertex');
assert.ok(nearest(mesh[CORNEA],retinaAnchors.cornea)<1e-4,'Cornea anchor is not an original vertex');
assert.ok(nearest(mesh[LENS],retinaAnchors.lens)<1e-4,'Lens anchor is not an original vertex');
assert.ok(Math.min(distSurf(NERVE,retinaAnchors.nerve),distSurf(NERVE2,retinaAnchors.nerve))<.002,'Nerve anchor is off the optic nerve');

// Camera projection: each anchor must land on screen with its own piece in front. All five copies
// share one render order, so the first two intersections along the ray are what a visitor sees. The
// lens is anatomically behind the cornea in this front three-quarter view, so for the lens the
// cornea may come first — but the lens must be the very next piece on the same ray.
const pixels={};
for(const [w,h] of [[1280,720],[375,812],[812,375]]){
  const f=retinaView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=p=>{const v=new T.Vector3(...p).project(camera);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};
  const out={distance:+d.toFixed(4)};
  for(const [tag,anchor,own,floor] of [['retina',retinaAnchors.retina,[RETINA],7],['cornea',retinaAnchors.cornea,[CORNEA],7],
    ['lens',retinaAnchors.lens,[LENS],7],['nerve',retinaAnchors.nerve,[NERVE,NERVE2],5]]){
    const [x,y]=project(anchor);
    assert.ok(x>0&&x<w&&y>0&&y<h,`Anchor ${tag} projects off screen at ${x},${y} in ${w}x${h}`);
    // The eye parts are a few pixels wide on a phone; a one-pixel ring keeps the probe on their
    // silhouette instead of stepping off it geometrically.
    const step=1;
    const offsets=[[0,0],[-step,0],[step,0],[0,step],[0,-step],[-step,-step],[step,step],[-step,step],[step,-step]];
    // The lens sits behind the cornea on this front three-quarter view, and the translucent copies
    // are double-sided, so the cornea can appear twice (front and back face) before the lens. Walk
    // the ray: the anchor passes as soon as its own piece comes up, as long as only the cornea has
    // been crossed before it; any other piece first means the label points at the wrong structure.
    const onOwn=top=>{for(const n of top){if(own.includes(n))return true;if(!(tag==='lens'&&n==='FJ1289'))return false;}return false;};
    let hit=0,center=[];
    for(const [dx,dy] of offsets){
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
      const top=ray.intersectObjects(ids.map(i=>mesh[i]),false).slice(0,4).map(h=>h.object.name);
      if(dx===0&&dy===0)center=top;
      if(onOwn(top))hit++;
    }
    assert.ok(onOwn(center),`Anchor ${tag} centre is ${center.join(' > ')||'empty'} in ${w}x${h}`);
    assert.ok(hit>=floor,`Anchor ${tag} only shows ${own} at ${hit}/9 offsets in ${w}x${h}`);
    out[tag]=[x,y,hit];
  }
  for(const p of [...lightPath,...signalPath]){
    const [x,y]=project(p);
    assert.ok(x>=0&&x<=w&&y>=0&&y<=h,`Route point ${p} projects to ${x},${y} in ${w}x${h}`);
  }
  pixels[`${w}x${h}`]=out;
}

// Timeline: 3,201 samples. The light front travels cornea → lens → retina, the retina absorbs
// photons, the signal is transduced and travels along the optic nerve, and the moving ink fades.
const phases=new Set(),checkpoints=[];
let prev=retinaFrame(0);
for(let i=0;i<=RETINA_END*100;i++){
  const f=retinaFrame(i/100);phases.add(f.phase);
  assert.ok(f.light>=prev.light-1e-9,'Light moved backwards');
  assert.ok(f.absorb>=prev.absorb-1e-9,'Absorption moved backwards');
  assert.ok(f.transduce>=prev.transduce-1e-9,'Transduction moved backwards');
  assert.ok(f.signal>=prev.signal-1e-9,'Signal moved backwards');
  assert.ok(f.trace<=prev.trace+1e-9,'Moving ink brightened after the end');
  if([0,2,4,6,8,10,12,14,17,20,23,26,28,30,31,32].includes(f.at))checkpoints.push({at:f.at,phase:f.phase,light:+f.light.toFixed(3),absorb:+f.absorb.toFixed(3),transduce:+f.transduce.toFixed(3),signal:+f.signal.toFixed(3)});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4,5]);
assert.ok(prev.ended&&!retinaFrame(31.99).ended,'Ends exactly at the final frame');
assert.equal(retinaFrame(4).light,0,'Light has not entered at 4 s');
assert.ok(retinaFrame(6).light>.3&&retinaFrame(6).light<.6,'The light front is not en route at 6 s');
assert.equal(retinaFrame(10).light,1,'The light has not reached the retina by 10 s');
assert.equal(retinaFrame(10).absorb,0,'Absorption starts before the light arrives');
assert.ok(retinaFrame(12).absorb>.4&&retinaFrame(12).absorb<.6,'Absorption is not half way at 12 s');
assert.equal(retinaFrame(14).absorb,1,'The retina is not fully absorbing by 14 s');
assert.equal(retinaFrame(14).transduce,0,'Transduction starts before absorption completes');
assert.ok(retinaFrame(17).transduce>.4&&retinaFrame(17).transduce<.6,'Transduction is not half way at 17 s');
assert.equal(retinaFrame(20).transduce,1,'The signal is not fully transduced by 20 s');
assert.equal(retinaFrame(20).signal,0,'The signal starts before transduction completes');
assert.ok(Math.abs(retinaFrame(23).signal-3/8)<1e-9,'The signal is not 3/8 of the way at 23 s');
assert.equal(retinaFrame(28).signal,1,'The signal has not reached the brain by 28 s');
assert.equal(retinaFrame(32).trace,0,'The moving ink fades at the natural end');
assert.ok(retinaFrame(31).trace>.4&&retinaFrame(31).trace<.6,'Moving ink fades too early at 31 s');
// The fronts are continuous along their paths.
for(let s=0;s<=1.0001;s+=.05){const p=lightPoint(s);assert.ok(p.every(Number.isFinite),'Light interpolation broke');}
for(let s=0;s<=1.0001;s+=.05){const p=signalPoint(s);assert.ok(p.every(Number.isFinite),'Signal interpolation broke');}
const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<1e-12;
assert.ok(near(lightPoint(0),lightPath[0]),'The light front does not start at the cornea');
assert.ok(near(lightPoint(1),lightPath.at(-1)),'The light front does not end at the retina');
assert.ok(near(signalPoint(0),signalPath[0]),'The signal front does not start at the retina');
assert.ok(near(signalPoint(1),signalPath.at(-1)),'The signal front does not end at the brain');
const lightLength=lightPath.reduce((n,p,i)=>i?n+Math.hypot(p[0]-lightPath[i-1][0],p[1]-lightPath[i-1][1],p[2]-lightPath[i-1][2]):0,0);
const signalLength=signalPath.reduce((n,p,i)=>i?n+Math.hypot(p[0]-signalPath[i-1][0],p[1]-signalPath[i-1][1],p[2]-signalPath[i-1][2]):0,0);
console.log(JSON.stringify({parts:Object.fromEntries(ids.map(id=>[id,{id,concept:part(id).conceptId,vertices:part(id).vertexCount,triangles:part(id).indexCount/3}])),
  route:{light:{points:lightPath.length,totalLength:+lightLength.toFixed(4),segments:[['cornea',0],['lens',1],['retina',2]]},
    signal:{points:signalPath.length,totalLength:+signalLength.toFixed(4),segments:[['retina',0],['optic-nerve',1],['schematic-bridge-to-brain',2,3]]}},
  pixels,clockSamples:3201,phases:[...phases],checkpoints,maxSurfaceOffset:+maxOffset.toFixed(6)},null,2));

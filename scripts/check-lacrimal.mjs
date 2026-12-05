import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {CANALICULUS, CONCHA, CORNEA, DUCT, GLAND, SAC, TEAR_END, corneaAnchor, ductAnchor, glandAnchor, sacAt, sacPoint, startsTear, tearArc, tearConcepts, tearFrame, tearPath, tearPoint, tearView} from '../app/lesson/lacrimalDrainage.ts';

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
const ids=[GLAND,CORNEA,CANALICULUS,SAC,DUCT,CONCHA];
const mesh=Object.fromEntries(ids.map(id=>[id,load(id)]));
const part=id=>atlas.parts.find(p=>p.id===id);
assert.equal(part(GLAND).conceptId,'FMA59103','Lacrimal gland concept changed');
assert.ok(tearConcepts.has(part(GLAND).conceptId)&&startsTear(GLAND),'Lesson does not start on the lacrimal gland');
assert.equal(part(CORNEA).conceptId,'FMA58240','Cornea concept changed');
assert.equal(part(CANALICULUS).conceptId,'FMA59583','Canaliculus concept changed');
assert.equal(part(SAC).conceptId,'FMA59546','Sac concept changed');
assert.equal(part(DUCT).conceptId,'FMA59556','Nasolacrimal duct concept changed');
assert.equal(part(CONCHA).conceptId,'FMA54738','Inferior concha concept changed');

// Every route point must sit on the structure that carries it: gland ducts on the gland, the film
// on the cornea, the canaliculus/sac/duct on their own tubes, the last point beside the concha.
const dist=(id,q)=>{const a=mesh[id].geometry.attributes.position.array;let m=1e9;for(let i=0;i<a.length;i+=3)m=Math.min(m,Math.hypot(a[i]-q[0],a[i+1]-q[1],a[i+2]-q[2]));return m;};
const carriers=[[GLAND,0],[CORNEA,3],[CORNEA,4],[CORNEA,5],[CORNEA,6],[CANALICULUS,8],[CANALICULUS,9],[SAC,10],[SAC,11],[DUCT,12],[DUCT,13],[DUCT,14],[DUCT,15],[CONCHA,15]];
for(const [id,i] of carriers){
  const p=tearPath[i],d=dist(id,p);
  assert.ok(d<.006,`Route point ${i} is ${d.toFixed(4)} from ${id}`);
}
const punctum=tearArc.at(8);
assert.ok(punctum>0&&punctum<.75,`Punctum fraction is ${punctum}`);
assert.ok(sacPoint(sacAt)[1]<tearPoint(punctum)[1],'Sac does not sit below the punctum');
// The route runs continuously from the gland to the nasal floor and never doubles back in height.
let last=null,rise=0;
for(let i=0;i<=400;i++){
  const p=tearPoint(i/400);
  if(last&&p[1]>last[1]+1e-9)rise++;
  last=p;
}
assert.ok(rise<6,'Route climbs back up on itself: '+rise);

// The entry and all three anchors are original vertices.
const nearest=(m,q)=>{const a=m.geometry.attributes.position.array;let d=1e9;for(let i=0;i<a.length;i+=3)d=Math.min(d,Math.hypot(a[i]-q[0],a[i+1]-q[1],a[i+2]-q[2]));return d;};
assert.ok(nearest(mesh[GLAND],glandAnchor)<1e-4,'Gland entry is not an original vertex');
assert.ok(nearest(mesh[CORNEA],corneaAnchor)<1e-4,'Cornea anchor is not an original vertex');
assert.ok(nearest(mesh[DUCT],ductAnchor)<1e-4,'Duct anchor is not an original vertex');

// Camera projection: the anchor itself must first hit its own mesh. The gland and cornea are broad,
// so their 2 px offsets must hit them too; the nasolacrimal duct is a 1–2 mm tube, so only the
// centre and most near offsets can land on it — but no offset may be covered by another lesson mesh.
const pixels={};
for(const [w,h] of [[1280,720],[375,812]]){
  const f=tearView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=q=>{const v=new T.Vector3(...q).project(camera);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};
  const out={distance:+d.toFixed(4)};
  for(const [tag,anchor,meshId] of [['gland',glandAnchor,GLAND],['cornea',corneaAnchor,CORNEA],['duct',ductAnchor,DUCT]]){
    const [x,y]=project(anchor),offsets=[[0,0],[-2,0],[2,0],[0,2],[0,-2],[-1,0],[1,0],[0,1],[0,-1]];
    let own=0;
    for(const [dx,dy] of offsets){
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
      const first=ray.intersectObjects(ids.map(i=>mesh[i]),false)[0];
      if(dx===0&&dy===0)assert.equal(first?.object.name,meshId,`Anchor ${tag} at ${x},${y} in ${w}x${h} hits ${first?.object.name}`);
      else if(first&&first.object.name!==meshId)assert.fail(`Anchor ${tag} offset ${dx},${dy} in ${w}x${h} is covered by ${first.object.name}`);
      if(first?.object.name===meshId)own++;
    }
    assert.ok(own>=(tag==='duct'?5:9),`Anchor ${tag} only hits its mesh at ${own}/9 offsets in ${w}x${h}`);
    out[tag]=[x,y,own];
  }
  pixels[`${w}x${h}`]=out;
}

// Timeline: 3,001 samples. Phases run 0–4; the film front advances then fades; the duct front
// descends; the dust grain rides the film to the punctum; the end state is clean.
const phases=new Set(),checkpoints=[];
let prev=tearFrame(0);
for(let i=0;i<=TEAR_END*100;i++){
  const f=tearFrame(i/100);phases.add(f.phase);
  assert.ok(f.flow>=prev.flow-1e-9,'Film front moved backwards');
  assert.ok(f.duct>=prev.duct-1e-9,'Duct front moved backwards');
  assert.ok(f.wave<=prev.wave+1e-9,'Film wave brightened after the end');
  if(f.dust!==null&&prev.dust!==null)assert.ok(f.dust>=prev.dust-1e-9,'Dust moved backwards');
  if([0,4,8,12,16,20,24,26,28,30].includes(f.at))checkpoints.push({at:f.at,phase:f.phase,flow:+f.flow.toFixed(3),duct:+f.duct.toFixed(3),sac:+f.sac.toFixed(3),dust:f.dust===null?null:+f.dust.toFixed(3)});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4]);
assert.ok(prev.ended&&!tearFrame(29.99).ended,'Ends exactly at the final frame');
assert.equal(tearFrame(2).flow,0,'The film does not move before the spread stage');
assert.equal(tearFrame(2).dust,null,'No dust before it appears');
assert.equal(tearFrame(2).duct,0,'The duct is empty at the start');
assert.equal(tearFrame(23).flow,1,'The film reaches the punctum at 23 s');
assert.ok(tearFrame(23).duct<.01,'The duct has not started before the film arrives');
assert.equal(tearFrame(30).duct,1,'The tear front reaches the nasal opening');
assert.ok(tearFrame(21).sac>.95&&tearFrame(30).sac===0,'The sac fills then empties');
assert.ok(tearFrame(15).dust>.2&&tearFrame(15).dust<.45,'Dust is mid-eye at 15 s');
assert.equal(tearFrame(27).wave,1,'The film wave is still full at the duct stage');
assert.equal(tearFrame(29.5).wave,0,'The film wave has faded by the end');
assert.equal(tearFrame(30).wave,0,'The film wave is gone at the natural end');
console.log(JSON.stringify({parts:Object.fromEntries(ids.map(id=>[id,{id,concept:part(id).conceptId,vertices:part(id).vertexCount,triangles:part(id).indexCount/3}])),
  route:{points:tearPath.length,punctum:+punctum.toFixed(3),sac:+sacAt.toFixed(3)},pixels,clockSamples:3001,phases:[...phases],checkpoints},null,2));

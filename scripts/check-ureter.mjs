import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {BLADDER, KIDNEY, URETER, URETER_END, bladderAnchor, midAnchor, pelvisAnchor, startsUreter, ureterConcepts, ureterFrame, ureterLength, ureterPath, ureterPoint, ureterView} from '../app/lesson/ureteralPeristalsis.ts';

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
const ureter=load(URETER),kidney=load(KIDNEY),bladder=load(BLADDER);
const part=atlas.parts.find(p=>p.id===URETER);
assert.equal(part.conceptId,'FMA15572','Ureter concept changed');
assert.ok(ureterConcepts.has(part.conceptId)&&startsUreter(URETER),'Lesson does not start on the ureter');
assert.equal(ureterLength>0.15&&ureterLength<0.25,true,'Ureter path length is implausible');

// The tracked centreline stays inside the closed tube: four perpendicular rays each leave through
// the wall at a plausible distance (0.3–8 mm in atlas units). The two open ends are excluded.
let samples=0,outside=0,minR=1e9,maxR=0;
for(let i=1;i<=118;i++){
  const s=i/120,p=new T.Vector3(...ureterPoint(s));
  const a=new T.Vector3(...ureterPoint(Math.max(0,s-.01))),b=new T.Vector3(...ureterPoint(Math.min(1,s+.01)));
  const tan=a.sub(b).normalize();
  const radial=new T.Vector3(0,0,1).sub(tan.clone().multiplyScalar(tan.z)).normalize(),bin=new T.Vector3().crossVectors(radial,tan).normalize();
  for(const d of [radial,radial.clone().negate(),bin,bin.clone().negate()]){
    const hit=new T.Raycaster(p,d,0,0.02).intersectObject(ureter,false)[0];
    samples++;
    if(!hit||hit.distance<0.0003||hit.distance>0.008)outside++;
    else{minR=Math.min(minR,hit.distance);maxR=Math.max(maxR,hit.distance);}
  }
}
assert.equal(outside,0,'Centreline leaves the ureter lumen');

// Label anchors: each is an original vertex of the mesh it labels.
const nearest=(mesh,q)=>{const a=mesh.geometry.attributes.position.array;let m=1e9;for(let i=0;i<a.length;i+=3)m=Math.min(m,Math.hypot(a[i]-q[0],a[i+1]-q[1],a[i+2]-q[2]));return m;};
const anchorDist={pelvis:nearest(kidney,pelvisAnchor),mid:nearest(ureter,midAnchor),bladder:nearest(bladder,bladderAnchor)};
assert.ok(anchorDist.pelvis<1e-4,'Pelvis anchor is not a kidney vertex');
assert.ok(anchorDist.mid<1e-4,'Mid anchor is not a ureter vertex');
assert.ok(anchorDist.bladder<1e-4,'Bladder anchor is not a bladder vertex');

// Entry pixels: every anchor must hit its own mesh at ±2 px in both viewports.
const pixels={};
for(const [w,h] of [[1280,720],[375,812]]){
  const f=ureterView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=q=>{const v=new T.Vector3(...q).project(camera);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};
  const out={distance:+d.toFixed(4)};
  for(const [tag,anchor,meshId] of [['pelvis',pelvisAnchor,KIDNEY],['mid',midAnchor,URETER],['bladder',bladderAnchor,BLADDER]]){
    const [x,y]=project(anchor);
    for(const [dx,dy] of [[0,0],[-2,0],[2,0],[0,2],[0,-2]]){
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
      const first=ray.intersectObjects([ureter,kidney,bladder],false)[0];
      assert.equal(first?.object.name,meshId,`Wrong mesh at ${tag} ${x+dx},${y+dy} in ${w}x${h}: ${first?.object.name}`);
    }
    out[tag]=[x,y];
  }
  pixels[`${w}x${h}`]=out;
}

// Timeline: 3,001 samples over 30 teaching seconds.
const phases=new Set(),checkpoints=[];
let prev=ureterFrame(0);
for(let i=0;i<=URETER_END*100;i++){
  const f=ureterFrame(i/100);phases.add(f.phase);
  for(const k of ['travel','ring','squeeze','valve','entry'])assert.ok(f[k]>=-1e-9&&f[k]<=1+1e-9,`${k} out of range at ${f.at}`);
  assert.ok(f.s>=0&&f.s<=1,`s out of range at ${f.at}`);
  assert.ok(f.travel>=prev.travel-1e-9,`Bolus moved backwards at ${f.at}`);
  assert.ok(f.s<=prev.s+1e-9,`s increased at ${f.at}`);
  assert.equal(f.bolusShown,f.at>=6&&f.entry<.95,'Bolus is shown only while it is in the ureter');
  if([0,3,6,9,12,15,18,21,24,26,28,30].includes(f.at))checkpoints.push({at:f.at,phase:f.phase,s:+f.s.toFixed(3),travel:+f.travel.toFixed(3),ring:+f.ring.toFixed(3),squeeze:+f.squeeze.toFixed(3),valve:+f.valve.toFixed(3),entry:+f.entry.toFixed(3)});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4]);
assert.ok(prev.ended&&!ureterFrame(29.99).ended,'Ends exactly at the final frame');
assert.equal(ureterFrame(6).s,1,'Bolus starts at the renal pelvis');
assert.ok(ureterFrame(26).s<.05,'Bolus reaches the bladder by 26 s');
assert.equal(ureterFrame(6).squeeze,0,'Wall is relaxed before the wave');
assert.ok(ureterFrame(9).squeeze>0,'Wall contracts with the wave');
assert.ok(ureterFrame(26).valve>.5,'Oblique valve closes behind the bolus');
assert.equal(ureterFrame(30).squeeze,0,'Wall relaxes at the end');
console.log(JSON.stringify({part:{id:part.id,name:part.name,concept:part.conceptId,vertices:part.vertexCount,triangles:part.indexCount/3},path:{length:+ureterLength.toFixed(4),points:ureterPath.length,samples,outside,minRadius:+minR.toFixed(4),maxRadius:+maxR.toFixed(4)},anchors:Object.fromEntries(Object.entries(anchorDist).map(([k,v])=>[k,+v.toFixed(6)])),pixels,clockSamples:3001,phases:[...phases],checkpoints},null,2));

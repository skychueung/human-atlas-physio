import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {SPLEEN, SPLEEN_END, spleenAxis, spleenEntry, spleenFrame, spleenHalfWidth, spleenPlaneNormal, spleenPoint, spleenSpan, spleenTangent, spleenView, splenicArtery, splenicVein} from '../app/lesson/spleenFilter.ts';
const pinAnchor=spleenView.labels[0].anchor;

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
const spleen=load(SPLEEN),artery=load(splenicArtery),vein=load(splenicVein);
const box=new T.Box3().setFromObject(spleen),center=box.getCenter(new T.Vector3());
// Closed shell: six axis rays from the centroid each cross the surface an odd number of times,
// so the centroid is inside; the concave hilar side can cross more than once.
let closed=true;const rayCrossings={};
for(const d of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
  const hits=new T.Raycaster(center,new T.Vector3(...d),0,1).intersectObject(spleen,false);
  rayCrossings[d.join(',')]=hits.length;
  if(hits.length%2!==1)closed=false;
}
assert.ok(closed,'Spleen is not a closed shell around its centroid');
// Entry anchor is an original vertex; the artery and vein lie outside it.
const pos=spleen.geometry.attributes.position.array;let nearest=1e9;
for(let i=0;i<pos.length;i+=3)nearest=Math.min(nearest,Math.hypot(pos[i]-spleenEntry[0],pos[i+1]-spleenEntry[1],pos[i+2]-spleenEntry[2]));
assert.ok(nearest<1e-4,'Spleen entry anchor is not an original vertex');
let pinNearest=1e9;
for(let i=0;i<pos.length;i+=3)pinNearest=Math.min(pinNearest,Math.hypot(pos[i]-pinAnchor[0],pos[i+1]-pinAnchor[1],pos[i+2]-pinAnchor[2]));
assert.ok(pinNearest<1e-4,'Spleen pin anchor is not an original vertex');
const axis=new T.Vector3(...spleenAxis).normalize(),tangent=new T.Vector3(...spleenTangent).normalize(),normal=new T.Vector3(...spleenPlaneNormal).normalize();
assert.ok(Math.abs(axis.dot(tangent))<1e-4&&Math.abs(axis.dot(normal))<1e-4&&Math.abs(tangent.dot(normal))<1e-4,'Section basis is not orthonormal');
const cameraDir=new T.Vector3(...spleenView.focus.direction).normalize();
assert.ok(normal.dot(cameraDir)>.5,'Section plane does not face the lesson camera');
// Every sample of the section rectangle is inside the closed shell (six-ray parity).
function inside(p){
  let odd=0;
  for(const d of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
    const h=new T.Raycaster(p,new T.Vector3(...d),0,1).intersectObject(spleen,false);
    if(h.length%2===1)odd++;
  }
  return odd===6;
}
let sectionSamples=0,outside=0;
for(let s=spleenSpan.capsule;s<=spleenSpan.sinus+1e-9;s+=0.0005)for(let t=-spleenHalfWidth;t<=spleenHalfWidth+1e-9;t+=0.0005){
  sectionSamples++;if(!inside(new T.Vector3(...spleenPoint(s,t))))outside++;
}
assert.equal(outside,0,'Section rectangle leaves the spleen shell');
// Capsule sample is just inside the wall; the sinus end is still inside the shell.
assert.ok(inside(new T.Vector3(...spleenPoint(spleenSpan.capsule))),'Capsule anchor is outside the spleen');
assert.ok(inside(new T.Vector3(...spleenPoint(spleenSpan.sinus))),'Sinus anchor is outside the spleen');

const entryPixels={};
for(const [w,h] of [[1280,720],[375,812]]){
  const f=spleenView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=q=>{const v=new T.Vector3(...q).project(camera);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};
  for(const [tag,anchor] of [['entry',spleenEntry],['pin',pinAnchor]]){
   const [x,y]=project(anchor);
   for(const [dx,dy] of [[0,0],[-2,0],[2,0],[0,2],[0,-2]]){
    const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
    const first=ray.intersectObjects([spleen,artery,vein],false)[0];
    assert.equal(first?.object.name,SPLEEN,`Wrong first mesh at ${tag} ${x+dx},${y+dy}: ${first?.object.name}`);
    if(!dx&&!dy)assert.ok(first.point.distanceTo(new T.Vector3(...anchor))<.0009,`${tag} away from the visible surface`);
   }
   if(tag==='entry')entryPixels[`${w}x${h}`]={x,y,distance:d};
  }
  const pinPx=project(pinAnchor);
  const capsulePx=project(spleenPoint(spleenSpan.capsule)),sinusPx=project(spleenPoint(spleenSpan.sinus));
  entryPixels[`${w}x${h}`]={...entryPixels[`${w}x${h}`],pin:pinPx,capsule:capsulePx,sinus:sinusPx,spanPx:+Math.hypot(capsulePx[0]-sinusPx[0],capsulePx[1]-sinusPx[1]).toFixed(1)};
}
// Timeline: 3,001 samples, five phases, aged cell stops at the cord, healthy cell reaches the sinus.
const phases=new Set(),checkpoints=[];
let prev=spleenFrame(0);
for(let i=0;i<=SPLEEN_END*100;i++){
  const f=spleenFrame(i/100);phases.add(f.phase);
  for(const k of ['agedF','healthyF','efflux','iron'])assert.ok(f[k]>=-1e-9&&f[k]<=1+1e-9,`${k} out of range at ${f.at}`);
  assert.ok(f.aged>=prev.aged-1e-9,`Aged cell moved backwards at ${f.at}`);
  assert.ok(f.aged<=spleenSpan.cord+1e-9,`Aged cell passed the cord at ${f.at}`);
  assert.ok(f.healthy>=prev.healthy-1e-9,`Healthy cell moved backwards at ${f.at}`);
  assert.ok(f.healthy<=spleenSpan.sinus+1e-9,`Healthy cell passed the sinus at ${f.at}`);
  assert.equal(f.hold,f.at>=7&&f.at<15,'Hold window is 7–15 s');
  assert.equal(f.broken!==null,f.at>=11&&f.at<16,'Breakdown window is 11–16 s');
  assert.equal(f.iron>0,f.at>13,'Iron appears after the breakdown starts');
  assert.equal(f.efflux>0,f.at>18&&f.at<24,'Efflux runs in phase 3 only');
  if([0,3,7,11,14,18,21,24,30].includes(f.at))checkpoints.push({at:f.at,aged:+f.aged.toFixed(4),agedF:+f.agedF.toFixed(3),hold:f.hold,broken:f.broken===null?null:+f.broken.toFixed(2),healthyF:+f.healthyF.toFixed(3),efflux:+f.efflux.toFixed(2),iron:+f.iron.toFixed(2),phase:f.phase});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4]);
assert.ok(prev.ended&&!spleenFrame(29.99).ended,'Ends exactly at the final frame');
assert.equal(spleenFrame(7).aged,spleenSpan.cord,'Aged cell is held at the cord');
assert.equal(spleenFrame(24).healthyF,1,'Healthy cell reaches the sinus');
console.log(JSON.stringify({shell:{closed,rayCrossings,center:center.toArray().map(v=>+v.toFixed(4))},entryPixels,section:{samples:sectionSamples,outside,halfWidth:spleenHalfWidth},clockSamples:3001,phases:[...phases],checkpoints},null,2));

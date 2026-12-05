import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {JEJUNAL_END, JEJUNUM, jejunalContext, jejunalEntry, jejunalFrame, jejunalSection, jejunalSites, jejunalSpan, jejunalView} from '../app/lesson/jejunalGlucose.ts';

const pub=new URL('../public/',import.meta.url),atlas=JSON.parse(readFileSync(new URL('models/atlas.json',pub)));
const chunks=new Map();
const meshes=[JEJUNUM,...jejunalContext].map(id=>{
  const p=atlas.parts.find(v=>v.id===id),url=atlas.chunks[p.chunk].url;
  if(!chunks.has(url))chunks.set(url,readFileSync(new URL(url.slice(1),pub)));
  const b=chunks.get(url),g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(b.buffer,b.byteOffset+p.positions,p.vertexCount*3),3));
  g.setIndex(new T.BufferAttribute(new Uint32Array(b.buffer,b.byteOffset+p.indices,p.indexCount),1));
  const mesh=new T.Mesh(g);mesh.name=id;mesh.material.side=T.DoubleSide;return mesh;
});
const trunk=meshes[0];
const axis=new T.Vector3(...jejunalSection.axis).normalize(),away=axis.clone().negate();
function cast(from,dir,distance=.06){
  const ray=new T.Raycaster(new T.Vector3(...from),dir,0,distance);
  return ray.intersectObject(trunk,false).map(h=>h.distance);
}
// The lumen point must sit inside the original tube, one wall away along the section axis.
const forward=cast(jejunalSection.lumen,axis),backward=cast(jejunalSection.lumen,away);
assert.equal(forward.length,1,'One forward wall crossing');
assert.equal(backward.length,1,'One backward wall crossing');
const wallDistance=forward[0],backDistance=backward[0];
assert.ok(Math.abs(wallDistance-jejunalSection.length)<3e-5,'Section length matches the original wall');
const side=(from,dir,expect,label)=>{
  const hits=cast(from,dir,.006);
  assert.equal(hits.length,1,`${label}: one nearby surface`);
  assert.ok(Math.abs(hits[0]-expect)<3e-5,`${label}: distance ${hits[0]} vs ${expect}`);
  return hits[0];
};
const brushGap=side(jejunalSites.brush,axis,.0011,'Brush-border point sits 1.1 mm before the wall');
const basalGap=side(jejunalSites.basal,away,.0011,'Basal point sits 1.1 mm beyond the wall');
const interGap=side(jejunalSites.interstitium,away,.0031,'Interstitial point sits 3.1 mm beyond the wall');
// The lumen point is inside: a short cast from just inside the brush point backwards also crosses the far wall.
assert.ok(cast(jejunalSites.brush,away,.06).length>=1,'Brush point remains inside the tube');
const entryPixels={};
for(const [w,h] of [[1280,720],[375,812]]){
  const f=jejunalView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=p=>{const q=new T.Vector3(...p).project(camera);return [Math.round((q.x+1)*w/2),Math.round((1-q.y)*h/2)];};
  const [x,y]=project(jejunalEntry);
  for(const [dx,dy] of [[0,0],[-2,0],[2,0],[0,2],[0,-2]]){
    const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
    const first=ray.intersectObjects(meshes,false)[0];assert.equal(first?.object.name,JEJUNUM,`Wrong first mesh at ${x+dx},${y+dy}`);
    if(!dx&&!dy)assert.ok(first.point.distanceTo(new T.Vector3(...jejunalEntry))<.0003,'Entry away from visible surface');
  }
  entryPixels[`${w}x${h}`]={x,y,distance:d,sites:{lumen:project(jejunalSites.lumen),brush:project(jejunalSites.brush),basal:project(jejunalSites.basal),interstitium:project(jejunalSites.interstitium)}};
}
const phases=new Set(),places=[],checkpoints=[];
let prev=jejunalFrame(0),lastPlace=prev.place;
for(let i=0;i<=JEJUNAL_END*100;i++){
  const f=jejunalFrame(i/100);phases.add(f.phase);
  assert.ok(Number.isFinite(f.glucose)&&Number.isFinite(f.at));
  assert.ok(f.glucose>=prev.glucose-1e-12,'Glucose must not move backwards');
  assert.ok(f.glucose>=0&&f.glucose<=jejunalSpan.interstitium+1e-12);
  if(f.place!==lastPlace){places.push({at:f.at,from:lastPlace,to:f.place});lastPlace=f.place;}
  const enter=f.enter!==null,pumping=f.pumping!==null;
  assert.equal(enter,f.at>=5&&f.at<10.6,'Sodium enters only with SGLT1');
  assert.equal(pumping,f.at>=11&&f.at<16.5,'Pump runs only in its phase');
  assert.equal(f.sglt1,f.phase===1,'SGLT1 highlights in phase 1');
  assert.equal(f.glut2,f.phase===3,'GLUT2 highlights in phase 3');
  if(f.at===0||f.at===5||f.at===10.6||f.at===16.5||f.at===20.4||f.at===23||f.at===30)checkpoints.push({at:f.at,glucose:f.glucose,place:f.place});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4]);
assert.deepEqual(places.map(p=>p.to),['cytosol','interstitium']);
assert.ok(places[0].at>5&&places[0].at<10.6);
assert.equal(places[1].at,20.4);
assert.ok(checkpoints.find(c=>c.at===10.6).glucose===jejunalSpan.cytosol);
assert.ok(checkpoints.find(c=>c.at===20.4).glucose===jejunalSpan.basal);
assert.ok(checkpoints.find(c=>c.at===23).glucose===jejunalSpan.interstitium);
assert.ok(checkpoints.find(c=>c.at===30).glucose===jejunalSpan.interstitium);
assert.ok(prev.ended&&!jejunalFrame(29.99).ended);
console.log(JSON.stringify({section:{forwardWall:wallDistance,backWall:backDistance,brushGap,basalGap,interGap,span:jejunalSpan,length:jejunalSection.length},entryPixels,clockSamples:3001,phases:[...phases],placeTransitions:places,checkpoints},null,2));
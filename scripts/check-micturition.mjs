import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {BLADDER, MICTURITION_END, URETHRA, bladderEntry, bladderNeck, micturitionFrame, micturitionView, urethraPoint, urethralOpening} from '../app/lesson/micturition.ts';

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
const bladder=load(BLADDER),urethra=load(URETHRA);
const box=new T.Box3().setFromObject(bladder),center=box.getCenter(new T.Vector3());
// Closed shell: six axis rays from the centroid each cross exactly one surface.
let closed=true;
for(const d of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
  const hits=new T.Raycaster(center,new T.Vector3(...d),0,1).intersectObject(bladder,false);
  if(hits.length!==1)closed=false;
}
assert.ok(closed,'Bladder is not a closed shell around its centroid');
// Neck anchor sits on the bladder surface; urethral opening on the urethra surface.
const neckDist=new T.Raycaster(new T.Vector3(...bladderNeck),new T.Vector3(0,1,0),0,.05).intersectObject(bladder,false)[0];
assert.ok(neckDist&&neckDist.distance<.002,'Bladder-neck anchor is not on the bladder wall');
// The opening anchor is the lowest original urethral vertex.
const pos=urethra.geometry.attributes.position.array;let nearest=1e9;
for(let i=0;i<pos.length;i+=3)nearest=Math.min(nearest,Math.hypot(pos[i]-urethralOpening[0],pos[i+1]-urethralOpening[1],pos[i+2]-urethralOpening[2]));
assert.ok(nearest<1e-4,'Urethral opening anchor is not an original urethra vertex');

const entryPixels={};
for(const [w,h] of [[1280,720],[375,812]]){
  const f=micturitionView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=q=>{const v=new T.Vector3(...q).project(camera);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};
  const [x,y]=project(bladderEntry);
  for(const [dx,dy] of [[0,0],[-2,0],[2,0],[0,2],[0,-2]]){
    const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
    const first=ray.intersectObjects([bladder,urethra],false)[0];
    assert.equal(first?.object.name,BLADDER,`Wrong first mesh at ${x+dx},${y+dy}: ${first?.object.name}`);
    if(!dx&&!dy)assert.ok(first.point.distanceTo(new T.Vector3(...bladderEntry))<.0009,'Entry away from the visible surface');
  }
  const neckPx=project(bladderNeck),openPx=project(urethralOpening);
  entryPixels[`${w}x${h}`]={x,y,distance:d,neck:neckPx,opening:openPx,spanPx:+Math.hypot(neckPx[0]-openPx[0],neckPx[1]-openPx[1]).toFixed(1)};
}
// Timeline: 3,001 samples, five phases, volume fills then empties, bolus runs 0→1, terminal stop.
const phases=new Set(),checkpoints=[];
let prev=micturitionFrame(0);
for(let i=0;i<=MICTURITION_END*100;i++){
  const f=micturitionFrame(i/100);phases.add(f.phase);
  for(const k of ['volume','detrusor','internalOpen','externalOpen','flow','bolus'])assert.ok(f[k]>=-1e-9&&f[k]<=1+1e-9,`${k} out of range at ${f.at}`);
  if(f.at>=15)assert.ok(f.volume<=prev.volume+1e-9,`Volume rose while voiding at ${f.at}`);
  else assert.ok(f.volume>=prev.volume-1e-9,`Volume fell while filling at ${f.at}`);
  assert.ok(f.bolus>=prev.bolus-1e-9,`Bolus moved backwards at ${f.at}`);
  assert.equal(f.bolus>0,f.at>18,'Bolus leaves only when the external sphincter is open');
  assert.equal(f.externalOpen>0,f.at>17&&f.at<24,'External sphincter opens in phase 3 only');
  assert.equal(f.internalOpen>0,f.at>12&&f.at<24,'Internal sphincter opens after the detrusor starts');
  if([0,5,10,14,17,20,24,30].includes(f.at))checkpoints.push({at:f.at,volume:+f.volume.toFixed(3),detrusor:+f.detrusor.toFixed(2),internal:+f.internalOpen.toFixed(2),external:+f.externalOpen.toFixed(2),bolus:+f.bolus.toFixed(3),phase:f.phase});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4]);
assert.ok(prev.ended&&!micturitionFrame(29.99).ended,'Ends exactly at the final frame');
assert.ok(micturitionFrame(14).volume>.2&&micturitionFrame(26).volume===0,'Bladder empties');
assert.equal(micturitionFrame(26).bolus,1,'Bolus reaches the opening');
// Urethral path is monotone downward and ends at the opening.
let lastY=1;
for(let i=0;i<=100;i++){const p=urethraPoint(i/100);assert.ok(p[1]<=lastY+1e-9,'Urethral path rises');lastY=p[1];}
assert.ok(Math.hypot(...urethraPoint(1).map((v,i)=>v-urethralOpening[i]))<1e-5,'Path ends at the opening');
console.log(JSON.stringify({shell:{closed,center:center.toArray().map(v=>+v.toFixed(4))},entryPixels,clockSamples:3001,phases:[...phases],checkpoints},null,2));

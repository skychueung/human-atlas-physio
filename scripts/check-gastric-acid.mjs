import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GASTRIC_END, STOMACH, gastricAxis, gastricEntry, gastricFrame, gastricPoint, gastricSpan, gastricView} from '../app/lesson/gastricAcid.ts';

const pub=new URL('../public/',import.meta.url),atlas=JSON.parse(readFileSync(new URL('models/atlas.json',pub)));
const chunks=new Map();
const p=atlas.parts.find(v=>v.id===STOMACH),url=atlas.chunks[p.chunk].url;
const buf=readFileSync(new URL(url.slice(1),pub)),g=new T.BufferGeometry();
g.setAttribute('position',new T.BufferAttribute(new Float32Array(buf.buffer,buf.byteOffset+p.positions,p.vertexCount*3),3));
g.setIndex(new T.BufferAttribute(new Uint32Array(buf.buffer,buf.byteOffset+p.indices,p.indexCount),1));
const mesh=new T.Mesh(g);mesh.name=STOMACH;mesh.material.side=T.DoubleSide;

const axis=new T.Vector3(...gastricAxis).normalize();
const lumen=new T.Vector3(...gastricPoint(gastricSpan.lumen));
const wall=new T.Vector3(...gastricPoint(0));
const blood=new T.Vector3(...gastricPoint(gastricSpan.blood));
const forward=new T.Raycaster(lumen.clone(),axis.clone(),0,.05).intersectObject(mesh,false).map(h=>h.distance);
const back=new T.Raycaster(lumen.clone(),axis.clone().negate(),0,.12).intersectObject(mesh,false).map(h=>h.distance);
assert.equal(forward.length,1,'One wall crossing from the lumen point');
assert.ok(Math.abs(forward[0]-(-gastricSpan.lumen))<3e-5,`Lumen is ${forward[0]} from the wall`);
assert.equal(back.length,1,'The lumen point stays inside the sac');
const bloodHits=new T.Raycaster(blood.clone(),axis.clone(),0,.02).intersectObject(mesh,false).length;
assert.equal(bloodHits,0,'The blood-side point lies outside the stomach wall');

const entryPixels={};
for(const [w,h] of [[1280,720],[375,812]]){
  const f=gastricView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=q=>{const v=new T.Vector3(...q).project(camera);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};
  const [x,y]=project(gastricEntry);
  for(const [dx,dy] of [[0,0],[-2,0],[2,0],[0,2],[0,-2]]){
    const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
    const first=ray.intersectObject(mesh,false)[0];assert.equal(first?.object.name,STOMACH,`Wrong first mesh at ${x+dx},${y+dy}`);
    if(!dx&&!dy)assert.ok(first.point.distanceTo(new T.Vector3(...gastricEntry))<.0003,'Entry away from the visible surface');
  }
  const sites={lumen:project(gastricPoint(gastricSpan.lumen)),apical:project(gastricPoint(gastricSpan.apical)),cytosol:project(gastricPoint(gastricSpan.cytosol)),basal:project(gastricPoint(gastricSpan.basal)),blood:project(gastricPoint(gastricSpan.blood))};
  const spanPx=Math.hypot(sites.lumen[0]-sites.blood[0],sites.lumen[1]-sites.blood[1]);
  entryPixels[`${w}x${h}`]={x,y,distance:d,sites,sectionPixels:+spanPx.toFixed(1)};
}
const phases=new Set(),checkpoints=[];
let prev=gastricFrame(0);
for(let i=0;i<=GASTRIC_END*100;i++){
  const f=gastricFrame(i/100);phases.add(f.phase);
  for(const k of ['h','hco3','cl'])if(f[k]!==null){assert.ok(f[k]>=-1e-9&&f[k]<=1+1e-9,`${k} out of range at ${f.at}`);}
  // The proton moves from cytosol toward the lumen (fraction falls); bicarbonate and chloride rise toward their destinations.
  if(f.h!==null&&prev.h!==null)assert.ok(f.h<=prev.h+1e-9,`H+ moved away from the lumen at ${f.at}`);
  if(f.hco3!==null&&prev.hco3!==null)assert.ok(f.hco3>=prev.hco3-1e-9,`HCO3- moved away from the blood at ${f.at}`);
  if(f.cl!==null&&prev.cl!==null)assert.ok(f.cl<=prev.cl+1e-9,`Cl- moved away from the lumen at ${f.at}`);
  if(f.co2!==null)assert.ok(f.co2>=0&&f.co2<=1,'CO2 within the cell');
  assert.equal(f.split,f.at>=7.6,'Split begins after the enzyme step');
  assert.equal(f.pumpOn,f.at>=10&&f.at<17,'Pump runs in phase 2 only');
  assert.equal(f.exchangerOn,f.at>=17&&f.at<24,'Exchanger runs in phase 3 only');
  assert.equal(f.h!==null,f.at>=7.6,'Proton appears once H+ is formed');
  assert.equal(f.hco3!==null,f.at>=7.6,'Bicarbonate appears once H+ is formed');
  if([0,4,7.6,10,15,17,22,24,30].includes(f.at))checkpoints.push({at:f.at,h:f.h,hco3:f.hco3,cl:f.cl,phase:f.phase});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4]);
assert.ok(prev.ended&&!gastricFrame(29.99).ended);
assert.ok(gastricFrame(15).h<0.05,'Proton reached the lumen side');
assert.ok(gastricFrame(22).hco3>0.98,'Bicarbonate reached the blood side');
console.log(JSON.stringify({section:{wallDistance:forward[0],backWall:back[0],span:gastricSpan,axis:gastricAxis},entryPixels,clockSamples:3001,phases:[...phases],checkpoints},null,2));

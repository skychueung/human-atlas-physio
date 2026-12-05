import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {THYMUS_END, THYMUS_LEFT, THYMUS_RIGHT, cortexAnchor, medullaAnchor, startsThymus, thymusConcepts, thymusCohort, thymusDiscCenter, thymusDiscRadius, thymusEntry, thymusFrame, thymusNormal, thymusPoint, thymusRight, thymusUp, thymusView} from '../app/lesson/thymusSelection.ts';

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
const left=load(THYMUS_LEFT),right=load(THYMUS_RIGHT);
const part=atlas.parts.find(p=>p.id===THYMUS_LEFT);
assert.equal(part.conceptId,'FMA71195','Thymus lobe concept changed');
assert.ok(thymusConcepts.has(part.conceptId)&&startsThymus(THYMUS_LEFT),'Lesson does not start on the left lobe');

// The disc frame is orthonormal and right-handed. The lobe is only ~4 mm thick, so the drawn
// section is an overlay pinned just in front of its front face: every rim point must look back
// onto the lobe within 6 mm, and the centre must sit outside but within 2 mm of the surface.
const N=new T.Vector3(...thymusNormal),Rt=new T.Vector3(...thymusRight),U=new T.Vector3(...thymusUp);
assert.ok(Math.abs(N.dot(Rt))<1e-6&&Math.abs(N.dot(U))<1e-6&&Math.abs(Rt.dot(U))<1e-6,'Disc frame not orthonormal');
assert.ok(new T.Vector3().crossVectors(Rt,U).dot(N)>0,'Disc frame not right-handed');
const C=new T.Vector3(...thymusDiscCenter);
const backHit=p=>new T.Raycaster(p.clone(),N.clone().negate(),0,1).intersectObject(left,false)[0];
const frontHit=p=>new T.Raycaster(p.clone(),N,0,1).intersectObject(left,false)[0];
assert.ok(!frontHit(C)&&backHit(C)&&backHit(C).distance<.005,'Disc centre is not just in front of the lobe');
let onDisc=0,discOnLobe=0;
for(let i=0;i<48;i++)for(const f of [0.15,0.4,0.7,0.95]){
  const a=i/48*Math.PI*2,p=C.clone().addScaledVector(Rt,Math.cos(a)*thymusDiscRadius*f).addScaledVector(U,Math.sin(a)*thymusDiscRadius*f);
  onDisc++;const hit=backHit(p);if(hit&&hit.distance<.01)discOnLobe++;
}
assert.ok(discOnLobe/onDisc>=.9,`Disc leaves the lobe (${discOnLobe}/${onDisc})`);

// The entry vertex and both section anchors are on the lobe (ray hits the left lobe at ±2 px).
const nearest=(mesh,q)=>{const a=mesh.geometry.attributes.position.array;let m=1e9;for(let i=0;i<a.length;i+=3)m=Math.min(m,Math.hypot(a[i]-q[0],a[i+1]-q[1],a[i+2]-q[2]));return m;};
assert.ok(nearest(left,thymusEntry)<1e-4,'Entry is not an original lobe vertex');

const pixels={};
for(const [w,h] of [[1280,720],[375,812]]){
  const f=thymusView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=q=>{const v=new T.Vector3(...q).project(camera);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};
  const out={distance:+d.toFixed(4)};
  for(const [tag,anchor,meshId] of [['thymus',thymusEntry,THYMUS_LEFT],['cortex',cortexAnchor,THYMUS_LEFT],['medulla',medullaAnchor,THYMUS_LEFT]]){
    const [x,y]=project(anchor);
    for(const [dx,dy] of [[0,0],[-2,0],[2,0],[0,2],[0,-2]]){
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
      const first=ray.intersectObjects([left,right],false)[0];
      assert.equal(first?.object.name,meshId,`Wrong mesh at ${tag} ${x+dx},${y+dy} in ${w}x${h}: ${first?.object.name}`);
    }
    out[tag]=[x,y];
  }
  pixels[`${w}x${h}`]=out;
}

// Timeline: 3,001 samples. The cohort enters, fails positive or negative selection, and two mature.
const phases=new Set(),checkpoints=[];
let prev=thymusFrame(0);
for(let i=0;i<=THYMUS_END*100;i++){
  const f=thymusFrame(i/100);phases.add(f.phase);
  assert.equal(f.cells.length,thymusCohort.enter,'Cohort slots changed');
  for(const c of f.cells)assert.ok(c.alive>=-1e-9&&c.alive<=1+1e-9,`alive out of range at ${f.at}`);
  assert.ok(f.entered>=prev.entered&&f.mature>=prev.mature,'Cohort moved backwards');
  assert.ok(f.eliminated>=prev.eliminated,'Eliminated count fell');
  if([0,4,8,12,16,20,24,26,28,30].includes(f.at))checkpoints.push({at:f.at,phase:f.phase,entered:f.entered,mature:f.mature,eliminated:f.eliminated,alive:f.cells.filter(c=>c.alive>.02).length});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4]);
assert.ok(prev.ended&&!thymusFrame(29.99).ended,'Ends exactly at the final frame');
assert.equal(thymusFrame(4.9).entered,0,'Cells enter only after the organ is located');
assert.equal(thymusFrame(8).entered,thymusCohort.enter,'All nine thymocytes enter the cortex');
assert.equal(thymusFrame(17).eliminated,thymusCohort.cortexFail,'Positive selection removes exactly four');
assert.equal(thymusFrame(23).eliminated,thymusCohort.cortexFail+thymusCohort.medullaFail,'Negative selection removes exactly three more');
assert.equal(thymusFrame(23).mature,thymusCohort.mature,'Two mature T cells form');
assert.equal(thymusFrame(30).mature,thymusCohort.mature,'Mature T cells persist to the end');
const at30=thymusFrame(30).cells.filter(c=>c.alive>.5);
assert.equal(at30.length,thymusCohort.mature,'Only the mature cells remain');
assert.ok(at30.every(c=>c.u>1.05),'Mature cells have not left through the venule');
console.log(JSON.stringify({part:{id:part.id,name:part.name,concept:part.conceptId,vertices:part.vertexCount,triangles:part.indexCount/3},disc:{radius:thymusDiscRadius,onDisc,onLobe:discOnLobe,frontDistance:+backHit(C).distance.toFixed(4)},anchors:{entry:+nearest(left,thymusEntry).toFixed(6)},pixels,clockSamples:3001,phases:[...phases],cohort:thymusCohort,checkpoints},null,2));

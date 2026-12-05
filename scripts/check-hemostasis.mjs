import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {ARTERY, arteryConcepts, HEMOSTASIS_END, hemostasisFractions, hemostasisFrame, hemostasisView, injury, lumenCenter, lumenRadius, startsHemostasis, vesselAxis, vesselDown, vesselPoint, vesselRadial, vesselTangent, vesselUp, wallRadius} from '../app/lesson/hemostasis.ts';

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
const artery=load(ARTERY);
const part=atlas.parts.find(p=>p.id===ARTERY);
assert.equal(part.conceptId,'FMA22692','Artery concept changed');
assert.ok(arteryConcepts.has(part.conceptId)&&startsHemostasis(ARTERY),'Lesson does not start on the artery');

// The lumen centre is inside the closed tapered tube: every axis ray crosses an odd number of faces.
const rayCrossings={};
for(const d of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
  const hits=new T.Raycaster(new T.Vector3(...lumenCenter),new T.Vector3(...d),0,1).intersectObject(artery,false);
  rayCrossings[d.join(',')]=hits.length;
  assert.equal(hits.length%2,1,`Ray ${d} does not cross the tube an odd number of times`);
}
// Basis is orthonormal and faces the lesson camera.
const axis=new T.Vector3(...vesselAxis).normalize(),radial=new T.Vector3(...vesselRadial).normalize(),tangent=new T.Vector3(...vesselTangent).normalize();
for(const [a,b,name] of [[axis,radial,'axis/radial'],[axis,tangent,'axis/tangent'],[radial,tangent,'radial/tangent']])assert.ok(Math.abs(a.dot(b))<1e-4,`Basis not orthonormal: ${name}`);
assert.ok(radial.dot(new T.Vector3(...hemostasisView.focus.direction).normalize())>.9,'Section does not face the camera');

// Every sample of the tracked segment is inside the tube, and the wall is thicker than the lumen.
function inside(p){
  let odd=0;
  for(const d of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
    const h=new T.Raycaster(p,new T.Vector3(...d),0,1).intersectObject(artery,false);
    if(h.length%2===1)odd++;
  }
  return odd===6;
}
let samples=0,outside=0;
for(let s=-0.012;s<=0.012+1e-9;s+=0.0006)for(let u=-lumenRadius;u<=lumenRadius+1e-9;u+=0.0004){
  samples++;if(!inside(new T.Vector3(...vesselPoint(s,u))))outside++;
}
assert.equal(outside,0,'Lumen band leaves the artery');
assert.ok(wallRadius>lumenRadius,'Wall is not thicker than the lumen');
// The three anchors sit on or just inside the visible wall.
const pos=artery.geometry.attributes.position.array;
const nearest=(q)=>{let m=1e9;for(let i=0;i<pos.length;i+=3)m=Math.min(m,Math.hypot(pos[i]-q[0],pos[i+1]-q[1],pos[i+2]-q[2]));return m;};
const anchorDist={injury:nearest(injury),up:nearest(vesselUp),down:nearest(vesselDown)};
assert.ok(anchorDist.injury<1e-4,'Injury is not an original vertex');
assert.ok(anchorDist.up<0.0022&&anchorDist.down<0.0022,'Segment anchors are off the tube surface');

// Entry pixels: the projected anchors must hit the artery at ±2 px in both viewports.
const pixels={};
for(const [w,h] of [[1280,720],[375,812]]){
  const f=hemostasisView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=q=>{const v=new T.Vector3(...q).project(camera);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};
  const out={distance:+d.toFixed(4)};
  for(const [tag,anchor] of [['injury',injury],['up',vesselUp],['down',vesselDown]]){
    const [x,y]=project(anchor);
    for(const [dx,dy] of [[0,0],[-2,0],[2,0],[0,2],[0,-2]]){
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
      const first=ray.intersectObject(artery,false)[0];
      assert.ok(first,`No artery hit at ${tag} ${x+dx},${y+dy} in ${w}x${h}`);
    }
    out[tag]=[x,y];
  }
  const [ix,iy]=out.injury,[ux,uy]=out.up,[dx2,dy2]=out.down;
  out.band={left:Math.min(ix,ux,dx2),right:Math.max(ix,ux,dx2),top:Math.min(iy,uy,dy2),bottom:Math.max(iy,uy,dy2)};
  pixels[`${w}x${h}`]=out;
}

// Timeline: 3,201 samples over 32 teaching seconds.
const phases=new Set(),checkpoints=[];
let prev=hemostasisFrame(0);
for(let i=0;i<=HEMOSTASIS_END*100;i++){
  const f=hemostasisFrame(i/100);phases.add(f.phase);
  for(const k of ['spasm','platelets','fibrin','clot','injuryOpen'])assert.ok(f[k]>=-1e-9&&f[k]<=1+1e-9,`${k} out of range at ${f.at}`);
  assert.ok(f.flow>=.2&&f.flow<=1.4,`flow out of range at ${f.at}`);
  assert.ok(f.plateletCount>=0&&f.plateletCount<=6,`plateletCount out of range at ${f.at}`);
  assert.ok(f.spasm>=prev.spasm-1e-9||f.at>=25,`Spasm relaxed before the clot sealed at ${f.at}`);
  assert.ok(f.platelets>=prev.platelets-1e-9,`Platelets regressed at ${f.at}`);
  assert.ok(f.fibrin>=prev.fibrin-1e-9,`Fibrin regressed at ${f.at}`);
  assert.ok(f.clot>=prev.clot-1e-9,`Clot regressed at ${f.at}`);
  assert.ok(f.injuryOpen>=prev.injuryOpen-1e-9||f.at>=7,`Injury closed before the clot formed at ${f.at}`);
  assert.ok(f.injuryOpen<=prev.injuryOpen+1e-9||f.at<=7,`Injury reopened after the damage at ${f.at}`);
  if([0,4,8,10,14,18,21,24,27,30,32].includes(f.at))checkpoints.push({at:f.at,phase:f.phase,spasm:+f.spasm.toFixed(3),platelets:+f.platelets.toFixed(3),plateletCount:f.plateletCount,fibrin:+f.fibrin.toFixed(3),clot:+f.clot.toFixed(3),flow:+f.flow.toFixed(3),injuryOpen:+f.injuryOpen.toFixed(3)});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4]);
assert.ok(prev.ended&&!hemostasisFrame(31.99).ended,'Ends exactly at the final frame');
assert.equal(hemostasisFrame(0).spasm,0,'Spasm starts closed');
assert.equal(hemostasisFrame(0).injuryOpen,0,'The wall is intact before the injury');
assert.equal(hemostasisFrame(7).injuryOpen,1,'The breach is open after the injury');
assert.equal(hemostasisFrame(9).spasm,1,'Spasm peaks at 9 s');
assert.equal(hemostasisFrame(18).plateletCount,6,'All platelets arrive by 18 s');
assert.equal(hemostasisFrame(26).fibrin,1,'Fibrin mesh completes at 26 s');
assert.ok(hemostasisFrame(26).flow>hemostasisFrame(9).flow,'Flow recovers after the clot seals');
assert.equal(hemostasisFractions.upstream<hemostasisFractions.injury&&hemostasisFractions.injury<hemostasisFractions.downstream,true,'Inset order is upstream → injury → downstream');
console.log(JSON.stringify({part:{id:part.id,name:part.name,concept:part.conceptId,vertices:part.vertexCount,triangles:part.indexCount/3},lumen:{center:lumenCenter,radius:lumenRadius,wall:wallRadius,rayCrossings,samples,outside},anchors:Object.fromEntries(Object.entries(anchorDist).map(([k,v])=>[k,+v.toFixed(6)])),pixels,clockSamples:3201,phases:[...phases],checkpoints},null,2));

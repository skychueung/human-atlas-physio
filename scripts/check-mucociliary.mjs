import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {LARYNX, MUCO_END, TRACHEA, ciliaAnchor, larynxAnchor, mucoCenter, mucoConcepts, mucoCohort, mucoFrame, mucoHalfHeight, mucoHalfWidth, mucoNormal, mucoPanelOffset, mucoPiece, mucoPoint, mucoRight, mucoUp, mucoView, startsMuco, tracheaAnchor} from '../app/lesson/mucociliaryClearance.ts';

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
const trachea=load(TRACHEA),larynx=load(LARYNX);
const part=atlas.parts.find(p=>p.id===TRACHEA);
assert.equal(part.conceptId,'FMA7394','Trachea concept changed');
assert.ok(mucoConcepts.has(part.conceptId)&&startsMuco(TRACHEA),'Lesson does not start on the trachea');
assert.equal(atlas.parts.find(p=>p.id===LARYNX).conceptId,'FMA55099','Larynx concept changed');

// The panel frame is orthonormal and right-handed; the panel is an overlay just in front of the
// trachea's front wall. Every rim point must look back onto the trachea within 8 mm, and the centre
// must not be in front of the wall.
const N=new T.Vector3(...mucoNormal),Rt=new T.Vector3(...mucoRight),U=new T.Vector3(...mucoUp);
assert.ok(Math.abs(N.dot(Rt))<1e-6&&Math.abs(N.dot(U))<1e-6&&Math.abs(Rt.dot(U))<1e-6,'Panel frame not orthonormal');
assert.ok(new T.Vector3().crossVectors(Rt,U).dot(N)>0,'Panel frame not right-handed');
const C=new T.Vector3(...mucoPoint(0,0,mucoPanelOffset));
const backHit=p=>new T.Raycaster(p.clone(),N.clone().negate(),0,1).intersectObject(trachea,false)[0];
const frontHit=p=>new T.Raycaster(p.clone(),N,0,1).intersectObject(trachea,false)[0];
assert.ok(!frontHit(C)&&backHit(C)&&backHit(C).distance<.008,'Panel centre is not just in front of the trachea');
let onPanel=0,panelOnTrachea=0,worst=0;
for(let i=0;i<48;i++)for(const f of [0.15,0.4,0.7,0.95]){
  const a=i/48*Math.PI*2,p=C.clone().addScaledVector(Rt,Math.cos(a)*mucoHalfWidth*f).addScaledVector(U,Math.sin(a)*mucoHalfHeight*f);
  onPanel++;const hit=backHit(p);if(hit&&hit.distance<.008){panelOnTrachea++;worst=Math.max(worst,hit.distance);}
}
assert.ok(panelOnTrachea/onPanel>=.95,`Panel leaves the trachea (${panelOnTrachea}/${onPanel})`);

// The entry and both section anchors are on original meshes.
const nearest=(mesh,q)=>{const a=mesh.geometry.attributes.position.array;let m=1e9;for(let i=0;i<a.length;i+=3)m=Math.min(m,Math.hypot(a[i]-q[0],a[i+1]-q[1],a[i+2]-q[2]));return m;};
assert.ok(nearest(trachea,tracheaAnchor)<1e-4,'Trachea entry is not an original vertex');
assert.ok(nearest(trachea,ciliaAnchor)<1e-4,'Cilia anchor is not an original trachea vertex');
assert.ok(nearest(larynx,larynxAnchor)<1e-4,'Larynx anchor is not an original vertex');

const pixels={};
for(const [w,h] of [[1280,720],[375,812]]){
  const f=mucoView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=q=>{const v=new T.Vector3(...q).project(camera);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};
  const out={distance:+d.toFixed(4)};
  for(const [tag,anchor,meshId,meshes] of [['trachea',tracheaAnchor,TRACHEA,[trachea,larynx]],['cilia',ciliaAnchor,TRACHEA,[trachea,larynx]],['larynx',larynxAnchor,LARYNX,[trachea,larynx]]]){
    const [x,y]=project(anchor);
    for(const [dx,dy] of [[0,0],[-2,0],[2,0],[0,2],[0,-2]]){
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
      const first=ray.intersectObjects(meshes,false)[0];
      assert.equal(first?.object.name,meshId,`Wrong mesh at ${tag} ${x+dx},${y+dy} in ${w}x${h}: ${first?.object.name}`);
    }
    out[tag]=[x,y];
  }
  out.panelTop=project([...mucoPoint(0,mucoHalfHeight,mucoPanelOffset)]);
  out.panelBottom=project([...mucoPoint(0,-mucoHalfHeight,mucoPanelOffset)]);
  pixels[`${w}x${h}`]=out;
}

// Timeline: 3,001 samples. The sheet's leading edge rises, the six particles ride with it and end
// at the larynx, and the sheet is swallowed at 29 s.
const phases=new Set(),checkpoints=[];
let prev=mucoFrame(0);
for(let i=0;i<=MUCO_END*100;i++){
  const f=mucoFrame(i/100);phases.add(f.phase);
  assert.equal(f.dust.length,mucoCohort.particles,'Particle count changed');
  for(const u of f.dust)assert.ok(u>=-1e-9&&u<=1.2,`Dust out of range at ${f.at}`);
  assert.ok(f.s>=prev.s-1e-9,'Sheet moved backwards');
  assert.ok(f.landed>=prev.landed,'Landed count fell');
  if(f.landed>0&&prev.landed>0)assert.ok(f.dust[0]>=prev.dust[0]-1e-9,'Particles moved backwards');
  if([0,4,8,12,16,20,24,26,28,30].includes(f.at))checkpoints.push({at:f.at,phase:f.phase,s:+f.s.toFixed(3),landed:f.landed,dust0:+f.dust[0].toFixed(3)});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4]);
assert.ok(prev.ended&&!mucoFrame(29.99).ended,'Ends exactly at the final frame');
assert.equal(mucoFrame(2).landed,0,'No particle lands before the dust stage');
assert.equal(mucoFrame(9.4).landed,mucoCohort.particles,'All six particles land');
assert.equal(mucoFrame(2).s,mucoPiece,'The mucus piece starts at rest');
assert.equal(mucoFrame(29).s,1,'The sheet reaches the larynx at 29 s');
assert.ok(!mucoFrame(29).layer&&mucoFrame(28.9).layer,'The mucus piece is swallowed at 29 s');
const end=mucoFrame(30);
assert.ok(end.dust.every(u=>u>.74),'Particles do not reach the larynx');
console.log(JSON.stringify({part:{id:part.id,name:part.name,concept:part.conceptId,vertices:part.vertexCount,triangles:part.indexCount/3},panel:{halfWidth:mucoHalfWidth,halfHeight:mucoHalfHeight,onPanel,onTrachea:panelOnTrachea,worstBack:+worst.toFixed(4)},anchors:{trachea:+nearest(trachea,tracheaAnchor).toFixed(6),cilia:+nearest(trachea,ciliaAnchor).toFixed(6),larynx:+nearest(larynx,larynxAnchor).toFixed(6)},pixels,clockSamples:3001,phases:[...phases],cohort:mucoCohort,checkpoints},null,2));

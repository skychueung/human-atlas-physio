import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {
  afferentPath, efferentPath, MEDULLA, MEDULLA_R, SALIVA_END, SALIVA_KEY,
  salivaAnchors, salivaConcepts, salivaFrame, salivaPath, salivaPoint, salivaView, startsSaliva,
  SUBLINGUAL, SUBMANDIBULAR, TONGUE,
} from '../app/lesson/salivaSecretion.ts';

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
const ids=[SUBMANDIBULAR,SUBLINGUAL,TONGUE,MEDULLA,MEDULLA_R];
const mesh=Object.fromEntries(ids.map(id=>[id,load(id)]));
const part=id=>atlas.parts.find(p=>p.id===id);
assert.equal(part(SUBMANDIBULAR).conceptId,'FMA59803','Left submandibular gland concept changed');
assert.equal(part(SUBLINGUAL).conceptId,'FMA59805','Left sublingual gland concept changed');
assert.equal(part(TONGUE).conceptId,'FMA54640','Tongue concept changed');
assert.equal(part(MEDULLA).conceptId,'FMA62004','Medulla oblongata concept changed');
assert.equal(part(MEDULLA_R).conceptId,'FMA62004','The second medulla half is a different concept');
assert.ok(startsSaliva(SUBMANDIBULAR)&&!startsSaliva(SUBLINGUAL)&&!startsSaliva(TONGUE)&&!startsSaliva(MEDULLA)&&!startsSaliva(MEDULLA_R),'The lesson starts on the submandibular gland only');
for(const id of ids)assert.ok(salivaConcepts.has(part(id).conceptId),`${id} is not in the lesson concept set`);
assert.ok(!salivaConcepts.has('FMA59804'),'The right submandibular gland is outside this lesson');
assert.equal(SALIVA_KEY,444,'The lesson key changed');

// Every route control point must sit on the surface of the piece that carries it. The duct from
// the submandibular hilum across to the sublingual gland and on to the floor of the mouth has no
// atlas mesh, so those two links are the declared bridges, not free-floating samples.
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
assert.equal(salivaPath.length,4,'Route length changed');
const carriers=[[SUBMANDIBULAR,0,1],[SUBLINGUAL,2,2],[TONGUE,3,3]];
let maxOffset=0;
for(const [id,a,b] of carriers)for(let i=a;i<=b;i++){
  const d=distSurf(id,salivaPath[i]);
  assert.ok(d<.0015,`Route point ${i} is ${d.toFixed(5)} from ${id}`);
  maxOffset=Math.max(maxOffset,d);
  assert.ok(nearestExact(id,salivaPath[i]),`Route point ${i} is not an original vertex of ${id}`);
}
function nearestExact(id,p){
  const a=mesh[id].geometry.attributes.position.array;let best=1e9;
  for(let i=0;i<a.length;i+=3)best=Math.min(best,Math.hypot(a[i]-p[0],a[i+1]-p[1],a[i+2]-p[2]));
  return best<1e-4;
}
// Direction: the saliva runs forward from the hilum under the jaw to the floor of the mouth, and
// the medulla sits high and posterior to the bolus on the front of the tongue.
assert.ok(salivaPath[2][2]-salivaPath[0][2]>.015,'The route does not run forward under the jaw');
assert.ok(salivaPath[3][0]<salivaPath[0][0]-.01,'The route does not turn medially to the mouth floor');
assert.ok(salivaPath[3][1]<salivaPath[0][1],'The mouth-floor point is not below the hilum');
assert.ok(salivaAnchors.medulla[1]-salivaAnchors.bolus[1]>.04,'The medulla is not above the bolus');
assert.ok(salivaAnchors.medulla[2]<salivaAnchors.bolus[2]-.05,'The medulla is not behind the mouth');
assert.ok(distSurf(TONGUE,salivaAnchors.bolus)<.0015,'The bolus is off the tongue');
assert.ok(salivaAnchors.bolus[2]>salivaAnchors.tongue[2]-.002,'The bolus is not on the front of the tongue');
// The neural arcs are schematic in the middle but anchor on the tongue and the medulla.
assert.ok(Math.hypot(afferentPath[0][0]-salivaAnchors.bolus[0],afferentPath[0][1]-salivaAnchors.bolus[1],afferentPath[0][2]-salivaAnchors.bolus[2])<.001,
  'The afferent arc does not start at the bolus');
assert.deepEqual(afferentPath.at(-1),salivaAnchors.medulla,'The afferent arc does not end at the medulla');
assert.deepEqual(efferentPath[0],salivaAnchors.medulla,'The efferent arc does not leave the medulla');
assert.ok(distSurf(SUBMANDIBULAR,efferentPath.at(-1))<.0015,'The efferent arc does not end on the gland');
assert.ok(salivaFrame(0).afferent===0&&salivaFrame(4).afferent===0&&salivaFrame(6).afferent>0,'The afferent signal timing changed');

// The five label anchors are original vertices of their own piece.
const nearest=(m,p)=>{const a=m.geometry.attributes.position.array;let d=1e9;for(let i=0;i<a.length;i+=3)d=Math.min(d,Math.hypot(a[i]-p[0],a[i+1]-p[1],a[i+2]-p[2]));return d;};
assert.ok(nearest(mesh[SUBMANDIBULAR],salivaAnchors.submandibular)<1e-4,'Submandibular anchor is not an original vertex');
assert.ok(nearest(mesh[SUBLINGUAL],salivaAnchors.sublingual)<1e-4,'Sublingual anchor is not an original vertex');
assert.ok(nearest(mesh[TONGUE],salivaAnchors.tongue)<1e-4,'Tongue anchor is not an original vertex');
assert.ok(nearest(mesh[MEDULLA],salivaAnchors.medulla)<1e-4,'Medulla anchor is not an original vertex');
assert.ok(nearest(mesh[TONGUE],salivaAnchors.bolus)<1e-4,'Bolus anchor is not an original vertex');

// Camera projection: each anchor must land on screen with its own piece in front. All five copies
// share one render order, so the highest order along the ray is what a visitor sees.
const order=Object.fromEntries(ids.map(id=>[id,17]));
const pixels={};
for(const [w,h] of [[1280,720],[375,812],[812,375]]){
  const f=salivaView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=p=>{const v=new T.Vector3(...p).project(camera);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};
  const out={distance:+d.toFixed(4)};
  for(const [tag,anchor,own] of [['submandibular',salivaAnchors.submandibular,[SUBMANDIBULAR]],['sublingual',salivaAnchors.sublingual,[SUBLINGUAL]],
    ['tongue',salivaAnchors.tongue,[TONGUE]],['medulla',salivaAnchors.medulla,[MEDULLA,MEDULLA_R]],['bolus',salivaAnchors.bolus,[TONGUE]]]){
    const [x,y]=project(anchor);
    assert.ok(x>0&&x<w&&y>0&&y<h,`Anchor ${tag} projects off screen at ${x},${y} in ${w}x${h}`);
    // The glands and tongue are a few pixels wide on a phone; a one-pixel ring keeps the probe on
    // their silhouette instead of stepping off it geometrically.
    const step=1,floor=7;
    const offsets=[[0,0],[-step,0],[step,0],[0,step],[0,-step],[-step,-step],[step,step],[-step,step],[step,-step]];
    let hit=0,center='';
    for(const [dx,dy] of offsets){
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
      const hits=ray.intersectObjects(ids.map(i=>mesh[i]),false);
      const top=hits.reduce((n,hit)=>n===''||order[hit.object.name]>order[n]?hit.object.name:n,'');
      if(dx===0&&dy===0)center=top;
      if(own.includes(top))hit++;
    }
    assert.ok(own.includes(center),`Anchor ${tag} centre is ${center} in ${w}x${h}`);
    assert.ok(hit>=floor,`Anchor ${tag} only shows ${own} at ${hit}/9 offsets in ${w}x${h}`);
    out[tag]=[x,y,hit];
  }
  for(const p of salivaPath){
    const [x,y]=project(p);
    assert.ok(x>=0&&x<=w&&y>=0&&y<=h,`Route point ${p} projects to ${x},${y} in ${w}x${h}`);
  }
  pixels[`${w}x${h}`]=out;
}

// Timeline: 3,201 samples. The food arrives, the afferent and efferent signals run, the glands
// secrete, the blue front reaches the mouth floor, the maltose appears, and the moving ink fades.
const phases=new Set(),checkpoints=[];
let prev=salivaFrame(0);
for(let i=0;i<=SALIVA_END*100;i++){
  const f=salivaFrame(i/100);phases.add(f.phase);
  assert.ok(f.food>=prev.food-1e-9,'Food moved backwards');
  assert.ok(f.afferent>=prev.afferent-1e-9,'Afferent signal moved backwards');
  assert.ok(f.efferent>=prev.efferent-1e-9,'Efferent signal moved backwards');
  assert.ok(f.secrete>=prev.secrete-1e-9,'Secretion moved backwards');
  assert.ok(f.flow>=prev.flow-1e-9,'Saliva front moved backwards');
  assert.ok(f.digest>=prev.digest-1e-9,'Digestion moved backwards');
  assert.ok(f.trace<=prev.trace+1e-9,'Moving ink brightened after the end');
  if([0,2,4,5,6,8,10,11,12,15,16,19,21,24,26,27,28,30,31,32].includes(f.at))checkpoints.push({at:f.at,phase:f.phase,food:+f.food.toFixed(3),afferent:+f.afferent.toFixed(3),efferent:+f.efferent.toFixed(3),secrete:+f.secrete.toFixed(3),flow:+f.flow.toFixed(3),digest:+f.digest.toFixed(3)});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4,5]);
assert.ok(prev.ended&&!salivaFrame(31.99).ended,'Ends exactly at the final frame');
assert.equal(salivaFrame(3.99).food,0,'Food has not arrived at 3.99 s');
assert.ok(salivaFrame(6).food>.4&&salivaFrame(6).food<.6,'The bolus is not arriving at 6 s');
assert.equal(salivaFrame(8).efferent,0,'The efferent signal starts before the medulla receives the afferent');
assert.ok(salivaFrame(6).afferent>0&&salivaFrame(6).efferent===0,'The afferent runs before the efferent');
assert.ok(salivaFrame(10.5).efferent>.4&&salivaFrame(10.5).efferent<.45,'The efferent is not en route at 10.5 s');
assert.equal(salivaFrame(12).secrete,0,'Secretion starts before the command arrives');
assert.ok(salivaFrame(16).secrete>.4&&salivaFrame(16).secrete<.6,'Secretion is not half way at 16 s');
assert.equal(salivaFrame(19).flow,0,'The saliva front starts at 19 s');
assert.ok(salivaFrame(22).flow>.3&&salivaFrame(22).flow<.4,'The saliva front is not en route at 22 s');
assert.ok(salivaFrame(24).digest===0&&salivaFrame(27.5).digest>.4&&salivaFrame(27.5).digest<.6,'Digestion timing changed');
assert.equal(salivaFrame(27).flow,1,'The front does not reach the mouth floor');
assert.equal(salivaFrame(31).digest,1,'The starch is not fully cut by 31 s');
assert.equal(salivaFrame(32).trace,0,'The moving ink fades at the natural end');
assert.equal(salivaFrame(32).food,1,'The bolus disappears at the end');
assert.equal(salivaFrame(32).digest,1,'The maltose disappears at the end');
assert.ok(salivaFrame(31).trace>.4&&salivaFrame(31).trace<.6,'Moving ink fades too early at 31 s');
// The front is continuous along the declared bridges, and it reaches the mouth floor.
for(let s=0;s<=1.0001;s+=.05){const p=salivaPoint(s);assert.ok(p.every(Number.isFinite),'Route interpolation broke');}
const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<1e-12;
assert.ok(near(salivaPoint(0),salivaPath[0]),'The front does not start at the hilum');
assert.ok(near(salivaPoint(1),salivaPath.at(-1)),'The front does not end at the mouth floor');
const routeLength=salivaPath.reduce((n,p,i)=>i?n+Math.hypot(p[0]-salivaPath[i-1][0],p[1]-salivaPath[i-1][1],p[2]-salivaPath[i-1][2]):0,0);
console.log(JSON.stringify({parts:Object.fromEntries(ids.map(id=>[id,{id,concept:part(id).conceptId,vertices:part(id).vertexCount,triangles:part(id).indexCount/3}])),
  route:{points:salivaPath.length,totalLength:+routeLength.toFixed(4),
    segments:[['submandibular',0,1],['bridge-to-sublingual',1,2],['bridge-to-mouth-floor',2,3]]},
  pixels,clockSamples:3201,phases:[...phases],checkpoints,maxSurfaceOffset:+maxOffset.toFixed(6)},null,2));
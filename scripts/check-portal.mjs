import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {
  ILEAL_AT, ILEAL_VEIN, ILEUM, IVC, LIVER, PORTAL, PORTAL_END, PORTAL_KEY, RPV, RPV_AT, RHV, RHV_AT, SMV, SMV_AT, SPLEEN, SPLENIC, PORTAL_AT,
  ileumAnchor, liverAnchor, portalAnchor, portalConcepts, portalDrops, portalDropStarts, portalFrame,
  portalPath, portalPoint, portalView, spleenAnchor, splenicPath, startsPortal,
} from '../app/lesson/portalCirculation.ts';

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
const ids=[ILEUM,ILEAL_VEIN,SMV,SPLENIC,SPLEEN,PORTAL,RPV,RHV,...IVC,...LIVER];
const mesh=Object.fromEntries(ids.map(id=>[id,load(id)]));
const part=id=>atlas.parts.find(p=>p.id===id);
assert.equal(part(ILEUM).conceptId,'FMA14964','Ileum concept changed');
assert.equal(part(ILEAL_VEIN).conceptId,'FMA15405','Ileal vein concept changed');
assert.equal(part(SMV).conceptId,'FMA14332','Superior mesenteric vein concept changed');
assert.equal(part(SPLENIC).conceptId,'FMA14331','Splenic vein concept changed');
assert.equal(part(SPLEEN).conceptId,'FMA7196','Spleen concept changed');
assert.equal(part(PORTAL).conceptId,'FMA50735','Hepatic portal vein concept changed');
assert.equal(part(RPV).conceptId,'FMA15414','Right portal vein concept changed');
assert.equal(part(RHV).conceptId,'FMA14338','Right hepatic vein concept changed');
for(const id of IVC)assert.equal(part(id).conceptId,'FMA10951','Inferior vena cava concept changed');
for(const id of LIVER)assert.ok(['FMA13365','FMA15739','FMA15741','FMA15742','FMA15743','FMA15744','FMA15746'].includes(part(id).conceptId),`${id} is not a liver segment`);
assert.ok(startsPortal(ILEUM)&&startsPortal(SMV)&&startsPortal(PORTAL),'The portal lesson cannot start');
for(const id of ids)assert.ok(portalConcepts.has(part(id).conceptId),`${id} is not in the lesson concept set`);
assert.ok(!portalConcepts.has('FMA7202'),'The gallbladder is outside this lesson');

// Every route point must sit on the surface of the piece that carries it. The seams between pieces
// belong to both neighbours and are checked on both.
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
const carriers=[[ILEUM,0,0],[ILEAL_VEIN,1,1],[SMV,2,18],[PORTAL,19,28],[RPV,29,36],[RHV,37,47],[IVC[1],48,51]];
let maxOffset=0;
for(const [id,a,b] of carriers)for(let i=a;i<=b;i++){
  const d=distSurf(id,portalPath[i]);
  assert.ok(d<.0015,`Route point ${i} is ${d.toFixed(5)} from ${id}`);
  maxOffset=Math.max(maxOffset,d);
}
assert.equal(portalPath.length,52,'Route length changed');
for(const p of splenicPath){const d=distSurf(SPLENIC,p);assert.ok(d<.0015,`Splenic chain point is ${d.toFixed(5)} from the vein`);}
for(const p of portalDropStarts){const d=distSurf(ILEUM,p);assert.ok(d<.003,`Drop start is ${d.toFixed(5)} from the ileal wall`);}
// The route runs ileum → ileal vein → SMV → portal vein → right branch → right hepatic vein → IVC.
assert.ok(ILEAL_AT<SMV_AT&&SMV_AT<PORTAL_AT&&PORTAL_AT<RPV_AT&&RPV_AT<RHV_AT&&RHV_AT<.98,`Fractions out of order: ${ILEAL_AT},${SMV_AT},${PORTAL_AT},${RPV_AT},${RHV_AT}`);
assert.ok(ILEAL_AT>.005&&ILEAL_AT<.05,'The ileal vein leg is not at the start');
assert.ok(PORTAL_AT>.4&&PORTAL_AT<.6,'The portal vein does not begin near the middle of the route');
assert.ok(RHV_AT>.7&&RHV_AT<.85,'The hepatic vein does not begin late in the route');
// The route climbs from the ileum to the porta hepatis and ends above the start.
assert.ok(portalPoint(1)[1]-portalPoint(0)[1]>.2,'The route does not climb to the liver');
assert.ok(portalPoint(1)[1]>portalPoint(PORTAL_AT)[1],'The route ends below the porta hepatis');
assert.ok(portalPoint(RHV_AT)[1]>portalPoint(RPV_AT)[1],'The hepatic vein does not run upward');
// The splenic vein joins from the right side of the frame at the confluence.
assert.ok(splenicPath[0][0]-splenicPath.at(-1)[0]>.08,'The splenic chain does not come in from the spleen');
const conf=portalPoint(PORTAL_AT),lastSplenic=splenicPath.at(-1);
assert.ok(Math.hypot(lastSplenic[0]-conf[0],lastSplenic[1]-conf[1],lastSplenic[2]-conf[2])<.02,'The splenic chain does not end at the confluence');

// The four label anchors are original vertices of their own piece.
const nearest=(m,p)=>{const a=m.geometry.attributes.position.array;let d=1e9;for(let i=0;i<a.length;i+=3)d=Math.min(d,Math.hypot(a[i]-p[0],a[i+1]-p[1],a[i+2]-p[2]));return d;};
assert.ok(nearest(mesh[ILEUM],ileumAnchor)<1e-4,'Ileum anchor is not an original vertex');
assert.ok(nearest(mesh[SPLEEN],spleenAnchor)<1e-4,'Spleen anchor is not an original vertex');
assert.ok(nearest(mesh[PORTAL],portalAnchor)<1e-4,'Portal anchor is not an original vertex');
assert.ok(nearest(mesh[LIVER[0]],liverAnchor)<1e-4,'Liver anchor is not an original vertex');

// Camera projection: each anchor must land on screen with its own piece in front. The vessel copies
// are drawn above the gut, spleen and liver, so they win the pick at their own pixels.
const order={[ILEUM]:16,[SPLEEN]:16,[SMV]:20,[SPLENIC]:20,[PORTAL]:20,[RPV]:20,[RHV]:20,[IVC[0]]:20,[IVC[1]]:20};
for(const id of LIVER)order[id]=17;
const pixels={};
for(const [w,h] of [[1280,720],[375,812],[812,375]]){
  const f=portalView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=p=>{const v=new T.Vector3(...p).project(camera);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};
  const out={distance:+d.toFixed(4)};
  for(const [tag,anchor,own] of [['ileum',ileumAnchor,[ILEUM]],['spleen',spleenAnchor,[SPLEEN,SPLENIC]],['portal',portalAnchor,[PORTAL]],['liver',liverAnchor,LIVER]]){
    const [x,y]=project(anchor);
    assert.ok(x>0&&x<w&&y>0&&y<h,`Anchor ${tag} projects off screen at ${x},${y} in ${w}x${h}`);
    const offsets=[[0,0],[-2,0],[2,0],[0,2],[0,-2],[-2,-2],[2,2],[-2,2],[2,-2]];
    let hit=0;
    for(const [dx,dy] of offsets){
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
      const hits=ray.intersectObjects(ids.map(i=>mesh[i]),false);
      const top=hits.reduce((n,hit)=>n===''||order[hit.object.name]>order[n]?hit.object.name:n,'');
      if(own.includes(top))hit++;
    }    assert.ok(hit>=7,`Anchor ${tag} only shows ${own} at ${hit}/9 offsets in ${w}x${h}`);
    out[tag]=[x,y,hit];
  }
  for(const p of portalPath){
    const [x,y]=project(p);
    assert.ok(x>=0&&x<=w&&y>=0&&y<=h,`Route point ${p} projects to ${x},${y} in ${w}x${h}`);
  }
  pixels[`${w}x${h}`]=out;
}

// Timeline: 3,201 samples. The front advances through the gut, the splenic inflow rises and gives
// way, the sinusoid exchange peaks, the front fades, and the end state is clean.
const phases=new Set(),checkpoints=[];
let prev=portalFrame(0);
for(let i=0;i<=PORTAL_END*100;i++){
  const f=portalFrame(i/100);phases.add(f.phase);
  assert.ok(f.enter>=prev.enter-1e-9,'Absorption moved backwards');
  assert.ok(f.collect>=prev.collect-1e-9,'Collect leg moved backwards');
  assert.ok(f.join>=prev.join-1e-9,'Splenic join moved backwards');
  assert.ok(f.portal>=prev.portal-1e-9,'Portal leg moved backwards');
  assert.ok(f.process>=prev.process-1e-9,'Sinusoid leg moved backwards');
  assert.ok(f.drain>=prev.drain-1e-9,'Hepatic vein leg moved backwards');
  assert.ok(f.route>=prev.route-1e-9,'Route front moved backwards');
  assert.ok(f.trace<=prev.trace+1e-9,'Route front brightened after the end');
  if([0,2,5,8,10,13,15,18,20,23,24,26,28,29,32].includes(f.at))checkpoints.push({at:f.at,phase:f.phase,route:+f.route.toFixed(3),join:+f.join.toFixed(3),splenic:+f.splenic.toFixed(3),sinus:+f.sinus.toFixed(3)});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4,5]);
assert.ok(prev.ended&&!portalFrame(31.99).ended,'Ends exactly at the final frame');
assert.equal(portalFrame(2).route,0,'The front starts at the ileal wall');
assert.equal(portalFrame(2).enter,0,'Absorption has not begun at 2 s');
assert.ok(portalFrame(10).route<SMV_AT&&portalFrame(15).route>SMV_AT-.02,'The front is not on the SMV at 10–15 s');
assert.ok(portalFrame(15).splenic===0&&portalFrame(17).splenic>.2,'The splenic inflow does not start at 15 s');
assert.ok(portalFrame(20).route>PORTAL_AT&&portalFrame(20).route<RPV_AT,'The front is not in the portal vein at 20 s');
assert.ok(portalFrame(26).sinus>.8,'The sinusoid exchange has not peaked by 26 s');
assert.ok(portalFrame(28).route>=RHV_AT-.01,'The front has not reached the hepatic vein by 28 s');
assert.ok(portalFrame(28).splenic<.05,'The splenic inflow has not given way by 28 s');
assert.equal(portalFrame(32).route,1,'The front does not reach the vena cava');
assert.equal(portalFrame(32).trace,0,'The moving front fades at the natural end');
assert.equal(portalFrame(32).sinus,1,'The sinusoid exchange is not complete at the end');
console.log(JSON.stringify({parts:Object.fromEntries(ids.map(id=>[id,{id,concept:part(id).conceptId,vertices:part(id).vertexCount,triangles:part(id).indexCount/3}])),
  route:{points:portalPath.length,ileal:+ILEAL_AT.toFixed(4),smv:+SMV_AT.toFixed(4),portal:+PORTAL_AT.toFixed(4),rightPortal:+RPV_AT.toFixed(4),hepatic:+RHV_AT.toFixed(4),
    totalLength:+portalPath.reduce((n,p,i)=>i?n+Math.hypot(p[0]-portalPath[i-1][0],p[1]-portalPath[i-1][1],p[2]-portalPath[i-1][2]):0,0).toFixed(4)},
  pixels,clockSamples:3201,phases:[...phases],checkpoints,drops:portalDrops.length,maxSurfaceOffset:+maxOffset.toFixed(6)},null,2));

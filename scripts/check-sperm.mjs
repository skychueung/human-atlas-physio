import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {
  DUCT, DUCT_AT, EPIDIDYMIS, EPI_AT, MIX_AT, PROSTATE, SPERM_END, SPERM_KEY, TESTIS, URETHRA, VESICLE,
  spermAnchors, spermConcepts, spermDropStarts, spermFrame, spermPath, spermPoint, spermView, startsSperm,
  vesiclePath,
} from '../app/lesson/spermTransport.ts';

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
const ids=[TESTIS,EPIDIDYMIS,DUCT,VESICLE,PROSTATE,URETHRA];
const mesh=Object.fromEntries(ids.map(id=>[id,load(id)]));
const part=id=>atlas.parts.find(p=>p.id===id);
assert.equal(part(TESTIS).conceptId,'FMA7212','Left testis concept changed');
assert.equal(part(EPIDIDYMIS).conceptId,'FMA18257','Left epididymis concept changed');
assert.equal(part(DUCT).conceptId,'FMA19236','Left deferent duct concept changed');
assert.equal(part(VESICLE).conceptId,'FMA19388','Left seminal vesicle concept changed');
assert.equal(part(PROSTATE).conceptId,'FMA9600','Prostate concept changed');
assert.equal(part(URETHRA).conceptId,'FMA19667','Urethra concept changed');
assert.ok(startsSperm(TESTIS)&&!startsSperm(EPIDIDYMIS)&&!startsSperm(DUCT)&&!startsSperm(VESICLE)&&!startsSperm(PROSTATE)&&!startsSperm(URETHRA),'The lesson starts on the testis only');
for(const id of ids)assert.ok(spermConcepts.has(part(id).conceptId),`${id} is not in the lesson concept set`);
assert.ok(!spermConcepts.has('FMA19235'),'The right deferent duct is outside this lesson');

// Every route point must sit on the surface of the piece that carries it. The ejaculatory duct
// between the ampulla and the prostatic urethra has no atlas mesh, so it is checked inside the
// prostate gland instead.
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
const carriers=[[TESTIS,0,0],[EPIDIDYMIS,1,7],[DUCT,8,23],[URETHRA,26,39]];
let maxOffset=0;
for(const [id,a,b] of carriers)for(let i=a;i<=b;i++){
  const d=distSurf(id,spermPath[i]);
  assert.ok(d<.0015,`Route point ${i} is ${d.toFixed(5)} from ${id}`);
  maxOffset=Math.max(maxOffset,d);
}
assert.equal(spermPath.length,40,'Route length changed');
assert.ok(distSurf(URETHRA,spermPath[25])<.0015,'The urethral meeting point is off the urethra');
const pb=part(PROSTATE).bounds,mid=spermPath[24];
assert.ok(mid[0]>pb[0][0]&&mid[0]<pb[1][0]&&mid[1]>pb[0][1]&&mid[1]<pb[1][1]&&mid[2]>pb[0][2]&&mid[2]<pb[1][2],
  `The ejaculatory duct point is outside the prostate: ${mid}`);
for(const p of vesiclePath){const d=distSurf(VESICLE,p);assert.ok(d<.0015,`Seminal vesicle point is ${d.toFixed(5)} from the gland`);}
for(const p of spermDropStarts){const d=distSurf(TESTIS,p);assert.ok(d<.003,`Sperm drop start is ${d.toFixed(5)} from the testis`);}
// Fractions: epididymis first, the deferent duct most of the route, the urethral leg last.
assert.ok(EPI_AT<DUCT_AT&&DUCT_AT<MIX_AT&&MIX_AT<.9,`Fractions out of order: ${EPI_AT},${DUCT_AT},${MIX_AT}`);
assert.ok(EPI_AT>.02&&EPI_AT<.1,'The epididymis is not at the start of the route');
assert.ok(DUCT_AT>.55,'The deferent duct does not carry most of the route');
assert.ok(1-MIX_AT>.15,'The urethra is too short a leg');
// Direction: the duct rises from the scrotum over the pelvic brim, then comes down behind the
// bladder to the ampulla; the seminal vesicle joins from lateral; the urethra ends at the front.
assert.ok(spermPath[16][1]-spermPath[0][1]>.12,'The duct does not climb to the pelvic brim');
assert.ok(spermPath[16][1]>spermPath[23][1],'The ampulla is above the loop');
assert.ok(vesiclePath[0][0]-vesiclePath.at(-1)[0]>.025,'The seminal vesicle does not join from lateral');
const j=vesiclePath.at(-1),amp=spermPath[23];
assert.ok(Math.hypot(j[0]-amp[0],j[1]-amp[1],j[2]-amp[2])<.025,'The seminal vesicle does not end at the ampulla');
assert.ok(spermPath[39][1]<spermPath[0][1]&&spermPath[39][2]>.08,'The urethra does not end low and anterior');

// The five label anchors are original vertices of their own piece.
const nearest=(m,p)=>{const a=m.geometry.attributes.position.array;let d=1e9;for(let i=0;i<a.length;i+=3)d=Math.min(d,Math.hypot(a[i]-p[0],a[i+1]-p[1],a[i+2]-p[2]));return d;};
assert.ok(nearest(mesh[TESTIS],spermAnchors.testis)<1e-4,'Testis anchor is not an original vertex');
assert.ok(nearest(mesh[DUCT],spermAnchors.duct)<1e-4,'Deferent duct anchor is not an original vertex');
assert.ok(nearest(mesh[VESICLE],spermAnchors.vesicle)<1e-4,'Seminal vesicle anchor is not an original vertex');
assert.ok(nearest(mesh[PROSTATE],spermAnchors.prostate)<1e-4,'Prostate anchor is not an original vertex');
assert.ok(nearest(mesh[URETHRA],spermAnchors.urethra)<1e-4,'Urethra anchor is not an original vertex');

// Camera projection: each anchor must land on screen with its own piece in front. The copies are
// drawn with the orders below, so the highest order along the ray is what a visitor sees.
const order={[TESTIS]:17,[EPIDIDYMIS]:17,[VESICLE]:17,[PROSTATE]:17,[DUCT]:17,[URETHRA]:17};
const pixels={};
for(const [w,h] of [[1280,720],[375,812],[812,375]]){
  const f=spermView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=p=>{const v=new T.Vector3(...p).project(camera);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};
  const out={distance:+d.toFixed(4)};
  for(const [tag,anchor,own] of [['testis',spermAnchors.testis,[TESTIS]],['duct',spermAnchors.duct,[DUCT]],
    ['vesicle',spermAnchors.vesicle,[VESICLE]],['prostate',spermAnchors.prostate,[PROSTATE]],['urethra',spermAnchors.urethra,[URETHRA]]]){
    const [x,y]=project(anchor);
    assert.ok(x>0&&x<w&&y>0&&y<h,`Anchor ${tag} projects off screen at ${x},${y} in ${w}x${h}`);
    // The seminal vesicle and urethra are only a few pixels wide at this scale, so their probe ring
// uses one pixel instead of two; a 2 px ring would leave the silhouette for geometric reasons.
    // The seminal vesicle's own silhouette is 2-3 px thick, so its ring floor is 5/9.
    const thin=own[0]===VESICLE||own[0]===URETHRA;
    const step=thin?1:2,floor=own[0]===VESICLE?5:7;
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
  for(const p of spermPath){
    const [x,y]=project(p);
    assert.ok(x>=0&&x<=w&&y>=0&&y<=h,`Route point ${p} projects to ${x},${y} in ${w}x${h}`);
  }
  pixels[`${w}x${h}`]=out;
}

// Timeline: 3,201 samples. The sperm gather, the front runs through the tract, the vesicle feeds in,
// the gland secretes, the front fades, and the end state is clean.
const phases=new Set(),checkpoints=[];
let prev=spermFrame(0);
for(let i=0;i<=SPERM_END*100;i++){
  const f=spermFrame(i/100);phases.add(f.phase);
  assert.ok(f.produce>=prev.produce-1e-9,'Produce moved backwards');
  assert.ok(f.mature>=prev.mature-1e-9,'Maturation leg moved backwards');
  assert.ok(f.transport>=prev.transport-1e-9,'Transport leg moved backwards');
  assert.ok(f.secrete>=prev.secrete-1e-9,'Secretion leg moved backwards');
  assert.ok(f.expel>=prev.expel-1e-9,'Urethral leg moved backwards');
  assert.ok(f.route>=prev.route-1e-9,'Route front moved backwards');
  assert.ok(f.trace<=prev.trace+1e-9,'Route front brightened after the end');
  if([0,2,4,5,6,8,10,12,15,16,19,21,24,26,27,30,31,32].includes(f.at))checkpoints.push({at:f.at,phase:f.phase,route:+f.route.toFixed(3),vesicle:+f.vesicle.toFixed(3),prostatic:+f.prostatic.toFixed(3)});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4,5]);
assert.ok(prev.ended&&!spermFrame(31.99).ended,'Ends exactly at the final frame');
assert.equal(spermFrame(0).route,0,'The front starts at the testis pole');
assert.equal(spermFrame(4).produce,0,'Sperm have not left the wall at 4 s');
assert.ok(spermFrame(6).produce>.4&&spermFrame(6).produce<.6,'Sperm are not gathering at 6 s');
assert.equal(spermFrame(8).route,0,'The front has not entered the epididymis at 8 s');
assert.ok(spermFrame(10).route>0&&spermFrame(10).route<EPI_AT,'The front is not in the epididymis at 10 s');
assert.ok(spermFrame(12).route>=EPI_AT-.01,'The front has not reached the epididymis tail by 12 s');
assert.ok(spermFrame(16).route>EPI_AT&&spermFrame(16).route<DUCT_AT,'The front is not on the deferent duct at 16 s');
assert.ok(spermFrame(19).route>=DUCT_AT-.01,'The front has not reached the ampulla by 19 s');
assert.ok(spermFrame(19).vesicle===0&&spermFrame(20).vesicle>.1,'The seminal vesicle does not start at 19 s');
assert.ok(spermFrame(24).route>=MIX_AT-.01,'The front has not entered the urethra by 24 s');
assert.ok(spermFrame(26).prostatic>.9,'The prostatic secretion has not peaked by 26 s');
assert.equal(spermFrame(31).route,1,'The front does not reach the external orifice');
assert.equal(spermFrame(32).trace,0,'The moving front fades at the natural end');
assert.equal(spermFrame(32).vesicle,0,'The vesicle inflow lingers at the end');
assert.equal(spermFrame(32).prostatic,0,'The gland ink lingers at the end');
console.log(JSON.stringify({parts:Object.fromEntries(ids.map(id=>[id,{id,concept:part(id).conceptId,vertices:part(id).vertexCount,triangles:part(id).indexCount/3}])),
  route:{points:spermPath.length,epididymis:+EPI_AT.toFixed(4),duct:+DUCT_AT.toFixed(4),urethra:+MIX_AT.toFixed(4),
    totalLength:+spermPath.reduce((n,p,i)=>i?n+Math.hypot(p[0]-spermPath[i-1][0],p[1]-spermPath[i-1][1],p[2]-spermPath[i-1][2]):0,0).toFixed(4)},
  pixels,clockSamples:3201,phases:[...phases],checkpoints,drops:spermDropStarts.length,maxSurfaceOffset:+maxOffset.toFixed(6)},null,2));
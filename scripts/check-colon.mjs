import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {
  ASC, COLON_END, COLON_KEY, DESC_AT, DESC, ICJ, MASS_START, RECT, RECT_AT, TAENIA, TRANS, TRANS_AT,
  colonConcepts, colonFrame, colonPath, colonPoint, colonRadius, colonView, descAnchor, entryAnchor,
  radiusAt, rectAnchor, startsColon, transAnchor,
} from '../app/lesson/largeIntestine.ts';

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
const ids=[ICJ,ASC,TRANS,DESC,RECT,...TAENIA];
const mesh=Object.fromEntries(ids.map(id=>[id,load(id)]));
const part=id=>atlas.parts.find(p=>p.id===id);
assert.equal(part(ICJ).conceptId,'FMA11338','Ileocecal junction concept changed');
assert.equal(part(ASC).conceptId,'FMA14545','Ascending colon concept changed');
assert.equal(part(TRANS).conceptId,'FMA14546','Transverse colon concept changed');
assert.equal(part(DESC).conceptId,'FMA14547','Descending colon concept changed');
assert.equal(part(RECT).conceptId,'FMA14544','Rectum concept changed');
assert.equal(part(TAENIA[0]).conceptId,'FMA15044','Tenia libera concept changed');
assert.equal(part(TAENIA[1]).conceptId,'FMA15042','Tenia mesocolica concept changed');
assert.equal(part(TAENIA[2]).conceptId,'FMA15043','Tenia omentalis concept changed');
assert.ok(startsColon(ASC)&&startsColon(TRANS),'The colon cannot start the lesson');
for(const id of ids)assert.ok(colonConcepts.has(part(id).conceptId),`${id} is not in the lesson concept set`);
assert.ok(!colonConcepts.has('FMA21930'),'The anal sphincters are outside this lesson');

// Every route point must sit on the surface of the piece that carries it. The first point is on the
// ileocecal junction; the seams between pieces belong to both neighbours and are checked on both.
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
// Seams at 0 (ICJ→cecum), 13 (ascending→transverse), 30 (transverse→descending), 45 (descending→rectum).
const carriers=[[ICJ,0,0],[ASC,0,13],[TRANS,13,30],[DESC,30,45],[RECT,45,50]];
let maxOffset=0;
for(const [id,a,b] of carriers)for(let i=a;i<=b;i++){
  const d=distSurf(id,colonPath[i]);
  assert.ok(d<.0015,`Route point ${i} is ${d.toFixed(5)} from ${id}`);
  maxOffset=Math.max(maxOffset,d);
}
assert.equal(colonPath.length,51,'Route length changed');
assert.ok(TRANS_AT>.2&&TRANS_AT<.32,`Transverse start fraction is ${TRANS_AT}`);
assert.ok(DESC_AT>.5&&DESC_AT<.62,`Descending start fraction is ${DESC_AT}`);
assert.ok(RECT_AT>.88,`Rectum start fraction is ${RECT_AT}`);
assert.ok(MASS_START>TRANS_AT&&MASS_START<DESC_AT,'The mass movement does not start in the transverse colon');
// The route climbs the ascending colon, crosses, descends, and ends below the cecum.
const top=colonPath.reduce((n,p)=>p[1]>colonPath[n][1]?colonPath.indexOf(p):n,0);
assert.ok(colonPath[top][1]>1.12&&colonPoint(TRANS_AT)[1]>1.07,'The route does not reach the transverse colon');
assert.ok(colonPoint(.995)[1]<colonPoint(.05)[1]-.08,'The route does not descend to the rectum');
// The transverse leg lies in front of both vertical legs, and the descending leg returns to the
// left side of the frame.
assert.ok(colonPoint(.42)[2]>colonPoint(.1)[2]+.03,'The route does not cross in front of the ascending colon');
assert.ok(colonPoint(.42)[2]>colonPoint(.7)[2]+.02,'The route does not cross in front of the descending colon');
assert.ok(colonPoint(.75)[0]>colonPoint(.05)[0]+.1,'The descending leg does not return to the right side of the frame');

// The entry and the three label anchors are original vertices of their own piece.
const nearest=(m,p)=>{const a=m.geometry.attributes.position.array;let d=1e9;for(let i=0;i<a.length;i+=3)d=Math.min(d,Math.hypot(a[i]-p[0],a[i+1]-p[1],a[i+2]-p[2]));return d;};
assert.ok(nearest(mesh[ASC],entryAnchor)<1e-4,'Entry anchor is not an original vertex');
assert.ok(nearest(mesh[TRANS],transAnchor)<1e-4,'Transverse anchor is not an original vertex');
assert.ok(nearest(mesh[DESC],descAnchor)<1e-4,'Descending anchor is not an original vertex');
assert.ok(nearest(mesh[RECT],rectAnchor)<1e-4,'Rectum anchor is not an original vertex');
// Every radius sample is a plausible tube radius for the piece at that fraction.
for(const r of colonRadius)assert.ok(r.r>.005&&r.r<.016,`Radius ${r.r} at ${r.at} is outside the colon tube`);
assert.ok(Math.abs(radiusAt(0)-colonRadius[0].r)<1e-9&&Math.abs(radiusAt(1)-colonRadius.at(-1).r)<1e-9,'Radius interpolation does not clamp');

// Camera projection: each anchor must land on screen with its own piece in front. The teniae are
// drawn above the wall but under the pins, so they are in the order map.
const order={[ICJ]:20,[ASC]:20,[TRANS]:20,[DESC]:20,[RECT]:21,[TAENIA[0]]:19,[TAENIA[1]]:19,[TAENIA[2]]:19};
const pixels={};
for(const [w,h] of [[1280,720],[375,812],[812,375]]){
  const f=colonView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=p=>{const v=new T.Vector3(...p).project(camera);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};
  const out={distance:+d.toFixed(4)};
  for(const [tag,anchor,own] of [['entry',entryAnchor,[ASC]],['trans',transAnchor,[TRANS]],['desc',descAnchor,[DESC]],['rect',rectAnchor,[RECT]]]){
    const [x,y]=project(anchor);
    assert.ok(x>0&&x<w&&y>0&&y<h,`Anchor ${tag} projects off screen at ${x},${y} in ${w}x${h}`);
    const offsets=[[0,0],[-2,0],[2,0],[0,2],[0,-2],[-2,-2],[2,2],[-2,2],[2,-2]];
    let hit=0;
    for(const [dx,dy] of offsets){
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
      const hits=ray.intersectObjects(ids.map(i=>mesh[i]),false);
      const top=hits.reduce((n,hit)=>n===''||order[hit.object.name]>order[n]?hit.object.name:n,'');
      if(own.includes(top))hit++;
    }
    assert.ok(hit>=7,`Anchor ${tag} only shows ${own} at ${hit}/9 offsets in ${w}x${h}`);
    out[tag]=[x,y,hit];
  }
  // The whole route must stay inside the framed area in every viewport.
  for(const p of colonPath){
    const [x,y]=project(p);
    assert.ok(x>=0&&x<=w&&y>=0&&y<=h,`Route point ${p} projects to ${x},${y} in ${w}x${h}`);
  }
  pixels[`${w}x${h}`]=out;
}

// Timeline: 3,201 samples. The contents advance, the churn rises and falls, water is absorbed, the
// residue darkens, the mass movement sweeps to the rectum, and the end state is clean.
const phases=new Set(),checkpoints=[];
let prev=colonFrame(0);
for(let i=0;i<=COLON_END*100;i++){
  const f=colonFrame(i/100);phases.add(f.phase);
  assert.ok(f.slow>=prev.slow-1e-9,'Slow transit moved backwards');
  assert.ok(f.fast>=prev.fast-1e-9,'Mass movement moved backwards');
  assert.ok(f.route>=prev.route-1e-9,'Route front moved backwards');
  assert.ok(f.absorb>=prev.absorb-1e-9,'Absorption moved backwards');
  assert.ok(f.form>=prev.form-1e-9,'Residue darkened backwards');
  assert.ok(f.mass>=prev.mass-1e-9,'Mass movement moved backwards');
  assert.ok(f.fill>=prev.fill-1e-9,'Rectal fill moved backwards');
  assert.ok(f.trace<=prev.trace+1e-9,'Route front brightened after the end');
  if([0,4,8,12,16,20,24,28,30,32].includes(f.at))checkpoints.push({at:f.at,phase:f.phase,route:+f.route.toFixed(3),mix:+f.mix.toFixed(3),absorb:+f.absorb.toFixed(3),form:+f.form.toFixed(3),mass:+f.mass.toFixed(3),fill:+f.fill.toFixed(3)});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4]);
assert.ok(prev.ended&&!colonFrame(31.99).ended,'Ends exactly at the final frame');
assert.equal(colonFrame(2).route,.06,'The route starts at the ileocecal junction');
assert.equal(colonFrame(2).absorb,0,'Nothing is absorbed before the mixing stage');
assert.equal(colonFrame(6).mass,0,'The mass movement starts before the mixing stage');
assert.ok(colonFrame(13).route>TRANS_AT&&colonFrame(13).route<DESC_AT,'The contents are not in the transverse colon at 13 s');
assert.ok(colonFrame(9).mix>.3&&colonFrame(9).mix<1,'The haustral churn is not active at 9 s');
assert.ok(colonFrame(20.5).mix<1&&colonFrame(26).mix===0,'The churn has not given way to the mass movement by 26 s');
assert.equal(colonFrame(21).absorb,1,'Absorption is not complete by 21 s');
assert.ok(colonFrame(27).mass>.95,'The mass movement has not reached the rectum by 27 s');
assert.ok(colonFrame(27).route>.98,'The contents have not reached the rectum by 27 s');
assert.ok(colonFrame(28).fill>0&&colonFrame(28).fill<1,'The rectum is not filling at 28 s');
assert.equal(colonFrame(31).fill,1,'The rectum is not full at the natural end');
assert.equal(colonFrame(32).trace,0,'The moving front fades at the natural end');
console.log(JSON.stringify({parts:Object.fromEntries(ids.map(id=>[id,{id,concept:part(id).conceptId,vertices:part(id).vertexCount,triangles:part(id).indexCount/3}])),
  route:{points:colonPath.length,transverseFraction:+TRANS_AT.toFixed(4),descendingFraction:+DESC_AT.toFixed(4),rectumFraction:+RECT_AT.toFixed(4),massStartFraction:+MASS_START.toFixed(4),
    totalLength:+colonPath.reduce((n,p,i)=>i?n+Math.hypot(p[0]-colonPath[i-1][0],p[1]-colonPath[i-1][1],p[2]-colonPath[i-1][2]):0,0).toFixed(4)},
  pixels,clockSamples:3201,phases:[...phases],checkpoints,maxSurfaceOffset:+maxOffset.toFixed(6)},null,2));

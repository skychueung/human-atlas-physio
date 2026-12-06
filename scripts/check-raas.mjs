import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {
  ADRENAL, ang1Path, ang2Path, aldoPath, KIDNEY, LIVER_PARTS, LUNG_PARTS, PULM_ART, RAAS_END, RAAS_KEY,
  raasAnchors, raasConcepts, raasFrame, raasStages, raasView, reninPath, routeFade, startsRaas,
} from '../app/lesson/raas.ts';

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
const ids=[KIDNEY,ADRENAL,PULM_ART,...LIVER_PARTS,...LUNG_PARTS];
const mesh=Object.fromEntries(ids.map(id=>[id,load(id)]));
const part=id=>atlas.parts.find(p=>p.id===id);
assert.equal(part(KIDNEY).conceptId,'FMA7205','Left kidney concept changed');
assert.equal(part(ADRENAL).conceptId,'FMA15630','Left adrenal concept changed');
assert.equal(part(PULM_ART).conceptId,'FMA50872','Right pulmonary artery concept changed');
for(const id of LIVER_PARTS)assert.ok(part(id).name.includes('liver')||part(id).name.includes('Hepatovenous'),`${id} is not a liver piece`);
for(const id of LUNG_PARTS)assert.equal(part(id).system,'respiratory',`${id} is not a respiratory piece`);
assert.ok(startsRaas(KIDNEY)&&!startsRaas(ADRENAL)&&!startsRaas(PULM_ART)&&!startsRaas(LIVER_PARTS[0])&&!startsRaas(LUNG_PARTS[0]),'The lesson starts on the left kidney only');
for(const id of [KIDNEY,ADRENAL,PULM_ART])assert.ok(raasConcepts.has(part(id).conceptId),`${id} is not in the lesson concept set`);
assert.equal(RAAS_KEY,446,'The lesson key changed');
assert.equal(raasStages.length,6,'Stage count changed');
assert.equal(raasView.labels.length,4,'Label count changed');
assert.equal(raasView.labels[0].startPart,KIDNEY,'The start label is not the kidney');

// Surface distance and exact-vertex helpers.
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
const nearest=(m,p)=>{const a=m.geometry.attributes.position.array;let d=1e9;for(let i=0;i<a.length;i+=3)d=Math.min(d,Math.hypot(a[i]-p[0],a[i+1]-p[1],a[i+2]-p[2]));return d;};
const vertexOwner=(list,p)=>list.find(id=>nearest(mesh[id],p)<1e-4);

// The anchors: the kidney, adrenal and pulmonary-artery anchors are original vertices of their own
// mesh; the liver anchor is an original vertex of one of the nine liver pieces.
assert.ok(nearest(mesh[KIDNEY],raasAnchors.kidney)<1e-4,'Kidney anchor is not an original vertex');
assert.ok(nearest(mesh[ADRENAL],raasAnchors.adrenal)<1e-4,'Adrenal anchor is not an original vertex');
assert.ok(nearest(mesh[PULM_ART],raasAnchors.lung)<1e-4,'Lung anchor is not an original vertex of the pulmonary artery');
const liverOwner=vertexOwner([...LIVER_PARTS],raasAnchors.liver);
assert.ok(liverOwner,`Liver anchor is not an original vertex of any liver piece`);

// Routes: each starts on one station and ends on the next; the endpoints are original vertices of
// their carrier pieces and the two inner points are declared schematic bridges.
const routes=[
  ['renin',reninPath,KIDNEY,LIVER_PARTS],['ang1',ang1Path,LIVER_PARTS,[...LUNG_PARTS,PULM_ART]],
  ['ang2',ang2Path,[...LUNG_PARTS,PULM_ART],ADRENAL],['aldo',aldoPath,ADRENAL,KIDNEY],
];
const routeOut={};
for(const [tag,path,from,to] of routes){
  assert.equal(path.length,4,`${tag} route length changed`);
  const a=path[0],b=path.at(-1),fromList=Array.isArray(from)?from:[from],toList=Array.isArray(to)?to:[to];
  const da=Math.min(...fromList.map(id=>distSurf(id,a))),db=Math.min(...toList.map(id=>distSurf(id,b)));
  assert.ok(da<.0015,`${tag} does not start on its source (${da.toFixed(5)})`);
  assert.ok(db<.0015,`${tag} does not end on its target (${db.toFixed(5)})`);
  const length=path.reduce((n,p,i)=>i?n+Math.hypot(p[0]-path[i-1][0],p[1]-path[i-1][1],p[2]-path[i-1][2]):0,0);
  routeOut[tag]={points:path.length,totalLength:+length.toFixed(4),start:[a,da],end:[b,db],schematic:true};
}
// Direction: renin goes kidney → liver (leftward and forward), angiotensin I goes liver → lung
// (upward), angiotensin II goes lung → adrenal (downward), aldosterone goes adrenal → kidney
// (downward and lateral).
assert.ok(reninPath.at(-1)[0]<reninPath[0][0]-.05,'Renin does not travel from the kidney to the liver');
assert.ok(reninPath.at(-1)[2]>reninPath[0][2]+.03,'Renin does not travel forward to the liver');
assert.ok(ang1Path.at(-1)[1]>ang1Path[0][1]+.1,'Angiotensin I does not travel up to the lung');
assert.ok(ang2Path.at(-1)[1]<ang2Path[0][1]-.1,'Angiotensin II does not travel down to the adrenal');
assert.ok(aldoPath.at(-1)[1]<aldoPath[0][1]-.03,'Aldosterone does not travel down to the kidney');
assert.ok(aldoPath.at(-1)[0]>aldoPath[0][0]+.005,'Aldosterone does not reach the lateral kidney');

// Camera projection: each anchor must land on screen with its own piece in front among the
// selected meshes, at desktop, portrait and landscape sizes.
const pixels={};
for(const [w,h] of [[1280,720],[375,812],[812,375]]){
  const f=raasView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=p=>{const v=new T.Vector3(...p).project(camera);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};
  const out={distance:+d.toFixed(4)};
  for(const [tag,anchor,own,floor] of [['kidney',raasAnchors.kidney,[KIDNEY],7],['liver',raasAnchors.liver,[...LIVER_PARTS],7],
    ['lung',raasAnchors.lung,[...LUNG_PARTS,PULM_ART],5],['adrenal',raasAnchors.adrenal,[ADRENAL],7]]){
    const [x,y]=project(anchor);
    assert.ok(x>0&&x<w&&y>0&&y<h,`Anchor ${tag} projects off screen at ${x},${y} in ${w}x${h}`);
    const step=1;
    const offsets=[[0,0],[-step,0],[step,0],[0,step],[0,-step],[-step,-step],[step,step],[-step,step],[step,-step]];
    // The adrenal sits on the kidney's upper pole, so from the front the kidney can lie just in front
    // of the adrenal at a pixel. For the adrenal the label is correct as long as the adrenal is on
    // the ray with only the kidney before it; every other anchor must be the very first piece.
    const onOwn=top=>{
      if(!top.length)return false;
      if(own.includes(top[0]))return true;
      if(tag!=='adrenal')return false;
      const i=top.indexOf(ADRENAL);
      return i>0&&top.slice(0,i).every(n=>n===KIDNEY);
    };
    let hit=0,center=[];
    for(const [dx,dy] of offsets){
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
      const top=ray.intersectObjects(ids.map(i=>mesh[i]),false).slice(0,4).map(v=>v.object.name);
      if(dx===0&&dy===0)center=top;
      if(onOwn(top))hit++;
    }
    assert.ok(onOwn(center),`Anchor ${tag} centre is ${center.join(' > ')||'empty'} in ${w}x${h}`);
    assert.ok(hit>=floor,`Anchor ${tag} only shows ${own} at ${hit}/9 offsets in ${w}x${h}`);
    out[tag]=[x,y,hit];
  }
  for(const p of [...reninPath,...ang1Path,...ang2Path,...aldoPath]){
    const [x,y]=project(p);
    assert.ok(x>=0&&x<=w&&y>=0&&y<=h,`Route point ${p} projects to ${x},${y} in ${w}x${h}`);
  }
  pixels[`${w}x${h}`]=out;
}

// Timeline: 3,201 samples. Renin, angiotensin I, angiotensin II, aldosterone and sodium retention
// advance one after another; blood pressure follows retention; the moving ink fades at the end.
const phases=new Set(),checkpoints=[];
let prev=raasFrame(0);
for(let i=0;i<=RAAS_END*100;i++){
  const f=raasFrame(i/100);phases.add(f.phase);
  for(const k of ['renin','ang1','ang2','aldo','retain','bp'])assert.ok(f[k]>=prev[k]-1e-9,`${k} moved backwards`);
  assert.ok(f.trace<=prev.trace+1e-9,'Moving ink brightened after the end');
  if([0,2,4,6,9,12,14,17,20,23,26,29,30,31,32].includes(f.at))checkpoints.push({at:f.at,phase:f.phase,renin:+f.renin.toFixed(3),ang1:+f.ang1.toFixed(3),ang2:+f.ang2.toFixed(3),aldo:+f.aldo.toFixed(3),retain:+f.retain.toFixed(3),bp:+f.bp.toFixed(3)});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4,5]);
assert.ok(prev.ended&&!raasFrame(31.99).ended,'Ends exactly at the final frame');
assert.equal(raasFrame(4).renin,0,'Renin is released before 4 s');
assert.ok(Math.abs(raasFrame(6).renin-.4)<1e-9,'The renin front is not 2/5 of the way at 6 s');
assert.equal(raasFrame(9).renin,1,'Renin has not reached the liver by 9 s');
assert.equal(raasFrame(9).ang1,0,'Angiotensin I starts before renin arrives');
assert.ok(Math.abs(raasFrame(12).ang1-.6)<1e-9,'Angiotensin I is not 3/5 of the way at 12 s');
assert.equal(raasFrame(14).ang1,1,'Angiotensin I has not reached the lung by 14 s');
assert.equal(raasFrame(14).ang2,0,'Angiotensin II starts before angiotensin I arrives');
assert.ok(Math.abs(raasFrame(17).ang2-.5)<1e-9,'Angiotensin II is not half way at 17 s');
assert.equal(raasFrame(20).ang2,1,'Angiotensin II has not reached the adrenal by 20 s');
assert.equal(raasFrame(20).aldo,0,'Aldosterone starts before angiotensin II arrives');
assert.ok(Math.abs(raasFrame(23).aldo-.5)<1e-9,'Aldosterone is not half way at 23 s');
assert.equal(raasFrame(26).aldo,1,'Aldosterone has not reached the kidney by 26 s');
assert.equal(raasFrame(26).retain,0,'Retention starts before aldosterone arrives');
assert.ok(Math.abs(raasFrame(29).retain-.75)<1e-9,'Retention is not 3/4 of the way at 29 s');
assert.ok(Math.abs(raasFrame(29).bp-.8125)<1e-9,'Blood pressure is not 0.8125 at 29 s');
assert.equal(raasFrame(30).retain,1,'Retention is not complete by 30 s');
assert.equal(raasFrame(30).bp,1,'Blood pressure has not fully recovered by 30 s');
assert.ok(Math.abs(raasFrame(31).trace-.5)<1e-9,'Moving ink is not half faded at 31 s');
assert.equal(raasFrame(32).trace,0,'Moving ink remains at the natural end');
// Each route is fully visible while its front travels and gone two seconds after arrival, so each
// checkpoint shows exactly one station's colour.
assert.equal(routeFade(6,9),1,'The renin trail fades before it arrives');
assert.equal(routeFade(12,9),0,'The renin trail lingers at 12 s');
assert.equal(routeFade(17,14),0,'The angiotensin I trail lingers at 17 s');
assert.equal(routeFade(23,20),0,'The angiotensin II trail lingers at 23 s');
assert.equal(routeFade(29,26),0,'The aldosterone trail lingers at 29 s');
console.log(JSON.stringify({parts:Object.fromEntries(ids.map(id=>[id,{id,concept:part(id).conceptId,name:part(id).name,vertices:part(id).vertexCount,triangles:part(id).indexCount/3}])),
  anchors:{...raasAnchors,liverOwner},
  route:routeOut,pixels,clockSamples:3201,phases:[...phases],checkpoints},null,2));

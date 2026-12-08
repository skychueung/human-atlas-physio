import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {
  DUODENUM, KIDNEY, LIVER_PARTS, RIB, SKIN, VITD_END, VITD_KEY, caPath, calcidiolPath, calcitriolPath,
  d3Path, routeFade, startsVitd, vitdAnchors, vitdConcepts, vitdFrame, vitdStages, vitdView,
} from '../app/lesson/vitaminD.ts';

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
const ids=[SKIN,KIDNEY,DUODENUM,RIB,...LIVER_PARTS];
const mesh=Object.fromEntries(ids.map(id=>[id,load(id)]));
const part=id=>atlas.parts.find(p=>p.id===id);
assert.equal(part(SKIN).conceptId,'FMA7163','Skin concept changed');
assert.equal(part(KIDNEY).conceptId,'FMA7205','Left kidney concept changed');
assert.equal(part(DUODENUM).conceptId,'FMA7206','Duodenum concept changed');
assert.equal(part(RIB).conceptId,'FMA8256','Left seventh rib concept changed');
assert.ok(part(RIB).name.toLowerCase().includes('seventh rib'),'The rib is not the seventh rib');
for(const id of LIVER_PARTS)assert.ok(part(id).name.includes('liver')||part(id).name.includes('Hepatovenous'),`${id} is not a liver piece`);
assert.ok(startsVitd(SKIN)&&!startsVitd(KIDNEY)&&!startsVitd(DUODENUM)&&!startsVitd(RIB)&&!startsVitd(LIVER_PARTS[0]),'The lesson starts on the skin only');
for(const id of [SKIN,KIDNEY,DUODENUM,RIB])assert.ok(vitdConcepts.has(part(id).conceptId),`${id} is not in the lesson concept set`);
assert.equal(VITD_KEY,447,'The lesson key changed');
assert.equal(vitdStages.length,6,'Stage count changed');
assert.equal(vitdView.labels.length,5,'Label count changed');
assert.equal(vitdView.labels[0].startPart,SKIN,'The start label is not the skin');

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

// The anchors: the skin, duodenum and rib anchors are original vertices of their own meshes; the
// liver and kidney anchors are original vertices verified in the RAAS lesson.
assert.ok(nearest(mesh[SKIN],vitdAnchors.skin)<1e-4,'Skin anchor is not an original skin vertex');
assert.ok(nearest(mesh[KIDNEY],vitdAnchors.kidney)<1e-4,'Kidney anchor is not an original vertex');
assert.ok(nearest(mesh[DUODENUM],vitdAnchors.duodenum)<1e-4,'Duodenum anchor is not an original vertex');
assert.ok(nearest(mesh[RIB],vitdAnchors.rib)<1e-4,'Rib anchor is not an original vertex');
const liverOwner=vertexOwner([...LIVER_PARTS],vitdAnchors.liver);
assert.ok(liverOwner,`Liver anchor is not an original vertex of any liver piece`);

// Routes: each starts on one station and ends on the next; the endpoints are original vertices of
// their carrier pieces and the two inner points are declared schematic bridges.
const routes=[
  ['d3',d3Path,SKIN,LIVER_PARTS],['calcidiol',calcidiolPath,LIVER_PARTS,KIDNEY],
  ['calcitriol',calcitriolPath,KIDNEY,DUODENUM],['ca',caPath,DUODENUM,RIB],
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
// Direction: UVB/D3 goes from the skin down and inward to the liver; calcidiol goes liver → kidney
// (rightward, backward and down); calcitriol goes kidney → duodenum (leftward, forward and down);
// the absorbed calcium goes duodenum → rib (upward and rightward).
assert.ok(d3Path.at(-1)[0]<d3Path[0][0]-.02,'D3 does not travel left to the liver');
assert.ok(d3Path.at(-1)[1]<d3Path[0][1]-.05,'D3 does not travel down to the liver');
assert.ok(d3Path.at(-1)[2]<d3Path[0][2]-.02,'D3 does not travel inward to the liver');
assert.ok(calcidiolPath.at(-1)[0]>calcidiolPath[0][0]+.1,'Calcidiol does not travel right to the kidney');
assert.ok(calcidiolPath.at(-1)[1]<calcidiolPath[0][1]-.03,'Calcidiol does not travel down to the kidney');
assert.ok(calcidiolPath.at(-1)[2]<calcidiolPath[0][2]-.05,'Calcidiol does not travel back to the kidney');
assert.ok(calcitriolPath.at(-1)[0]<calcitriolPath[0][0]-.04,'Calcitriol does not travel left to the duodenum');
assert.ok(calcitriolPath.at(-1)[1]<calcitriolPath[0][1]-.02,'Calcitriol does not travel down to the duodenum');
assert.ok(calcitriolPath.at(-1)[2]>calcitriolPath[0][2]+.02,'Calcitriol does not travel forward to the duodenum');
assert.ok(caPath.at(-1)[0]>caPath[0][0]+.05,'Calcium does not travel right to the rib');
assert.ok(caPath.at(-1)[1]>caPath[0][1]+.08,'Calcium does not travel up to the rib');
assert.ok(caPath.at(-1)[2]>caPath[0][2]+.02,'Calcium does not travel to the rib surface');

// Camera projection: each anchor must land on screen with its own piece in front among the
// selected meshes, at desktop, portrait and landscape sizes. The skin is the translucent body shell:
// it is included for its own anchor but excluded from the occlusion set of the internal organs.
const pixels={};
const internal=ids.filter(id=>id!==SKIN).map(id=>mesh[id]),skinMesh=mesh[SKIN];
for(const [w,h] of [[1280,720],[375,812],[812,375]]){
  const f=vitdView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  const project=p=>{const v=new T.Vector3(...p).project(camera);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};
  const out={distance:+d.toFixed(4)};
  for(const [tag,anchor,own,floor,set] of [
    ['skin',vitdAnchors.skin,[SKIN],7,[skinMesh,...internal]],
    ['liver',vitdAnchors.liver,[...LIVER_PARTS],7,internal],
    ['kidney',vitdAnchors.kidney,[KIDNEY],7,internal],
    ['duodenum',vitdAnchors.duodenum,[DUODENUM],7,internal],
    ['rib',vitdAnchors.rib,[RIB],4,internal]]){
    const [x,y]=project(anchor);
    assert.ok(x>0&&x<w&&y>0&&y<h,`Anchor ${tag} projects off screen at ${x},${y} in ${w}x${h}`);
    const step=1;
    const offsets=[[0,0],[-step,0],[step,0],[0,step],[0,-step],[-step,-step],[step,step],[-step,step],[step,-step]];
    const onOwn=top=>top.length>0&&own.includes(top[0]);
    let hit=0,center=[];
    for(const [dx,dy] of offsets){
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
      const top=ray.intersectObjects(set,false).slice(0,4).map(v=>v.object.name);
      if(dx===0&&dy===0)center=top;
      if(onOwn(top))hit++;
    }
    assert.ok(onOwn(center),`Anchor ${tag} centre is ${center.join(' > ')||'empty'} in ${w}x${h}`);
    assert.ok(hit>=floor,`Anchor ${tag} only shows ${own} at ${hit}/9 offsets in ${w}x${h}`);
    out[tag]=[x,y,hit];
  }
  for(const p of [...d3Path,...calcidiolPath,...calcitriolPath,...caPath]){
    const [x,y]=project(p);
    assert.ok(x>=0&&x<=w&&y>=0&&y<=h,`Route point ${p} projects to ${x},${y} in ${w}x${h}`);
  }
  pixels[`${w}x${h}`]=out;
}

// Timeline: 3,201 samples. D3, calcidiol, calcitriol, intestinal calcium and bone mineralisation
// advance one after another; blood calcium follows absorption; the moving ink fades at the end.
const phases=new Set(),checkpoints=[];
let prev=vitdFrame(0);
for(let i=0;i<=VITD_END*100;i++){
  const f=vitdFrame(i/100);phases.add(f.phase);
  for(const k of ['d3','calcidiol','calcitriol','ca','bone','caBar'])assert.ok(f[k]>=prev[k]-1e-9,`${k} moved backwards`);
  assert.ok(f.trace<=prev.trace+1e-9,'Moving ink brightened after the end');
  if([0,2,4,6,9,12,14,17,20,23,26,29,30,31,32].includes(f.at))checkpoints.push({at:f.at,phase:f.phase,d3:+f.d3.toFixed(3),calcidiol:+f.calcidiol.toFixed(3),calcitriol:+f.calcitriol.toFixed(3),ca:+f.ca.toFixed(3),bone:+f.bone.toFixed(3),caBar:+f.caBar.toFixed(3),trace:+f.trace.toFixed(3)});
  prev=f;
}
assert.deepEqual([...phases],[0,1,2,3,4,5]);
assert.ok(prev.ended&&!vitdFrame(31.99).ended,'Ends exactly at the final frame');
assert.equal(vitdFrame(4).d3,0,'D3 is made before 4 s');
assert.ok(Math.abs(vitdFrame(6).d3-.4)<1e-9,'The D3 front is not 2/5 of the way at 6 s');
assert.ok(Math.abs(vitdFrame(6).uv-.4)<1e-9,'The UVB front is not 2/5 of the way at 6 s');
assert.equal(vitdFrame(9).d3,1,'D3 has not reached the liver by 9 s');
assert.equal(vitdFrame(9).calcidiol,0,'Calcidiol starts before D3 arrives');
assert.ok(Math.abs(vitdFrame(12).calcidiol-.6)<1e-9,'Calcidiol is not 3/5 of the way at 12 s');
assert.equal(vitdFrame(14).calcidiol,1,'Calcidiol has not reached the kidney by 14 s');
assert.equal(vitdFrame(14).calcitriol,0,'Calcitriol starts before calcidiol arrives');
assert.ok(Math.abs(vitdFrame(17).calcitriol-.5)<1e-9,'Calcitriol is not half way at 17 s');
assert.equal(vitdFrame(20).calcitriol,1,'Calcitriol has not reached the duodenum by 20 s');
assert.equal(vitdFrame(20).ca,0,'Calcium absorption starts before calcitriol arrives');
assert.ok(Math.abs(vitdFrame(23).ca-.5)<1e-9,'Calcium is not half way at 23 s');
assert.ok(Math.abs(vitdFrame(23).caBar-.625)<1e-9,'Blood calcium is not 0.625 at 23 s');
assert.equal(vitdFrame(26).ca,1,'Calcium absorption is not complete by 26 s');
assert.equal(vitdFrame(26).caBar,1,'Blood calcium has not recovered by 26 s');
assert.equal(vitdFrame(26).bone,0,'Mineralisation starts before absorption completes');
assert.ok(Math.abs(vitdFrame(29).bone-.75)<1e-9,'Mineralisation is not 3/4 of the way at 29 s');
assert.equal(vitdFrame(29).caBar,1,'Blood calcium fell during mineralisation');
assert.equal(vitdFrame(30).bone,1,'Mineralisation is not complete by 30 s');
assert.ok(Math.abs(vitdFrame(31).trace-.5)<1e-9,'Moving ink is not half faded at 31 s');
assert.equal(vitdFrame(32).trace,0,'Moving ink remains at the natural end');
// Each route is fully visible while its front travels and gone two seconds after arrival, so each
// checkpoint shows exactly one station's colour.
assert.equal(routeFade(6,9),1,'The D3 trail fades before it arrives');
assert.equal(routeFade(12,9),0,'The D3 trail lingers at 12 s');
assert.equal(routeFade(17,14),0,'The calcidiol trail lingers at 17 s');
assert.equal(routeFade(23,20),0,'The calcitriol trail lingers at 23 s');
assert.equal(routeFade(29,26),0,'The calcium trail lingers at 29 s');
console.log(JSON.stringify({parts:Object.fromEntries(ids.map(id=>[id,{id,concept:part(id).conceptId,name:part(id).name,vertices:part(id).vertexCount,triangles:part(id).indexCount/3}])),
  anchors:{...vitdAnchors,liverOwner},route:routeOut,pixels,clockSamples:3201,phases:[...phases],checkpoints},null,2));

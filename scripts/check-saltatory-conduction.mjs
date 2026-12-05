import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {FRONTAL_NERVE, SALTATORY_END, nerveContext, nerveEntry, nervePoint, nodes, saltatoryFrame, saltatoryView} from '../app/lesson/saltatoryConduction.ts';

const pub=new URL('../public/',import.meta.url),atlas=JSON.parse(readFileSync(new URL('models/atlas.json',pub)));
const chunks=new Map();
const meshes=[FRONTAL_NERVE,...nerveContext].map(id=>{
  const p=atlas.parts.find(v=>v.id===id),url=atlas.chunks[p.chunk].url;
  if(!chunks.has(url))chunks.set(url,readFileSync(new URL(url.slice(1),pub)));
  const b=chunks.get(url),g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(b.buffer,b.byteOffset+p.positions,p.vertexCount*3),3));
  g.setIndex(new T.BufferAttribute(new Uint32Array(b.buffer,b.byteOffset+p.indices,p.indexCount),1));
  const mesh=new T.Mesh(g);mesh.name=id;return mesh;
});
const geometry=meshes[0].geometry,pos=geometry.attributes.position,ix=geometry.index.array;
// Intersect original triangles with the plane z=constant. At the route center count both actual
// wall crossings on the horizontal line, and measure distance to each finite boundary segment.
function section(x,y,z){
  const left=[],right=[];let nearest=Infinity;
  for(let i=0;i<ix.length;i+=3){
    const cut=[];
    for(let j=0;j<3;j++){
      const a=ix[i+j],b=ix[i+(j+1)%3],za=pos.getZ(a),zb=pos.getZ(b);
      if((za>z)===(zb>z))continue;
      const t=(z-za)/(zb-za);
      cut.push([pos.getX(a)+t*(pos.getX(b)-pos.getX(a)),pos.getY(a)+t*(pos.getY(b)-pos.getY(a))]);
    }
    if(cut.length!==2)continue;
    const [[ax,ay],[bx,by]]=cut,dx=bx-ax,dy=by-ay,length=dx*dx+dy*dy;
    if(length<1e-20)continue;
    const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/length));nearest=Math.min(nearest,Math.hypot(x-ax-t*dx,y-ay-t*dy));
    if((ay>y)!==(by>y)){const hit=ax+(y-ay)*dx/dy;(hit<x?left:right).push(hit);}
  }
  const unique=values=>values.sort((a,b)=>a-b).filter((n,i,a)=>!i||n-a[i-1]>1e-8);
  assert.equal(unique(left).length,1,`Left wall at z=${z}`);assert.equal(unique(right).length,1,`Right wall at z=${z}`);
  return nearest;
}
let clearance=Infinity;
for(let i=0;i<=1000;i++){
  const u=i/1000,p=nervePoint(u);clearance=Math.min(clearance,section(...p));
  if(i)assert.ok(p[2]<nervePoint((i-1)/1000)[2],'Route must proceed from forehead to deep orbit');
}
assert.ok(clearance>.0001,'Centerline approaches the nerve surface');
const entryPixels={};
for(const [w,h] of [[1280,720],[375,812]]){
  const f=saltatoryView.focus,portrait=w<700&&h>w;
  const panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(f.portraitReserve,h*.48):0;
  const d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-panel-32)),camera=new T.PerspectiveCamera(34,w/h,.005,100);
  const target=new T.Vector3(...f.center);camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
  camera.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);camera.lookAt(target);camera.updateMatrixWorld();
  function project(p){const q=new T.Vector3(...p).project(camera);return [Math.round((q.x+1)*w/2),Math.round((1-q.y)*h/2)];}
  const [x,y]=project(nerveEntry);
  for(const [dx,dy] of [[0,0],[-2,0],[2,0],[0,2],[0,-2]]){
    const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/w-1,1-2*(y+dy)/h),camera);
    const first=ray.intersectObjects(meshes,false)[0];assert.equal(first?.object.name,FRONTAL_NERVE,'Wrong first mesh');
    if(!dx&&!dy)assert.ok(first.point.distanceTo(new T.Vector3(...nerveEntry))<.0003,'Entry away from visible surface');
  }
  entryPixels[`${w}x${h}`]={x,y,first:FRONTAL_NERVE,nodes:nodes.map(n=>project(nervePoint(n.u)))};
}
const activations=[],recoveries=[],phases=new Set(),lastReach=[0,0];let prev=saltatoryFrame(0);
for(let i=0;i<=SALTATORY_END*100;i++){
  const f=saltatoryFrame(i/100);phases.add(f.phase);
  assert.ok(f.states.filter(s=>s==='active').length<=1);
  f.states.forEach((s,j)=>{if(s===prev.states[j])return;if(s==='active')activations.push([nodes[j].name,f.at]);if(s==='rest')recoveries.push([nodes[j].name,f.at]);});
  for(const [j,band] of f.forward.entries()){
    assert.ok(band.reach>=lastReach[j] && band.reach<=1 && band.intensity>=0 && band.intensity<=1);
    if(band.reach>0 && band.reach<1){assert.ok(f.at>nodes[j].fires && f.at<nodes[j+1].fires);assert.equal(f.states[j+1],'rest');}
    if(f.at===nodes[j+1].fires){assert.equal(band.reach,1);assert.equal(f.states[j+1],'active');assert.equal(f.states[j],'recovering');}
    lastReach[j]=band.reach;
  }
  prev=f;
}
assert.deepEqual(activations,[['A',4],['B',11],['C',18]]);assert.deepEqual(recoveries.map(r=>r[0]),['A','B','C']);
assert.deepEqual([...phases],[0,1,2,3,4]);assert.deepEqual(prev.states,['rest','rest','rest']);assert.ok(prev.ended&&prev.forward.every(b=>b.intensity===0));
console.log(JSON.stringify({sections:1001,minInPlaneClearance:clearance,entryPixels,clockSamples:2801,activations,recoveries},null,2));

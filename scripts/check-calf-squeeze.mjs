// Verify the two tracer centers against the *deforming* original triangles, not just the rest mesh.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {calfRoute} from '../app/lesson/calfLandmarks.ts';
import {calfFrame, CALF_END, CALF_VEIN, squeezedVein, valves} from '../app/lesson/calfPump.ts';
const pub=new URL('../public/',import.meta.url), atlas=JSON.parse(readFileSync(new URL('models/atlas.json',pub)));
const p=atlas.parts.find(p=>p.id===CALF_VEIN), bytes=readFileSync(new URL(atlas.chunks[p.chunk].url.slice(1),pub));
const rest=new Float32Array(bytes.buffer,bytes.byteOffset+p.positions,p.vertexCount*3), pos=new T.Float32BufferAttribute(rest.slice(),3), displacement=new Float64Array(rest.length);
const lo=calfRoute(0)[1], span=calfRoute(1)[1]-lo;
for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),u=(y-lo)/span;
  if(u<=valves.foot||u>=valves.heart)continue;
  const v=squeezedVein(x,y,z,u,calfRoute(u));for(let j=0;j<3;j++)displacement[3*i+j]=Math.fround(v[j])-rest[3*i+j];
}
const g=new T.BufferGeometry();g.setAttribute('position',pos);g.setIndex(new T.BufferAttribute(new Uint32Array(bytes.buffer,bytes.byteOffset+p.indices,p.indexCount),1));
const mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide})), ray=new T.Raycaster();
const dir=new T.Vector3(.924,0,.383).normalize(), inv=dir.clone().negate(), diameters={};let minClearance=Infinity;
function widthAt(u,t){const center=new T.Vector3(...calfRoute(u));let width=0;
  for(const v of [dir,inv]){
    ray.set(center,v);const hits=ray.intersectObject(mesh,false),ds=[];for(const hit of hits)if(!ds.length || hit.distance-ds.at(-1)>1e-7)ds.push(hit.distance);
    assert.ok(ds.length%2===1 && ds[0]>0,`Tracer outside deformed lumen at ${t}s u=${u}; intersections ${ds}`);
    width+=ds[0];minClearance=Math.min(minClearance,ds[0]);
  }return width;
}
for(let k=0;k<=CALF_END*10;k++){
  const t=k/10,f=calfFrame(t);for(let j=0;j<rest.length;j++)pos.array[j]=rest[j]+f.empty*displacement[j];
  for(const u of [f.a,f.b])widthAt(u,t);
  if([0,17,CALF_END].includes(t))diameters[t]=widthAt(.5,t);
}
assert.ok(diameters[17]<.72*diameters[0] && Math.abs(diameters[CALF_END]-diameters[0])<1e-8);
console.log(`602 tracer-center checks inside deformed vein at 301 instants. Minimum tested ray clearance ${minClearance.toFixed(8)} atlas units. Mid-segment chord (rest / ejected / refilled): ${[0,17,CALF_END].map(t=>diameters[t].toFixed(8)).join(' / ')}.`);

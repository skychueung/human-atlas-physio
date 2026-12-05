import {readFileSync} from 'node:fs';
import * as T from 'three';
const atlas=JSON.parse(readFileSync('public/models/atlas.json','utf8'));
function load(id){
  const p=atlas.parts.find(v=>v.id===id),url=atlas.chunks[p.chunk].url;
  const b=readFileSync(new URL(url.slice(1),new URL('../public/',import.meta.url)));
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(b.buffer,b.byteOffset+p.positions,p.vertexCount*3),3));
  g.setIndex(new T.BufferAttribute(new Uint32Array(b.buffer,b.byteOffset+p.indices,p.indexCount),1));
  g.computeVertexNormals();g.computeBoundingBox();
  const m=new T.Mesh(g);m.name=id;m.material.side=T.DoubleSide;return {mesh:m,part:p};
}
const {mesh}=load('FJ2541');
const pos=mesh.geometry.attributes.position.array,nrm=mesh.geometry.attributes.normal.array,n=pos.length/3;
const bb=mesh.geometry.boundingBox;
const N=14;
for(let k=0;k<N;k++){
  const y0=bb.min.y+(bb.max.y-bb.min.y)*k/(N-1);
  let best=-9,bi=-1;
  for(let i=0;i<n;i++)if(Math.abs(pos[i*3+1]-y0)<0.0035&&Math.abs(pos[i*3])<0.003&&pos[i*3+2]>best){best=pos[i*3+2];bi=i;}
  if(bi<0){console.log(k,'none');continue;}
  const p=new T.Vector3(pos[bi*3],pos[bi*3+1],pos[bi*3+2]);
  const nn=new T.Vector3(nrm[bi*3],nrm[bi*3+1],nrm[bi*3+2]).normalize();
  // inward point 0.0016 along -normal, then check both directions
  const q=p.clone().addScaledVector(nn,-0.0016);
  const out=new T.Raycaster(q.clone(),nn,0,1).intersectObject(mesh,false).map(h=>+h.distance.toFixed(4));
  const inn=new T.Raycaster(q.clone(),nn.clone().negate(),0,1).intersectObject(mesh,false).map(h=>+h.distance.toFixed(4));
  console.log(k,'y',+p.y.toFixed(4),'p',[p.x,p.y,p.z].map(v=>+v.toFixed(4)),'n',nn.toArray().map(v=>+v.toFixed(2)),'out',out,'in',inn);
}

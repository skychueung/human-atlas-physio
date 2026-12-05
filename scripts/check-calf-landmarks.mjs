// Cross sections of original indexed triangles; no reliance on atlas bounding-box centers.
import * as T from 'three';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const pub=new URL('../public/',import.meta.url),atlas=JSON.parse(readFileSync(new URL('models/atlas.json',pub)));
function mesh(id){const p=atlas.parts.find(p=>p.id===id),b=readFileSync(new URL(atlas.chunks[p.chunk].url.slice(1),pub));const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(b.buffer,b.byteOffset+p.positions,p.vertexCount*3),3));g.setIndex(new T.BufferAttribute(new Uint32Array(b.buffer,b.byteOffset+p.indices,p.indexCount),1));const m=new T.Mesh(g,new T.MeshBasicMaterial());m.name=id;return m;}
const vein=mesh('FJ2118'),muscle=mesh('FJ1437M'), surfaces=[vein,muscle];
function sections(m,y) {
  const index=m.geometry.index.array,p=m.geometry.attributes.position.array,adj=new Map(),pts=new Map();
  const key=([x,z])=>Math.round(x*1e8)+','+Math.round(z*1e8);
  for(let i=0;i<index.length;i+=3){const cross=[];for(let j=0;j<3;j++){
    const a=index[i+j]*3,b=index[i+(j+1)%3]*3; if((p[a+1]>y)===(p[b+1]>y))continue;
    const t=(y-p[a+1])/(p[b+1]-p[a+1]); cross.push([p[a]+t*(p[b]-p[a]),p[a+2]+t*(p[b+2]-p[a+2])]);}
    if(cross.length!==2)continue;const [a,b]=cross.map(key);if(a===b)continue;for(const [k,v,n] of [[a,b,0],[b,a,1]]){if(!adj.has(k))adj.set(k,new Set());adj.get(k).add(v);pts.set(k,cross[n]);}
  }
  const seen=new Set(),out=[];for(const first of adj.keys()){if(seen.has(first))continue;let last=null,k=first;const poly=[];while(k&&!seen.has(k)){seen.add(k);poly.push(pts.get(k));const nbr=adj.get(k);if(nbr.size!==2)break;const next=[...nbr].find(n=>n!==last);last=k;k=next;}if(k!==first||poly.length<3)continue;
    let area=0,cx=0,cz=0;for(let j=0;j<poly.length;j++){const [x,z]=poly[j],[a,b]=poly[(j+1)%poly.length],c=x*b-a*z;area+=c;cx+=(x+a)*c;cz+=(z+b)*c;}
    out.push({poly,area:Math.abs(area/2),cx:cx/(3*area),cz:cz/(3*area)});
  }return out.sort((a,b)=>b.area-a.area);
}
function inside(x,z,poly){let yes=false,dist=Infinity;for(let i=0;i<poly.length;i++){const [a,b]=poly[i],[c,d]=poly[(i+1)%poly.length],dx=c-a,dz=d-b; if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes;const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));dist=Math.min(dist,Math.hypot(x-a-t*dx,z-b-t*dz));}return yes?dist:-dist;}
if(process.argv[2]==='--survey'){
 for(let y=.14;y<.35;y+=.01){const s=sections(vein,y),mu=sections(muscle,y);console.log(y.toFixed(3),s.map(v=>[v.cx,v.cz,Math.sqrt(v.area/Math.PI),Math.max(...mu.map(m=>inside(v.cx,v.cz,m.poly)))].map(x=>x.toFixed(4)).join(',')).join(' | '));}
}else if(process.argv[2]==='--centers'){
 const lo=Number(process.argv[3]),hi=Number(process.argv[4]),n=Number(process.argv[5]);let previous=null;for(let i=0;i<=n;i++){const y=lo+(hi-lo)*i/n,contours=sections(vein,y);const c=previous?contours.toSorted((a,b)=>Math.hypot(a.cx-previous.cx,a.cz-previous.cz)-Math.hypot(b.cx-previous.cx,b.cz-previous.cz))[0]:contours[0];previous=c;console.log(`[${c.cx.toFixed(8)}, ${c.cz.toFixed(8)}],`);}
}else{
 const {calfRoute,calfFocus:f,soleusAnchor,veinAnchor}=await import('../app/lesson/calfLandmarks.ts');let min=Infinity, muscleGap=0, maxContours=0;const lo=calfRoute(0)[1],hi=calfRoute(1)[1];
 for(let i=0;i<=1000;i++){const u=i/1000,[x,y,z]=calfRoute(u);assert.ok(Math.abs(y-(lo+(hi-lo)*u))<1e-10);const c=sections(vein,y),d=c.map(p=>inside(x,z,p.poly));assert.ok(d.filter(d=>d>0).length===1,`Route outside a unique venous lumen at ${u}`);min=Math.min(min,Math.max(...d));maxContours=Math.max(maxContours,c.length);if(i%20===0)muscleGap=Math.max(muscleGap,-Math.max(...sections(muscle,y).map(p=>inside(x,z,p.poly))));}
 assert.ok(min>.00015,'Insufficient center clearance');assert.ok(muscleGap<.018,'Too far from calf muscle');
 const va=sections(vein,veinAnchor[1]);assert.ok(va.some(p=>Math.abs(inside(veinAnchor[0],veinAnchor[2],p.poly))<.00005),'Vein anchor not on vein');
 for(const [w,h] of [[1280,720],[375,812]]){const reserve=w<700?Math.min(f.portraitReserve,h*.48):0,side=reserve?0:Math.min(394,w*.43)+16,d=Math.max(f.distance*h/(h-reserve),f.width*h/Math.max(140,w-side-32));const c=new T.PerspectiveCamera(34,w/h,.005,100),target=new T.Vector3(...f.center);c.setViewOffset(w,h,-side/2,reserve/2,w,h);c.position.copy(target).addScaledVector(new T.Vector3(...f.direction).normalize(),d);c.lookAt(target);c.updateMatrixWorld();const proj=p=>{const v=new T.Vector3(...p).project(c);return [Math.round((v.x+1)*w/2),Math.round((1-v.y)*h/2)];};const xy=proj(soleusAnchor),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*xy[0]/w-1,1-2*xy[1]/h),c);const h0=ray.intersectObjects(surfaces)[0];assert.equal(h0?.object.name,muscle.name,'Rounded pixel hit the wrong mesh');assert.ok(h0.point.distanceTo(new T.Vector3(...soleusAnchor))<.004,'Entry not on anterior-facing muscle surface for this view');const [foot,heart]=[.23,.73].map(u=>proj(calfRoute(u)));assert.ok(foot[1]-heart[1]>35);console.log(`${w}×${h}: muscle hit ${xy}, schematic foot/heart sites ${foot} / ${heart}; shown route ${proj(calfRoute(0))} to ${proj(calfRoute(1))}.`);}
 console.log(`1,001 route centers within one vein lumen; minimum in-plane wall clearance ${min.toFixed(7)} atlas units; max transverse distance from soleus ${muscleGap.toFixed(6)}; max vein contours per slice ${maxContours}.`);
}

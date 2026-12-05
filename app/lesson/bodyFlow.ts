import * as T from 'three';
import type {Atlas} from '../anatomy';
export type FlowPlay={at:number;running:boolean;started:boolean};
export function bodyFlow(scene:T.Scene,atlas:Atlas,bounds:T.Box3[]){
 const root=new T.Group();scene.add(root);root.visible=false;
 const map=new Map(atlas.parts.map((p,i)=>[p.id,bounds[i].getCenter(new T.Vector3())]));
 const pos=(id:string)=>map.get(id)!.clone();
 const liver=pos('FJ2816').lerp(pos('FJ2416'),.65);
 const paths:T.CatmullRomCurve3[]=[];
 const dots:{mesh:T.Mesh,path:number,offset:number,signal:boolean}[]=[];
 const gold=0xffac18,violet=0xa446ff;
 function track(points:T.Vector3[],signal:boolean,count:number){
  const index=paths.length,curve=new T.CatmullRomCurve3(points);paths.push(curve);
  const route=new T.Mesh(new T.TubeGeometry(curve,110,.00155,5,false),new T.MeshBasicMaterial({color:signal?violet:gold,transparent:true,opacity:.38,depthTest:false,depthWrite:false}));route.renderOrder=30;root.add(route);
  for(let i=0;i<count;i++){
   const mesh=new T.Mesh(signal?new T.OctahedronGeometry(.006):new T.SphereGeometry(.0048,9,6),new T.MeshBasicMaterial({color:signal?violet:gold,toneMapped:false,depthTest:false,depthWrite:false}));
   mesh.renderOrder=32;root.add(mesh);dots.push({mesh,path:index,offset:i/count,signal});
  }
  return route;
 }
 const via=(...ids:string[])=>ids.map(pos);
 const central=[liver,...via('FJ2416','FJ3441','FJ2424','FJ2423','FJ3019','FJ3020','FJ2425','FJ2422','FJ3413','FJ3411','FJ3427','FJ1932')];
 const leg=via('FJ3565','FJ3567','FJ2143','FJ1442');
 const routes=[track([...via('FJ2606','FJ3647','FJ1853'),liver],false,8),
 track([...via('FJ1895','FJ3641','FJ1853'),liver],true,5),
 track([...central,...leg],false,13),track([...central,...leg],true,8),
 track([...via('FJ1932','FJ3421','FJ3430','FJ1895')],false,3)];
 const rings=[liver,pos('FJ1442')].map((pt,i)=>{const ring=new T.Mesh(new T.RingGeometry(.032,.035,48),new T.MeshBasicMaterial({color:0x00846c,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide}));ring.position.copy(pt);ring.renderOrder=31;root.add(ring);return ring});
 function update(p:FlowPlay|null,cam:T.Camera){root.visible=!!p?.started;if(!p?.started)return;
 const t=p.at,stage=Math.min(3,Math.floor(t/8));const starts=[0,8,2,10,5],speed=[2.8,3.1,7.8,7.8,2.6];
 routes.forEach((r,i)=>{r.visible=t>=starts[i]});for(const d of dots){const i=d.path,age=t-starts[i];const q=age/speed[i]-d.offset;
 d.mesh.visible=q>=0&&!(stage===3&&(i===0||i===1)&&d.offset>.45);if(d.mesh.visible)paths[i].getPointAt(q%1,d.mesh.position);
 }rings.forEach((r,i)=>{r.visible=stage>=2;r.quaternion.copy(cam.quaternion);r.scale.setScalar((i?1.2:.85)*(1+.25*Math.sin(t*3)));r.material.opacity=.7+.18*Math.cos(t*3)});
 }
 return {update};
}

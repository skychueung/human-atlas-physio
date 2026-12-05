import * as T from 'three';
import type {Atlas} from '../anatomy';
import type {FlowPlay} from './bodyFlow';
export function renalFlow(scene:T.Scene,a:Atlas,b:T.Box3[]){
 const pos=(id:string)=>b[a.parts.findIndex(p=>p.id===id)].getCenter(new T.Vector3());
 const root=new T.Group();scene.add(root);root.visible=false;
 const paths=[['FJ1796','FJ3585','FJ3583','FJ3645','FJ2424','FJ2423','FJ3019','FJ3020','FJ2425','FJ2422','FJ3413','FJ3411','FJ3427','FJ1932'],['FJ1932','FJ3576','FJ3147'],['FJ1932','FJ3476','FJ3145'],['FJ3147','FJ3577','FJ3659'],['FJ3145','FJ3477','FJ3659']];
 const items=paths.map((ids,i)=>{const curve=new T.CatmullRomCurve3(ids.map(pos)),water=i>2,color=water?0x008fce:0x8441bd;
 const tube=new T.Mesh(new T.TubeGeometry(curve,80,.0018,5,false),new T.MeshBasicMaterial({color,transparent:true,opacity:.42,depthTest:false,depthWrite:false}));root.add(tube);tube.renderOrder=34;
 const beads=Array.from({length:water?3:5},()=>{const m=new T.Mesh(water?new T.SphereGeometry(.005,8,6):new T.OctahedronGeometry(.006),new T.MeshBasicMaterial({color,depthTest:false,depthWrite:false,toneMapped:false}));m.renderOrder=36;root.add(m);return m});return {curve,tube,beads}});
 return (p:FlowPlay|null)=>{root.visible=!!p?.started;if(!p?.started)return;items.forEach(({curve,tube,beads},i)=>{const age=p.at-[0,8,8,21,21][i],duration=[8,3,3,2.5,2.5][i];tube.visible=age>=0;beads.forEach((m,j)=>{const u=age/duration-j/beads.length;m.visible=u>=0;if(m.visible)curve.getPointAt(u%1,m.position)})})}
}

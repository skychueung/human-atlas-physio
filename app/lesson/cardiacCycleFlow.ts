import * as T from 'three';
import { heartSites as site, type CycleFrame } from './cardiacCycle';

export function createCardiacCycleFlow(scene:T.Scene) {
  const root=new T.Group(); root.visible=false; scene.add(root);
  const point=(p:[number,number,number])=>new T.Vector3(...p);
  const overlay={transparent:true,depthTest:false,depthWrite:false,toneMapped:false};
  const valveInk=new T.MeshBasicMaterial({...overlay,color:0x22564c,side:T.DoubleSide});
  const ring=new T.RingGeometry(.0043,.0054,32), bar=new T.BoxGeometry(.009,.0016,.0004);
  function valve(position:[number,number,number]) {
    const group=new T.Group(), rim=new T.Mesh(ring,valveInk), seal=new T.Mesh(bar,valveInk);
    rim.renderOrder=44;seal.renderOrder=44;group.add(rim,seal);group.position.copy(point(position));root.add(group);
    return {group,seal};
  }
  const mitral=valve(site.mitral), aortic=valve(site.aortic);
  const paths={
    in:new T.CatmullRomCurve3([point(site.atrium),point(site.mitral),new T.Vector3(.044,1.29,.022),point(site.ventricle)]),
    // Follow the LV outflow side. The intermediate points lie within sections of the ventricular cavity.
    out:new T.CatmullRomCurve3([point(site.ventricle),new T.Vector3(.031,1.287,.020),
      new T.Vector3(.021,1.299,.018),new T.Vector3(.021,1.313,.019),point(site.aortic),point(site.aorta)]),
  };
  const lineInk=new T.MeshBasicMaterial({...overlay,color:0x9d4b50,opacity:.76});
  function track(curve:T.CatmullRomCurve3) {
    const mesh=new T.Mesh(new T.TubeGeometry(curve,40,.00065,6,false),lineInk);
    mesh.renderOrder=40;root.add(mesh);return mesh;
  }
  const inflow=track(paths.in), outflow=track(paths.out);
  const blood=new T.MeshBasicMaterial({...overlay,color:0x922f41});
  const geometry=new T.SphereGeometry(.00245,14,10);
  const tracers=Array.from({length:3},()=>{
    const mesh=new T.Mesh(geometry,blood);mesh.renderOrder=46;root.add(mesh);return mesh;
  });
  function update(f:CycleFrame,camera:T.Camera) {
    root.visible=true;
    mitral.group.quaternion.copy(camera.quaternion);aortic.group.quaternion.copy(camera.quaternion);
    mitral.seal.visible=!f.mitral;aortic.seal.visible=!f.aortic;
    inflow.visible=f.mitral;outflow.visible=f.aortic;
    tracers.forEach((tracer,i)=>{
      tracer.visible=f.flow!=='closed';
      if(f.flow!=='closed') paths[f.flow].getPointAt((f.at/2.8+i/tracers.length)%1,tracer.position);
    });
  }
  return {update, hide:()=>{root.visible=false;}};
}

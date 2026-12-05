import * as T from 'three';
import {calfRoute, type CalfPoint} from './calfLandmarks';
import {ramp, squeezedVein, valves, type CalfFrame} from './calfPump';

// The original resting surface is left intact for picking. Build the local shape once;
// the shared lesson clock supplies the morph weight in either playback direction.
function surface(source:T.BufferGeometry, shape:(x:number,y:number,z:number)=>CalfPoint, color:number, opacity:number) {
  const g=source.clone(), rest=source.getAttribute('position'), target=new T.Float32BufferAttribute(new Float32Array(rest.count*3),3);
  for(let i=0;i<rest.count;i++) target.setXYZ(i,...shape(rest.getX(i),rest.getY(i),rest.getZ(i)));
  const normals=new T.BufferGeometry(); normals.setAttribute('position',target); normals.setIndex(source.getIndex()); normals.computeVertexNormals();
  g.morphAttributes.position=[target]; g.morphAttributes.normal=[normals.getAttribute('normal')]; g.computeBoundingSphere(); normals.dispose();
  return new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.68,transparent:true,opacity,depthWrite:false,depthTest:false}));
}
export function createCalfPumpFlow(scene:T.Scene, muscleSource:T.BufferGeometry, veinSource:T.BufferGeometry) {
  const root=new T.Group(), symbols=new T.Group(); root.name='left-calf-pump'; root.visible=false; scene.add(root); root.add(symbols);
  const lo=calfRoute(0)[1], span=calfRoute(1)[1]-lo;
  const bbox=muscleSource.boundingBox!, center=bbox.getCenter(new T.Vector3());
  const flex=(x:number,y:number,z:number):CalfPoint=>{
    const u=(y-lo)/span,w=ramp(-.3,.36,u)*(1-ramp(.61,1.3,u));
    return [center.x+(x-center.x)*(1+.17*w),y-.055*(y-(lo+.5*span))*w,center.z+(z-center.z)*(1+.19*w)];
  };
  const muscle=surface(muscleSource,flex,0xb5816a,.58);
  const vein=surface(veinSource,(x,y,z)=>{
    const u=(y-lo)/span; if(u<=valves.foot || u>=valves.heart) return [x,y,z];
    return squeezedVein(x,y,z,u,calfRoute(u));
  },0x548399,.94);
  muscle.renderOrder=20; vein.renderOrder=21; root.add(muscle,vein);
  const ink=(color:number)=>new T.MeshBasicMaterial({color,toneMapped:false,depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide});
  const aInk=ink(0x006293),bInk=ink(0xa34812),edge=ink(0xfffdf5),leafInk=ink(0x304f49);
  const disk=new T.CircleGeometry(1,28),diamond=new T.CircleGeometry(1,4),rod=new T.CylinderGeometry(1,1,1,10);
  function badge(geometry:T.BufferGeometry, outside:T.Material, inside:T.Material, innerSize:number) {
    const group=new T.Group(),border=new T.Mesh(geometry,outside),face=new T.Mesh(geometry,inside);
    border.renderOrder=33;face.renderOrder=34;face.scale.setScalar(innerSize);group.add(border,face);symbols.add(group);return group;
  }
  const a=badge(disk,edge,aInk,.77), b=badge(diamond,bInk,edge,.47);
  const gates=[valves.foot,valves.heart].map(u=>({center:new T.Vector3(...calfRoute(u)),
    tangent:new T.Vector3(...calfRoute(u+.005)).sub(new T.Vector3(...calfRoute(u-.005))).normalize(),
    leaves:[-1,1].map(()=>{const m=new T.Mesh(rod,leafInk);m.renderOrder=30;symbols.add(m);return m;})}));
  const view=new T.Vector3(), right=new T.Vector3(), base=new T.Vector3(), tip=new T.Vector3(), delta=new T.Vector3(), up=new T.Vector3(0,1,0);
  function drawBadge(mark:T.Group,u:number,px:number,camera:T.PerspectiveCamera,pixel:(p:T.Vector3)=>number) {
    mark.position.set(...calfRoute(u));mark.quaternion.copy(camera.quaternion);mark.scale.setScalar(px*pixel(mark.position));
  }
  return {
    hide(){root.visible=false;},
    soleusPosition(out:T.Vector3,p:CalfPoint,weight:number){out.set(...p).lerp(delta.set(...flex(...p)),weight);},
    update(f:CalfFrame,started:boolean,camera:T.PerspectiveCamera,height:number){
      root.visible=true; symbols.visible=started;
      muscle.morphTargetInfluences![0]=f.muscle;vein.morphTargetInfluences![0]=f.empty;
      if(!started)return;
      // Glyph sizes stay legible, even on a phone. Their *centers*, not their edges, are anatomical locations.
      const factor=2*Math.tan(T.MathUtils.degToRad(camera.fov/2))/Math.max(1,height);
      const pixel=(p:T.Vector3)=>-view.copy(p).applyMatrix4(camera.matrixWorldInverse).z*factor;
      drawBadge(a,f.a,5.7,camera,pixel);drawBadge(b,f.b,6.5,camera,pixel);
      gates.forEach(({center,tangent,leaves},i)=>{
        const open=i===0?f.footOpen:f.heartOpen, unit=pixel(center);
        right.crossVectors(tangent,view.subVectors(camera.position,center)).normalize();
        if(right.lengthSq()<.01)right.setFromMatrixColumn(camera.matrixWorld,0);
        for(let j=0;j<2;j++){
          const sign=j===0?-1:1,m=leaves[j];
          base.copy(center).addScaledVector(right,sign*7*unit).addScaledVector(tangent,-5*unit);
          tip.copy(center).addScaledVector(right,sign*6*open*unit).addScaledVector(tangent,3*unit);
          delta.subVectors(tip,base);m.position.copy(base).lerp(tip,.5);m.scale.set(unit*1.1,delta.length(),unit*1.1);m.quaternion.setFromUnitVectors(up,delta.normalize());
        }
      });
    },
    dispose(){root.removeFromParent();muscle.geometry.dispose();vein.geometry.dispose();muscle.material.dispose();vein.material.dispose();
      for(const g of [disk,diamond,rod])g.dispose();for(const m of [aInk,bInk,edge,leafInk])m.dispose();},
  };
}

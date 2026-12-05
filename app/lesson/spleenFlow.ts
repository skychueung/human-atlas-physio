import * as T from 'three';
import {SPLEEN, spleenAxis, spleenPlaneNormal, spleenPoint, spleenSpan, spleenTangent, splenicArtery, splenicVein, type SpleenFrame} from './spleenFilter';

// A translucent copy of the original spleen plus one schematic red-pulp section drawn inside it.
export function createSpleenFlow(scene:T.Scene,source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group();root.name='spleen-blood-filter';root.visible=false;scene.add(root);
  const tissue=(color:number,opacity:number)=>new T.MeshStandardMaterial({color,opacity,transparent:true,depthWrite:false,roughness:.74,side:T.DoubleSide});
  const trunk=tissue(0x8c9f7c,.9), vessel=tissue(0xa05c52,.62);
  const spleenMesh=new T.Mesh(source(SPLEEN),trunk);spleenMesh.name=SPLEEN;spleenMesh.renderOrder=18;root.add(spleenMesh);
  for(const id of [splenicArtery,splenicVein]){const m=new T.Mesh(source(id),vessel);m.name=id;m.renderOrder=16;root.add(m);}
  const ink=(color:number,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const pulpMat=ink(0xd9a79a,.95), cordMat=ink(0xb98c74), sinusMat=ink(0x6f86a8,.95);
  const capsuleMat=ink(0x2f5d4f), agedMat=ink(0x6a2f52), macroMat=ink(0x6b4a86), ironMat=ink(0x8a6a1f);
  const healthyMat=ink(0xb4433c), idleMat=ink(0x7d938a);
  const axis=new T.Vector3(...spleenAxis).normalize(), tangent=new T.Vector3(...spleenTangent).normalize(), normal=new T.Vector3(...spleenPlaneNormal).normalize();
  const basis=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(axis,tangent,normal));
  const box=new T.BoxGeometry(1,1,1), sphere=new T.SphereGeometry(1,16,12);
  const section=new T.Group();root.add(section);
  const site=(s:number,t=0)=>new T.Vector3(...spleenPoint(s,t));
  function slab(part:T.Mesh,center:T.Vector3,length:number,width:number,thick:number,order=40){
    part.position.copy(center);part.quaternion.copy(basis);part.scale.set(length,width,thick);part.renderOrder=order;section.add(part);
  }
  const span=spleenSpan.sinus-spleenSpan.capsule;
  // The cut face: red pulp from capsule to sinus wall, then the venous sinus band.
  const pulp=new T.Mesh(box,pulpMat);slab(pulp,site((spleenSpan.capsule+spleenSpan.sinusWall)/2),spleenSpan.sinusWall-spleenSpan.capsule,.008,.0005,38);
  const sinus=new T.Mesh(box,sinusMat);slab(sinus,site((spleenSpan.sinusWall+spleenSpan.sinus)/2),spleenSpan.sinus-spleenSpan.sinusWall,.008,.0006,38);
  const cord=new T.Mesh(box,cordMat);slab(cord,site(spleenSpan.cord),.0006,.008,.0008,40);
  const capsule=new T.Mesh(box,capsuleMat);slab(capsule,site(spleenSpan.capsule),.0007,.0084,.0009,40);
  const macro=new T.Mesh(sphere,macroMat);macro.position.copy(site(spleenSpan.cord,.0032));macro.scale.setScalar(.0012);macro.renderOrder=42;section.add(macro);
  const aged=new T.Mesh(sphere,agedMat);aged.scale.setScalar(.0013);aged.renderOrder=44;section.add(aged);
  const healthy=new T.Mesh(sphere,healthyMat);healthy.scale.setScalar(.0011);healthy.renderOrder=44;section.add(healthy);
  const efflux=new T.Mesh(sphere,healthyMat);efflux.scale.setScalar(.001);efflux.renderOrder=44;section.add(efflux);
  const iron=new T.Mesh(sphere,ironMat);iron.scale.setScalar(.0011);iron.renderOrder=44;section.add(iron);
  return {
    hide(){root.visible=false;},
    update(f:SpleenFrame,started:boolean){
      root.visible=true;trunk.opacity=started?.42:.9;section.visible=started;
      if(!started)return;
      // Aged cell: capsule → cord on the macrophage side, held, then shrinks as it is broken down.
      aged.visible=f.at>=3&&f.at<16;
      if(aged.visible){aged.position.copy(site(f.aged,.0032));aged.scale.setScalar(.0013*(1-.45*(f.broken??0)));}
      // Healthy cell: capsule → venous sinus on the opposite side, then a second cell leaves the sinus.
      healthy.visible=f.at>=6&&f.at<21;
      if(healthy.visible)healthy.position.copy(site(f.healthy,-.003));
      efflux.visible=f.efflux>0;
      if(efflux.visible){efflux.position.copy(site(spleenSpan.sinus-.0015,-.003+.0048*f.efflux));efflux.scale.setScalar(.001);}
      iron.visible=f.iron>0;
      if(iron.visible){iron.position.copy(site(spleenSpan.cord+(spleenSpan.sinusWall-spleenSpan.cord)*f.iron,.0012));iron.scale.setScalar(.0011*(1-.3*f.iron));}
      macro.material=f.macrophage?macroMat:idleMat;
      macro.scale.setScalar(f.hold?.0016:.0012);
    },
    dispose(){
      root.removeFromParent();
      for(const m of [trunk,vessel,pulpMat,cordMat,sinusMat,capsuleMat,agedMat,macroMat,ironMat,healthyMat,idleMat])m.dispose();
      for(const g of [box,sphere])g.dispose();
    },
  };
}

import * as T from 'three';
import {STOMACH, gastricAxis, gastricPlaneNormal, gastricPoint, gastricSpan, gastricTangent, type GastricFrame} from './gastricAcid';

// A translucent copy of the original stomach plus one schematic wall section drawn over it.
export function createGastricFlow(scene:T.Scene,source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group();root.name='gastric-acid-secretion';root.visible=false;scene.add(root);
  const tissue=(color:number,opacity:number)=>new T.MeshStandardMaterial({color,opacity,transparent:true,depthWrite:false,roughness:.74,side:T.DoubleSide});
  const trunk=tissue(0xb9986d,.92);
  const stomach=new T.Mesh(source(STOMACH),trunk);stomach.name=STOMACH;stomach.renderOrder=18;root.add(stomach);
  const ink=(color:number,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const cellMat=ink(0xf6ecd8,.42), membraneMat=ink(0x2f5d4f), idleMat=ink(0x7d938a), pumpMat=ink(0x6b4a86), exchangeMat=ink(0x237a5c);
  const protonMat=ink(0x9c2f1f), hco3Mat=ink(0x1f6f8b), co2Mat=ink(0x4a4f58), chlorideMat=ink(0x8a6a1f);
  const axis=new T.Vector3(...gastricAxis).normalize(), tangent=new T.Vector3(...gastricTangent).normalize(), normal=new T.Vector3(...gastricPlaneNormal).normalize();
  const basis=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(axis,tangent,normal));
  const box=new T.BoxGeometry(1,1,1), sphere=new T.SphereGeometry(1,16,12), torus=new T.TorusGeometry(1,.36,8,22);
  const section=new T.Group();root.add(section);
  const site=(s:number,t=0)=>new T.Vector3(...gastricPoint(s,t));
  function slab(part:T.Mesh,center:T.Vector3,length:number,width:number,thick:number,order=40){
    part.position.copy(center);part.quaternion.copy(basis);part.scale.set(length,width,thick);part.renderOrder=order;section.add(part);
  }
  const cell=new T.Mesh(box,cellMat);slab(cell,site((gastricSpan.apical+gastricSpan.basal)/2),gastricSpan.basal-gastricSpan.apical,.0046,.00035,38);
  const apical=new T.Mesh(box,membraneMat),basal=new T.Mesh(box,membraneMat);
  slab(apical,site(gastricSpan.apical),.00018,.0048,.0005);slab(basal,site(gastricSpan.basal),.00018,.0048,.0005);
  function pair(at:T.Vector3,material:T.Material,offset:number){
    const g=new T.Group();g.position.copy(at);g.quaternion.copy(basis);
    for(const side of [-1,1]){const block=new T.Mesh(box,material);block.position.set(0,side*offset,.00018);block.scale.set(.0005,.00036,.0005);block.renderOrder=42;g.add(block);}
    section.add(g);return g;
  }
  const pump=pair(site(gastricSpan.apical),idleMat,.0009), exchange=pair(site(gastricSpan.basal),idleMat,.0009);
  const pumpRing=new T.Mesh(torus,idleMat);pumpRing.position.copy(site(gastricSpan.apical)).addScaledVector(tangent,-.0017);pumpRing.scale.setScalar(.00062);pumpRing.renderOrder=42;section.add(pumpRing);
  const proton=new T.Mesh(sphere,protonMat);proton.scale.setScalar(.0007);proton.renderOrder=44;section.add(proton);
  const bicarbonate=new T.Mesh(sphere,hco3Mat);bicarbonate.scale.setScalar(.00064);bicarbonate.renderOrder=44;section.add(bicarbonate);
  const carbonDioxide=new T.Mesh(sphere,co2Mat);carbonDioxide.scale.setScalar(.00058);carbonDioxide.renderOrder=44;section.add(carbonDioxide);
  const chloride=new T.Mesh(sphere,chlorideMat);chloride.scale.setScalar(.00052);chloride.renderOrder=44;section.add(chloride);
  function setActive(group:T.Group,on:boolean,active:T.Material){
    group.children.forEach(n=>{(n as T.Mesh).material=on?active:idleMat;});
  }
  return {
    hide(){root.visible=false;},
    update(f:GastricFrame,started:boolean){
      root.visible=true;trunk.opacity=started?.62:.92;section.visible=started;
      if(!started)return;
      const t=.0011, along=(fraction:number)=>gastricSpan.lumen+(gastricSpan.blood-gastricSpan.lumen)*fraction;
      carbonDioxide.visible=f.co2!==null;
      if(f.co2!==null)carbonDioxide.position.copy(site(gastricSpan.blood+(gastricSpan.cytosol-gastricSpan.blood)*f.co2,t));
      proton.visible=f.h!==null;
      if(f.h!==null)proton.position.copy(site(along(f.h),t));
      bicarbonate.visible=f.hco3!==null;
      if(f.hco3!==null)bicarbonate.position.copy(site(along(f.hco3),-t));
      chloride.visible=f.cl!==null;
      if(f.cl!==null)chloride.position.copy(site(along(f.cl),-t));
      setActive(pump,f.pumpOn,pumpMat);setActive(exchange,f.exchangerOn,exchangeMat);
      pumpRing.material=f.pumpOn?pumpMat:idleMat;pumpRing.scale.setScalar(f.pumpOn?.00048:.00042);
    },
    dispose(){
      root.removeFromParent();
      for(const m of [trunk,cellMat,membraneMat,idleMat,pumpMat,exchangeMat,protonMat,hco3Mat,co2Mat,chlorideMat])m.dispose();
      for(const g of [box,sphere,torus])g.dispose();
    },
  };
}

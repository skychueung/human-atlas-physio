import * as T from 'three';
import {JEJUNUM, jejunalContext, jejunalSection, jejunalSpan, jejunalTangent, sectionPoint, type JejunalFrame} from './jejunalGlucose';

// Translucent copies of the original pieces plus one schematic wall section drawn over them.
export function createJejunalFlow(scene:T.Scene,source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group();root.name='jejunal-glucose-absorption';root.visible=false;scene.add(root);
  const tissue=(color:number,opacity:number)=>new T.MeshStandardMaterial({color,opacity,transparent:true,depthWrite:false,roughness:.74,side:T.DoubleSide});
  const trunk=tissue(0xb9986d,.92), branch=tissue(0xb0a589,.52);
  for(const id of [JEJUNUM,...jejunalContext]){
    const mesh=new T.Mesh(source(id),id===JEJUNUM?trunk:branch);
    mesh.name=id;mesh.renderOrder=id===JEJUNUM?18:16;root.add(mesh);
  }
  const ink=(color:number,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const cellMat=ink(0xf6ecd8,.42), membraneMat=ink(0x2f5d4f), idleMat=ink(0x7d938a), sgltMat=ink(0x237a5c), glutMat=ink(0x9a5a1c), pumpMat=ink(0x6b4a86,1), glucoseMat=ink(0xa05a10), sodiumMat=ink(0x1f6f8b);
  const axis=new T.Vector3(...jejunalSection.axis).normalize(), tangent=new T.Vector3(...jejunalTangent).normalize();
  const normal=new T.Vector3().crossVectors(axis,tangent).normalize();
  const basis=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(axis,tangent,normal));
  const box=new T.BoxGeometry(1,1,1), sphere=new T.SphereGeometry(1,16,12), torus=new T.TorusGeometry(1,.36,8,22);
  const section=new T.Group();root.add(section);
  const site=(s:number)=>new T.Vector3(...sectionPoint(s));
  function slab(part:T.Mesh,center:T.Vector3,length:number,width:number,thick:number){
    part.position.copy(center);part.quaternion.copy(basis);part.scale.set(length,width,thick);part.renderOrder=40;section.add(part);
  }
  const cell=new T.Mesh(box,cellMat);slab(cell,site(jejunalSpan.cytosol),jejunalSpan.basal-jejunalSpan.brush,.0026,.00035);cell.renderOrder=38;
  const apical=new T.Mesh(box,membraneMat),basal=new T.Mesh(box,membraneMat);
  slab(apical,site(jejunalSpan.brush),.00018,.0028,.0005);slab(basal,site(jejunalSpan.basal),.00018,.0028,.0005);
  function pair(at:T.Vector3,material:T.Material,offset:number){
    const g=new T.Group();g.position.copy(at);g.quaternion.copy(basis);
    for(const side of [-1,1]){const block=new T.Mesh(box,material);block.position.set(0,side*offset,.00018);block.scale.set(.00034,.00026,.00042);block.renderOrder=42;g.add(block);}
    section.add(g);return g;
  }
  const sglt=pair(site(jejunalSpan.brush),idleMat,.0006),glut=pair(site(jejunalSpan.basal).add(new T.Vector3().copy(tangent).multiplyScalar(.0009)),idleMat,.0006);
  const pump=new T.Mesh(torus,idleMat);pump.position.copy(site(jejunalSpan.basal)).addScaledVector(tangent,-.0011);pump.scale.setScalar(.0005);pump.renderOrder=42;section.add(pump);
  const glucose=new T.Mesh(sphere,glucoseMat);glucose.scale.setScalar(.00058);glucose.renderOrder=44;section.add(glucose);
  const sodium=new T.Mesh(sphere,sodiumMat);sodium.scale.setScalar(.0004);sodium.renderOrder=44;section.add(sodium);
  function setActive(group:T.Group,on:boolean,active:T.Material){
    group.children.forEach(n=>{(n as T.Mesh).material=on?active:idleMat;});
  }
  return {
    hide(){root.visible=false;},
    update(f:JejunalFrame,started:boolean){
      root.visible=true;trunk.opacity=started?.62:.92;section.visible=started;
      if(!started)return;
      glucose.position.copy(site(f.glucose));
      if(f.enter!==null){
        sodium.visible=true;sodium.position.copy(site(f.glucose)).addScaledVector(tangent,.00062);
      }else if(f.pumping!==null){
        sodium.visible=true;sodium.position.copy(site(jejunalSpan.basal)).addScaledVector(axis,-.00055+.0013*f.pumping).addScaledVector(tangent,-.0011);
      }else sodium.visible=false;
      setActive(sglt,f.sglt1,sgltMat);setActive(glut,f.glut2,glutMat);
      pump.material=f.pumping!==null?pumpMat:idleMat;
      pump.scale.setScalar(f.pumping!==null?.00058:.0005);
    },
    dispose(){
      root.removeFromParent();
      for(const m of [trunk,branch,cellMat,membraneMat,idleMat,sgltMat,glutMat,pumpMat,glucoseMat,sodiumMat])m.dispose();
      for(const g of [box,sphere,torus])g.dispose();
    },
  };
}
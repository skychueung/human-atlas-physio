import * as T from 'three';
import {BLADDER, KIDNEY, URETER, ureterPath, ureterPoint, type UreterFrame} from './ureteralPeristalsis';

// A translucent copy of the ureter with its kidney and bladder context, plus a schematic bolus,
// a contraction ring and the oblique entry valve.
export function createUreterFlow(scene:T.Scene,source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group();root.name='ureter-peristalsis';root.visible=false;scene.add(root);
  const tissue=new T.MeshStandardMaterial({color:0xb47961,opacity:.9,transparent:true,depthWrite:false,roughness:.7,side:T.DoubleSide});
  const context=new T.MeshStandardMaterial({color:0xb47961,opacity:.35,transparent:true,depthWrite:false,roughness:.8,side:T.DoubleSide});
  const ureter=new T.Mesh(source(URETER),tissue);ureter.name=URETER;ureter.renderOrder=18;root.add(ureter);
  for(const id of [KIDNEY,BLADDER]){const m=new T.Mesh(source(id),context);m.name=id;m.renderOrder=17;root.add(m);}
  const ink=(color:number)=>new T.MeshBasicMaterial({color,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const bolusMat=ink(0xd8b56a), ringMat=ink(0x6b4a86), valveMat=ink(0x2f5d4f);
  const sphere=new T.SphereGeometry(1,16,12), torus=new T.TorusGeometry(1,.18,8,24);
  const bolus=new T.Mesh(sphere,bolusMat);bolus.renderOrder=44;root.add(bolus);
  const ring=new T.Mesh(torus,ringMat);ring.renderOrder=45;root.add(ring);
  const valve=new T.Mesh(torus,valveMat);valve.renderOrder=46;root.add(valve);
  const axisUp=new T.Vector3(0,0,1);
  function place(mesh:T.Mesh,s:number,scale:number){
    const p=new T.Vector3(...ureterPoint(s));
    const a=new T.Vector3(...ureterPoint(Math.max(0,s-.03))),b=new T.Vector3(...ureterPoint(Math.min(1,s+.03)));
    const t=a.sub(b).normalize();
    mesh.position.copy(p);
    mesh.quaternion.setFromUnitVectors(axisUp,t);
    mesh.scale.setScalar(scale);
  }
  return {
    hide(){root.visible=false;},
    update(f:UreterFrame,started:boolean){
      root.visible=true;tissue.opacity=started?.55:.9;context.opacity=started?.2:.35;
      bolus.visible=started&&f.bolusShown;ring.visible=valve.visible=started;
      if(!started)return;
      // The bolus travels from the renal-pelvis end (s=1) to the bladder entry (s=0).
      const s=Math.max(.02,Math.min(.98,f.s));
      place(bolus,s,.0015*(1-.55*f.entry));
      // The contraction ring follows behind the bolus, closing the segment it has just passed.
      place(ring,Math.min(.995,s+.13),.0019*(1+.2*f.squeeze));
      // The oblique valve sits just above the bladder and closes behind the bolus.
      place(valve,.03,.0022);
      valve.rotation.z+=f.valve*1.1;
      ring.rotation.z+=f.squeeze*.7;
    },
    dispose(){
      root.removeFromParent();
      for(const m of [tissue,context,bolusMat,ringMat,valveMat])m.dispose();
      for(const g of [sphere,torus])g.dispose();
    },
  };
}

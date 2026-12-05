import * as T from 'three';
import {ARTERY, lumenCenter, vesselAxis, vesselRadial, vesselTangent, type HemostasisFrame} from './hemostasis';

// A translucent copy of the original artery plus a schematic cut-away of one wall segment.
// Local frame: X along the vessel axis, Y around the wall (the window's width), Z toward the camera.
export function createHemostasisFlow(scene:T.Scene,source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group();root.name='hemostasis-response';root.visible=false;scene.add(root);
  const tissue=new T.MeshStandardMaterial({color:0xb4594e,opacity:.9,transparent:true,depthWrite:false,roughness:.72,side:T.DoubleSide});
  const vessel=new T.Mesh(source(ARTERY),tissue);vessel.name=ARTERY;vessel.renderOrder=18;root.add(vessel);
  const ink=(color:number)=>new T.MeshBasicMaterial({color,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const wallMat=ink(0x9a4a40), lumenMat=ink(0xf2ded4), cellMat=ink(0xc2413a), collagenMat=ink(0xd8b56a);
  const activeMat=ink(0x6b4a86), fibrinMat=ink(0x9fb6a8), clotMat=ink(0x5c2430);
  const axis=new T.Vector3(...vesselAxis).normalize(), radial=new T.Vector3(...vesselRadial).normalize(), tangent=new T.Vector3(...vesselTangent).normalize();
  const basis=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(axis,tangent,radial));
  const box=new T.BoxGeometry(1,1,1), sphere=new T.SphereGeometry(1,14,10);
  const section=new T.Group();root.add(section);
  const site=(s:number,u=0,r=0)=>new T.Vector3(lumenCenter[0]+axis.x*s+tangent.x*u+radial.x*r,
    lumenCenter[1]+axis.y*s+tangent.y*u+radial.y*r,lumenCenter[2]+axis.z*s+tangent.z*u+radial.z*r);
  const half=.011;
  // The opened wall behind, the lumen in front of it, and the breach between them.
  const wall=new T.Mesh(box,wallMat);wall.position.copy(site(0,0,-.0026));wall.quaternion.copy(basis);wall.scale.set(half*2,.0058,.0012);wall.renderOrder=38;section.add(wall);
  const lumen=new T.Mesh(box,lumenMat);lumen.position.copy(site(0,0,.0002));lumen.quaternion.copy(basis);lumen.scale.set(half*2,.0034,.0008);lumen.renderOrder=39;section.add(lumen);
  const gap=new T.Mesh(box,collagenMat);gap.quaternion.copy(basis);gap.scale.set(.0022,.0016,.0004);gap.renderOrder=41;section.add(gap);
  const cells:T.Mesh[]=[];
  for(let i=0;i<7;i++){const m=new T.Mesh(sphere,cellMat);m.scale.setScalar(.00026);m.renderOrder=42;section.add(m);cells.push(m);}
  const platelets:T.Mesh[]=[];
  for(let i=0;i<6;i++){const m=new T.Mesh(sphere,activeMat);m.scale.setScalar(.00024);m.renderOrder=44;section.add(m);platelets.push(m);}
  const strands:T.Mesh[]=[];
  for(let i=0;i<5;i++){const m=new T.Mesh(box,fibrinMat);m.renderOrder=47;section.add(m);strands.push(m);}
  const clot=new T.Mesh(sphere,clotMat);clot.renderOrder=46;section.add(clot);
  const tilt=new T.Quaternion();
  return {
    hide(){root.visible=false;},
    update(f:HemostasisFrame,started:boolean){
      root.visible=true;tissue.opacity=started?.4:.9;section.visible=started;
      if(!started)return;
      // Smooth muscle contraction thickens the wall and narrows the lumen.
      wall.scale.set(half*2,.0058*(1+.06*f.spasm),.0012);
      lumen.scale.set(half*2,.0034*(1-.3*f.spasm),.0008);
      // The breach opens with the injury and is sealed at the end.
      gap.visible=f.injuryOpen>.25;
      gap.position.copy(site(0,0,.0013));
      gap.scale.set(.0022*f.injuryOpen,.0016*Math.max(.35,f.injuryOpen),.0004);
      // Red cells drift from the proximal to the distal end, slower while the vessel is in spasm.
      cells.forEach((m,i)=>{const phase=((i/cells.length)+f.at*.055*Math.max(.15,f.flow))%1;
        m.position.copy(site(-half+phase*half*2,(i%3-1)*.0009,.0002));});
      // Platelets gather on the exposed collagen one by one and stay.
      platelets.forEach((m,i)=>{
        m.visible=i<f.plateletCount;
        const a=(i/6)*Math.PI*2,ring=.0005+.0008*f.platelets;
        m.position.copy(site(Math.cos(a)*.0007,Math.sin(a)*ring,.0016));
        m.material=activeMat;
      });
      // Fibrin strands cross the plug diagonally and lengthen.
      strands.forEach((m,i)=>{
        m.visible=f.fibrin>0;
        m.position.copy(site((i-2)*.0004,(i-2)*.0007,.0022));
        m.scale.set(.0034*f.fibrin,.0001,.0001);
        m.quaternion.copy(basis).multiply(tilt.setFromAxisAngle(new T.Vector3(0,0,1),(i-2)*.5));
      });
      // The clot fills the breach.
      clot.visible=f.clot>0;
      clot.position.copy(site(0,0,.0012));
      clot.scale.set(.0013*f.clot,.0013*f.clot,.0008*f.clot);
    },
    dispose(){
      root.removeFromParent();
      for(const m of [tissue,wallMat,lumenMat,cellMat,collagenMat,activeMat,fibrinMat,clotMat])m.dispose();
      for(const g of [box,sphere])g.dispose();
    },
  };
}

import * as T from 'three';
import {
  ILEAL_AT, ILEAL_VEIN, ILEUM, IVC, LIVER, PORTAL, RPV, RHV, SMV, SPLEEN, SPLENIC,
  portalDrops, portalDropStarts, portalPath, portalPoint, splenicPath, splenicPoint,
  sinusoidPath, type PortalFrame,
} from './portalCirculation';

// Translucent copies of the vessels of the hepatic portal system and the organs they connect, with
// a single front running from the ileal wall through the superior mesenteric vein and the portal
// vein into the right lobe. The sinusoid exchange inside the liver and the splenic inflow are ink
// overlays, because the atlas has no sinusoids and no flow to show inside the spleen.
export function createPortalFlow(scene:T.Scene,source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group();root.name='portal-circulation';root.visible=false;scene.add(root);
  const veinMat=new T.MeshStandardMaterial({color:0x5b6f9c,opacity:.95,transparent:true,depthWrite:false,roughness:.62,side:T.DoubleSide});
  const gutMat=new T.MeshStandardMaterial({color:0xc3a183,opacity:.5,transparent:true,depthWrite:false,roughness:.84,side:T.DoubleSide});
  const organMat=new T.MeshStandardMaterial({color:0x9c6f6a,opacity:.4,transparent:true,depthWrite:false,roughness:.82,side:T.DoubleSide});
  const liverMat=new T.MeshStandardMaterial({color:0x8f5f56,opacity:.3,transparent:true,depthWrite:false,roughness:.82,side:T.DoubleSide});
  for(const id of [ILEAL_VEIN,SMV,SPLENIC,PORTAL,RPV,RHV,...IVC]){const m=new T.Mesh(source(id),veinMat);m.name=id;m.renderOrder=20;root.add(m);}
  for(const id of [ILEUM]){const m=new T.Mesh(source(id),gutMat);m.name=id;m.renderOrder=16;root.add(m);}
  for(const id of [SPLEEN]){const m=new T.Mesh(source(id),organMat);m.name=id;m.renderOrder=16;root.add(m);}
  for(const id of LIVER){const m=new T.Mesh(source(id),liverMat);m.name=id;m.renderOrder=17;root.add(m);}

  const ink=(color:number,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const routeMat=new T.LineBasicMaterial({color:0xa9b4c6,transparent:true,opacity:.36,depthTest:false,depthWrite:false});
  const frontMat=ink(0x3d6f9e), dropMat=ink(0xd7a04a), sinusMat=ink(0xc98a5e), splenicMat=ink(0x8a4fc4);
  const sphere=new T.SphereGeometry(1,12,10);
  // The route line is lifted a little toward the camera so it reads over the vessel walls.
  const lift=(p:[number,number,number])=>new T.Vector3(p[0],p[1],p[2]+.0006);
  const route=new T.Line(new T.BufferGeometry().setFromPoints(portalPath.map(lift)),routeMat);
  route.renderOrder=37;root.add(route);
  const splenicLine=new T.Line(new T.BufferGeometry().setFromPoints(splenicPath.map(lift)),routeMat);
  splenicLine.renderOrder=37;root.add(splenicLine);
  const FRONT=72;
  const front=new T.InstancedMesh(sphere,frontMat,FRONT);front.renderOrder=40;front.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(front);
  const SPLENIC_FRONT=26;
  const splenicFront=new T.InstancedMesh(sphere,splenicMat,SPLENIC_FRONT);splenicFront.renderOrder=41;
  splenicFront.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(splenicFront);
  // The sinusoid exchange: a small cluster of points spread through the right lobe between the
  // right portal branch and the right hepatic vein.
  const SINUS=22;
  const sinus=new T.InstancedMesh(sphere,sinusMat,SINUS);sinus.renderOrder=42;
  sinus.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(sinus);
  const drops=portalDrops.map(()=>{const m=new T.Mesh(sphere,dropMat);m.renderOrder=44;root.add(m);return m;});
  const base=new T.Matrix4(),sc=new T.Matrix4();
  const starts=portalDropStarts.map(p=>new T.Vector3(...p));
  const sinusPts=sinusoidPath.map(p=>new T.Vector3(...p));
  return {
    hide(){root.visible=false;},
    update(f:PortalFrame,started:boolean){
      root.visible=true;
      veinMat.opacity=started?.92:.95;gutMat.opacity=started?.3:.5;organMat.opacity=started?.28:.4;liverMat.opacity=started?.18:.3;
      route.visible=front.visible=started&&f.route>.01;
      routeMat.opacity=.36*(started?f.trace:1);
      splenicLine.visible=splenicFront.visible=started&&f.join>0;
      sinus.visible=started&&f.sinus>.01;
      for(const m of drops)m.visible=false;
      if(!started)return;
      // The front fills the route behind its leading edge, then fades at the natural end.
      for(let i=0;i<FRONT;i++){
        const s=i/(FRONT-1),p=portalPoint(s);
        const k=(f.route>.01&&s<=f.route?1:0)*f.trace;
        front.setMatrixAt(i,base.makeTranslation(p[0],p[1],p[2]).multiply(sc.makeScale(.001*k,.001*k,.001*k)));
      }
      front.instanceMatrix.needsUpdate=true;
      // The splenic inflow runs from the spleen to the confluence, then gives way to the portal leg.
      for(let i=0;i<SPLENIC_FRONT;i++){
        const s=i/(SPLENIC_FRONT-1),p=splenicPoint(s);
        const k=(f.join>0&&s<=f.join?1:0)*f.splenic;
        splenicFront.setMatrixAt(i,base.makeTranslation(p[0],p[1],p[2]).multiply(sc.makeScale(.0009*k,.0009*k,.0009*k)));
      }
      splenicFront.instanceMatrix.needsUpdate=true;
      // The sinusoid bed: points along the intrahepatic leg, brightening while the liver processes.
      for(let i=0;i<SINUS;i++){
        const s=i/(SINUS-1),p=sinusPts[Math.min(sinusPts.length-1,Math.round(s*(sinusPts.length-1)))];
        const k=f.sinus*(.5+.5*Math.sin(f.at*3.1+i*.9));
        const a=i/SINUS*Math.PI*2,r=.0016*(1+.5*Math.sin(i*2.2));
        sinus.setMatrixAt(i,base.makeTranslation(p.x+Math.cos(a)*r,p.y+.0003*Math.sin(i*1.7),p.z+Math.sin(a)*r).multiply(sc.makeScale(.0011*k,.0011*k,.0011*k)));
      }
      sinus.instanceMatrix.needsUpdate=true;
      // Nutrient droplets leave the ileal wall one after another and join the route.
      const joinAt=new T.Vector3(...portalPoint(ILEAL_AT));
      for(let i=0;i<drops.length;i++){
        const here=portalDrops[i]+(1-portalDrops[i])*f.enter;
        if(f.enter<=.01||here>=.995)continue;
        drops[i].position.copy(starts[i]).lerp(joinAt,here);
        drops[i].scale.setScalar(.0009*(1-.5*here));drops[i].visible=true;
      }
    },
    dispose(){
      root.removeFromParent();
      for(const m of [veinMat,gutMat,organMat,liverMat,frontMat,dropMat,sinusMat,splenicMat,routeMat])m.dispose();
      sphere.dispose();route.geometry.dispose();splenicLine.geometry.dispose();front.dispose();splenicFront.dispose();sinus.dispose();
    },
  };
}

import * as T from 'three';
import {
  AORTA, CIRC, CORONARY_APEX, GCV, LAD, LCA, LV_CAVITY, MCV, RA_CAVITY, SINUS, WALL,
  coronaryDrops, coronaryPath, coronaryPoint, raCenter, sinusAnchor, type CoronaryFrame,
} from './coronaryCirculation';

// Translucent copies of the coronary vessels and the heart chambers they serve, plus the moving
// front that runs down the anterior interventricular branch, the capillary exchange at the apex
// and the venous return to the right atrium. The vessels are thin tubes in the atlas, so they are
// drawn above the ventricular wall; the front and the droplets are ink overlays.
export function createCoronaryFlow(scene:T.Scene,source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group();root.name='coronary-circulation';root.visible=false;scene.add(root);
  const arteryMat=new T.MeshStandardMaterial({color:0xa8483e,opacity:.95,transparent:true,depthWrite:false,roughness:.6,side:T.DoubleSide});
  const veinMat=new T.MeshStandardMaterial({color:0x5c6f9e,opacity:.95,transparent:true,depthWrite:false,roughness:.62,side:T.DoubleSide});
  const sinusMat=new T.MeshStandardMaterial({color:0x4d5f92,opacity:.95,transparent:true,depthWrite:false,roughness:.62,side:T.DoubleSide});
  const chamberMat=new T.MeshStandardMaterial({color:0xb98a86,opacity:.5,transparent:true,depthWrite:false,roughness:.8,side:T.DoubleSide});
  const wallMat=new T.MeshStandardMaterial({color:0x9d6b60,opacity:.24,transparent:true,depthWrite:false,roughness:.85,side:T.DoubleSide});
  for(const id of [LCA,LAD,CIRC]){const m=new T.Mesh(source(id),arteryMat);m.name=id;m.renderOrder=20;root.add(m);}
  for(const id of [MCV,GCV]){const m=new T.Mesh(source(id),veinMat);m.name=id;m.renderOrder=20;root.add(m);}
  {const m=new T.Mesh(source(SINUS),sinusMat);m.name=SINUS;m.renderOrder=21;root.add(m);}
  for(const id of [AORTA,LV_CAVITY,RA_CAVITY]){const m=new T.Mesh(source(id),chamberMat);m.name=id;m.renderOrder=17;root.add(m);}
  {const m=new T.Mesh(source(WALL),wallMat);m.name=WALL;m.renderOrder=16;root.add(m);}

  const ink=(color:number,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const routeMat=new T.LineBasicMaterial({color:0xc9a79c,transparent:true,opacity:.4,depthTest:false,depthWrite:false});
  const frontMat=ink(0xc2413a), dropMat=ink(0x35508f), glowMat=ink(0xe8b24a,.9), sinusGlowMat=ink(0x7f6fb0);
  const sphere=new T.SphereGeometry(1,12,10);
  const route=new T.Line(new T.BufferGeometry().setFromPoints(coronaryPath.map(p=>new T.Vector3(p[0],p[1],p[2]+.0006))),routeMat);
  route.renderOrder=37;root.add(route);
  const FRONT=72;
  const front=new T.InstancedMesh(sphere,frontMat,FRONT);front.renderOrder=40;front.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(front);
  // The capillary exchange at the apex: a small cluster of golden points on the myocardium.
  const CAP=14;
  const cap=new T.InstancedMesh(sphere,glowMat,CAP);cap.renderOrder=41;cap.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(cap);
  // The coronary sinus is picked out as the collecting chamber before its blood leaves.
  const sinusRing=new T.Mesh(new T.RingGeometry(.72,1,40),sinusGlowMat);sinusRing.renderOrder=42;
  sinusRing.position.set(...sinusAnchor);sinusRing.quaternion.copy(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(.5,-.1,.5).normalize()));sinusRing.scale.setScalar(.0068);root.add(sinusRing);
  const drops=coronaryDrops.map(()=>{const m=new T.Mesh(sphere,dropMat);m.renderOrder=44;root.add(m);return m;});
  const base=new T.Matrix4(),sc=new T.Matrix4();
  const apex=new T.Vector3(...coronaryPoint(CORONARY_APEX)), sinus=new T.Vector3(...sinusAnchor), ra=new T.Vector3(...raCenter);
  return {
    hide(){root.visible=false;},
    update(f:CoronaryFrame,started:boolean){
      root.visible=true;
      arteryMat.opacity=started?.92:.95;veinMat.opacity=started?.92:.95;chamberMat.opacity=started?.3:.5;wallMat.opacity=started?.12:.24;
      route.visible=front.visible=started&&f.route>.01;
      routeMat.opacity=.4*(started?f.trace:1);
      cap.visible=started&&f.glow>.01;
      sinusRing.visible=started&&f.sinus>0;
      for(const m of drops)m.visible=false;
      if(!started)return;
      // The front fills the route behind its leading edge, then fades at the natural end.
      for(let i=0;i<FRONT;i++){
        const s=i/(FRONT-1),p=coronaryPoint(s);
        const k=(f.route>.01&&s<=f.route?1:0)*f.trace;
        front.setMatrixAt(i,base.makeTranslation(p[0],p[1],p[2]).multiply(sc.makeScale(.0008*k,.0008*k,.0008*k)));
      }
      front.instanceMatrix.needsUpdate=true;
      // The capillary bed: points spread around the apex, brightening as exchange peaks.
      for(let i=0;i<CAP;i++){
        const a=i/CAP*Math.PI*2,r=.0022+.0016*Math.sin(i*2.4);
        const k=f.glow*(.55+.45*Math.sin(f.at*3.4+i));
        cap.setMatrixAt(i,base.makeTranslation(apex.x+Math.cos(a)*r,apex.y+.0004*Math.sin(i*1.7),apex.z+Math.sin(a)*r).multiply(sc.makeScale(.00042*k,.00042*k,.00042*k)));
      }
      cap.instanceMatrix.needsUpdate=true;
      sinusRing.scale.setScalar(.0068*(.55+.45*f.sinus));
      // Three droplets leave the coronary sinus for the right atrial cavity, one after another.
      for(let i=0;i<drops.length;i++){
        const here=coronaryDrops[i]+(1-coronaryDrops[i])*f.absorb;
        if(f.absorb<=.01||here>=.995)continue;
        drops[i].position.copy(sinus).lerp(ra,here);
        drops[i].scale.setScalar(.0007*(1-.5*here));drops[i].visible=true;
      }
    },
    dispose(){
      root.removeFromParent();
      for(const m of [arteryMat,veinMat,sinusMat,chamberMat,wallMat,frontMat,dropMat,glowMat,sinusGlowMat,routeMat])m.dispose();
      sphere.dispose();route.geometry.dispose();front.dispose();cap.dispose();sinusRing.geometry.dispose();
    },
  };
}

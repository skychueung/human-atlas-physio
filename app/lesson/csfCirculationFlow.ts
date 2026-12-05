import * as T from 'three';
import {
  AQUEDUCT, CEREBELLUM, CSF_LEG, FORAMEN, FOURTH, FRONTAL, LAT_VENTRICLE, OCCIPITAL, PARIETAL, PLEXUS, THIRD,
  csfDrops, csfPath, csfPoint, plexusAnchor, sinusCenter, sinusRadius, type CsfFrame,
} from './csfCirculation';

// Translucent copies of the choroid plexus and the four ventricles, with the cerebellar and
// cerebral surface meshes as the carrier of the subarachnoid leg. The CSF front, the plexus
// production pulse, the four outflow droplets and the schematic arachnoid granulation are ink
// overlays drawn above the tissue so their direction stays readable.
export function createCsfFlow(scene:T.Scene,source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group();root.name='csf-circulation';root.visible=false;scene.add(root);
  const ventricleMat=new T.MeshStandardMaterial({color:0x8fa7c6,opacity:.92,transparent:true,depthWrite:false,roughness:.68,side:T.DoubleSide});
  const plexusMat=new T.MeshStandardMaterial({color:0xb98f9d,opacity:.95,transparent:true,depthWrite:false,roughness:.7,side:T.DoubleSide});
  const brainMat=new T.MeshStandardMaterial({color:0xb9a58c,opacity:.34,transparent:true,depthWrite:false,roughness:.82,side:T.DoubleSide});
  for(const id of [PLEXUS]){const m=new T.Mesh(source(id),plexusMat);m.name=id;m.renderOrder=19;root.add(m);}
  for(const id of [LAT_VENTRICLE,FORAMEN,THIRD,AQUEDUCT,FOURTH]){const m=new T.Mesh(source(id),ventricleMat);m.name=id;m.renderOrder=18;root.add(m);}
  for(const id of [CEREBELLUM,OCCIPITAL,PARIETAL,FRONTAL]){const m=new T.Mesh(source(id),brainMat);m.name=id;m.renderOrder=17;root.add(m);}

  const ink=(color:number,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const routeMat=new T.LineBasicMaterial({color:0x9fb2bd,transparent:true,opacity:.38,depthTest:false,depthWrite:false});
  const frontMat=ink(0x2f6f92), makeMat=ink(0x3f8f7a,.9), dropMat=ink(0x2a5a74), sinusMat=ink(0x7a5f8f), villusMat=ink(0x5c4a72);
  const sphere=new T.SphereGeometry(1,12,10);
  // The route line is lifted a little toward the camera so it reads over the ventricular walls.
  const route=new T.Line(new T.BufferGeometry().setFromPoints(csfPath.map(p=>new T.Vector3(p[0],p[1],p[2]+.0006))),routeMat);
  route.renderOrder=37;root.add(route);
  const FRONT=72;
  const front=new T.InstancedMesh(sphere,frontMat,FRONT);front.renderOrder=40;front.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(front);
  // Choroid plexus production pulse.
  const makePulse=new T.Mesh(sphere,makeMat);makePulse.renderOrder=41;root.add(makePulse);
  // The schematic arachnoid granulation: a ring standing in for the dural sinus, a villus cone
  // between the brain surface and the sinus, and four droplets crossing into it.
  const normal=new T.Vector3(.16,.10,1).normalize();
  const right=new T.Vector3(1,0,0).cross(normal).normalize().negate();
  const up=new T.Vector3().crossVectors(normal,right).normalize();
  const basis=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,normal));
  const sinusRing=new T.Mesh(new T.RingGeometry(.78,1,44),sinusMat);sinusRing.renderOrder=42;
  sinusRing.position.set(...sinusCenter);sinusRing.quaternion.copy(basis);sinusRing.scale.setScalar(sinusRadius);root.add(sinusRing);
  const villus=new T.Mesh(new T.ConeGeometry(1,1,16,1,true),villusMat);villus.renderOrder=43;
  villus.quaternion.copy(basis);villus.rotateX(Math.PI/2);root.add(villus);
  const drops=csfDrops.map(()=>{const m=new T.Mesh(sphere,dropMat);m.renderOrder=44;root.add(m);return m;});
  const base=new T.Matrix4(),sc=new T.Matrix4();
  const surfaceEnd=new T.Vector3(...csfPoint(1)), sinus=new T.Vector3(...sinusCenter), plexus=new T.Vector3(...plexusAnchor);
  return {
    hide(){root.visible=false;},
    update(f:CsfFrame,started:boolean){
      root.visible=true;
      ventricleMat.opacity=started?.5:.92;plexusMat.opacity=started?.7:.95;brainMat.opacity=started?.16:.34;
      route.visible=front.visible=started&&f.route>.01;
      routeMat.opacity=.38*(started?f.trace:1);
      makePulse.visible=started&&f.make>0&&f.make<1;
      sinusRing.visible=villus.visible=started&&f.sinus>0;
      for(const m of drops)m.visible=false;
      if(!started)return;
      // The front fills the route behind its leading edge, then fades at the natural end.
      for(let i=0;i<FRONT;i++){
        const s=i/(FRONT-1),p=csfPoint(s);
        const k=(f.route>.01&&s<=f.route?1:0)*f.trace;        front.setMatrixAt(i,base.makeTranslation(p[0],p[1],p[2]).multiply(sc.makeScale(.00085*k,.00085*k,.00085*k)));
      }
      front.instanceMatrix.needsUpdate=true;
      // A slow pulse at the plexus while it filters blood into CSF.
      const pulse=.0016+.0005*Math.sin(f.at*3.2);
      makePulse.position.copy(plexus);
      makePulse.scale.setScalar(pulse*(0.35+0.65*Math.sin(Math.PI*f.make)));
      // The villus grows out of the brain surface toward the sinus as the outflow stage begins.
      const t=f.sinus;
      villus.position.copy(surfaceEnd).lerp(sinus,.5);
      villus.scale.set(.0022*(0.4+0.6*t),.0016*(0.4+0.6*t),sinus.distanceTo(surfaceEnd)*t);
      sinusRing.scale.setScalar(sinusRadius*(0.55+0.45*t));
      // Four droplets leave the subarachnoid film for the sinus, one after another.
      for(let i=0;i<drops.length;i++){
        const here=csfDrops[i]+(1-csfDrops[i])*f.absorb;
        if(f.absorb<=.01||here>=.995)continue;
        const p=surfaceEnd.clone().lerp(sinus,here);
        drops[i].position.copy(p);drops[i].scale.setScalar(.0007*(1-.55*here));drops[i].visible=true;
      }
    },
    dispose(){
      root.removeFromParent();
      for(const m of [ventricleMat,plexusMat,brainMat,frontMat,makeMat,dropMat,sinusMat,villusMat,routeMat])m.dispose();
      sphere.dispose();route.geometry.dispose();front.dispose();
      sinusRing.geometry.dispose();villus.geometry.dispose();
    },
  };
}

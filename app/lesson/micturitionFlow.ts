import * as T from 'three';
import {BLADDER, URETHRA, bladderEntry, bladderNeck, externalSphincter, prostate, ureters, urethraPoint, type MicturitionFrame} from './micturition';

// Translucent copies of the original pelvic organs plus a schematic sphincter/flow overlay.
export function createMicturitionFlow(scene:T.Scene,source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group();root.name='micturition-reflex';root.visible=false;scene.add(root);
  const tissue=(color:number,opacity:number)=>new T.MeshStandardMaterial({color,opacity,transparent:true,depthWrite:false,roughness:.74,side:T.DoubleSide});
  const trunk=tissue(0xb47961,.94), duct=tissue(0xa98b74,.72), context=tissue(0xb0a589,.46);
  const bladderMesh=new T.Mesh(source(BLADDER),trunk);bladderMesh.name=BLADDER;bladderMesh.renderOrder=18;root.add(bladderMesh);
  const urethraMesh=new T.Mesh(source(URETHRA),duct);urethraMesh.name=URETHRA;urethraMesh.renderOrder=18;root.add(urethraMesh);
  for(const id of [prostate,...ureters]){const m=new T.Mesh(source(id),context);m.name=id;m.renderOrder=16;root.add(m);}
  const ink=(color:number,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const sphincterMat=ink(0x2f5d4f), openMat=ink(0x8fa39a), urineMat=ink(0xb08a3e), signalMat=ink(0x2d6fa8), idleMat=ink(0x7d938a);
  const torus=new T.TorusGeometry(1,.34,8,24), sphere=new T.SphereGeometry(1,16,12);
  // Two sphincter rings sit around the urethra: internal at the bladder neck, external at the pelvic floor.
  function ring(at:[number,number,number],radius:number){
    const m=new T.Mesh(torus,sphincterMat);m.position.set(...at);m.rotation.x=Math.PI/2;m.scale.setScalar(radius);m.renderOrder=42;root.add(m);return m;
  }
  const internalRing=ring(bladderNeck,.0028), externalRing=ring(externalSphincter,.0034);
  const bolus=new T.Mesh(sphere,urineMat);bolus.scale.setScalar(.0026);bolus.renderOrder=44;root.add(bolus);
  const signal=new T.Mesh(sphere,signalMat);signal.scale.setScalar(.0016);signal.renderOrder=44;root.add(signal);
  return {
    hide(){root.visible=false;},
    update(f:MicturitionFrame,started:boolean){
      root.visible=true;trunk.opacity=started?.62:.94;duct.opacity=started?.8:.72;
      internalRing.visible=externalRing.visible=signal.visible=started;bolus.visible=started&&f.bolusShown;
      if(!started)return;
      // Sphincter colour: closed (dark) vs opening (pale), plus a slight scale change.
      internalRing.material=f.internalOpen>.5?openMat:sphincterMat;
      externalRing.material=f.externalOpen>.5?openMat:sphincterMat;
      internalRing.scale.setScalar(.0028+.0009*f.internalOpen);
      externalRing.scale.setScalar(.0034+.0011*f.externalOpen);
      // The bolus leaves the bladder at the neck and runs the urethra between 18 and 24 s.
      const u=f.bolus;
      if(u<=0||!f.bolusShown){bolus.position.set(...bladderEntry);}else{
        const p=urethraPoint(u);bolus.position.set(p[0],p[1],p[2]);
      }
      // The signal dot marks the sacral reflex arc: from the bladder wall to the neck and back.
      if(f.afferent||f.efferent){
        const t=f.afferent?move01(f.at,5,12):move01(f.at,10,20);
        const p=urethraPoint(.12+t*.5);
        signal.position.set(p[0],p[1]+.004,p[2]);
        signal.material=f.afferent?signalMat:idleMat;
      }
      signal.visible=f.afferent||f.efferent;
    },
    dispose(){
      root.removeFromParent();
      for(const m of [trunk,duct,context,sphincterMat,openMat,urineMat,signalMat,idleMat])m.dispose();
      for(const g of [torus,sphere])g.dispose();
    },
  };
}
function move01(t:number,a:number,b:number){const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);}

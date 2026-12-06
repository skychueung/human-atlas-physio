import * as T from 'three';
import {
  DUCT, EPIDIDYMIS, PROSTATE, TESTIS, URETHRA, VESICLE,
  spermDropStarts, spermPath, spermPoint, vesiclePath, type SpermFrame,
} from './spermTransport';

// Translucent copies of the male tract from the testis to the urethra, with one front running from
// the testis pole through the epididymis and the deferent duct to the ampulla, then through the
// ejaculatory duct into the urethra. The seminal vesicle feeds in along its own duct; the prostatic
// secretion is ink inside the prostate, because the atlas has no gland lumina to show.
export function createSpermFlow(scene:T.Scene,source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group();root.name='sperm-transport';root.visible=false;scene.add(root);
  const ductMat=new T.MeshStandardMaterial({color:0x7f8ba0,opacity:.95,transparent:true,depthWrite:false,roughness:.62,side:T.DoubleSide});
  const testisMat=new T.MeshStandardMaterial({color:0xb58972,opacity:.55,transparent:true,depthWrite:false,roughness:.84,side:T.DoubleSide});
  const epiMat=new T.MeshStandardMaterial({color:0xa87b68,opacity:.6,transparent:true,depthWrite:false,roughness:.84,side:T.DoubleSide});
  const vesicleMat=new T.MeshStandardMaterial({color:0xb07a52,opacity:.6,transparent:true,depthWrite:false,roughness:.8,side:T.DoubleSide});
  const prostateMat=new T.MeshStandardMaterial({color:0x9a7f6a,opacity:.55,transparent:true,depthWrite:false,roughness:.8,side:T.DoubleSide});
  const urethraMat=new T.MeshStandardMaterial({color:0x8d97a8,opacity:.92,transparent:true,depthWrite:false,roughness:.6,side:T.DoubleSide});
  const add=(id:string,mat:T.Material,order:number)=>{const m=new T.Mesh(source(id),mat);m.name=id;m.renderOrder=order;root.add(m);};
  // All six copies share one order, so the renderer's depth sort draws the nearest surface last;
  // the pin at each anchor therefore sits on the structure the visitor sees at that pixel.
  add(TESTIS,testisMat,17);add(EPIDIDYMIS,epiMat,17);add(VESICLE,vesicleMat,17);add(PROSTATE,prostateMat,17);
  add(DUCT,ductMat,17);add(URETHRA,urethraMat,17);

  const ink=(color:number)=>new T.MeshBasicMaterial({color,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const routeMat=new T.LineBasicMaterial({color:0xa9b4c6,transparent:true,opacity:.36,depthTest:false,depthWrite:false});
  const frontMat=ink(0x2f8f6e), vesicleMatInk=ink(0xc06a3f), prostateInk=ink(0x8a6fb8), dropMat=ink(0xd9b13c);
  const sphere=new T.SphereGeometry(1,12,10);
  // The route is lifted toward the camera a little so it reads over the vessel and duct walls.
  const lift=(p:[number,number,number])=>new T.Vector3(p[0],p[1],p[2]+.0006);
  const route=new T.Line(new T.BufferGeometry().setFromPoints(spermPath.map(lift)),routeMat);
  route.renderOrder=37;root.add(route);
  const vesicleLine=new T.Line(new T.BufferGeometry().setFromPoints(vesiclePath.map(lift)),routeMat);
  vesicleLine.renderOrder=37;root.add(vesicleLine);
  const FRONT=64;
  const front=new T.InstancedMesh(sphere,frontMat,FRONT);front.renderOrder=40;front.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(front);
  const VFRONT=18;
  const vfront=new T.InstancedMesh(sphere,vesicleMatInk,VFRONT);vfront.renderOrder=41;vfront.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(vfront);
  // The prostatic secretion: a small cluster inside the gland around the prostatic urethra.
  const GLAND=10;
  const gland=new T.InstancedMesh(sphere,prostateInk,GLAND);gland.renderOrder=42;gland.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(gland);
  const drops=spermDropStarts.map(()=>{const m=new T.Mesh(sphere,dropMat);m.renderOrder=44;root.add(m);return m;});
  const base=new T.Matrix4(),sc=new T.Matrix4();
  const starts=spermDropStarts.map(p=>new T.Vector3(...p));
  const pole=new T.Vector3(...spermPath[0]);
  return {
    hide(){root.visible=false;},
    update(f:SpermFrame,started:boolean){
      root.visible=true;
      ductMat.opacity=started?.92:.95;testisMat.opacity=started?.34:.55;epiMat.opacity=started?.4:.6;
      vesicleMat.opacity=started?.4:.6;prostateMat.opacity=started?.34:.55;urethraMat.opacity=started?.9:.92;
      route.visible=front.visible=started&&f.route>.01;
      routeMat.opacity=.36*(started?f.trace:1);
      vesicleLine.visible=vfront.visible=started&&f.vesicle>.01;
      gland.visible=started&&f.prostatic>.01;
      for(const m of drops)m.visible=false;
      if(!started)return;
      // The front fills the route behind its leading edge, then fades at the natural end.
      for(let i=0;i<FRONT;i++){
        const s=i/(FRONT-1),p=spermPoint(s);
        const k=(f.route>.01&&s<=f.route?1:0)*f.trace;
        front.setMatrixAt(i,base.makeTranslation(p[0],p[1],p[2]).multiply(sc.makeScale(.00105*k,.00105*k,.00105*k)));
      }
      front.instanceMatrix.needsUpdate=true;
      // The seminal vesicle feeds in from its lateral tip to the ampulla, then gives way.
      for(let i=0;i<VFRONT;i++){
        const s=i/(VFRONT-1),p=vesiclePath[Math.min(vesiclePath.length-1,Math.round(s*(vesiclePath.length-1)))];
        const k=(f.vesicle>.01&&s<=f.vesicle?1:0);
        vfront.setMatrixAt(i,base.makeTranslation(p[0],p[1],p[2]).multiply(sc.makeScale(.0009*k,.0009*k,.0009*k)));
      }
      vfront.instanceMatrix.needsUpdate=true;
      // The prostatic gland ink: points spread through the gland around the prostatic urethra.
      for(let i=0;i<GLAND;i++){
        const a=i/GLAND*Math.PI*2,r=.0055;
        const y=.8515+ (i%5)*.0038;
        const x=Math.cos(a)*r*.6, z=-.018+Math.sin(a)*r*.5;
        // The dots keep a visible minimum size once secretion starts, and the pulse carries the
        // amount, so the first prostate fluid is readable on the small gland.
        const k=(.35+.65*f.prostatic)*(.55+.45*Math.sin(f.at*3.0+i*.9));
        gland.setMatrixAt(i,base.makeTranslation(x,y,z).multiply(sc.makeScale(.0013*k,.0013*k,.0013*k)));
      }
      gland.instanceMatrix.needsUpdate=true;
      // Sperm leave the testis wall one after another and gather at its upper pole.
      for(let i=0;i<drops.length;i++){
        const here=(i/drops.length*.25)+ (1-i/drops.length*.25)*f.produce;
        if(f.produce<=.01||here>=.995)continue;
        drops[i].position.copy(starts[i]).lerp(pole,here);
        drops[i].scale.setScalar(.00085*(1-.45*here));drops[i].visible=true;
      }
    },
    dispose(){
      root.removeFromParent();
      for(const m of [ductMat,testisMat,epiMat,vesicleMat,prostateMat,urethraMat,frontMat,vesicleMatInk,prostateInk,dropMat,routeMat])m.dispose();
      sphere.dispose();route.geometry.dispose();vesicleLine.geometry.dispose();front.dispose();vfront.dispose();gland.dispose();
    },
  };
}
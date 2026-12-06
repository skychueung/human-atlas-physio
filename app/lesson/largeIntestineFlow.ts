import * as T from 'three';
import {
  ASC, COLON_END, DESC, ICJ, MASS_START, RECT, TAENIA, TRANS, colonDrops, colonPath, colonPoint, radiusAt,
  type ColonFrame,
} from './largeIntestine';

const lerpHex=(a:number,b:number,t:number)=>{
  const ch=(hex:number,sh:number)=>(hex>>sh)&255;
  const v=(sh:number)=>Math.round(ch(a,sh)+(ch(b,sh)-ch(a,sh))*t);
  return (v(16)<<16)|(v(8)<<8)|v(0);
};

// Translucent copies of the large-intestine pieces, the teniae coli, and the schematic overlays:
// a ring of contraction bands that churns the contents, content dots that darken into feces, water
// droplets crossing the wall, and the mass movement that sweeps from the mid-transverse colon.
export function createColonFlow(scene:T.Scene,source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group();root.name='colon-segmentation';root.visible=false;scene.add(root);
  const wallMat=new T.MeshStandardMaterial({color:0xc7978a,opacity:.34,transparent:true,depthWrite:false,roughness:.82,side:T.DoubleSide});
  const rectMat=new T.MeshStandardMaterial({color:0xb98d80,opacity:.5,transparent:true,depthWrite:false,roughness:.82,side:T.DoubleSide});
  const bandMat=new T.MeshStandardMaterial({color:0xa87a64,opacity:.55,transparent:true,depthWrite:false,roughness:.7,side:T.DoubleSide});
  for(const id of [ICJ,ASC,TRANS,DESC]){const m=new T.Mesh(source(id),wallMat);m.name=id;m.renderOrder=17;root.add(m);}
  {const m=new T.Mesh(source(RECT),rectMat);m.name=RECT;m.renderOrder=21;root.add(m);}
  for(const id of TAENIA){const m=new T.Mesh(source(id),bandMat);m.name=id;m.renderOrder=18;root.add(m);}

  const ink=(color:number,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const routeMat=new T.LineBasicMaterial({color:0xd8b49c,transparent:true,opacity:.35,depthTest:false,depthWrite:false});
  const ringMat=ink(0x7b6ea6), chymeMat=ink(0x9a8a46), waterMat=ink(0x3f8fca), massMat=ink(0xe0a23d), fillMat=ink(0x8a5c3c);
  const sphere=new T.SphereGeometry(1,12,10);
  const route=new T.Line(new T.BufferGeometry().setFromPoints(colonPath.map(p=>new T.Vector3(p[0],p[1],p[2]+.0008))),routeMat);
  route.renderOrder=37;root.add(route);

  // Contraction seams: a short bar lying across the anterior surface at each haustral segment,
  // like the ring of circular muscle drawing in. They pulse with the churn and fade before the
  // mass movement.
  const RING=30, ringGeo=new T.BoxGeometry(1,1,1);
  const rings=new T.InstancedMesh(ringGeo,ringMat,RING);rings.renderOrder=38;rings.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(rings);
  const zAxis=new T.Vector3(0,0,1);
  const ringAt=Array.from({length:RING},(_,i)=>{
    const s=.02+.96*i/(RING-1),p=colonPoint(s),r=radiusAt(s);
    // A wide window smooths out the small front-surface zigzag of the route.
    const a=new T.Vector3(...colonPoint(Math.max(0,s-.02))),b=new T.Vector3(...colonPoint(Math.min(1,s+.02)));
    const tangent=b.sub(a).normalize();
    const across=new T.Vector3().crossVectors(tangent,zAxis);
    if(across.lengthSq()<1e-6)across.set(1,0,0);
    across.normalize();
    const normal=new T.Vector3().crossVectors(across,tangent).normalize();
    const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(across,tangent,normal));
    return {s,p:new T.Vector3(p[0],p[1],p[2]+.0006),q,r};
  });
  // Contents: dots spread along the route, shrinking behind the front and darkening into feces.
  const DOT=64;
  const dots=new T.InstancedMesh(sphere,chymeMat,DOT);dots.renderOrder=40;dots.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(dots);
  const dotAt=Array.from({length:DOT},(_,i)=>{
    const s=.01+.98*i/(DOT-1),p=colonPoint(s),r=radiusAt(s);
    return {s,x:p[0],y:p[1],z:p[2]-r*.34,r:r*.26};
  });
  // Water leaves the lumen and crosses the wall, mostly in the ascending and transverse colon.
  const drops=colonDrops.map((s,i)=>{
    const m=new T.Mesh(sphere,waterMat);m.renderOrder=41;m.visible=false;root.add(m);
    const p=new T.Vector3(...colonPoint(s));
    // The route sits on the anterior surface, so the outward normal is close to +z.
    const dir=new T.Vector3(0,0,1);
    return {s,m,p,dir,delay:i/colonDrops.length*.35,r:radiusAt(s)};
  });
  // The mass movement: a bright band travelling from the mid-transverse colon to the rectum.
  const WAVE=26;
  const wave=new T.InstancedMesh(sphere,massMat,WAVE);wave.renderOrder=42;wave.instanceMatrix.setUsage(T.DynamicDrawUsage);wave.visible=false;root.add(wave);
  // Feces collecting in the rectum.
  const fill=new T.Mesh(sphere,fillMat);fill.renderOrder=43;fill.scale.setScalar(0);root.add(fill);
  const fillAt=new T.Vector3(...colonPoint(.975)), fillR=radiusAt(.975);
  const base=new T.Matrix4(),sc=new T.Matrix4(),one=new T.Vector3(1,1,1);

  return {
    hide(){root.visible=false;},
    update(f:ColonFrame,started:boolean){
      root.visible=true;
      wallMat.opacity=started?.26:.34;rectMat.opacity=started?.38:.5;bandMat.opacity=started?.4:.55;
      route.visible=started;
      routeMat.opacity=.35*(started?f.trace:1);
      rings.visible=started&&f.mix>.01;
      dots.visible=started;
      fill.visible=started&&f.fill>.01;
      wave.visible=started&&f.mass>0&&f.mass<1;
      if(!started)return;
      // Contraction seams: each bar pulses with the churn, strongest in the mixing stage.
      for(let i=0;i<RING;i++){
        const {s,p,q,r}=ringAt[i];
        const k=1+.12*f.mix*(.5+.5*Math.sin(s*42-f.at*2.8));
        rings.setMatrixAt(i,base.compose(p,q,one.set(r*1.45*k,r*.13*k,r*.13*k)));
      }
      rings.instanceMatrix.needsUpdate=true;
      // Contents: chyme behind the front, darkening to feces as water is absorbed.
      for(let i=0;i<DOT;i++){
        const d=dotAt[i],shown=d.s<=f.route+.004?1:0;
        const k=shown*d.r*(1+.12*Math.sin(f.at*2.6+i));
        dots.setMatrixAt(i,base.makeTranslation(d.x,d.y,d.z).multiply(sc.makeScale(k,k,k)));
      }
      dots.instanceMatrix.needsUpdate=true;
      // The shared material cannot fade per instance, so the colour follows the average conversion
      // from chyme to feces. Interpolating in sRGB keeps the drawn colour equal to the hex.
      chymeMat.color.setHex(lerpHex(0x9a8a46,0x5d3f2a,f.form));
      // Water droplets: leave the wall during absorption, then shrink away.
      for(const d of drops){
        const u=Math.max(0,Math.min(1,(f.absorb-d.delay)/(1-d.delay)));
        const k=u>0&&u<1?1-u*.45:0;
        d.m.position.copy(d.p).addScaledVector(d.dir,d.r*(1.2+1.8*u));
        d.m.scale.setScalar(d.r*.32*k);
        d.m.visible=k>.02;
      }
      // Mass movement: front sweeps from the mid-transverse colon to the rectum.
      const front=MASS_START+(1-MASS_START)*f.mass;
      for(let k=0;k<WAVE;k++){
        const s=front-k*.011,on=s>=MASS_START-.015&&f.mass>0?1:0;
        const size=radiusAt(Math.max(0,Math.min(1,s)))*.34*on*(1-k/WAVE*.7)*f.trace;
        const p=colonPoint(Math.max(0,Math.min(1,s)));
        wave.setMatrixAt(k,base.makeTranslation(p[0],p[1],p[2]).multiply(sc.makeScale(size,size,size)));
      }
      wave.instanceMatrix.needsUpdate=true;
      wave.visible=f.mass>0&&f.mass<1;
      fill.position.copy(fillAt).add(new T.Vector3(0,0,fillR*.1));
      fill.scale.setScalar(fillR*.85*f.fill);
    },
    dispose(){
      root.removeFromParent();
      for(const m of [wallMat,rectMat,bandMat,routeMat,ringMat,chymeMat,waterMat,massMat,fillMat])m.dispose();
      sphere.dispose();ringGeo.dispose();route.geometry.dispose();rings.dispose();dots.dispose();wave.dispose();
    },
  };
}

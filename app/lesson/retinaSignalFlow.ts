import * as T from 'three';
import {
  lightPath, lightPoint, NERVE, NERVE2, retinaAnchors, signalPath,
  CORNEA, LENS, RETINA, type RetinaFrame, type Site,
} from './retinaSignal';

// The visual signal in place: the left eye globe with the cornea at the front, the lens behind it,
// the retina lining the back, and the optic nerve leaving posteriorly toward the brain. A gold
// light front travels cornea → lens → retina; gold photon dots are absorbed on the retina as the
// rods and cones respond; a blue electrical signal then travels retina → optic nerve → brain.
export function createRetinaFlow(scene:T.Scene,source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group();root.name='retina-signal';root.visible=false;scene.add(root);
  const corneaMat=new T.MeshStandardMaterial({color:0xcfe3ee,opacity:.42,transparent:true,depthWrite:false,roughness:.25,metalness:.1,side:T.DoubleSide});
  const lensMat=new T.MeshStandardMaterial({color:0xdce8f2,opacity:.46,transparent:true,depthWrite:false,roughness:.15,metalness:.15,side:T.DoubleSide});
  const retinaMat=new T.MeshStandardMaterial({color:0xb56a6a,opacity:.46,transparent:true,depthWrite:false,roughness:.7,side:T.DoubleSide});
  const nerveMat=new T.MeshStandardMaterial({color:0xe8dcc8,opacity:.46,transparent:true,depthWrite:false,roughness:.8,side:T.DoubleSide});
  const add=(id:string,mat:T.Material,order:number)=>{const m=new T.Mesh(source(id),mat);m.name=id;m.renderOrder=order;root.add(m);};
  // One shared order keeps the depth sort honest: the nearest surface is drawn last, so each pin
  // sits on the structure actually seen at its pixel.
  add(CORNEA,corneaMat,17);add(LENS,lensMat,17);add(RETINA,retinaMat,17);
  add(NERVE,nerveMat,17);add(NERVE2,nerveMat,17);

  const ink=(color:number)=>new T.MeshBasicMaterial({color,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const lightLineMat=new T.LineBasicMaterial({color:0xf0c24a,transparent:true,opacity:.28,depthTest:false,depthWrite:false});
  const signalLineMat=new T.LineBasicMaterial({color:0x4a9fd0,transparent:true,opacity:.3,depthTest:false,depthWrite:false});
  const lightMat=ink(0xf0c24a), signalMat=ink(0x4a9fd0);
  const sphere=new T.SphereGeometry(1,12,10);
  // Lift the schematic lines and dots a little toward the camera so they read over the translucent
  // surfaces without covering the picked pixels of their carriers.
  const lift=(p:Site)=>new T.Vector3(p[0],p[1],p[2]+.0006);
  const curve=(pts:Site[])=>new T.CatmullRomCurve3(pts.map(lift),false,'catmullrom',.35);
  const lightCurve=curve(lightPath), signalCurve=curve(signalPath);
  const lightLine=new T.Line(new T.BufferGeometry().setFromPoints(lightCurve.getPoints(40)),lightLineMat);
  const signalLine=new T.Line(new T.BufferGeometry().setFromPoints(signalCurve.getPoints(40)),signalLineMat);
  lightLine.renderOrder=37;signalLine.renderOrder=37;root.add(lightLine);root.add(signalLine);

  const LIGHT=5;
  const lightDots=new T.InstancedMesh(sphere,lightMat,LIGHT);lightDots.renderOrder=40;lightDots.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(lightDots);
  const SIGNAL=6;
  const signalDots=new T.InstancedMesh(sphere,signalMat,SIGNAL);signalDots.renderOrder=41;signalDots.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(signalDots);
  // Photon absorption dots on the retina, around the retinal anchor; they appear as the rods and
  // cones absorb light and fade as the signal leaves.
  const RETINA_CENTER=retinaAnchors.retina;
  const absorb: {p:T.Vector3}[]=[];
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;absorb.push({p:new T.Vector3(RETINA_CENTER[0]+Math.cos(a)*.0022,RETINA_CENTER[1]+Math.sin(a)*.0016,RETINA_CENTER[2]+Math.sin(a*2)*.0010)});}
  const ABSORB=absorb.length;
  const absorbDots=new T.InstancedMesh(sphere,lightMat,ABSORB);absorbDots.renderOrder=42;absorbDots.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(absorbDots);
  const base=new T.Matrix4(),sc=new T.Matrix4(),tmp=new T.Vector3();
  const place=(mesh:T.InstancedMesh,i:number,p:T.Vector3,k:number)=>mesh.setMatrixAt(i,base.makeTranslation(p.x,p.y,p.z).multiply(sc.makeScale(k,k,k)));
  const dots=(mesh:T.InstancedMesh,c:T.CatmullRomCurve3,progress:number,active:boolean,f:RetinaFrame)=>{
    for(let i=0;i<SIGNAL;i++){
      // The dots travel behind the leading edge, so a half-finished front is visibly half way.
      const u=((i+1)/SIGNAL)*progress;
      c.getPointAt(Math.min(1,u),tmp);
      const k=active?f.trace*(.0009+.00025*Math.sin(f.at*5+i*1.3)):0;
      place(mesh,i,tmp,k);
    }
    mesh.instanceMatrix.needsUpdate=true;
  };
  return {
    hide(){root.visible=false;},
    update(f:RetinaFrame,started:boolean){
      root.visible=true;
      corneaMat.opacity=started?.32:.42;lensMat.opacity=started?.36:.46;retinaMat.opacity=started?.38:.46;nerveMat.opacity=started?.38:.46;
      lightLine.visible=started&&f.light>.01;
      lightLineMat.opacity=.28*(started?f.trace:1);
      signalLine.visible=started&&f.signal>.01;
      signalLineMat.opacity=.3*(started?f.trace:1);
      // The gold light front travels cornea → lens → retina.
      for(let i=0;i<LIGHT;i++){
        const s=LIGHT>1?i/(LIGHT-1):1,p=lightPoint(s);
        const k=(started&&f.light>.01&&s<=f.light?1:0)*f.trace;
        lightDots.setMatrixAt(i,base.makeTranslation(p[0],p[1],p[2]+.0006).multiply(sc.makeScale(.00075*k,.00075*k,.00075*k)));
      }
      lightDots.instanceMatrix.needsUpdate=true;
      // The blue electrical signal travels retina → optic nerve → brain.
      dots(signalDots,signalCurve,f.signal,started&&f.signal>.01,f);
      // The retina absorbs photons as the rods and cones respond; the dots hold while the signal
      // leaves and fade at the natural end.
      const shown=Math.ceil(f.absorb*ABSORB);
      for(let i=0;i<ABSORB;i++){
        const k=started&&f.absorb>.01&&i<shown?f.trace*(.0010+.0003*Math.sin(f.at*3+i*.9)):0;
        place(absorbDots,i,absorb[i].p,k);
      }
      absorbDots.instanceMatrix.needsUpdate=true;
    },
    dispose(){
      root.removeFromParent();
      for(const m of [corneaMat,lensMat,retinaMat,nerveMat,lightMat,signalMat,lightLineMat,signalLineMat])m.dispose();
      sphere.dispose();lightLine.geometry.dispose();signalLine.geometry.dispose();
      lightDots.dispose();signalDots.dispose();absorbDots.dispose();
    },
  };
}

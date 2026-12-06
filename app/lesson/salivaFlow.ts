import * as T from 'three';
import {
  afferentPath, efferentPath, MEDULLA, MEDULLA_R, salivaAnchors, salivaPath, salivaPoint,
  SUBLINGUAL, SUBMANDIBULAR, TONGUE, type SalivaFrame, type Site,
} from './salivaSecretion';

// The salivary reflex in place: the submandibular and sublingual glands under the floor of the
// mouth, the tongue in front, and the medulla behind them. A blue front carries saliva from the
// gland hilum to the mouth floor; purple dots carry the taste signal to the medulla and the
// parasympathetic command back. A brown bolus sits on the tongue, gold enzyme dots appear in the
// glands, and lighter maltose fragments appear at the bolus as the starch is cut.
export function createSalivaFlow(scene:T.Scene,source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group();root.name='saliva-secretion';root.visible=false;scene.add(root);
  const subMat=new T.MeshStandardMaterial({color:0xb08a70,opacity:.55,transparent:true,depthWrite:false,roughness:.85,side:T.DoubleSide});
  const sublMat=new T.MeshStandardMaterial({color:0xb08a70,opacity:.55,transparent:true,depthWrite:false,roughness:.85,side:T.DoubleSide});
  const tongueMat=new T.MeshStandardMaterial({color:0xb58478,opacity:.5,transparent:true,depthWrite:false,roughness:.8,side:T.DoubleSide});
  const medMat=new T.MeshStandardMaterial({color:0x9d8fb0,opacity:.5,transparent:true,depthWrite:false,roughness:.8,side:T.DoubleSide});
  const add=(id:string,mat:T.Material,order:number)=>{const m=new T.Mesh(source(id),mat);m.name=id;m.renderOrder=order;root.add(m);};
  // One shared order keeps the depth sort honest: the nearest surface is drawn last, so each pin
  // sits on the structure actually seen at its pixel.
  add(SUBMANDIBULAR,subMat,17);add(SUBLINGUAL,sublMat,17);add(TONGUE,tongueMat,17);
  add(MEDULLA,medMat,17);add(MEDULLA_R,medMat,17);

  const ink=(color:number)=>new T.MeshBasicMaterial({color,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const signalLineMat=new T.LineBasicMaterial({color:0x8f6ac2,transparent:true,opacity:.22,depthTest:false,depthWrite:false});
  const routeLineMat=new T.LineBasicMaterial({color:0x4a9fd0,transparent:true,opacity:.3,depthTest:false,depthWrite:false});
  const frontMat=ink(0x4a9fd0), signalMat=ink(0x8f6ac2), enzymeMat=ink(0xd9a93c);
  const bolusMat=ink(0x8f5b32), maltoseMat=ink(0xe8c86a);
  const sphere=new T.SphereGeometry(1,12,10);
  // Lift the schematic lines and the bolus a little toward the camera so they read over the
  // translucent surfaces without covering the picked pixels of their carriers.
  const lift=(p:Site)=>new T.Vector3(p[0],p[1],p[2]+.0006);
  const curve=(pts:Site[])=>new T.CatmullRomCurve3(pts.map(lift),false,'catmullrom',.35);
  const route=new T.Line(new T.BufferGeometry().setFromPoints(salivaPath.map(lift)),routeLineMat);
  route.renderOrder=37;root.add(route);
  const affCurve=curve(afferentPath), effCurve=curve(efferentPath);
  const affLine=new T.Line(new T.BufferGeometry().setFromPoints(affCurve.getPoints(40)),signalLineMat);
  const effLine=new T.Line(new T.BufferGeometry().setFromPoints(effCurve.getPoints(40)),signalLineMat);
  affLine.renderOrder=37;effLine.renderOrder=37;root.add(affLine);root.add(effLine);

  const FRONT=42;
  const front=new T.InstancedMesh(sphere,frontMat,FRONT);front.renderOrder=40;front.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(front);
  const SIGNAL=4;
  const affDots=new T.InstancedMesh(sphere,signalMat,SIGNAL);affDots.renderOrder=41;affDots.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(affDots);
  const effDots=new T.InstancedMesh(sphere,signalMat,SIGNAL);effDots.renderOrder=41;effDots.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(effDots);
  // Enzyme dots inside the two glands, around their centres.
  const SUB_CENTER=new T.Vector3(.0223,1.5277,.0300), SUBL_CENTER=new T.Vector3(.0136,1.5255,.0523);
  const enzyme: {p:T.Vector3}[]=[];
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;enzyme.push({p:new T.Vector3(SUB_CENTER.x+Math.cos(a)*.0034,SUB_CENTER.y+(i%3-1)*.0026,SUB_CENTER.z+Math.sin(a)*.0022)});}
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;enzyme.push({p:new T.Vector3(SUBL_CENTER.x+Math.cos(a)*.0024,SUBL_CENTER.y+(i%3-1)*.0020,SUBL_CENTER.z+Math.sin(a)*.0030)});}
  const ENZYME=enzyme.length;
  const enzymeDots=new T.InstancedMesh(sphere,enzymeMat,ENZYME);enzymeDots.renderOrder=42;enzymeDots.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(enzymeDots);
  // The food bolus on the front of the tongue, and the maltose fragments that appear around it.
  const BOLUS:Site[]=[[-.0016,.0011,.0008],[.0012,.0018,.0006],[.0022,-.0004,.0007],[-.0008,-.0016,.0009],[.0006,-.0001,.0014],[-.0022,.0002,.0006],[.0015,.0006,.0011],[0,.0026,.0004]];
  const MALTOSE:Site[]=[[-.0018,-.0024,.0012],[-.0006,-.0026,.0013],[.0006,-.0022,.0012],[.0018,.0030,.0012],[.0026,.0024,.0011],[.0020,.0016,.0012]];
  const bolus=salivaAnchors.bolus;
  const bolusDots=new T.InstancedMesh(sphere,bolusMat,BOLUS.length);bolusDots.renderOrder=43;bolusDots.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(bolusDots);
  const maltoseDots=new T.InstancedMesh(sphere,maltoseMat,MALTOSE.length);maltoseDots.renderOrder=44;maltoseDots.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(maltoseDots);
  const base=new T.Matrix4(),sc=new T.Matrix4(),tmp=new T.Vector3();
  const place=(mesh:T.InstancedMesh,i:number,p:T.Vector3,k:number)=>mesh.setMatrixAt(i,base.makeTranslation(p.x,p.y,p.z).multiply(sc.makeScale(k,k,k)));
  const dots=(mesh:T.InstancedMesh,c:T.CatmullRomCurve3,progress:number,active:boolean,f:SalivaFrame)=>{
    for(let i=0;i<SIGNAL;i++){
      // The dots travel behind the leading edge, so a half-finished signal is visibly half way.
      const u=((i+1)/SIGNAL)*progress;
      c.getPointAt(Math.min(1,u),tmp);
      const k=active?f.trace*(.0009+.00025*Math.sin(f.at*5+i*1.3)):0;
      place(mesh,i,tmp,k);
    }
    mesh.instanceMatrix.needsUpdate=true;
  };
  return {
    hide(){root.visible=false;},
    update(f:SalivaFrame,started:boolean){
      root.visible=true;
      subMat.opacity=started?.4:.55;sublMat.opacity=started?.4:.55;tongueMat.opacity=started?.38:.5;medMat.opacity=started?.38:.5;
      route.visible=started&&f.flow>.01;
      routeLineMat.opacity=.3*(started?f.trace:1);
      affLine.visible=started&&f.afferent>.01;effLine.visible=started&&f.efferent>.01;
      signalLineMat.opacity=.22*(started?f.trace:1);
      for(let i=0;i<FRONT;i++){
        const s=FRONT>1?i/(FRONT-1):1,p=salivaPoint(s);
        const k=(started&&f.flow>.01&&s<=f.flow?1:0)*f.trace;
        front.setMatrixAt(i,base.makeTranslation(p[0],p[1],p[2]+.0006).multiply(sc.makeScale(.00075*k,.00075*k,.00075*k)));
      }
      front.instanceMatrix.needsUpdate=true;
      dots(affDots,affCurve,f.afferent,started&&f.afferent>.01,f);
      dots(effDots,effCurve,f.efferent,started&&f.efferent>.01,f);
      // Gland enzyme appears as secretion begins, one dot at a time, and fades at the natural end.
      const shown=Math.ceil(f.secrete*ENZYME);
      for(let i=0;i<ENZYME;i++){
        const k=started&&f.secrete>.01&&i<shown?f.trace*(.0010+.0003*Math.sin(f.at*3+i*.9)):0;
        place(enzymeDots,i,enzyme[i].p,k);
      }
      enzymeDots.instanceMatrix.needsUpdate=true;
      // The bolus arrives with the food and stays; the maltose joins it as digestion proceeds.
      const bolusShown=Math.ceil(f.food*BOLUS.length);
      for(let i=0;i<BOLUS.length;i++){
        const k=started&&f.food>.01&&i<bolusShown?0.00085:0;
        place(bolusDots,i,tmp.set(bolus[0]+BOLUS[i][0],bolus[1]+BOLUS[i][1],bolus[2]+BOLUS[i][2]+.0008),k);
      }
      bolusDots.instanceMatrix.needsUpdate=true;
      const maltoseShown=Math.ceil(f.digest*MALTOSE.length);
      for(let i=0;i<MALTOSE.length;i++){
        const k=started&&f.digest>.01&&i<maltoseShown?0.00062:0;
        place(maltoseDots,i,tmp.set(bolus[0]+MALTOSE[i][0],bolus[1]+MALTOSE[i][1],bolus[2]+MALTOSE[i][2]+.0008),k);
      }
      maltoseDots.instanceMatrix.needsUpdate=true;
    },
    dispose(){
      root.removeFromParent();
      for(const m of [subMat,sublMat,tongueMat,medMat,frontMat,signalMat,enzymeMat,bolusMat,maltoseMat,signalLineMat,routeLineMat])m.dispose();
      sphere.dispose();route.geometry.dispose();affLine.geometry.dispose();effLine.geometry.dispose();
      front.dispose();affDots.dispose();effDots.dispose();enzymeDots.dispose();bolusDots.dispose();maltoseDots.dispose();
    },
  };
}
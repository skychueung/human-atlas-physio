import * as T from 'three';
import {
  raasAnchors, raasRoutes, raasWindows, routeFade, type RaasFrame, type Site,
} from './raas';

// The renin-angiotensin-aldosterone system in place. A drop in renal perfusion makes the
// juxtaglomerular cells release renin; renin turns liver-made angiotensinogen into angiotensin I;
// pulmonary ACE turns angiotensin I into angiotensin II; angiotensin II constricts arterioles and
// makes the adrenal cortex release aldosterone, which returns to the kidney and drives Na+
// reabsorption, K+ secretion and water retention. Every route, dot and ion here is a declared
// schematic; the organs themselves are the original atlas meshes.
export function createRaasFlow(scene:T.Scene) {
  const root=new T.Group();root.name='raas';root.visible=false;scene.add(root);
  const ink=(color:number)=>new T.MeshBasicMaterial({color,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const colors={renin:0x3f9e6e,ang1:0xc9a227,ang2:0xd06a2a,aldo:0x8a5ab0,na:0x3f7fd0,k:0xd9c34a,water:0x4ab0c9} as const;
  type Key=keyof typeof colors;
  const mats=Object.fromEntries((Object.keys(colors) as Key[]).map(k=>[k,ink(colors[k])])) as Record<Key,T.MeshBasicMaterial>;
  const routeKeys=['renin','ang1','ang2','aldo'] as const;
  type RouteKey=typeof routeKeys[number];
  const lineMats=Object.fromEntries(routeKeys.map(k=>[k,new T.LineBasicMaterial({color:colors[k],transparent:true,opacity:.2,depthTest:false,depthWrite:false})])) as Record<RouteKey,T.LineBasicMaterial>;
  const sphere=new T.SphereGeometry(1,12,10);
  // Lift the schematic ink a little toward the camera so it reads over the organ surfaces.
  const lift=(p:Site)=>new T.Vector3(p[0],p[1],p[2]+.0012);
  const curves=raasRoutes.map(pts=>new T.CatmullRomCurve3(pts.map(lift),false,'catmullrom',.35));
  const lines=curves.map((c,i)=>{
    const line=new T.Line(new T.BufferGeometry().setFromPoints(c.getPoints(64)),lineMats[routeKeys[i]]);
    line.renderOrder=37;root.add(line);return line;
  });
  const N=6;
  const dots={
    renin:new T.InstancedMesh(sphere,mats.renin,N), ang1:new T.InstancedMesh(sphere,mats.ang1,N),
    ang2:new T.InstancedMesh(sphere,mats.ang2,N), aldo:new T.InstancedMesh(sphere,mats.aldo,N),
  };
  for(const k of routeKeys){const m=dots[k];m.renderOrder=41;m.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(m);}
  // The kidney's late-tubule effect: Na+ dots move from the tubular lumen back toward the blood,
  // K+ dots move the other way into the urine, and water follows the sodium. The ring is a flat
  // schematic on the kidney's anterior face.
  const K=raasAnchors.kidney, ringZ=K[2]+.013;
  const naAngles=[0,60,120,180,240,300].map(d=>d*Math.PI/180);
  const kAngles=[30,150,270].map(d=>d*Math.PI/180);
  const waterAngles=[90,210,330].map(d=>d*Math.PI/180);
  const naDots=new T.InstancedMesh(sphere,mats.na,naAngles.length);
  const kDots=new T.InstancedMesh(sphere,mats.k,kAngles.length);
  const waterDots=new T.InstancedMesh(sphere,mats.water,waterAngles.length);
  for(const m of [naDots,kDots,waterDots]){m.renderOrder=42;m.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(m);}
  const base=new T.Matrix4(),sc=new T.Matrix4(),tmp=new T.Vector3();
  const place=(mesh:T.InstancedMesh,i:number,p:T.Vector3,k:number)=>mesh.setMatrixAt(i,base.makeTranslation(p.x,p.y,p.z).multiply(sc.makeScale(k,k,k)));
  const clamp=(n:number)=>Math.min(1,Math.max(0,n));
  // A comet: the head sits at the current front and the tail trails behind, so a half-finished
  // route is visibly half way. The whole route fades out two seconds after its front arrives.
  const trail=(mesh:T.InstancedMesh,curve:T.CatmullRomCurve3,progress:number,fade:number,trace:number,at:number)=>{
    for(let i=0;i<N;i++){
      const u=Math.max(0,Math.min(1,progress-i*.07)), on=progress>.0001&&u>0;
      curve.getPointAt(u,tmp);
      const k=on?fade*trace*(.0034+.0004*Math.sin(at*6+i*1.1)):0;
      place(mesh,i,tmp,k);
    }
    mesh.instanceMatrix.needsUpdate=true;
  };
  const ring=(mesh:T.InstancedMesh,angles:number[],radius:(i:number)=>number,trace:number)=>{
    angles.forEach((a,i)=>{
      const r=radius(i);
      place(mesh,i,new T.Vector3(K[0]+Math.cos(a)*r,K[1]+Math.sin(a)*r*.8,ringZ),r>0?trace*.0032:0);
    });
    mesh.instanceMatrix.needsUpdate=true;
  };
  return {
    hide(){root.visible=false;},
    update(f:RaasFrame,started:boolean){
      root.visible=started;
      if(!started){for(const k of routeKeys)dots[k].visible=false;naDots.visible=kDots.visible=waterDots.visible=false;return;}
      const front=[f.renin,f.ang1,f.ang2,f.aldo];
      const fade=[routeFade(f.at,raasWindows.renin[1]),routeFade(f.at,raasWindows.ang1[1]),routeFade(f.at,raasWindows.ang2[1]),routeFade(f.at,raasWindows.aldo[1])];
      routeKeys.forEach((k,i)=>{
        const live=front[i]>.0001&&fade[i]>.001;
        dots[k].visible=live;lines[i].visible=live;
        lineMats[k].opacity=.2*fade[i]*f.trace;
        if(live)trail(dots[k],curves[i],front[i],fade[i],f.trace,f.at);
      });
      const retain=f.retain>.0001&&f.trace>.001;
      naDots.visible=kDots.visible=waterDots.visible=retain;
      if(retain){
        // Na+ travels inward as the tubule reabsorbs it; K+ travels outward into the urine; water
        // follows the sodium with a short delay.
        ring(naDots,naAngles,i=>{const p=clamp((f.retain-i*.03)/.85);return .022-.016*p;},f.trace);
        ring(kDots,kAngles,i=>{const p=clamp((f.retain-i*.03)/.85);return .006+.018*p;},f.trace);
        ring(waterDots,waterAngles,i=>{const p=clamp((f.retain-.12-i*.04)/.8);return .024-.014*p;},f.trace);
      }
    },
    dispose(){
      root.removeFromParent();
      for(const k of Object.keys(mats) as Key[])mats[k].dispose();
      for(const k of routeKeys)lineMats[k].dispose();
      sphere.dispose();
      lines.forEach(l=>l.geometry.dispose());
      for(const k of routeKeys)dots[k].dispose();
      naDots.dispose();kDots.dispose();waterDots.dispose();
    },
  };
}

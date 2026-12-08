import * as T from 'three';
import {
  vitdAnchors, vitdRoutes, vitdWindows, routeFade, type VitdFrame, type Site,
} from './vitaminD';

// The vitamin D activation pathway in place. UVB in the skin turns 7-dehydrocholesterol into
// vitamin D3; the liver 25-hydroxylates it; the kidney 1alpha-hydroxylates it into calcitriol; the
// small intestine absorbs Ca2+ under calcitriol, and the calcium is used for bone mineralisation.
// Every route, dot, ion and ring here is a declared schematic; the organs are the original meshes.
export function createVitaminDFlow(scene:T.Scene) {
  const root=new T.Group();root.name='vitamin-d';root.visible=false;scene.add(root);
  const ink=(color:number)=>new T.MeshBasicMaterial({color,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const colors={uv:0x9a6fd0,d3:0xe3c04a,calcidiol:0xc9a227,calcitriol:0xd06a2a,ca:0x3f7fd0} as const;
  type Key=keyof typeof colors;
  const mats=Object.fromEntries((Object.keys(colors) as Key[]).map(k=>[k,ink(colors[k])])) as Record<Key,T.MeshBasicMaterial>;
  const routeKeys=['d3','calcidiol','calcitriol','ca'] as const;
  type RouteKey=typeof routeKeys[number];
  const lineMats=Object.fromEntries(routeKeys.map(k=>[k,new T.LineBasicMaterial({color:colors[k],transparent:true,opacity:.2,depthTest:false,depthWrite:false})])) as Record<RouteKey,T.LineBasicMaterial>;
  const sphere=new T.SphereGeometry(1,12,10);
  // Lift the schematic ink a little toward the camera so it reads over the organ surfaces.
  const lift=(p:Site)=>new T.Vector3(p[0],p[1],p[2]+.0012);
  const curves=vitdRoutes.map(pts=>new T.CatmullRomCurve3(pts.map(lift),false,'catmullrom',.35));
  const lines=curves.map((c,i)=>{
    const line=new T.Line(new T.BufferGeometry().setFromPoints(c.getPoints(64)),lineMats[routeKeys[i]]);
    line.renderOrder=37;root.add(line);return line;
  });
  const N=6;
  const dots={
    d3:new T.InstancedMesh(sphere,mats.d3,N), calcidiol:new T.InstancedMesh(sphere,mats.calcidiol,N),
    calcitriol:new T.InstancedMesh(sphere,mats.calcitriol,N), ca:new T.InstancedMesh(sphere,mats.ca,N),
  };
  for(const k of routeKeys){const m=dots[k];m.renderOrder=41;m.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(m);}
  // UVB rays: violet beads above the chest skin. They stand for sunlight and fade when the skin
  // step is over.
  const S=vitdAnchors.skin;
  const uvPoints=Array.from({length:6},(_,i)=>new T.Vector3(S[0]+(i-2.5)*.012,S[1]+.048+(i%2)*.008,S[2]+.010+(i%3)*.004));
  const uvDots=new T.InstancedMesh(sphere,mats.uv,uvPoints.length);
  uvDots.renderOrder=41;uvDots.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(uvDots);
  // The duodenum's absorption: Ca2+ dots move from the lumen side toward the blood side.
  const D=vitdAnchors.duodenum, caZ=D[2]+.013;
  const caAngles=[0,60,120,180,240,300].map(d=>d*Math.PI/180);
  const caDots=new T.InstancedMesh(sphere,mats.ca,caAngles.length);
  // The rib's mineralisation: Ca2+ dots converge onto the bone surface.
  const R=vitdAnchors.rib, boneZ=R[2]+.013;
  const boneAngles=[30,90,150,210,270,330].map(d=>d*Math.PI/180);
  const boneDots=new T.InstancedMesh(sphere,mats.ca,boneAngles.length);
  for(const m of [caDots,boneDots]){m.renderOrder=42;m.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(m);}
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
  const ring=(mesh:T.InstancedMesh,angles:number[],center:Site,z:number,radius:(i:number)=>number,trace:number)=>{
    angles.forEach((a,i)=>{
      const r=radius(i);
      place(mesh,i,new T.Vector3(center[0]+Math.cos(a)*r,center[1]+Math.sin(a)*r*.8,z),r>0?trace*.0032:0);
    });
    mesh.instanceMatrix.needsUpdate=true;
  };
  return {
    hide(){root.visible=false;},
    update(f:VitdFrame,started:boolean){
      root.visible=started;
      if(!started){for(const k of routeKeys)dots[k].visible=false;uvDots.visible=caDots.visible=boneDots.visible=false;return;}
      const front=[f.d3,f.calcidiol,f.calcitriol,f.ca];
      const fade=[routeFade(f.at,vitdWindows.d3[1]),routeFade(f.at,vitdWindows.calcidiol[1]),routeFade(f.at,vitdWindows.calcitriol[1]),routeFade(f.at,vitdWindows.ca[1])];
      routeKeys.forEach((k,i)=>{
        const live=front[i]>.0001&&fade[i]>.001;
        dots[k].visible=live;lines[i].visible=live;
        lineMats[k].opacity=.2*fade[i]*f.trace;
        if(live)trail(dots[k],curves[i],front[i],fade[i],f.trace,f.at);
      });
      // The UV beads are lit while the skin step runs; they disappear with the D3 trail.
      const uvFade=routeFade(f.at,vitdWindows.d3[1]);
      uvDots.visible=f.uv>.0001&&uvFade>.001&&f.trace>.001;
      if(uvDots.visible){
        for(let i=0;i<uvPoints.length;i++)place(uvDots,i,uvPoints[i],uvFade*f.trace*(.0030+.0003*Math.sin(f.at*5+i*1.3)));
        uvDots.instanceMatrix.needsUpdate=true;
      }
      // The duodenal absorption ring: six Ca2+ dots close in while the gut step runs.
      const caFade=routeFade(f.at,vitdWindows.ca[1]);
      const caOn=f.ca>.0001&&caFade>.001&&f.trace>.001;
      caDots.visible=caOn;
      if(caOn)ring(caDots,caAngles,D,caZ,i=>{const p=clamp((f.ca-i*.03)/.85);return .022-.016*p;},f.trace*caFade);
      // The bone mineralisation ring: Ca2+ converges on the rib during the final step.
      const boneOn=f.bone>.0001&&f.trace>.001;
      boneDots.visible=boneOn;
      if(boneOn)ring(boneDots,boneAngles,R,boneZ,i=>{const p=clamp((f.bone-i*.03)/.85);return .018-.012*p;},f.trace);
    },
    dispose(){
      root.removeFromParent();
      for(const k of Object.keys(mats) as Key[])mats[k].dispose();
      for(const k of routeKeys)lineMats[k].dispose();
      sphere.dispose();
      lines.forEach(l=>l.geometry.dispose());
      for(const k of routeKeys)dots[k].dispose();
      uvDots.dispose();caDots.dispose();boneDots.dispose();
    },
  };
}

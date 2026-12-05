import * as T from 'three';
import { pupilSites as s,type PupilFrame,type Site } from './pupillaryReflex';

// A cutaway teaching overlay in atlas coordinates. Left/right are anatomical, not screen coordinates.
export function createPupilReflexFlow(scene:T.Scene){
  const root=new T.Group();root.visible=false;scene.add(root);
  const ink=(color:number)=>new T.MeshBasicMaterial({color,depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide,toneMapped:false});
  const ray=ink(0xab631a),axon=ink(0x245c61),impulse=ink(0x103d42),iris=ink(0x6c9186),opening=ink(0x162627),edge=ink(0x3f615a);
  const ball=new T.SphereGeometry(.00145,12,8),relay=new T.OctahedronGeometry(.0019),disc=new T.CircleGeometry(1,48);
  const V=(p:Site)=>new T.Vector3(...p);
  const mirror=([x,y,z]:Site):Site=>[-.00130-x,y,z];
  const group=()=>{const g=new T.Group();root.add(g);return g;};
  function symbol(g:T.Group,geo:T.BufferGeometry,mat:T.Material,p:Site,order:number){const m=new T.Mesh(geo,mat);m.renderOrder=order;m.position.set(...p);g.add(m);return m;}
  function route(g:T.Group,points:Site[],mat:T.Material,radius=.00038,order=40){
    const path=new T.CatmullRomCurve3(points.map(V));const line=new T.Mesh(new T.TubeGeometry(path,36,radius,6,false),mat);line.renderOrder=order;g.add(line);return path;
  }
  function runner(g:T.Group,path:T.Curve<T.Vector3>,mat=impulse,scale=1){const dot=symbol(g,ball,mat,[0,0,0],45);dot.scale.setScalar(scale);
    return (t:number,show=true)=>{dot.visible=show;path.getPointAt(Math.max(0,Math.min(1,t)),dot.position);};}
  const eyes=[s.rightEye,s.leftEye].map(p=>{
    const r=.00625;symbol(root,disc,edge,p,46).scale.setScalar(r);
    symbol(root,disc,iris,p,47).scale.setScalar(r*.93);
    return {r,aperture:symbol(root,disc,opening,p,48)};
  });
  const lamp=group(),lightInEye=group(),aff=group(),central=group(),eff=group();
  // Draw the external beam up to the pupil on top of the schematic iris. Intraocular light stays behind it.
  const source:Site=[-.047,1.626,.089],lightPath=route(lamp,[source,s.rightEye],ray,.00037,49);
  symbol(lamp,new T.RingGeometry(.0015,.0024,22),ray,source,44);
  const lightToRetina=route(lightInEye,[s.rightEye,s.retina],ray,.00034);
  const enter=runner(lamp,lightPath,ray),arrive=runner(lightInEye,lightToRetina,ray);
  const common=runner(aff,route(aff,[s.retina,[-.02379,1.60135,.03202],[-.01564,1.60642,.02239],[-.00794,1.61315,.01186],s.chiasm],axon));
  // The two paths represent populations of uncrossed and crossed retinal fibers, not one branching axon.
  const preR:Site=[-.006,1.621,-.026],ewR:Site=[-.0038,1.617,-.017];
  const tractR:Site[]=[[-.0156,1.61934,-.0017],[-.02242,1.61918,-.01151],[-.02003,1.61708,-.02140],preR];
  const tracts=[tractR,tractR.map(mirror)].map(pts=>runner(aff,route(aff,[s.chiasm,...pts],axon)));
  const pre=[preR,mirror(preR)],ew=[ewR,mirror(ewR)];
  const projections=pre.flatMap(a=>ew.map(b=>runner(central,route(central,[a,b],axon),impulse,.65)));
  for(const p of [...pre,...ew])symbol(central,relay,impulse,p,44).scale.setScalar(.72);
  const ipsi=(points:Site[],side:number)=>side?points.map(mirror):points;
  const outputs=[s.rightGanglion,s.leftGanglion].map((ganglion,side)=>{
    symbol(eff,relay,impulse,ganglion,44);
    const viaIII=route(eff,[ew[side],...ipsi([[-.0075,1.611,-.011],[-.01478,1.60876,.01451],[-.01795,1.60326,.02333]],side),ganglion],axon);
    const shortCiliary=route(eff,[ganglion,...ipsi([[-.02892,1.60121,.03956],[-.03033,1.59998,.04668]],side),side?s.leftRim:s.rightRim],axon);
    return [runner(eff,viaIII),runner(eff,shortCiliary)];
  });
  return {hide:()=>{root.visible=false;},update:(f:PupilFrame)=>{
    root.visible=true;lightInEye.visible=f.i===0;aff.visible=f.i===1;central.visible=f.i===2;eff.visible=f.i===3;
    for(const e of eyes)e.aperture.scale.setScalar(e.r*f.aperture);
    enter(f.u/.55,f.i===0&&f.u<.55);arrive((f.u-.55)/.45,f.u>=.55);
    if(aff.visible){common(f.u/.45,f.u<.45);for(const p of tracts)p((f.u-.45)/.55,f.u>=.45);}
    if(central.visible)for(const p of projections)p(f.u);
    if(eff.visible)for(const [preganglionic,postganglionic] of outputs){preganglionic(f.u/.6,f.u<.6);postganglionic((f.u-.6)/.4,f.u>=.6);}
  }};
}

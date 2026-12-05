import * as T from 'three';
import { DOME_BASE,DOME_GAIN,domeApex,diaphragmY,tracheaSite,type BreathFrame,type Point } from './tidalBreath';

// Restrict the deformation to the diaphragm in the muscular draw batch. Transform normals by the inverse transpose as well.
export function diaphragmShader(src:string,partIndex:number){
  const test=`tidalExcursion > 0.0 && abs(partIndex - ${partIndex.toFixed(1)}) < 0.1 && position.y > ${DOME_BASE}`;
  return 'uniform float tidalExcursion;\n'+src
    .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>\nif (${test}) objectNormal.y /= 1.0 - ${DOME_GAIN} * tidalExcursion;`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>\nif (${test}) transformed.y -= ${DOME_GAIN} * tidalExcursion * (position.y - ${DOME_BASE});`);
}
const fork:Point=[-.0002,1.373,-.0146];
// Lumen landmarks from axial sections of FJ2541, FJ2539 and FJ2450. These are direction markers, not individual air parcels.
const airways:Point[][]=[
  [[-.00069,1.468,.0013],[-.00069,1.448,-.00155],tracheaSite,[-.00075,1.400,-.00942],fork],
  [fork,[-.0097,1.365,-.0167],[-.0158,1.354,-.0185],[-.0216,1.346,-.0202],[-.0296,1.330,-.0213]],
  [fork,[.0096,1.365,-.0172],[.0193,1.353,-.0211],[.0263,1.346,-.0231],[.0362,1.337,-.0250]],
];
export function createTidalBreathFlow(scene:T.Scene){
  const root=new T.Group();root.visible=false;scene.add(root);
  const ink=(color:number)=>new T.MeshBasicMaterial({color,depthTest:false,depthWrite:false,transparent:true,toneMapped:false});
  const air=ink(0x195778),landmark=ink(0x85572e);const cone=new T.ConeGeometry(.0042,.011,16),stem=new T.CylinderGeometry(.00155,.00155,.007,10);
  const arrows=airways.map(pts=>{const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),group=new T.Group();
    const tip=new T.Mesh(cone,air),tail=new T.Mesh(stem,air);tail.position.y=-.007;tip.renderOrder=tail.renderOrder=44;group.add(tip,tail);root.add(group);return {curve,group};});
  const spot=new T.Mesh(new T.SphereGeometry(.0025,16,10),landmark);spot.renderOrder=44;spot.position.set(...domeApex);root.add(spot);
  // A broken reference line through the resting apex makes its return visible even after rotating the chest.
  const dash=new T.BoxGeometry(.005,.0012,.0012);for(const x of [-.010,0,.010]){const tick=new T.Mesh(dash,landmark);tick.position.set(domeApex[0]+x,domeApex[1],domeApex[2]);tick.renderOrder=43;root.add(tick);}
  const up=new T.Vector3(0,1,0),tangent=new T.Vector3();
  return {hide:()=>{root.visible=false;},update:(f:BreathFrame)=>{
    root.visible=true;spot.position.y=diaphragmY(domeApex[1],f.fill);
    for(const {curve,group} of arrows){group.visible=f.flow!=='none';if(!group.visible)continue;
      const u=.12+.76*f.fill;curve.getPointAt(u,group.position);curve.getTangentAt(u,tangent);if(f.flow==='out')tangent.negate();group.quaternion.setFromUnitVectors(up,tangent);
    }
  }};
}

import type {LessonView} from './model';

export const HEMOSTASIS_KEY=434, HEMOSTASIS_END=32;
export const HEMOSTASIS_TITLE='第二十课｜止血三联反应：小动脉破损后怎样封住';
export const HEMOSTASIS_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/18-5-hemostasis';

// FJ2219 is the left brachial artery (FMA22692): a closed, tapered tube, 383 vertices.
// The lesson takes one short segment of it; the injury sits on the side facing the camera.
export const ARTERY='FJ2219';
export const arteryConcepts=new Set(['FMA22692']);
export const startsHemostasis=(id:string)=>id===ARTERY;

type P=[number,number,number];
// The lumen centre of the chosen cross-section, measured with through-rays.
export const lumenCenter:P=[0.1744,1.268,-0.0246];
// Vessel axis, radial (toward the camera) and circumferential directions, orthonormal and right-handed
// (axis × tangent = radial), so the cut-away basis is a pure rotation.
export const vesselAxis:P=[0.25462,-0.96699,0.01021];
export const vesselRadial:P=[0.13497,0.04599,0.98978];
export const vesselTangent:P=[0.95757,0.25064,-0.14222];
export const lumenRadius=0.0017, wallRadius=0.0029;
// The injury is a point on the camera-facing wall; the two ends of the tracked segment.
export const injury:P=[0.1748,1.2681,-0.0217];
export const vesselUp:P=[0.1725,1.2768,-0.022];
export const vesselDown:P=[0.1771,1.2594,-0.0216];

export function vesselPoint(s:number,u=0,r=0):P{
  return [lumenCenter[0]+vesselAxis[0]*s+vesselTangent[0]*u+vesselRadial[0]*r,
    lumenCenter[1]+vesselAxis[1]*s+vesselTangent[1]*u+vesselRadial[1]*r,
    lumenCenter[2]+vesselAxis[2]*s+vesselTangent[2]*u+vesselRadial[2]*r];
}

export const hemostasisView:LessonView={
  key:HEMOSTASIS_KEY,close:true,
  focus:{center:[0.1744,1.268,-0.0246],direction:[.12,.03,1],distance:.075,width:.06,portraitReserve:352,pinClass:'hemostasis-pin'},
  labels:[
    {name:'左肱动脉',ids:[ARTERY],startPart:ARTERY,anchor:vesselUp,side:'left'},
    {name:'损伤处',ids:[ARTERY],anchor:injury,side:'right'},
    {name:'远心段',ids:[ARTERY],anchor:vesselDown,side:'right'},
  ],
  state:{visible:['integumentary'],selected:[ARTERY],isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};

export const hemostasisStages=[
  {at:0,inspectAt:2,short:'定位',title:'一段完整的小动脉，管壁没有破损',text:'左肱动脉的一段被放大。管腔里流动着血液，管壁此时完整，血小板在血流中单独漂浮。接下来，面向观察者的一侧管壁受损。'},
  {at:6,inspectAt:9,short:'血管痉挛',title:'管壁平滑肌收缩，破口变小',text:'血管壁受损后，管壁中的平滑肌立刻收缩，血管痉挛使管径缩小、破口变窄，血流减慢。这一反应持续数分钟到数十分钟，是止血的第一步。'},
  {at:13,inspectAt:16,short:'血小板栓',title:'血小板黏附在暴露的胶原上，聚成栓',text:'管壁破损后内皮下胶原暴露。血小板变得有突起、带黏性，黏附在胶原与破损的内皮上，并在 von Willebrand 因子的帮助下彼此聚集成血小板栓，暂时堵住破口。'},
  {at:20,inspectAt:23,short:'凝血',title:'纤维蛋白网把血细胞网在栓里',text:'凝血级联把可溶的纤维蛋白原转成不溶的纤维蛋白丝，交织成网。网中困住血小板与血细胞，血小板栓变成更牢固的血凝块。'},
  {at:26,inspectAt:28,short:'终态',title:'血块封住破口，血管腔重新通血',text:'血块堵住破口，管腔恢复连续，血液重新流过。后续的血块回缩、纤维蛋白溶解与血管修复不在本课展开；课程停在血块形成后的位置。'},
] as const;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function move(a:number,b:number,t:number){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}

export function hemostasisFrame(time:number){
  const at=Math.max(0,Math.min(HEMOSTASIS_END,time));
  const phase=hemostasisStages.reduce((n,s,i)=>at>=s.at?i:n,0);
  // Spasm narrows the segment; after the clot seals the vessel relaxes and flow resumes.
  const spasm=move(6,9,at)*(1-.75*move(25,31,at));
  // Platelets arrive at the injury, pile up, and stay.
  const platelets=move(13,18,at);
  const plateletCount=Math.round(platelets*6);
  // Fibrin strands appear after the platelet plug and lengthen.
  const fibrin=move(20,26,at);
  // Plasma flow slows with the spasm and resumes once the clot seals the gap.
  const flow=1-.75*move(6,10,at)+.55*move(24,29,at);
  const clot=at>=20?move(20,24,at):0;
  // The breach opens as the wall is damaged at 6 s and is sealed by the clot after 24 s.
  const injuryOpen=move(5,7,at)*(1-move(24,29,at));
  return {at,phase,stage:hemostasisStages[phase],spasm,platelets,plateletCount,fibrin,flow,clot,
    injuryOpen,ended:at===HEMOSTASIS_END};
}
export type HemostasisFrame=ReturnType<typeof hemostasisFrame>;
// Inset: the injury sits at x 196 on the wall; upstream is the left half of the vessel.
export const insetX=(f:number)=>44+(232-44)*f;
export const hemostasisFractions={upstream:.08,injury:.62,downstream:.92};

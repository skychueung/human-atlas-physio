import type {LessonView} from './model';

export const GLOTTAL_KEY=428, GLOTTAL_END=28;
export const GLOTTAL_TITLE='第十四课｜吸气时的声门外展：环杓后肌怎样打开气道';
export const GLOTTAL_SOURCE='https://www.kenhub.com/en/library/anatomy/posterior-cricoarytenoid-muscle';
export type Side='left'|'right';
export type Tissue='muscle'|'arytenoid'|'ligament';
export type Point=[number,number,number];
export const sides:Side[]=['left','right'];
export const parts={left:{muscle:'FJ2782',arytenoid:'FJ2775',ligament:'FJ2787'},right:{muscle:'FJ2800',arytenoid:'FJ2792',ligament:'FJ2805'},cricoid:'FJ2769',thyroid:'FJ2808'} as const;
export const glottalIds=[parts.cricoid,parts.thyroid,...sides.flatMap(s=>Object.values(parts[s]))];
export const startsGlottal=(id:string)=>sides.some(s=>parts[s].muscle===id);
export const glottalConcepts=new Set(['FMA46576','FMA46577','FMA46578','FMA55244','FMA55245','FMA55246']);
// The approximate pivots lie in the basal joint regions. The front/back markers are original ligament vertices.
// Base and insertion are muscle surface landmarks used to check the direction of shortening.
type Marks={pivot:Point; front:Point; back:Point; entry:Point; base:Point; insertion:Point};
export const marks:Record<Side,Marks>={
  left:{pivot:[.0047772,1.4825785,-.0024155],front:[.00013523,1.48230124,.015102],back:[.00165582,1.48206115,.002821],entry:[.004615904,1.475915947,-.007045709],base:[.00407779,1.47246122,-.0054798],insertion:[.00657085,1.48273122,-.0036949]},
  right:{pivot:[-.0055658,1.4824799,-.0022538],front:[-.00144219,1.48232114,.015111],back:[-.00297206,1.48206115,.002608],entry:[-.005775088,1.475885874,-.007051502],base:[-.00548889,1.47247124,-.0054557],insertion:[-.00807248,1.48265123,-.0031602]},
};
export const glottalPins=[
  {name:'左环杓后肌',ids:[parts.left.muscle],startPart:parts.left.muscle,anchor:marks.left.entry,side:'left',anatomicalSide:'left',tissue:'muscle'},
  {name:'声韧带后端',ids:[parts.right.ligament],anchor:marks.right.back,side:'right',anatomicalSide:'right',tissue:'ligament'},
  {name:'前端附着',ids:[parts.right.ligament],anchor:marks.right.front,side:'right',anatomicalSide:'right',tissue:'ligament'},
] satisfies (LessonView['labels'][number] & {anatomicalSide:Side; tissue:Tissue})[];
export const glottalView:LessonView={key:GLOTTAL_KEY,close:true,
  focus:{center:[-.00065,1.4809,.0025],direction:[.04,1,-.60],distance:.082,width:.041,portraitReserve:350,pinClass:'glottal-pin'},
  labels:glottalPins,
  state:{visible:['integumentary'],selected:glottalIds,isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};
export const glottalStages=[
  {at:0,inspectAt:2,short:'静息',title:'不发声时，声门裂留有间隙',text:'两条声韧带是声带内的地标。前端附着在甲状软骨，后端连着杓状软骨的声带突。比较前端方点与后端圆点。'},
  {at:4,inspectAt:7,short:'牵拉',title:'两侧环杓后肌牵拉杓状软骨',text:'吸气时，两侧环杓后肌收缩，从环状软骨后板牵拉各自杓状软骨上的肌突。另一处突起叫声带突，连着声韧带。'},
  {at:9,inspectAt:12,short:'外展',title:'肌突受牵，声带突向外转',text:'杓状软骨在环杓关节处向外转。声带突带着两侧声韧带后端分开，前端仍固定在甲状软骨上。'},
  {at:15,inspectAt:18,short:'通气',title:'声门裂增宽，空气向气管通过',text:'环杓后肌打开了通道。胸廓扩张使肺泡压低于大气压，空气沿压差流入。看空气标记从咽侧穿过声门，移向气管。'},
  {at:21,inspectAt:24,short:'复位',title:'吸气驱动减弱，回到原来的开度',text:'不再维持额外的外展，两侧后端逐渐回到起始位置。声带仍然分开，既没有闭合，也没有振动发声。'},
] as const;
function smooth(a:number,b:number,t:number){const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);}
export function glottalFrame(time:number){
  const at=Math.max(0,Math.min(GLOTTAL_END,time)),phase=glottalStages.reduce((n,s,i)=>at>=s.at?i:n,0);
  return {at,phase,stage:glottalStages[phase],drive:smooth(4,8,at)*(1-smooth(20,24,at)),open:smooth(5.5,15,at)*(1-smooth(21,27.5,at)),
    air:at>=15&&at<21?(at-15)/6:null,ended:at===GLOTTAL_END};
}
export type GlottalFrame=ReturnType<typeof glottalFrame>;
export const airwayPoint=(u:number):Point=>[-.00065,1.4902-.016*u,.007];
export function tissueWeight(t:Tissue,y:number,z:number){return t==='arytenoid'?1:t==='ligament'?1-smooth(.0032,.0143,z):smooth(1.4745,1.4821,y);}
// A qualitative bilateral rigid turn + short posterior glide. Tissue at the vocal process follows it;
// the anterior ligament and the lower origin of the posterior muscle remain anchored.
export function jointPose(side:Side,opening:number){
  const sign=side==='left'?1:-1,angle=sign*.54*opening;
  return {p:marks[side].pivot,c:Math.cos(angle)-1,s:Math.sin(angle),dx:sign*.00015*opening,dz:-.00085*opening};
}
export function moved(x:number,y:number,z:number,w:number,pose:ReturnType<typeof jointPose>):Point {
  const dx=x-pose.p[0],dz=z-pose.p[2];return[x+w*(pose.c*dx+pose.s*dz+pose.dx),y,z+w*(-pose.s*dx+pose.c*dz+pose.dz)];
}
export function tissuePoint(side:Side,t:Tissue,p:Point,opening:number){return moved(...p,tissueWeight(t,p[1],p[2]),jointPose(side,opening));}

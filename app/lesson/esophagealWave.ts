import type { LessonView } from './model';

export const SWALLOW_KEY=425, SWALLOW_END=32, ESOPHAGUS='FJ2563', STOMACH='FJ2564';
export const SWALLOW_TITLE='第十一课｜食管蠕动：同一食团怎样进入胃';
export const SWALLOW_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/23-3-the-mouth-pharynx-and-esophagus';
type Point=[number,number,number];
// Axial section midpoints of FJ2563. The last few points traverse the distal overlap into FJ2564.
const route:Point[]=[
  [.00017,1.45,-.00914],[.00023,1.43,-.01281],[.00037,1.41,-.01666],[.00052,1.39,-.02112],
  [.00044,1.37,-.02582],[.00031,1.35,-.02850],[.00048,1.33,-.02856],[.00062,1.31,-.02719],
  [.00094,1.29,-.02446],[.00194,1.27,-.01940],[.00358,1.25,-.01177],[.00632,1.23,-.00182],
  [.00817,1.22,.00439],[.01258,1.21,.01143],[.016,1.202,.016],[.022,1.197,.021],
  [.033,1.191,.027],[.052,1.183,.035],
];
export function atHeight(y:number):Point{
  let i=0;while(i<route.length-2&&y<route[i+1][1])i++;
  const a=route[i],b=route[i+1],t=Math.max(0,Math.min(1,(a[1]-y)/(a[1]-b[1])));
  return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])];
}
// Orient the long axis along the bend, particularly where the food enters the stomach obliquely.
export function bolusAxis(y:number):Point{
  const a=atHeight(y+.002),b=atHeight(y-.002),dx=a[0]-b[0],dy=a[1]-b[1],dz=a[2]-b[2],length=Math.hypot(dx,dy,dz);
  return [dx/length,dy/length,dz/length];
}
export const ORAL_Y=1.445, GATE_Y=1.208, GASTRIC_Y=1.183, BOLUS_RADII:Point=[.0045,.0065,.0021];
export const gateSite=atHeight(GATE_Y),gateX=225;
export const swallowView:LessonView={key:SWALLOW_KEY,close:true,
  focus:{center:[.025,1.293,.013],distance:.77,width:.33,portraitReserve:350,pinClass:'swallow-pin'},
  labels:[{name:'食管',ids:[ESOPHAGUS],anchor:[-.00013,1.40344,-.01291],startPart:ESOPHAGUS,side:'left'},
    {name:'下括约区',ids:[ESOPHAGUS],anchor:gateSite,side:'left'},
    {name:'胃',ids:[STOMACH],anchor:[.078715,1.165731,.081934],side:'right'}],
  state:{visible:['integumentary'],selected:[ESOPHAGUS,STOMACH],isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};
export const swallowStages=[
  {at:0,inspectAt:1,short:'起点',title:'一次吞咽，一个食团',text:'蓝色食团已进入食管上段。观察它后方的管壁，以及更远处、位置固定的食管下括约区。',caption:'起点在食管内，口咽期已略去'},
  {at:4,inspectAt:9,short:'推进',title:'后方收缩，前方容纳',text:'食团后方的环行肌收缩，局部管腔变窄。前方管段舒张，容纳向胃移动的食团。',caption:'相邻管段依次收缩，收缩带始终位于食团的口侧'},
  {at:13,inspectAt:17,short:'下段',title:'食团未到，下括约区已舒张',text:'推进波继续向胃侧传递。食管下端的括约区已舒张，食团抵达时通过的阻力较低。',caption:'位置固定的下括约区已放行'},
  {at:21,inspectAt:22.1,short:'入胃',title:'同一食团通过下括约区',text:'食团通过已舒张的食管下端，进入胃腔。推进波在食管下端结束。',caption:'食管 → 下括约区 → 胃腔'},
  {at:27,inspectAt:30,short:'复位',title:'食团通过后，静息张力恢复',text:'食团已全部入胃。下括约区恢复静息张力，有助于限制胃内容物反流。',caption:'食团留在胃内，下括约区恢复张力'},
] as const;
const ramp=(a:number,b:number,t:number)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u);};
// The cutaway straightens the body route: the lower sphincter remains at one drawing coordinate.
export const cutX=(y:number)=>y>=GATE_Y?23+(ORAL_Y-y)*202/(ORAL_Y-GATE_Y):gateX+(GATE_Y-y)*53/(GATE_Y-GASTRIC_Y);
export function swallowFrame(time:number){
  const at=Math.min(SWALLOW_END,Math.max(0,time));let i=0;while(i+1<swallowStages.length&&at>=swallowStages[i+1].at)i++;
  const foodY=ORAL_Y+(GASTRIC_Y-ORAL_Y)*ramp(2,27,at),waveY=foodY+.017;
  const wave=at>=2&&waveY>=GATE_Y+.003,open=ramp(0,7,at)*(1-ramp(27,30.5,at));
  const gate=at===0?'静息':at<7?'舒张中':at<=27?'已舒张':at<30.5?'恢复中':'静息';
  return {at,i,stage:swallowStages[i],foodY,food:atHeight(foodY),foodX:cutX(foodY),waveY,waveX:cutX(waveY),wave,open,gate,ended:at===SWALLOW_END};
}
export type SwallowFrame=ReturnType<typeof swallowFrame>;
// Illustrated local lumen half-width. Not a measured calibre or pressure.
export function lumen(x:number,f:SwallowFrame){
  const bump=(center:number,width:number)=>Math.exp(-(((x-center)/width)**2));
  const ordinary=9+15*ramp(gateX+2,gateX+31,x);
  const width=ordinary+(x<gateX?5*bump(f.foodX+4,12):0)-(f.wave?6.3*bump(f.waveX,6.5):0);
  const gateWeight=bump(gateX,7);return width*(1-gateWeight)+(1.4+11*f.open)*gateWeight;
}

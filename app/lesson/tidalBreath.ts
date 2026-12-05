import type { LessonView } from './model';

export const BREATH_KEY=423, BREATH_END=30, DIAPHRAGM='FJ3131';
export const BREATH_TITLE='第九课｜一次平静呼吸：膈肌、肺泡压与气流';
export const BREATH_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing';
export type Point=[number,number,number];
export const diaphragmEntry:Point=[-.06282,1.23520,.08710];
export const domeApex:Point=[-.05574,1.27067,.01604];
export const tracheaSite:Point=[-.00073,1.423,-.00534];
// Coordinate-dependent displacement of the actual atlas mesh; low attachments do not translate with the dome.
export const DOME_BASE=1.18, DOME_GAIN=.30;
export const diaphragmY=(y:number,fill:number)=>y-DOME_GAIN*fill*Math.max(0,y-DOME_BASE);
export const breathView:LessonView={key:BREATH_KEY,close:true,
  labels:[{name:'膈肌',ids:[DIAPHRAGM],startPart:DIAPHRAGM,anchor:diaphragmEntry},{name:'气管',ids:['FJ2541'],anchor:tracheaSite}],
  state:{visible:['integumentary'],selected:[DIAPHRAGM,'FJ2541','FJ2539','FJ2450'],isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};
export const breathStages=[
  {at:0,inspectAt:2,short:'起点',title:'起点：肺内仍有空气',text:'一次平静呼气刚结束。膈穹隆在较高位置，肺泡压等于大气压，气道开放但没有净气流。'},
  {at:4,inspectAt:8.5,short:'吸气',title:'膈肌收缩，空气流入',text:'膈穹隆下移，肋间外肌也帮助扩张胸廓。肺经胸膜耦联随之扩张，肺泡压低于大气压，空气沿气道流入。'},
  {at:13,inspectAt:14.5,short:'吸气末',title:'肺仍较大，净气流已停',text:'膈穹隆仍在低位，肺内气量较多。肺泡压已与大气压相等，即使气道开放，空气也不再净流入。此处放慢展示，不是屏气。'},
  {at:16,inspectAt:21.5,short:'平静呼气',title:'吸气肌舒张，空气流出',text:'膈肌舒张、穹隆回升。弹性回缩使肺容积减小，肺泡压高于大气压，空气流出；平静呼气不是主动挤压肺。'},
  {at:27,inspectAt:28.5,short:'呼气末',title:'回到呼气末，肺没有排空',text:'肺泡压再次等于大气压，净气流停止。肺内留下的是功能残气量，而不是零。'},
] as const;
export function breathFrame(time:number){
  const at=Math.min(BREATH_END,Math.max(0,time));let i=0;
  while(i+1<breathStages.length&&at>=breathStages[i+1].at)i++;
  const stage=breathStages[i],u=(at-stage.at)/((breathStages[i+1]?.at??BREATH_END)-stage.at);
  // Tidal excursion above FRC (not absolute lung volume). Flow follows its derivative; pressure is relative to atmosphere.
  const smooth=u*u*(3-2*u),speed=4*u*(1-u);
  const fill=i===1?smooth:i===2?1:i===3?1-smooth:0;
  const delta=i===1?-speed:i===3?speed*9/11:0;
  const flow=delta<0?'in':delta>0?'out':'none';
  const direction=flow==='in'?'空气流入':flow==='out'?'空气流出':'无净气流';
  const pressure=delta<0?'肺泡压低于大气压':delta>0?'肺泡压高于大气压':'肺泡压等于大气压';
  return {at,i,stage,fill,delta,flow,direction,pressure,ended:at===BREATH_END} as const;
}
export type BreathFrame=ReturnType<typeof breathFrame>;

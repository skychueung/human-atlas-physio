import type { LessonView } from './model';

export const CYCLE_KEY = 421;
export const CYCLE_END = 32;
export const CYCLE_TITLE = '第七课｜左心室一搏中的瓣膜与血流';
export const CYCLE_SOURCE = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle';
export const LV_CAVITY = 'FJ2422';
// The atlas calls FJ2428 the ventricular wall, without assigning it to just the left side.
export const startsCardiacCycle = (id:string) => id===LV_CAVITY || id==='FJ2428';
export const cardiacConcepts = new Set(['FMA7088','FMA7101','FMA9466','FMA13884']);
const mitralLeaflets = ['FJ2420','FJ2432'];
const aorticCusps = ['FJ2426','FJ2431','FJ2435'];
type Point = [number,number,number];
// Representative points inside atlas cavities and at the two valve orifices.
export const heartSites:Record<'atrium'|'ventricle'|'mitral'|'aortic'|'aorta',Point> = {
  atrium:[.029,1.333,-.005], ventricle:[.052,1.277,.040], mitral:[.034,1.303,.008],
  aortic:[.020,1.323,.019], aorta:[-.0005,1.354,.0339],
};
export const cycleView:LessonView = {
  key:CYCLE_KEY, close:true,
  labels:[{name:'左心室腔',ids:[LV_CAVITY],startPart:LV_CAVITY,anchor:heartSites.ventricle},
    {name:'主动脉瓣',ids:aorticCusps,anchor:heartSites.aortic},
    {name:'二尖瓣',ids:mitralLeaflets,anchor:heartSites.mitral}],
  state:{selected:[LV_CAVITY,'FJ2425','FJ3413',...mitralLeaflets,...aorticCusps], visible:['integumentary'],
    isolate:false, explode:0, rotate:false, reset:0, view:'front'},
};

export const cycleStages = [
  {at:0, inspectAt:3, short:'等容收缩', title:'两瓣同闭，左室升压',
    text:'左室压超过左房压，二尖瓣关闭。此时左室压仍低于主动脉压。进、出左室的瓣口都已关闭，室压继续升高。', volume:'舒张末容积不变'},
  {at:6, inspectAt:10, short:'射血', title:'主动脉瓣打开，左室射血',
    text:'左室压超过主动脉压，主动脉瓣被推开。血液经主动脉瓣流出。射血结束后，左室内仍有余血。', volume:'左室容积减小'},
  {at:15, inspectAt:18, short:'等容舒张', title:'两瓣再闭，左室降压',
    text:'主动脉压超过左室压，主动脉瓣关闭。此时左室压尚高于左房压，二尖瓣仍闭合。左室舒张，室压继续下降。', volume:'收缩末容积不变'},
  {at:21, inspectAt:24.5, short:'被动充盈', title:'二尖瓣打开，血液流入左室',
    text:'左室压降到左房压以下，二尖瓣开放。左房的血液流进舒张的左室，主动脉瓣保持关闭。', volume:'左室容积增大'},
  {at:28, inspectAt:30, short:'心房收缩', title:'左房收缩，补充最后一段充盈',
    text:'舒张末期，左房收缩把另一部分血液送入左室。左室再次开始收缩时，二尖瓣随压差反转而关闭。', volume:'左室继续充盈'},
] as const;

const ease = (t:number) => t*t*(3-2*t);
const mix = (a:number,b:number,t:number) => a+(b-a)*ease(t);
export function cycleFrame(time:number) {
  const at=Math.min(CYCLE_END,Math.max(0,time));
  let i=0;
  while(i+1<cycleStages.length && at>=cycleStages[i+1].at) i++;
  const stage=cycleStages[i], fraction=(at-stage.at)/((cycleStages[i+1]?.at??CYCLE_END)-stage.at);
  const ended=at===CYCLE_END;
  const aortic=i===1, mitral=i>=3 && !ended;
  const flow=aortic?'out':mitral?'in':'closed';
  // Drawing coordinates for relative pressure and expansion. The smallest outline still contains blood.
  // Both valves closed means a varying pressure but EXACTLY constant chamber geometry.
  let pressure:number, expansion:number;
  switch(i){
    case 0: pressure=mix(.13,.73,fraction); expansion=1; break;
    case 1: pressure=fraction<.38?mix(.73,.95,fraction/.38):mix(.95,.65,(fraction-.38)/.62); expansion=mix(1,0,fraction); break;
    case 2: pressure=mix(.65,.07,fraction); expansion=0; break;
    case 3: pressure=mix(.07,.09,fraction); expansion=mix(0,.78,fraction); break;
    default: pressure=mix(.09,.13,fraction); expansion=mix(.78,1,fraction);
  }
  const flowLabel=aortic?'左室 → 主动脉':mitral?'左房 → 左室':'无跨瓣血流';
  return {at,i,stage,ended,pressure,expansion,mitral,aortic,flow,flowLabel} as const;
}
export type CycleFrame = ReturnType<typeof cycleFrame>;

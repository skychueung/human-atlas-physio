import type { LessonView } from './model';

export const PUPIL_KEY=422, PUPIL_END=28;
export const PUPIL_TITLE='第八课｜单眼受光与双眼缩瞳';
export const PUPIL_SOURCE='https://nba.uth.tmc.edu/neuroscience/s3/chapter07.html';
export const RIGHT_IRIS='FJ1348';
export const pupilConcepts=new Set(['FMA58236','FMA58235','FMA12514']);
export type Site=[number,number,number];
// Front view: anatomical right is the viewer's left. Start on the temporal iris tissue, not the pupil hole.
export const pupilSites={
  rightRim:[-.03546,1.59560,.06206], leftRim:[.03370,1.59593,.06227],
  rightEye:[-.03108,1.59584,.0627], leftEye:[.02976,1.59585,.0627],
  retina:[-.0309,1.59638,.04157], chiasm:[-.0031,1.61810,.0053],
  midbrain:[-.00065,1.620,-.025], rightGanglion:[-.02542,1.60336,.03243], leftGanglion:[.02411,1.60334,.03242],
} satisfies Record<string,Site>;
export const pupilView:LessonView={key:PUPIL_KEY,close:true,
  labels:[{name:'右虹膜',ids:[RIGHT_IRIS],startPart:RIGHT_IRIS,anchor:pupilSites.rightRim},
    {name:'左虹膜',ids:['FJ1297'],anchor:pupilSites.leftRim},
    {name:'中脑',ids:['FJ1817','FJ1770'],anchor:pupilSites.midbrain}],
  state:{visible:['integumentary'],selected:[RIGHT_IRIS,'FJ1297','FJ1367','FJ1316','FJ1364','FJ1313','FJ1818','FJ1771',
    'FJ1820','FJ1773','FJ1817','FJ1770','FJ1339','FJ1288','FJ1370','FJ1319','FJ1344','FJ1293'],
    isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};
export const pupilStages=[
  {at:0,inspectAt:2.5,short:'右眼受光',title:'光只进入右眼',route:'入射光 → 右眼视网膜',text:'光穿过右眼瞳孔到达视网膜。左眼没有受到这束光的直接照射。'},
  {at:5,inspectAt:9,short:'视神经传入',title:'右侧视网膜发出神经信号',route:'右视神经 → 视交叉 → 两侧视束',text:'沿右视神经走的是神经信号，不是光。右眼鼻侧视网膜纤维在视交叉处越过中线，颞侧纤维留在同侧。'},
  {at:11,inspectAt:14,short:'中脑分送',title:'中脑把输入送到两侧',route:'顶盖前区 → 双侧动眼神经副核',text:'顶盖前区的神经元投射到两侧动眼神经副核，因此单眼的输入可以驱动双侧传出。图上核团位置为示意。'},
  {at:16,inspectAt:20,short:'双侧传出',title:'两侧虹膜各收到一条指令',route:'动眼神经 → 睫状神经节 → 睫状短神经',text:'两侧副交感节前纤维随各自的动眼神经走行，在睫状神经节换元；节后纤维通向同侧瞳孔括约肌。'},
  {at:22,inspectAt:25.5,short:'双瞳缩小',title:'光照一眼，两侧瞳孔同时缩小',route:'右眼：直接反射　左眼：间接反射',text:'两侧虹膜中的瞳孔括约肌收缩，缩小的是中央的孔，不是整个眼球或虹膜。'},
] as const;
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
export function pupilFrame(time:number){
  const at=Math.min(PUPIL_END,Math.max(0,time));let i=0;
  while(i+1<pupilStages.length&&at>=pupilStages[i+1].at)i++;
  const stage=pupilStages[i],u=clamp((at-stage.at)/((pupilStages[i+1]?.at??PUPIL_END)-stage.at));
  const t=clamp((at-22)/5),constriction=t*t*(3-2*t);
  // Fraction of the illustrated iris radius, shared by both pupils in the SVG and the atlas overlay.
  return {at,i,stage,u,aperture:.58-.32*constriction,ended:at===PUPIL_END};
}
export type PupilFrame=ReturnType<typeof pupilFrame>;

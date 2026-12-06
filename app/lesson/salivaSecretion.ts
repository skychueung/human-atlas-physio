import type { LessonView } from './model';

export const SALIVA_KEY=444, SALIVA_END=32;
export const SALIVA_TITLE='第三十课｜唾液分泌与淀粉消化的开始：食物入口后腺体怎样工作';
export const SALIVA_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/23-3-the-mouth-pharynx-and-esophagus';
export const SUBMANDIBULAR='FJ2766', SUBLINGUAL='FJ2765', TONGUE='FJ2761';
export const MEDULLA='FJ1769', MEDULLA_R='FJ1831';
export const salivaConcepts=new Set(['FMA59803','FMA59805','FMA54640','FMA62004']);
export const startsSaliva=(id:string)=>id===SUBMANDIBULAR;
export type Site=[number,number,number];
// The left submandibular and sublingual glands sit under the floor of the mouth; the tongue fills
// the oral cavity, and the medulla oblongata (two half meshes) carries the salivary nuclei. The
// gland ducts are not in the atlas, so the short duct segment is a declared bridge.
export const salivaAnchors={
  submandibular:[0.01738,1.5198,0.04152], sublingual:[0.00823,1.52072,0.06325],
  tongue:[-0.00056,1.53373,0.06984], medulla:[0.00177,1.58,-0.01556],
  bolus:[-0.00035,1.53233,0.0697],
} satisfies Record<string,Site>;
export const salivaView:LessonView={key:SALIVA_KEY,close:true,
  focus:{center:[0.005,1.548,0.012],direction:[.10,.02,1],distance:.18,width:.08,portraitReserve:345,pinClass:'saliva-pin'},
  labels:[{name:'下颌下腺',ids:[SUBMANDIBULAR],startPart:SUBMANDIBULAR,anchor:salivaAnchors.submandibular,side:'right'},
    {name:'舌下腺',ids:[SUBLINGUAL],anchor:salivaAnchors.sublingual,side:'right'},
    {name:'舌',ids:[TONGUE],anchor:salivaAnchors.tongue,side:'left'},
    {name:'延髓',ids:[MEDULLA,MEDULLA_R],anchor:salivaAnchors.medulla,side:'right'}],
  state:{visible:['integumentary'],selected:[SUBMANDIBULAR,SUBLINGUAL,TONGUE,MEDULLA,MEDULLA_R],isolate:false,explode:0,rotate:false,reset:0,view:'front'}};
// The saliva route: submandibular hilum → anterior gland surface → sublingual medial surface →
// the floor of the mouth at the tongue. The two short links are the absent ducts (bridges).
export const salivaPath:Site[]=[
  [0.01569,1.52672,0.03836],
  [0.01638,1.52125,0.04083],
  [0.01021,1.51969,0.05830],
  [0.00024,1.51678,0.05195],
];
// The visible front moves along the four control points without overshooting their surfaces.
export function salivaPoint(s:number):Site {
  const u=Math.min(1,Math.max(0,s))*(salivaPath.length-1);
  const i=Math.min(salivaPath.length-2,Math.floor(u)),t=u-i;
  return salivaPath[i].map((v,k)=>v+(salivaPath[i+1][k]-v)*t) as Site;
}
// Taste and touch travel from the tongue to the medulla (afferent); the parasympathetic command
// returns to the glands (efferent). Both neural paths are schematic.
export const afferentPath:Site[]=[
  [-0.00035,1.53233,0.06970],[0.00450,1.52600,0.03500],[0.00650,1.54500,0.00500],[0.00177,1.58000,-0.01556],
];
export const efferentPath:Site[]=[
  [0.00177,1.58000,-0.01556],[0.00950,1.55200,0.00400],[0.01450,1.53600,0.02000],[0.01569,1.52672,0.03836],
];
export const salivaStages=[
  {at:0,inspectAt:2.5,short:'定位',title:'下颌下腺、舌下腺与舌在同一条通路上',route:'下颌下腺 → 舌下腺 → 口腔底',text:'下颌下腺和舌下腺位于口腔底与下颌下方，它们的导管开口在口腔底；延髓的唾液核控制分泌。'},
  {at:4,inspectAt:6,short:'食物入口',title:'食物在口腔里刺激味觉与触觉',route:'食物 → 舌与口腔黏膜',text:'食物进入口腔，舌和口腔黏膜的味觉、触觉感受器被激活，信号沿传入神经送往延髓的唾液核。'},
  {at:8,inspectAt:10.5,short:'延髓指令',title:'唾液核发出副交感指令',route:'延髓唾液核 → 面神经与舌咽神经 → 腺体',text:'延髓唾液核通过副交感神经把指令送到下颌下腺和舌下腺。图中的神经路径为示意。'},
  {at:12,inspectAt:15,short:'腺体分泌',title:'腺泡分泌含淀粉酶的唾液',route:'腺泡 → 导管 → 口腔',text:'腺泡细胞分泌含唾液淀粉酶、黏蛋白和溶菌酶的唾液，经导管流入口腔。'},
  {at:19,inspectAt:22,short:'唾液入口腔',title:'唾液润湿食团',route:'下颌下腺与舌下腺 → 口腔底 → 食团',text:'唾液沿导管进入口腔底，与食团混合，使食团润湿、便于吞咽。'},
  {at:24,inspectAt:27.5,short:'淀粉水解',title:'唾液淀粉酶把淀粉切成麦芽糖',route:'淀粉 → 麦芽糖',text:'唾液淀粉酶在口腔内开始把淀粉的长链切成较短的麦芽糖；化学图在下方放大示意。'},
] as const;
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const move=(a:number,b:number,at:number)=>clamp((at-a)/(b-a));
export function salivaFrame(time:number){
  const at=Math.min(SALIVA_END,Math.max(0,time));let i=0;
  while(i+1<salivaStages.length&&at>=salivaStages[i+1].at)i++;
  const food=move(4,8,at), afferent=move(4,9,at), efferent=move(8,14,at), secrete=move(12,20,at);
  const flow=move(19,27,at), digest=move(24,31,at), trace=1-move(30,32,at);
  return {at,phase:i,stage:salivaStages[i],food,afferent,efferent,secrete,flow,digest,trace,ended:at===SALIVA_END};
}
export type SalivaFrame=ReturnType<typeof salivaFrame>;
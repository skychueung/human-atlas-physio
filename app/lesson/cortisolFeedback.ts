import type { LessonView } from './model';

export const HPA_KEY=424, HPA_END=32;
export const HPA_TITLE='第十课｜皮质醇对下丘脑和垂体的负反馈';
export const HPA_SOURCE='https://www.yourhormones.info/hormones/cortisol/';
export const RIGHT_ADRENAL='FJ3130', LEFT_ADRENAL='FJ3129';
export const startsHpa=(id:string)=>id===RIGHT_ADRENAL||id===LEFT_ADRENAL;
export const adrenalConcepts=new Set(['FMA9604','FMA15629','FMA15630']);
type Point=[number,number,number];
// Anterior surface vertices, not concept bounding-box centres. The pituitary and each adrenal are whole-gland landmarks.
export const hpaSites:Record<'hypothalamus'|'pituitary'|'right'|'left',Point>={
  hypothalamus:[-.003131,1.619961,.008342], pituitary:[-.000405,1.606991,.010255],
  right:[-.045446,1.143451,-.002222], left:[.050258,1.164231,-.020062],
};
export const hpaView:LessonView={key:HPA_KEY,close:true,
  labels:[{name:'下丘脑',ids:['FJ1760','FJ1808'],anchor:hpaSites.hypothalamus},
    {name:'垂体',ids:['FJ1796'],anchor:hpaSites.pituitary},
    {name:'右肾上腺',ids:[RIGHT_ADRENAL],startPart:RIGHT_ADRENAL,anchor:hpaSites.right},
    {name:'左肾上腺',ids:[LEFT_ADRENAL],startPart:LEFT_ADRENAL,anchor:hpaSites.left}],
  state:{visible:['integumentary'],selected:['FJ1760','FJ1808','FJ1796',RIGHT_ADRENAL,LEFT_ADRENAL],isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};
export const hpaStages=[
  {at:0,inspectAt:2,short:'应激',title:'应激输入增强下丘脑的分泌',text:'这里观察健康成人的一次应激反应。下丘脑神经分泌细胞增加促肾上腺皮质激素释放激素（CRH）的释放。',route:'应激输入 → 下丘脑：CRH 释放增强'},
  {at:4,inspectAt:7,short:'门脉',title:'CRH 经垂体门脉到前叶',text:'CRH 在正中隆起进入毛细血管，经门脉到垂体前叶，刺激促肾上腺皮质激素（ACTH）分泌。它不用先绕行全身。',route:'下丘脑 → CRH 经门脉 → 垂体前叶'},
  {at:10,inspectAt:14.5,short:'ACTH',title:'ACTH 随血到达两侧肾上腺',text:'垂体前叶释放的 ACTH 进入体循环，在两侧肾上腺皮质束状带发挥作用。它不是沿神经下行，也不以髓质为本课靶点。',route:'垂体前叶 → ACTH 经体循环 → 双侧皮质'},
  {at:17,inspectAt:20.5,short:'皮质醇',title:'束状带合成并释放皮质醇',text:'ACTH 促进皮质束状带细胞合成并释放皮质醇，血中皮质醇随之升高。髓质分泌的肾上腺素不是本轴的产物。',route:'肾上腺皮质束状带 → 皮质醇入血'},
  {at:23,inspectAt:30,short:'负反馈',title:'皮质醇反馈到两个上游部位',text:'升高的皮质醇反馈作用于下丘脑和垂体前叶。即使应激输入仍在，CRH 和 ACTH 的分泌也受到抑制，而不是完全关闭。',route:'血中皮质醇 ⊣ 下丘脑和垂体前叶'},
] as const;

const ramp=(start:number,end:number,t:number)=>{const u=Math.max(0,Math.min(1,(t-start)/(end-start)));return u*u*(3-2*u);};
export function hpaFrame(time:number){
  const at=Math.min(HPA_END,Math.max(0,time));let i=0;
  while(i+1<hpaStages.length&&at>=hpaStages[i+1].at)i++;
  const stage=hpaStages[i],u=(at-stage.at)/((hpaStages[i+1]?.at??HPA_END)-stage.at);
  // Teaching strengths, not concentrations or an endocrine kinetic model. Input stays on; both releases remain nonzero.
  const feedback=ramp(26,30,at),cortisolRise=ramp(17,23,at);
  const crhDrive=.23+.73*ramp(0,4,at)*(1-.82*feedback),acthDrive=.22+.72*ramp(7.5,13,at)*(1-.80*feedback);
  return {at,i,u,stage,feedback,cortisolRise,crhDrive,acthDrive,ended:at===HPA_END};
}
export type HpaFrame=ReturnType<typeof hpaFrame>;

export function hpaPinLabel(name:string,f:HpaFrame,started:boolean){
  if(!started)return name.endsWith('肾上腺')?`${name} · 开始`:name;
  if(name==='下丘脑')return f.feedback>.05?'下丘脑 · CRH↓':f.i<=1?'下丘脑 · CRH':name;
  if(name==='垂体')return f.feedback>.05?'垂体 · ACTH↓':f.i===2?'垂体 · ACTH':name;
  return f.i===2?`${name} · 靶点`:f.i===3?`${name} · 皮质`:name;
}

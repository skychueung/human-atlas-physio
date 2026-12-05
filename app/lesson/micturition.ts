import type {LessonView} from './model';

export const MICTURITION_KEY=432, MICTURITION_END=30;
export const MICTURITION_TITLE='第十八课｜排尿反射：膀胱怎样排空';
export const MICTURITION_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/25-2-gross-anatomy-of-urine-transport';

// FJ3149 is the urinary bladder (FMA15900): 126 vertices, a closed shell around the pelvic midline.
// FJ3148 is the urethra (FMA19667), FJ3139 the prostate, FJ3144/FJ3146 the two ureters.
export const BLADDER='FJ3149';
export const URETHRA='FJ3148';
export const prostate='FJ3139';
export const ureters=['FJ3144','FJ3146'];
export const startsMicturition=(id:string)=>id===BLADDER;
export const micturitionConcepts=new Set(['FMA15900']);

type P=[number,number,number];

// A visible anterior wall point (vertex on the front of the dome, normal facing the lesson camera).
export const bladderEntry:P=[-0.0006,0.8954,0.0282];
// Bladder neck, where the urethra leaves the bladder; the internal sphincter sits here.
export const bladderNeck:P=[-0.0004,0.8678,-0.0185];
// The proximal urethra passes through the pelvic floor: the external sphincter is at this height.
export const externalSphincter:P=[-0.001,0.8455,0.045];
// Distal urethral opening, for orientation only (the lowest original urethral vertex).
export const urethralOpening:P=[0.00029,0.7888,0.08306];

// Points along the urethra, recovered from its own vertices by height; used for the flow.
const urethraPath:P[]=[
  [-0.0004,0.8678,-0.0185],[-0.0008,0.858,-0.0153],[-0.0006,0.854,0.009],[-0.0007,0.850,0.0245],
  [-0.0006,0.846,0.0405],[-0.0009,0.842,0.0669],[-0.0007,0.834,0.0727],[-0.0011,0.830,0.0749],
  [-0.0003,0.826,0.0772],[-0.0004,0.818,0.0783],[-0.0004,0.810,0.0814],[-0.0005,0.802,0.0824],
  [0.00029,0.7888,0.08306],
];
export function urethraPoint(u:number):P{
  const t=Math.min(1,Math.max(0,u))*(urethraPath.length-1),i=Math.min(urethraPath.length-2,Math.floor(t)),w=t-i;
  const a=urethraPath[i],b=urethraPath[i+1];
  return [a[0]+w*(b[0]-a[0]),a[1]+w*(b[1]-a[1]),a[2]+w*(b[2]-a[2])];
}

export const micturitionView:LessonView={
  key:MICTURITION_KEY,close:true,
  focus:{center:[-0.0008,0.852,0.018],direction:[.35,.28,1],distance:.36,width:.21,portraitReserve:352,pinClass:'micturition-pin'},
  labels:[
    {name:'膀胱',ids:[BLADDER],startPart:BLADDER,anchor:bladderEntry,side:'right'},
    {name:'膀胱颈',ids:[BLADDER],anchor:bladderNeck,side:'right'},
    {name:'尿道外口',ids:[URETHRA],anchor:urethralOpening,side:'left'},
  ],
  state:{visible:['integumentary'],selected:[BLADDER,URETHRA],isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};

export const micturitionStages=[
  {at:0,inspectAt:2,short:'储尿',title:'膀胱在储尿，两处括约肌都关着',text:'尿液经输尿管进入膀胱。膀胱壁的逼尿肌放松、顺应扩张；膀胱颈的内括约肌（平滑肌）和盆底的尿道外括约肌（骨骼肌）都保持收缩，尿液留在膀胱内。'},
  {at:5,inspectAt:8,short:'牵张信号',title:'膀胱壁被牵张，信号送往骶髓',text:'膀胱充盈到一定程度，壁内的牵张感受器被激活，传入信号沿盆神经送到骶段脊髓。这是一条脊髓反射弧，在婴儿期就已存在。'},
  {at:10,inspectAt:14,short:'逼尿肌收缩',title:'副交感传出使逼尿肌收缩',text:'骶髓发出副交感传出，经盆神经到膀胱壁，释放乙酰胆碱使逼尿肌收缩，膀胱内压升高。同时内括约肌被抑制而放松。'},
  {at:17,inspectAt:20,short:'外括约肌',title:'尿道外括约肌放松，尿液排出',text:'骶髓抑制支配外括约肌的躯体运动神经元，盆底骨骼肌放松。此时若选择排尿，尿液经膀胱颈进入尿道排出；成人也能主动收紧外括约肌推迟排尿。'},
  {at:24,inspectAt:26,short:'排空',title:'膀胱排空，两处括约肌重新关闭',text:'逼尿肌持续收缩把尿液排空，随后内、外括约肌重新收缩，逼尿肌放松，膀胱回到储尿状态。课程停在排空后的静息状态。'},
] as const;

const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function move(a:number,b:number,t:number){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}

// The lesson follows one bolus of urine: the detrusor contracts, the internal sphincter opens,
// then the external sphincter opens and the bolus travels the urethra to the outside.
export function micturitionFrame(time:number){
  const at=Math.max(0,Math.min(MICTURITION_END,time));
  const phase=micturitionStages.reduce((n,s,i)=>at>=s.at?i:n,0);
  // Bladder volume proxy: fills slightly, then empties between 15 and 24 s.
  const volume=at<5?move(0,5,at)*.22
    :at<15?.22
    :at<24?.22*(1-move(15,24,at))
    :0;
  const detrusor=at>=10&&at<24?move(10,13,at)*(1-move(21,24,at)):0;
  const internalOpen=at>=12&&at<24?move(12,14,at)*(1-move(21,24,at)):0;
  const externalOpen=at>=17&&at<24?move(17,19,at)*(1-move(21,24,at)):0;
  const flow=at>=18&&at<24?move(18,20,at)*(1-move(21,24,at)):0;
  const bolus=at>=18?move(18,24,at):0;
  // The bolus is drawn only while it is travelling; after 26 s it has left the body.
  const bolusShown=at>=18&&at<26;
  return {at,phase,stage:micturitionStages[phase],volume,detrusor,internalOpen,externalOpen,flow,bolus,bolusShown,
    stretch:at>=5&&at<15,afferent:at>=5&&at<12,efferent:at>=10&&at<20,ended:at===MICTURITION_END};
}
export type MicturitionFrame=ReturnType<typeof micturitionFrame>;

// Inset geometry: bladder 40, internal sphincter 92, external sphincter 150, urethral opening 262.
export const insetX={
  bladder:46,
  internal:110,
  external:176,
  outlet:262,
};

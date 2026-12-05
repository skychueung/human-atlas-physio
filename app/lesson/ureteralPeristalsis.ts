import type {LessonView} from './model';

export const URETER_KEY=435, URETER_END=30;
export const URETER_TITLE='第二十一课｜输尿管蠕动：尿液怎样被送进膀胱';
export const URETER_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/25-2-gross-anatomy-of-urine-transport';

// FJ3144 is the left ureter (FMA15572): 441 vertices, a long closed tube from the renal pelvis
// to the bladder wall. FJ3145 is the left kidney, FJ3149 the urinary bladder, kept as context.
export const URETER='FJ3144';
export const KIDNEY='FJ3145';
export const BLADDER='FJ3149';
export const startsUreter=(id:string)=>id===URETER;
export const ureterConcepts=new Set(['FMA15572','FMA9704']);

type P=[number,number,number];

// The centreline, recovered from the ureter's own vertices by height. It starts just below the
// renal pelvis and ends where the ureter pierces the bladder wall obliquely.
export const ureterPath:P[]=[
  [0.0396,0.920,-0.0361],[0.0394,0.924,-0.0366],[0.0394,0.928,-0.0365],[0.0370,0.940,-0.0313],
  [0.0357,0.944,-0.0279],[0.0348,0.948,-0.0245],[0.0319,0.964,-0.0018],[0.0312,0.968,0.0010],
  [0.0312,0.972,0.0054],[0.0309,0.976,0.0070],[0.0296,0.988,0.0137],[0.0297,0.992,0.0141],
  [0.0295,0.996,0.0173],[0.0293,1.000,0.0168],[0.0290,1.004,0.0173],[0.0292,1.008,0.0159],
  [0.0294,1.012,0.0148],[0.0291,1.040,0.0097],[0.0292,1.044,0.0088],[0.0304,1.064,0.0018],
  [0.0327,1.0598,0.0046],
];
// Arc-length table, so s=0 is the bladder end and s=1 the renal-pelvis end.
const segLen:number[]=[0];
for(let i=1;i<ureterPath.length;i++){
  const a=ureterPath[i-1],b=ureterPath[i];
  segLen.push(segLen[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]));
}
export const ureterLength=segLen[segLen.length-1];
export function ureterPoint(s:number):P{
  const d=Math.max(0,Math.min(1,s))*ureterLength;
  let i=1;while(i<segLen.length&&segLen[i]<d)i++;
  const a=ureterPath[i-1],b=ureterPath[i];
  const w=(d-segLen[i-1])/(segLen[i]-segLen[i-1]||1);
  return [a[0]+w*(b[0]-a[0]),a[1]+w*(b[1]-a[1]),a[2]+w*(b[2]-a[2])];
}
// Direction of travel at s, from the renal pelvis (1) toward the bladder (0).
export function ureterTangent(s:number):P{
  const a=ureterPoint(Math.min(1,s+.01)),b=ureterPoint(Math.max(0,s-.01));
  const d=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])||1;
  return [(a[0]-b[0])/d,(a[1]-b[1])/d,(a[2]-b[2])/d];
}

// Label anchors are original vertices: one on the kidney near the pelvis, one on the mid-ureter,
// one on the bladder wall beside the oblique entry.
export const pelvisAnchor:P=[0.0417,1.0781,-0.0109];
export const midAnchor:P=[0.0287,1.0052,0.0196];
export const bladderAnchor:P=[0.0302,0.8931,-0.0143];

export const ureterView:LessonView={
  key:URETER_KEY,close:true,
  focus:{center:[0.036,1.0,-0.008],direction:[.05,.02,1],distance:.45,width:.34,portraitReserve:352,pinClass:'ureter-pin'},
  labels:[
    {name:'肾盂',ids:[KIDNEY],anchor:pelvisAnchor,side:'right'},
    {name:'输尿管',ids:[URETER],startPart:URETER,anchor:midAnchor,side:'left'},
    {name:'膀胱',ids:[BLADDER],anchor:bladderAnchor,side:'right'},
  ],
  state:{visible:['integumentary'],selected:[URETER,KIDNEY,BLADDER],isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};

export const ureterStages=[
  {at:0,inspectAt:2,short:'定位',title:'肾盂把尿液送进输尿管',text:'左肾的肾盂在肾门处收窄成输尿管。尿液在这里并不靠重力被动流下：输尿管的管壁有纵行与环行两层平滑肌，能把尿团一段段推向膀胱。'},
  {at:5,inspectAt:8,short:'起搏',title:'肾盂起搏点发起一次蠕动波',text:'肾盂与输尿管上段有起搏活动，像起搏点一样周期性发起收缩。一次蠕动波从肾盂开始，沿着输尿管向下传播，把管腔里的尿团包在波的前方。'},
  {at:10,inspectAt:13,short:'蠕动',title:'环行肌收缩、纵行肌缩短，把尿团推向前',text:'蠕动波经过处，环行肌收缩使管腔变窄，纵行肌缩短使该段变短，尿团被挤向下方。波的前方管腔舒张，准备接纳尿团。'},
  {at:17,inspectAt:20,short:'推进',title:'尿团沿输尿管继续推进',text:'尿团在连续的蠕动波之间被逐段推送，不会倒流。输尿管在骨盆内先向外侧绕行，再转向内侧接近膀胱，全程约 30 厘米。'},
  {at:24,inspectAt:26,short:'入膀胱',title:'斜行穿入膀胱壁，单向阀关闭',text:'输尿管在靠近膀胱时转向内侧，斜着穿过膀胱壁。这一段斜行隧道形成生理性的单向阀：尿液进入膀胱时把它推开，膀胱内压升高时把它压闭，防止尿液返流回输尿管。'},
] as const;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function move(a:number,b:number,t:number){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}

// One bolus of urine is followed from the renal pelvis to the bladder.
// s runs 1 (pelvis) → 0 (bladder), so the drawn position is 1 - s.
export function ureterFrame(time:number){
  const at=Math.max(0,Math.min(URETER_END,time));
  const phase=ureterStages.reduce((n,s,i)=>at>=s.at?i:n,0);
  const travel=move(6,26,at);
  const s=1-travel;
  // The contraction ring follows behind the bolus, closing the segment it has just passed.
  const ring=Math.min(1,s+.14);
  // Wall squeeze while the wave is travelling; the tube relaxes at the end.
  const squeeze=move(6,9,at)*(1-move(25,29,at));
  // The oblique tunnel opens as the bolus reaches it and closes behind it.
  const valve=move(22,24,at)*(1-move(26,29,at));
  // Fraction of the bolus already inside the bladder.
  const entry=move(24,28,at);
  return {at,phase,stage:ureterStages[phase],s,travel,ring,squeeze,valve,entry,
    // The bolus leaves the frame once it is inside the bladder; the closed tunnel remains.
    bolusShown:at>=6&&entry<.95,ended:at===URETER_END};
}
export type UreterFrame=ReturnType<typeof ureterFrame>;

// Inset: renal pelvis at x 44, bladder entry at x 232.
export const insetX=(f:number)=>44+(232-44)*f;
export const ureterFractions={pelvis:1,mid:.55,entry:0};

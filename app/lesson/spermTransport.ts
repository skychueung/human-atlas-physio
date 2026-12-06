import type { LessonView } from './model';

export const SPERM_KEY=443, SPERM_END=32;
export const SPERM_TITLE='第二十九课｜精子的成熟与输送：从睾丸到尿道';
export const SPERM_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/27-1-anatomy-and-physiology-of-the-male-reproductive-system';
export const TESTIS='FJ3138';
export const EPIDIDYMIS='FJ3136';
export const DUCT='FJ3135';
export const VESICLE='FJ3137';
export const PROSTATE='FJ3139';
export const URETHRA='FJ3148';
export const spermConcepts=new Set(['FMA7212','FMA18257','FMA19236','FMA19388','FMA9600','FMA19667']);
export const startsSperm=(id:string)=>id===TESTIS;
export type Site=[number,number,number];
// The left testis, epididymis, deferent duct, seminal vesicle, prostate and urethra as the atlas
// separates them. The single path follows the sperm: testis upper pole → epididymis head/body/tail →
// deferent duct up the spermatic cord, over the pelvic brim and down behind the bladder to the
// ampulla → ejaculatory duct through the prostate → urethra to the external orifice.
export const spermAnchors={
  testis:[0.02055,0.77949,0.06252], duct:[0.09959,0.93204,0.02650],
  vesicle:[0.02991,0.88789,-0.03785], prostate:[-0.00085,0.86352,-0.00354],
  urethra:[-0.00052,0.82272,0.07688],
} satisfies Record<string,Site>;
export const spermView:LessonView={key:SPERM_KEY,close:true,
  focus:{center:[0.030,0.855,0.012],direction:[.10,.03,1],distance:.34,width:.18,portraitReserve:345,pinClass:'sperm-pin'},
  labels:[{name:'睾丸',ids:[TESTIS],startPart:TESTIS,anchor:spermAnchors.testis,side:'left'},
    {name:'输精管',ids:[DUCT],anchor:spermAnchors.duct,side:'right'},
    {name:'精囊',ids:[VESICLE],anchor:spermAnchors.vesicle,side:'right'},
    {name:'前列腺',ids:[PROSTATE],anchor:spermAnchors.prostate,side:'left'},
    {name:'尿道',ids:[URETHRA],anchor:spermAnchors.urethra,side:'right'}],
  state:{visible:['integumentary'],selected:[TESTIS,EPIDIDYMIS,DUCT,VESICLE,PROSTATE,URETHRA],isolate:false,explode:0,rotate:false,reset:0,view:'front'}};
export const spermPath:Site[]=[
  [0.01947,0.79673,0.05434],
  [0.02093,0.80281,0.05272],[0.02250,0.80160,0.04850],[0.02370,0.79520,0.04440],[0.02340,0.79130,0.04370],
  [0.02030,0.78470,0.04220],[0.01920,0.77770,0.04320],[0.01904,0.77738,0.04324],
  [0.01853,0.77325,0.04184],[0.02060,0.83640,0.04390],[0.02130,0.84620,0.04670],[0.02330,0.85620,0.04750],
  [0.02820,0.87350,0.05090],[0.03990,0.89170,0.05160],[0.06190,0.90570,0.04680],[0.08560,0.92110,0.04660],
  [0.09959,0.93204,0.02650],[0.08300,0.92750,0.00890],[0.05870,0.92360,-0.00140],[0.04560,0.92040,-0.01230],
  [0.02950,0.91050,-0.03670],[0.01630,0.89960,-0.04160],[0.00620,0.88520,-0.04000],[0.00520,0.88260,-0.03970],
  [0.00150,0.86800,-0.02850],
  [-0.00051,0.85905,-0.01556],
  [0.00010,0.84980,-0.00610],[0.00020,0.84820,0.00570],[0.00010,0.84770,0.01730],[0,0.84820,0.02450],
  [-0.00060,0.84990,0.03700],[-0.00100,0.85050,0.04200],[-0.00050,0.85020,0.05040],[0.00020,0.84710,0.06020],
  [0.00030,0.84160,0.06710],[0.00020,0.83120,0.07420],[-0.00050,0.82270,0.07690],[-0.00100,0.80560,0.08030],
  [-0.00140,0.78770,0.08270],[-0.00100,0.78700,0.08410],
];
const arc=(pts:Site[])=>pts.reduce((acc,p,i)=>i?acc+Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1],p[2]-pts[i-1][2]):0,0);
const cum=spermPath.map((_,i)=>arc(spermPath.slice(0,i+1)));
const total=arc(spermPath);
export const spermAt=(i:number)=>cum[i]/total;
export const EPI_AT=spermAt(7), DUCT_AT=spermAt(23), MIX_AT=spermAt(25);
export function spermPoint(s:number):Site {
  const d=Math.min(1,Math.max(0,s))*total;let i=1;
  while(i<cum.length-1&&cum[i]<d)i++;
  const a=spermPath[i-1],b=spermPath[i],span=cum[i]-cum[i-1],u=span?Math.min(1,Math.max(0,(d-cum[i-1])/span)):1;
  return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];
}
// The seminal vesicle's own duct, running from its lateral tip to the ampullary junction.
export const vesiclePath:Site[]=[
  [0.03355,0.89518,-0.03569],[0.03250,0.89000,-0.03850],[0.02950,0.88550,-0.03940],[0.02570,0.88060,-0.03780],
  [0.02070,0.87750,-0.03740],[0.01710,0.87370,-0.03600],[0.01400,0.87190,-0.03470],[0.00900,0.87020,-0.03210],
  [0.00530,0.86750,-0.02970],[0.00240,0.86780,-0.02830],
];
export const spermDropStarts:Site[]=[
  [0.02055,0.77949,0.06252],[0.01850,0.78430,0.06350],[0.01750,0.78850,0.06320],[0.01540,0.78350,0.06290],
  [0.02140,0.78660,0.06280],[0.01860,0.79060,0.06270],[0.01470,0.79630,0.05430],[0.01660,0.79660,0.05640],
];
export const spermStages=[
  {at:0,inspectAt:2.5,short:'定位',title:'睾丸、附睾与输精管在同一条路上',route:'睾丸 → 附睾 → 输精管 → 尿道',
    text:'睾丸产生精子；附睾贴在睾丸后上方，是精子成熟和暂存的地方；输精管从这里向上，绕过膀胱进入盆腔。'},
  {at:4,inspectAt:6,short:'睾丸内产生',title:'曲细精管产生精子',route:'睾丸 → 附睾头',
    text:'睾丸内的曲细精管产生精子。刚离开睾丸的精子还不能运动，需要沿附睾继续成熟。金色小点为示意。'},
  {at:8,inspectAt:10.5,short:'附睾内成熟',title:'附睾让精子获得运动能力',route:'附睾头 → 附睾体 → 附睾尾',
    text:'精子沿附睾头、体、尾移动，逐步成熟并暂时储存在附睾尾。附睾贴附在睾丸的后缘。'},
  {at:12,inspectAt:15.5,short:'输精管输送',title:'输精管把精子送上盆腔',route:'附睾尾 → 精索 → 输精管壶腹',
    text:'射精时，输精管平滑肌蠕动，把精子经精索和腹股沟管送入盆腔，越过膀胱后方到达壶腹。'},
  {at:19,inspectAt:22,short:'精囊与前列腺',title:'精囊液和前列腺液加入，形成精液',route:'壶腹 → 射精管 → 前列腺部尿道',
    text:'精囊液富含果糖，前列腺液呈乳白色；二者与精子混合成精液，经射精管进入前列腺部尿道。紫色腺体点为示意。'},
  {at:24,inspectAt:27.5,short:'经尿道排出',title:'精液沿尿道排出体外',route:'前列腺部尿道 → 尿道 → 尿道外口',
    text:'精液沿前列腺部尿道、膜部尿道和海绵体部尿道下行，经尿道外口排出。'},
] as const;
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const move=(a:number,b:number,at:number)=>clamp((at-a)/(b-a));
export function spermFrame(time:number){
  const at=Math.min(SPERM_END,Math.max(0,time));let i=0;
  while(i+1<spermStages.length&&at>=spermStages[i+1].at)i++;
  const produce=move(4,8,at);
  const mature=move(8,12,at);
  const transport=move(12,19,at);
  const secrete=move(19,24,at);
  const expel=move(24,31,at);
  const route=mature*EPI_AT+transport*(DUCT_AT-EPI_AT)+secrete*(MIX_AT-DUCT_AT)+expel*(1-MIX_AT);
  const vesicle=move(19,23,at)*(1-move(27,30,at));
  const prostatic=move(21,26,at)*(1-move(29,32,at));
  const trace=1-move(30,32,at);
  return {at,phase:i,stage:spermStages[i],produce,mature,transport,secrete,expel,route,vesicle,prostatic,trace,ended:at===SPERM_END};
}
export type SpermFrame=ReturnType<typeof spermFrame>;
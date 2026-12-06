import type { LessonView } from './model';

export const RETINA_KEY=445, RETINA_END=32;
export const RETINA_TITLE='第三十一课｜视觉信号：光怎样在视网膜变成神经信号并沿视神经传向脑';
export const RETINA_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/15-1-the-eye';
export const RETINA='FJ1316', CORNEA='FJ1289', LENS='FJ1305';
export const NERVE='FJ1313', NERVE2='FJ1772';
export const retinaConcepts=new Set(['FMA58608','FMA58240','FMA58243','FMA50878']);
export const startsRetina=(id:string)=>id===RETINA;
export type Site=[number,number,number];
// The left eye in place: the cornea at the front, the lens behind it, the retina lining the back of
// the globe, and the optic nerve leaving the back of the eye toward the brain. The retina and lens
// anchors come from the verified eye framing of lesson 12, snapped to the nearest original vertex of
// their own mesh (0.66 mm and 0.28 mm); the cornea anchor is lesson 24's original vertex. The optic
// nerve anchor is a declared schematic mirror of the right-side route point verified in lesson 8.
export const retinaAnchors={
  retina:[0.030282199382781982,1.5908812284469604,0.04336399957537651], cornea:[0.033219,1.595601,0.065163],
  lens:[0.03173520043492317,1.5930311679840088,0.06075499951839447], nerve:[0.02249,1.60135,0.03202],
} satisfies Record<string,Site>;
export const retinaView:LessonView={key:RETINA_KEY,close:true,
  // Reuse the lens lesson's verified eye framing: the camera sits in front of the left eye, the
  // globe and its posterior nerve read clearly at desktop, portrait and landscape widths.
  focus:{center:[.02964,1.596,.0543],direction:[.93,.22,.55],distance:.107,width:.049,portraitReserve:350,pinClass:'retina-pin'},
  labels:[{name:'视网膜',ids:[RETINA],startPart:RETINA,anchor:retinaAnchors.retina,side:'right'},
    {name:'角膜',ids:[CORNEA],anchor:retinaAnchors.cornea,side:'left'},
    {name:'晶状体',ids:[LENS],anchor:retinaAnchors.lens,side:'left'},
    {name:'视神经',ids:[NERVE,NERVE2],anchor:retinaAnchors.nerve,side:'right'}],
  state:{visible:['integumentary'],selected:[RETINA,CORNEA,LENS,NERVE,NERVE2],isolate:false,explode:0,rotate:false,reset:0,view:'front'}};
// The light path: photons enter through the cornea, are focused by the lens, and land on the
// retina at the back of the globe. All three points are original vertices of their carrier meshes.
export const lightPath:Site[]=[
  [0.033219,1.595601,0.065163],
  [0.03173520043492317,1.5930311679840088,0.06075499951839447],
  [0.030282199382781982,1.5908812284469604,0.04336399957537651],
];
// The signal path: the retina transduces light into an electrical signal, which travels along the
// optic nerve posteriorly toward the brain. The two posterior points are a declared schematic mirror
// of the right-side optic-nerve route verified in lesson 8 (mirror([x,y,z])=>[-.00130-x,y,z]).
export const signalPath:Site[]=[
  [0.030282199382781982,1.5908812284469604,0.04336399957537651],
  [0.02249,1.60135,0.03202],
  [.01434,1.60642,.02239],
  [.00664,1.61315,.01186],
];
// The visible light front moves along the three control points without overshooting their surfaces.
export function lightPoint(s:number):Site {
  const u=Math.min(1,Math.max(0,s))*(lightPath.length-1);
  const i=Math.min(lightPath.length-2,Math.floor(u)),t=u-i;
  return lightPath[i].map((v,k)=>v+(lightPath[i+1][k]-v)*t) as Site;
}
// The signal front moves along the four control points of the optic-nerve route.
export function signalPoint(s:number):Site {
  const u=Math.min(1,Math.max(0,s))*(signalPath.length-1);
  const i=Math.min(signalPath.length-2,Math.floor(u)),t=u-i;
  return signalPath[i].map((v,k)=>v+(signalPath[i+1][k]-v)*t) as Site;
}
export const retinaStages=[
  {at:0,inspectAt:2.5,short:'定位',title:'视网膜、角膜、晶状体与视神经在同一条通路上',route:'角膜 → 晶状体 → 视网膜 → 视神经',text:'光线从角膜进入，经晶状体聚焦落在视网膜上；视网膜把光信号转化为电信号，再经视神经传向脑。'},
  {at:4,inspectAt:6,short:'光线进入',title:'光线经角膜与晶状体聚焦到视网膜',route:'光线 → 角膜 → 晶状体 → 视网膜',text:'光线先穿过角膜，再由晶状体折射聚焦，最终落在视网膜的感光细胞上。'},
  {at:10,inspectAt:12,short:'感光',title:'视网膜感光细胞吸收光子',route:'光子 → 视杆细胞与视锥细胞',text:'视网膜上的视杆细胞与视锥细胞吸收光子，光能被转化为细胞内的化学变化。'},
  {at:14,inspectAt:17,short:'转化',title:'感光细胞把光信号转化为电信号',route:'光信号 → 电信号',text:'感光细胞把吸收的光能转化为电化学信号，在视网膜内生成可传导的神经冲动。'},
  {at:20,inspectAt:23,short:'传入',title:'电信号沿视神经向后传导',route:'视网膜 → 视神经',text:'视网膜产生的电信号汇入视神经，沿视神经从眼的后部向后传导。'},
  {at:26,inspectAt:29,short:'传向脑',title:'信号经视神经传向脑',route:'视神经 → 脑',text:'视神经把信号继续传向脑的视觉中枢，光的信息由此被大脑读出。图中神经路径为示意。'},
] as const;
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const move=(a:number,b:number,at:number)=>clamp((at-a)/(b-a));
export function retinaFrame(time:number){
  const at=Math.min(RETINA_END,Math.max(0,time));let i=0;
  while(i+1<retinaStages.length&&at>=retinaStages[i+1].at)i++;
  const light=move(4,10,at), absorb=move(10,14,at), transduce=move(14,20,at), signal=move(20,28,at);
  const trace=1-move(30,32,at);
  return {at,phase:i,stage:retinaStages[i],light,absorb,transduce,signal,trace,ended:at===RETINA_END};
}
export type RetinaFrame=ReturnType<typeof retinaFrame>;

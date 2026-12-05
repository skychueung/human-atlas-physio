import type {LessonView} from './model';

export const SPLEEN_KEY=433, SPLEEN_END=30;
export const SPLEEN_TITLE='第十九课｜脾脏滤血：衰老红细胞怎样被扣留';
export const SPLEEN_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/21-1-anatomy-of-the-lymphatic-and-immune-systems';

// FJ2561 is the spleen (FMA7196): 624 vertices, a closed shell. FJ2562 and FJ3641 are the
// splenic artery and vein, kept as orientation. The section is drawn on the lateral (left) face.
export const SPLEEN='FJ2561';
export const splenicArtery='FJ2562';
export const splenicVein='FJ3641';
export const startsSpleen=(id:string)=>id===SPLEEN;
export const spleenConcepts=new Set(['FMA7196']);

type P=[number,number,number];

// A lateral wall point (original vertex) whose outward normal faces the lesson camera.
export const spleenEntry:P=[0.1085,1.157,0.0275];
// Inward direction of the section: from the entry vertex toward the splenic centroid.
export const spleenAxis:P=[-0.56515,0.18648,-0.80364];
// Tangent across the section, facing the camera; plane normal faces the camera by 0.64.
export const spleenTangent:P=[-0.26956,0.87891,0.39351];
export const spleenPlaneNormal:P=[0.77971,0.43902,-0.44645];
// The section plane origin sits 0.0008 inside the wall so every sample is inside the shell.
export const spleenWall:P=[0.10805,1.15715,0.02686];
// Distances along the inward axis in atlas units: capsule, splenic cord, sinus wall, sinus lumen.
export const spleenSpan={capsule:0.002,cord:0.0095,sinusWall:0.019,sinus:0.0275};
export const spleenHalfWidth=0.004;
export function spleenPoint(s:number,t=0):P{
  return [spleenWall[0]+spleenAxis[0]*s+spleenTangent[0]*t,spleenWall[1]+spleenAxis[1]*s+spleenTangent[1]*t,spleenWall[2]+spleenAxis[2]*s+spleenTangent[2]*t];
}

export const spleenView:LessonView={
  key:SPLEEN_KEY,close:true,
  focus:{center:[0.106,1.16,0.018],direction:[1,.15,.35],distance:.165,width:.165,portraitReserve:352,pinClass:'spleen-pin'},
  labels:[
    {name:'脾',ids:[SPLEEN],startPart:SPLEEN,anchor:[0.0934,1.1972,-0.0165],side:'right'},
    {name:'红髓',ids:[SPLEEN],anchor:spleenPoint(spleenSpan.cord,-0.003),side:'left'},
    {name:'静脉窦',ids:[SPLEEN],anchor:spleenPoint(spleenSpan.sinus,0.003),side:'right'},
  ],
  state:{visible:['integumentary'],selected:[SPLEEN],isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};

export const spleenStages=[
  {at:0,inspectAt:2,short:'定位',title:'血液进入红髓，穿过滤网',text:'脾动脉的分支把血液送进红髓。红髓由网状纤维和固定的巨噬细胞组成，血液在这里从开放的通道中缓慢流过。'},
  {at:5,inspectAt:8,short:'衰老红细胞',title:'衰老的红细胞被巨噬细胞扣留',text:'红细胞经过红髓的脾索时，衰老、变形或表面受损的红细胞被固定的巨噬细胞识别并吞入。年轻、形态正常的红细胞能变形通过，继续前行。'},
  {at:11,inspectAt:14,short:'分解',title:'血红蛋白被拆解，铁被回收',text:'巨噬细胞把吞入的红细胞分解：血红蛋白拆成血红素与珠蛋白，铁被回收再利用，血红素转成胆红素，交给肝处理。'},
  {at:18,inspectAt:21,short:'回流入血',title:'未被扣留的血液进入静脉窦',text:'形态正常的红细胞经脾索进入静脉窦，汇入脾静脉回到门静脉系统。被扣留的衰老红细胞则留在红髓里被处理。'},
  {at:24,inspectAt:26,short:'终态',title:'同一批血液，衰老的留下、正常的离开',text:'脾脏并不制造红细胞，它像一只滤网，把循环中衰老或受损的红细胞筛出并处理。课程停在静脉窦侧，不演示胆红素在肝内的后续代谢。'},
] as const;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function move(a:number,b:number,t:number){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}

export function spleenFrame(time:number){
  const at=Math.max(0,Math.min(SPLEEN_END,time));
  const phase=spleenStages.reduce((n,s,i)=>at>=s.at?i:n,0);
  // One aged red cell: enters the cord, is held at the macrophage, is broken down, then disappears.
  const aged=at<3?spleenSpan.capsule:spleenSpan.capsule+(spleenSpan.cord-spleenSpan.capsule)*move(3,7,at);
  const hold=at>=7&&at<15;
  const broken=at>=11&&at<16?move(11,15,at):null;
  // A healthy red cell passes the cord and reaches the venous sinus.
  const healthy=spleenSpan.capsule+(spleenSpan.sinus-spleenSpan.capsule)*move(6,20,at);
  const efflux=at>=18&&at<24?move(18,22,at)*(1-move(22,24,at)):0;
  const iron=at>=13?move(13,20,at):0;
  const span=spleenSpan.sinus-spleenSpan.capsule;
  const agedF=(aged-spleenSpan.capsule)/span, healthyF=(healthy-spleenSpan.capsule)/span;
  return {at,phase,stage:spleenStages[phase],aged,agedF,hold,broken,healthy,healthyF,efflux,iron,
    macrophage:at>=5&&at<20,ended:at===SPLEEN_END};
}
export type SpleenFrame=ReturnType<typeof spleenFrame>;
export const insetX=(f:number)=>40+(262-40)*f;
const span=spleenSpan.sinus-spleenSpan.capsule;
export const spleenFractions={
  capsule:0,
  cord:(spleenSpan.cord-spleenSpan.capsule)/span,
  sinusWall:(spleenSpan.sinusWall-spleenSpan.capsule)/span,
  sinus:1,
};

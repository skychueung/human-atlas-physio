import type {LessonView} from './model';

export const JEJUNAL_KEY=430, JEJUNAL_END=30;
export const JEJUNAL_TITLE='第十六课｜葡萄糖怎样穿过空肠上皮';
export const JEJUNAL_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/23-7-chemical-digestion-and-absorption-a-closer-look';

// FJ2606 is one proximal-jejunal piece (FMA16981): 201 vertices, 308 triangles.
export const JEJUNUM='FJ2606';
// Two neighbouring proximal pieces keep enough of the loop visible around the section.
export const jejunalContext=['FJ2617','FJ2622','FJ2623'];
export const startsJejunal=(id:string)=>id===JEJUNUM;
export const jejunalConcepts=new Set(['FMA16981']);

type P=[number,number,number];

// A representative wall section, checked against the original FJ2606 triangles.
// The lumen point is the midpoint of the passage cut by the entry view ray; the
// wall point is the first surface crossed along one fixed section direction.
const lumenP:P=[0.051806,1.089064,0.030789];
const sectionAxis:P=[0.8377,0.0687,0.5417];
const wallLength=0.01343;
// Apical and basal membranes straddle the original surface by 1.1 mm; schematic only.
const across=0.0011, beyond=0.0031;
const at=(s:number):P=>[lumenP[0]+sectionAxis[0]*s,lumenP[1]+sectionAxis[1]*s,lumenP[2]+sectionAxis[2]*s];
export const jejunalSpan={brush:wallLength-across,cytosol:wallLength,basal:wallLength+across,interstitium:wallLength+beyond};
export const jejunalSites:{lumen:P;brush:P;cytosol:P;basal:P;interstitium:P}={
  lumen:lumenP,brush:at(jejunalSpan.brush),cytosol:at(jejunalSpan.cytosol),basal:at(jejunalSpan.basal),interstitium:at(jejunalSpan.interstitium),
};
export const jejunalSection={lumen:lumenP,axis:sectionAxis,length:wallLength};
// A second in-section direction. Both directions are orthonormal, so the cell glyph is a flat slab.
export const jejunalTangent:P=[-0.0243,-0.9864,0.1627];
// A visible point on the same piece, away from the wall section; used for the start pin and the real click.
export const jejunalEntry:P=[0.043749,1.088417,0.036352];

export const jejunalView:LessonView={
  key:JEJUNAL_KEY,close:true,
  focus:{center:[0.053112,1.090109,0.037321],direction:[.2,.16,1],distance:.07,width:.028,portraitReserve:345,pinClass:'jejunal-pin'},
  labels:[
    {name:'近段空肠',ids:[JEJUNUM],startPart:JEJUNUM,anchor:jejunalEntry,side:'right'},
    {name:'肠腔侧',ids:[JEJUNUM],anchor:jejunalSites.lumen,side:'right'},
    {name:'组织液侧',ids:[JEJUNUM],anchor:jejunalSites.interstitium,side:'left'},
  ],
  state:{visible:['integumentary'],selected:[JEJUNUM,...jejunalContext],isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};

export const jejunalStages=[
  {at:0,inspectAt:2,short:'定位',title:'一个肠腔葡萄糖，面对一层上皮',text:'肠腔里有可吸收的葡萄糖。沿这条短路径依次经过顶端刷状缘膜、上皮细胞内、基底外侧膜和组织液。原图谱肠壁用于定位，细胞与膜为放大示意。'},
  {at:5,inspectAt:8,short:'同向转运',title:'SGLT1 让葡萄糖与 Na⁺ 同向进入',text:'顶端膜的 SGLT1 结合葡萄糖和 Na⁺，两者一起进入细胞。Na⁺ 顺其电化学梯度向内，可驱动葡萄糖逆浓度进入。'},
  {at:11,inspectAt:14,short:'钠泵',title:'Na⁺/K⁺ 泵维持低胞内 Na⁺',text:'基底外侧膜的 Na⁺/K⁺ 泵消耗 ATP，把 Na⁺ 泵出细胞。它不直接搬运葡萄糖；它维持的 Na⁺ 梯度让顶端同向转运继续进行。'},
  {at:16.5,inspectAt:19.5,short:'易化扩散',title:'GLUT2 让葡萄糖顺浓度离开细胞',text:'胞内葡萄糖积累后，经基底外侧膜的 GLUT2 顺浓度进入组织液。这一步是易化扩散，不直接消耗 ATP。'},
  {at:23,inspectAt:26,short:'入血',title:'组织液中的葡萄糖可进入绒毛毛细血管',text:'同一枚葡萄糖已在组织液中。它可进入绒毛内的毛细血管，经门静脉先到肝。课程停在组织液，不演示入肝后的去向。'},
] as const;

const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function move(a:number,b:number,t:number){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}

export function jejunalFrame(time:number){
  const at=Math.max(0,Math.min(JEJUNAL_END,time)),phase=jejunalStages.reduce((n,s,i)=>at>=s.at?i:n,0);
  const glucose=at<5?0:at<10.6?move(5,10.6,at)*jejunalSpan.cytosol
    :at<16.5?jejunalSpan.cytosol
    :at<20.4?jejunalSpan.cytosol+move(16.5,20.4,at)*(jejunalSpan.basal-jejunalSpan.cytosol)
    :at<23?jejunalSpan.basal+move(20.4,23,at)*(jejunalSpan.interstitium-jejunalSpan.basal)
    :jejunalSpan.interstitium;
  const enter=at>=5&&at<10.6?move(5,10.6,at):null;
  const pumping=at>=11&&at<16.5?move(11,16.5,at):null;
  const place=glucose<jejunalSpan.brush?'lumen':glucose<jejunalSpan.basal?'cytosol':'interstitium';
  return {at,phase,stage:jejunalStages[phase],glucose,enter,pumping,place,
    sglt1:phase===1,glut2:phase===3,ended:at===JEJUNAL_END};
}
export type JejunalFrame=ReturnType<typeof jejunalFrame>;

// Inset positions, not to scale: lumen 30, apical membrane 78, cytosol 137, basal membrane 196, interstitium 262.
export function insetX(s:number){
  if(s<=jejunalSpan.brush)return 30+48*(s/jejunalSpan.brush);
  if(s<=jejunalSpan.basal)return 78+118*((s-jejunalSpan.brush)/(jejunalSpan.basal-jejunalSpan.brush));
  return Math.min(262,196+66*((s-jejunalSpan.basal)/(jejunalSpan.interstitium-jejunalSpan.basal)));
}
export function sectionPoint(s:number):P{return at(s);}
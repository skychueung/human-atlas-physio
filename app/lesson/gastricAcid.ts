import type {LessonView} from './model';

export const GASTRIC_KEY=431, GASTRIC_END=30;
export const GASTRIC_TITLE='第十七课｜胃酸分泌与碱潮';
export const GASTRIC_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/23-4-the-stomach';

// FJ2564 is the single stomach mesh (FMA7148). The section sits on its greater-curvature
// wall, where the surface normal faces the lesson camera.
export const STOMACH='FJ2564';
export const startsGastric=(id:string)=>id===STOMACH;
export const gastricConcepts=new Set(['FMA7148']);

type P=[number,number,number];
// A wall point recovered from the original triangles: vertex 830, outward normal facing the camera.
export const gastricWall:P=[0.102271,1.192141,0.04482];
export const gastricAxis:P=[0.948403,0.136965,0.285959];
export const gastricTangent:P=[0.124379,-0.990308,0.061812];
export const gastricPlaneNormal:P=[-0.291653,0.023055,0.956246];
// Along-axis offsets in atlas units: lumen, apical membrane, cytosol, basolateral membrane, blood.
export const gastricSpan={lumen:-0.0065,apical:-0.0011,cytosol:0,basal:0.0011,blood:0.0031};
// A visible surface point 1.6 cm from the section; used for the start pin and the real click.
export const gastricEntry:P=[0.09751,1.19759,0.0535];

export function gastricPoint(s:number,t=0):P{
  return [gastricWall[0]+gastricAxis[0]*s+gastricTangent[0]*t,gastricWall[1]+gastricAxis[1]*s+gastricTangent[1]*t,gastricWall[2]+gastricAxis[2]*s+gastricTangent[2]*t];
}

export const gastricView:LessonView={
  key:GASTRIC_KEY,close:true,
  focus:{center:gastricPoint(0),direction:[.14,.08,1],distance:.07,width:.016,portraitReserve:345,pinClass:'gastric-pin'},
  labels:[
    {name:'胃',ids:[STOMACH],startPart:STOMACH,anchor:gastricEntry,side:'right'},
    {name:'胃腔侧',ids:[STOMACH],anchor:gastricPoint(gastricSpan.lumen),side:'right'},
    {name:'血液侧',ids:[STOMACH],anchor:gastricPoint(gastricSpan.blood),side:'left'},
  ],
  state:{visible:['integumentary'],selected:[STOMACH],isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};

export const gastricStages=[
  {at:0,inspectAt:2,short:'定位',title:'胃腔与血液之间，隔着一层壁细胞',text:'胃腔侧与血液侧之间是一层胃腺上皮。壁细胞位于腺体中段，它的顶端面向胃腔，基底外侧面向组织液和血液。'},
  {at:4,inspectAt:8,short:'碳酸酐酶',title:'CO₂ 与水合成 H⁺ 和 HCO₃⁻',text:'CO₂ 从血液侧进入壁细胞。碳酸酐酶把它与水合成碳酸，碳酸随即解离成一个 H⁺ 和一个 HCO₃⁻。细胞同时得到一份酸和一份碱。'},
  {at:10,inspectAt:14,short:'质子泵',title:'H⁺/K⁺ 泵把 H⁺ 送进胃腔',text:'顶端膜的 H⁺/K⁺-ATPase 消耗 ATP，把 H⁺ 泵入胃腔、把 K⁺ 换回细胞。Cl⁻ 随之进入胃腔，H⁺ 与 Cl⁻ 合成盐酸。'},
  {at:17,inspectAt:20,short:'碱潮',title:'HCO₃⁻ 从基底外侧进入血液',text:'同一份 HCO₃⁻ 经基底外侧的 Cl⁻/HCO₃⁻ 交换体进入血液。胃酸分泌越旺，进入血液的碱越多，这就是餐后短暂的碱潮。'},
  {at:24,inspectAt:26,short:'终态',title:'胃腔变酸，血液暂时偏碱',text:'同一壁细胞、同一次反应：H⁺ 留在胃腔，HCO₃⁻ 进入血液。胃腔酸化有助激活胃蛋白酶原；血液的碱潮短暂，由肾和呼吸调节收回。'},
] as const;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function move(a:number,b:number,t:number){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}
// Fraction along the lumen→blood line: 0 at the lumen anchor, 1 at the blood anchor.
const fraction=(s:number)=>(s-gastricSpan.lumen)/(gastricSpan.blood-gastricSpan.lumen);
export const gastricCytosolFraction=fraction(gastricSpan.cytosol);

export function gastricFrame(time:number){
  const at=Math.max(0,Math.min(GASTRIC_END,time));
  const phase=gastricStages.reduce((n,s,i)=>at>=s.at?i:n,0);
  const co2=at>=4&&at<7.6?move(4,7.2,at):null;
  const split=at>=7.6;
  const h=at<7.6?null:at<10?fraction(0):fraction(gastricSpan.cytosol+(gastricSpan.lumen-gastricSpan.cytosol)*move(10,15,at));
  const hco3=at<7.6?null:at<17?fraction(0):fraction(gastricSpan.cytosol+(gastricSpan.blood-gastricSpan.cytosol)*move(17,22,at));
  const cl=at<11?null:fraction(gastricSpan.cytosol+(gastricSpan.lumen-gastricSpan.cytosol)*move(11,15.5,at));
  const acid=move(10,17,at), base=move(17,24,at);
  return {at,phase,stage:gastricStages[phase],co2,split,h,hco3,cl,
    pumpOn:at>=10&&at<17,exchangerOn:at>=17&&at<24,acid,base,ended:at===GASTRIC_END};
}
export type GastricFrame=ReturnType<typeof gastricFrame>;
// Inset x positions: lumen 26, apical 84, cytosol 137, basal 196, blood 262.
export const insetX=(f:number)=>26+(262-26)*f;

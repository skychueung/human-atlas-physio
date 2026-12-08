import type { LessonView } from './model';

export const VITD_KEY=447, VITD_END=32;
export const VITD_TITLE='第三十三课｜维生素D：阳光怎样经过皮肤、肝和肾，变成小肠吸收钙的信号';
export const VITD_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/6-6-exercise-nutrition-hormones-and-bone-tissue';
export const SKIN='FJ2810', KIDNEY='FJ3145', DUODENUM='FJ2573', RIB='FJ3234';
// The liver is split into its hepatovenous segments in the atlas; the nine pieces together make the
// parenchyma the lesson points at. The skin is the single body shell mesh, so it is the ambient
// integumentary layer rather than a highlighted selection.
export const LIVER_PARTS=['FJ2816','FJ2818','FJ2819','FJ2820','FJ2821','FJ2822','FJ2409','FJ2823','FJ2824'] as const;
export const vitdConcepts=new Set(['FMA7163','FMA7205','FMA7206','FMA8256','FMA7197','FMA15743']);
export const startsVitd=(id:string)=>id===SKIN;
export type Site=[number,number,number];
// The five stations in place. The skin anchor is an anterior left-chest vertex of the body shell;
// the duodenum anchor is an anterior vertex of its descending part; the rib anchor is an anterior
// vertex of the left seventh rib. The liver and kidney anchors are the original vertices verified in
// the RAAS lesson.
export const vitdAnchors={
  skin:[-0.03598820045590401,1.2366912364959717,0.11569199711084366],
  liver:[-0.06810619682073593,1.1604912281036377,0.08549000322818756],
  kidney:[0.06153539940714836,1.112301230430603,-0.0023890999145805836],
  duodenum:[0.0038578601088374853,1.074977159500122,0.04252900183200836],
  rib:[0.0997162014245987,1.1955212354660034,0.07259999960660934],
} satisfies Record<string,Site>;
export const vitdView:LessonView={key:VITD_KEY,close:true,
  // A frontal three-quarter framing of the trunk: the skin entry on the chest, the liver on the
  // image left, the left kidney and seventh rib on the image right, the duodenum below them.
  focus:{center:[0,1.165,.03],direction:[.12,.03,1],distance:.95,width:.55,portraitReserve:400,pinClass:'vitd-pin'},
  labels:[{name:'皮肤',ids:[SKIN],startPart:SKIN,anchor:vitdAnchors.skin,side:'left'},
    {name:'肝',ids:[...LIVER_PARTS],anchor:vitdAnchors.liver,side:'left'},
    {name:'左肾',ids:[KIDNEY],anchor:vitdAnchors.kidney,side:'right'},
    {name:'十二指肠',ids:[DUODENUM],anchor:vitdAnchors.duodenum,side:'right'},
    {name:'左第7肋',ids:[RIB],anchor:vitdAnchors.rib,side:'left'}],
  // The skin stays the visible integumentary shell; the four internal organs are selected so they
  // read through it. Selecting the 22,902-vertex shell itself would replace its translucent layer.
  state:{visible:['integumentary'],selected:[...new Set([KIDNEY,DUODENUM,RIB,...LIVER_PARTS])],isolate:false,explode:0,rotate:false,reset:0,view:'front'}};
// UVB in the skin: 7-dehydrocholesterol -> cholecalciferol (vitamin D3), carried to the liver.
export const d3Path:Site[]=[
  vitdAnchors.skin,[-.049,1.204,.104],[-.060,1.182,.094],vitdAnchors.liver,
];
// The liver's 25-hydroxylase makes 25-hydroxyvitamin D (calcidiol), carried to the kidney.
export const calcidiolPath:Site[]=[
  vitdAnchors.liver,[-.020,1.130,.062],[.020,1.118,.024],vitdAnchors.kidney,
];
// The kidney's 1alpha-hydroxylase makes calcitriol, carried to the small intestine.
export const calcitriolPath:Site[]=[
  vitdAnchors.kidney,[.047,1.095,.020],[.020,1.082,.036],vitdAnchors.duodenum,
];
// Calcium absorbed in the duodenum reaches the blood and is used for bone mineralisation.
export const caPath:Site[]=[
  vitdAnchors.duodenum,[.024,1.108,.058],[.062,1.158,.078],vitdAnchors.rib,
];
export const vitdRoutes=[d3Path,calcidiolPath,calcitriolPath,caPath];
// Each route is drawn while its front travels; after the front arrives the trail fades out over two
// seconds so the next station reads on its own.
export const vitdWindows={d3:[4,9],calcidiol:[9,14],calcitriol:[14,20],ca:[20,26],bone:[26,30]} as const;
export const routeFade=(at:number,end:number)=>Math.max(0,Math.min(1,1-(at-end)/2));
export const vitdStages=[
  {at:0,inspectAt:2.5,short:'定位',title:'皮肤、肝、肾、小肠与骨连成维生素D活化通路',route:'皮肤 → 肝 → 肾 → 小肠 → 骨',text:'维生素D本身不是活性激素。皮肤、肝、肾依次把它活化，最后由小肠和骨执行钙的利用。'},
  {at:4,inspectAt:6,short:'皮肤',title:'皮肤：UVB 把 7-脱氢胆固醇变成维生素D3',route:'UVB + 7-脱氢胆固醇 → 维生素D3',text:'阳光中的 UVB 把皮肤表皮深层的 7-脱氢胆固醇转成维生素D3（胆钙化醇）。维生素D3 随血到肝。'},
  {at:9,inspectAt:12,short:'肝',title:'肝：25-羟化生成 25-羟维生素D',route:'维生素D3 → 25-羟维生素D',text:'肝细胞的 25-羟化酶把维生素D3 变成 25-羟维生素D（骨化二醇）；这是血中主要的储存形式。'},
  {at:14,inspectAt:17,short:'肾',title:'肾：1α-羟化生成骨化三醇',route:'25-羟维生素D → 骨化三醇',text:'肾近端小管的 1α-羟化酶把 25-羟维生素D 变成骨化三醇（1,25-二羟维生素D），这是活性最强的形式；PTH 促进这一步。'},
  {at:20,inspectAt:23,short:'小肠',title:'小肠：骨化三醇促进钙结合蛋白与 Ca²⁺ 吸收',route:'骨化三醇 → 钙结合蛋白 → Ca²⁺ 吸收',text:'骨化三醇进入小肠上皮细胞，促进钙结合蛋白与钙通道的表达，Ca²⁺ 从肠腔吸收入血；磷的吸收也增加。'},
  {at:26,inspectAt:29,short:'骨',title:'血钙回升，Ca²⁺ 进入骨参与矿化',route:'Ca²⁺ + 磷酸盐 → 骨矿化',text:'血钙回升，Ca²⁺ 进入骨与磷酸盐结合，参与骨矿化。30 秒起示意层褪去，32 秒为自然终态。'},
] as const;
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const move=(a:number,b:number,at:number)=>clamp((at-a)/(b-a));
export function vitdFrame(time:number){
  const at=Math.min(VITD_END,Math.max(0,time));let i=0;
  while(i+1<vitdStages.length&&at>=vitdStages[i+1].at)i++;
  const d3=move(4,9,at), calcidiol=move(9,14,at), calcitriol=move(14,20,at), ca=move(20,26,at), bone=move(26,30,at);
  const uv=d3, caBar=.25+.75*ca, trace=1-move(30,32,at);
  return {at,phase:i,stage:vitdStages[i],d3,calcidiol,calcitriol,ca,bone,caBar,uv,trace,ended:at===VITD_END};
}
export type VitdFrame=ReturnType<typeof vitdFrame>;
export function vitdPinLabels(f:VitdFrame,started:boolean):string[] {
  if(!started)return ['皮肤 · 开始','肝','左肾','十二指肠','左第7肋'];
  const labels=['皮肤','肝','左肾','十二指肠','左第7肋'];
  if(f.phase===1)labels[0]='皮肤 · 维生素D3';
  else if(f.phase===2)labels[1]='肝 · 25-羟化';
  else if(f.phase===3)labels[2]='左肾 · 1α-羟化';
  else if(f.phase===4)labels[3]='十二指肠 · 吸钙';
  else if(f.phase===5)labels[4]='左第7肋 · 骨矿化';
  return labels;
}

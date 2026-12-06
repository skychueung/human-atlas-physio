import type { LessonView } from './model';

export const RAAS_KEY=446, RAAS_END=32;
export const RAAS_TITLE='第三十二课｜肾素-血管紧张素-醛固酮：血压下降时，肾脏怎样把血压调回来';
export const RAAS_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/25-8-endocrine-regulation-of-kidney-function';
export const KIDNEY='FJ3145', ADRENAL='FJ3129', PULM_ART='FJ3019';
// The liver is split into its hepatovenous segments in the atlas; all nine pieces together make the
// parenchyma the lesson points at. The right lung is represented by its segmental bronchial trees
// rather than an opaque shell, so the lung label carries those pieces plus the right pulmonary artery.
export const LIVER_PARTS=['FJ2816','FJ2818','FJ2819','FJ2820','FJ2821','FJ2822','FJ2409','FJ2823','FJ2824'] as const;
export const LUNG_PARTS=['FJ2449','FJ2451','FJ2452','FJ2453','FJ2454','FJ2455','FJ2456','FJ2457','FJ2458','FJ2459','FJ2470','FJ2481','FJ2486','FJ2487','FJ2488','FJ2489','FJ2490','FJ2491','FJ2492','FJ2493','FJ2494','FJ2495','FJ2496','FJ2497','FJ2498','FJ2499','FJ2500','FJ2501','FJ2502','FJ2503','FJ2504','FJ2505','FJ2506','FJ2507','FJ2508','FJ2509','FJ2510','FJ2511','FJ2512','FJ2513','FJ2514','FJ2515','FJ2516','FJ2517','FJ2518','FJ2519','FJ2520','FJ2521','FJ2522','FJ2523','FJ2524','FJ2525','FJ2526'] as const;
export const raasConcepts=new Set(['FMA7205','FMA15630','FMA50872','FMA7197','FMA7309']);
export const startsRaas=(id:string)=>id===KIDNEY;
export type Site=[number,number,number];
// The four stations in place. The kidney and adrenal anchors are original vertices verified in
// earlier lessons (the adrenal anchor is lesson 10's left-side site); the liver anchor is an original
// vertex of the anterior right-lobe segment (FJ2821); the lung anchor is an anterior original vertex
// of the right pulmonary artery (FJ3019), chosen so the artery itself is the first piece the camera
// meets at the pin.
export const raasAnchors={
  kidney:[0.06153539940714836,1.112301230430603,-0.0023890999145805836],
  liver:[-0.06810619682073593,1.1604912281036377,0.08549000322818756],
  lung:[0.02484939992427826,1.3553812503814697,0.03099299967288971],
  adrenal:[.050258,1.164231,-.020062],
} satisfies Record<string,Site>;
export const raasView:LessonView={key:RAAS_KEY,close:true,
  // A frontal three-quarter framing of the trunk: the left kidney and adrenal on the right of the
  // image, the liver on the left, the right lung above them, all four readable at desktop, portrait
  // and landscape widths.
  focus:{center:[0,1.19,.02],direction:[.12,.03,1],distance:.88,width:.5,portraitReserve:380,pinClass:'raas-pin'},
  labels:[{name:'左肾',ids:[KIDNEY],startPart:KIDNEY,anchor:raasAnchors.kidney,side:'right'},
    {name:'肝',ids:[...LIVER_PARTS],anchor:raasAnchors.liver,side:'left'},
    {name:'肺（ACE）',ids:[...LUNG_PARTS,PULM_ART],anchor:raasAnchors.lung,side:'left'},
    {name:'左肾上腺',ids:[ADRENAL],anchor:raasAnchors.adrenal,side:'right'}],
  state:{visible:['integumentary'],selected:[...new Set([KIDNEY,ADRENAL,PULM_ART,...LIVER_PARTS,...LUNG_PARTS])],isolate:false,explode:0,rotate:false,reset:0,view:'front'}};
// The renin route: the kidney releases renin into the blood, which reaches the liver.
export const reninPath:Site[]=[
  raasAnchors.kidney,[.034,1.101,.082],[-.024,1.120,.106],raasAnchors.liver,
];
// Angiotensinogen from the liver is cut by renin; the route carries angiotensin I to the lung.
export const ang1Path:Site[]=[
  raasAnchors.liver,[-.052,1.252,.096],[-.018,1.330,.052],raasAnchors.lung,
];
// Pulmonary ACE converts angiotensin I into angiotensin II, which reaches the adrenal cortex.
export const ang2Path:Site[]=[
  raasAnchors.lung,[.043,1.292,.036],[.057,1.225,.004],raasAnchors.adrenal,
];
// Aldosterone returns to the kidney and acts on the distal tubule and collecting duct.
export const aldoPath:Site[]=[
  raasAnchors.adrenal,[.078,1.152,.010],[.083,1.128,-.002],raasAnchors.kidney,
];
export const raasRoutes=[reninPath,ang1Path,ang2Path,aldoPath];
// Each route is drawn while its front travels; after the front arrives the trail fades out over two
// seconds so the next station reads on its own.
export const raasWindows={renin:[4,9],ang1:[9,14],ang2:[14,20],aldo:[20,26],retain:[26,30]} as const;
export const routeFade=(at:number,end:number)=>Math.max(0,Math.min(1,1-(at-end)/2));
export const raasStages=[
  {at:0,inspectAt:2.5,short:'定位',title:'肾、肝、肺与肾上腺在同一条升压通路上',route:'肾 → 肝 → 肺 → 肾上腺 → 肾',text:'血压下降时，肾灌注压降低。肾小球旁细胞感受到入球小动脉牵张减弱，启动这条把血压调回来的通路。'},
  {at:4,inspectAt:6,short:'肾素',title:'肾小球旁细胞把肾素释放入血',route:'肾小球旁细胞 → 肾素',text:'肾素是一种酶。它进入血液后，把肝来源的血管紧张素原切成血管紧张素Ⅰ。'},
  {at:9,inspectAt:12,short:'血管紧张素Ⅰ',title:'肾素把血管紧张素原切成血管紧张素Ⅰ',route:'血管紧张素原（肝）+ 肾素 → 血管紧张素Ⅰ',text:'肝持续把血管紧张素原释放入血。肾素切下它的一段，生成十肽的血管紧张素Ⅰ，后者的升压作用很弱。'},
  {at:14,inspectAt:17,short:'血管紧张素Ⅱ',title:'肺内 ACE 把血管紧张素Ⅰ转成血管紧张素Ⅱ',route:'血管紧张素Ⅰ → 肺（ACE）→ 血管紧张素Ⅱ',text:'血液流经肺时，肺毛细血管内皮上的血管紧张素转换酶（ACE）切掉两个氨基酸。血管紧张素Ⅱ使全身小动脉收缩，并刺激肾上腺皮质。'},
  {at:20,inspectAt:23,short:'醛固酮',title:'血管紧张素Ⅱ刺激肾上腺皮质球状带释放醛固酮',route:'血管紧张素Ⅱ → 肾上腺皮质球状带 → 醛固酮',text:'肾上腺皮质球状带合成并分泌醛固酮。醛固酮随血液到达肾，作用于远端小管和集合管。'},
  {at:26,inspectAt:29,short:'保钠保水',title:'肾小管重吸收钠、排出钾，水随钠保留',route:'醛固酮 → 肾小管：Na⁺ 回血、K⁺ 入尿、水保留',text:'肾小管重吸收 Na⁺，同时把 K⁺ 排入尿。水随钠留在体内，细胞外液量增加，血压回升。32 秒时示意层褪去。'},
] as const;
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const move=(a:number,b:number,at:number)=>clamp((at-a)/(b-a));
export function raasFrame(time:number){
  const at=Math.min(RAAS_END,Math.max(0,time));let i=0;
  while(i+1<raasStages.length&&at>=raasStages[i+1].at)i++;
  const renin=move(4,9,at), ang1=move(9,14,at), ang2=move(14,20,at), aldo=move(20,26,at), retain=move(26,30,at);
  const bp=.25+.75*retain, trace=1-move(30,32,at);
  return {at,phase:i,stage:raasStages[i],renin,ang1,ang2,aldo,retain,bp,trace,ended:at===RAAS_END};
}
export type RaasFrame=ReturnType<typeof raasFrame>;
export function raasPinLabels(f:RaasFrame,started:boolean):string[] {
  if(!started)return ['左肾 · 开始','肝','肺（ACE）','左肾上腺'];
  const labels=['左肾','肝','肺（ACE）','左肾上腺'];
  if(f.phase===1)labels[0]='左肾 · 肾素';
  else if(f.phase===2)labels[1]='肝 · 血管紧张素原';
  else if(f.phase===3)labels[2]='肺 · ACE';
  else if(f.phase===4)labels[3]='左肾上腺 · 醛固酮';
  else if(f.phase===5)labels[0]='左肾 · 保钠保水';
  return labels;
}

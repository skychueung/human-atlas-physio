import type {LessonView} from './model';

export const PORTAL_KEY=442, PORTAL_END=32;
export const PORTAL_TITLE='第二十八课｜门静脉循环：吸收的营养怎样先到肝';
export const PORTAL_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/20-5-circulatory-pathways';

// The atlas carries the hepatic portal system as separate vessels: the ileal vein from the small
// intestine, the superior mesenteric vein, the splenic vein, the short hepatic portal vein, its
// right branch inside the liver, the right hepatic vein and the inferior vena cava. Blood from the
// gut and spleen therefore reaches the liver before it reaches the heart. The atlas has no
// sinusoids, so the exchange inside the liver is drawn as ink between the two vessel ends.
export const ILEUM='FJ2574';       // proximal part of ileum, FMA14964
export const ILEAL_VEIN='FJ3438';  // ileal vein, FMA15405
export const SMV='FJ3647';         // superior mesenteric vein, FMA14332
export const SPLENIC='FJ3641';     // splenic vein, FMA14331
export const SPLEEN='FJ2561';      // spleen, FMA7196
export const PORTAL='FJ1853';      // hepatic portal vein, FMA50735
export const RPV='FJ2405';         // right portal vein, FMA15414
export const RHV='FJ2416';         // right hepatic vein, FMA14338
export const IVC=['FJ3659','FJ3441'];// inferior vena cava, FMA10951
export const LIVER=['FJ2816','FJ2818','FJ2819','FJ2820','FJ2821','FJ2822','FJ2823','FJ2824'];
export const startsPortal=(id:string)=>id===ILEUM||id===SMV||id===PORTAL;
export const portalConcepts=new Set(['FMA14964','FMA15405','FMA14332','FMA14331','FMA7196','FMA50735',
  'FMA15414','FMA14338','FMA10951','FMA13365','FMA15739','FMA15741','FMA15742','FMA15743','FMA15744','FMA15746']);

type P=[number,number,number];

// Every point is an original vertex of the mesh that carries it: the ileum wall, then the ileal
// vein, the superior mesenteric vein up its loop, the portal vein through the porta hepatis, the
// right portal branch into the right lobe, the right hepatic vein, and the inferior vena cava.
export const portalPath:P[]=[
  [-0.0613,1.0152,0.0271],[-0.0546,1.0168,0.0185],[-0.0552,1.0152,0.0209],[-0.0599,1.0105,0.0176],[-0.0609,1.0019,0.0144],[-0.0584,0.998,0.0115],
  [-0.0544,0.9936,0.0106],[-0.0494,0.9905,0.0134],[-0.0422,0.9919,0.0171],[-0.0285,1.0073,0.0233],[-0.0215,1.0195,0.029],[-0.0157,1.0306,0.0294],
  [-0.014,1.0524,0.0341],[-0.0133,1.0791,0.0425],[-0.0111,1.0904,0.0444],[-0.0101,1.0988,0.0401],[-0.0053,1.1159,0.0273],[-0.0067,1.1327,0.0226],
  [-0.0086,1.1448,0.0228],[-0.0091,1.1493,0.0252],[-0.0108,1.151,0.0247],[-0.0122,1.1534,0.0251],[-0.0133,1.1544,0.0256],[-0.0139,1.1563,0.0263],
  [-0.0145,1.1584,0.0274],[-0.0162,1.1654,0.0313],[-0.0173,1.1652,0.0331],[-0.0186,1.172,0.0363],[-0.0214,1.1854,0.0412],[-0.0225,1.1858,0.0395],
  [-0.0396,1.1912,0.0296],[-0.0466,1.1894,0.0259],[-0.0541,1.1907,0.0194],[-0.0581,1.1904,0.015],[-0.0602,1.1922,0.0077],[-0.0616,1.1947,0.0001],
  [-0.0593,1.1992,-0.0036],[-0.0578,1.2001,-0.0017],[-0.0561,1.2083,-0.0075],[-0.0547,1.223,-0.0168],[-0.0526,1.2278,-0.0181],[-0.0507,1.2309,-0.0165],
  [-0.0487,1.2317,-0.0149],[-0.0428,1.2333,-0.0078],[-0.0398,1.2331,-0.0049],[-0.0346,1.2319,-0.0024],[-0.0318,1.2271,0.0029],[-0.024,1.2247,0.0083],
  [-0.0249,1.2258,0.0099],[-0.0264,1.2674,0.0121],[-0.0266,1.2678,0.0142],[-0.0259,1.2686,0.0163],
];
function arc(points:P[]){
  const len:number[]=[0];
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    len.push(len[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]));
  }
  const total=len[len.length-1];
  const point=(s:number):P=>{
    const d=Math.max(0,Math.min(1,s))*total;
    let i=1;while(i<len.length-1&&len[i]<d)i++;
    const a=points[i-1],b=points[i];
    const w=(d-len[i-1])/(len[i]-len[i-1]||1);
    return [a[0]+w*(b[0]-a[0]),a[1]+w*(b[1]-a[1]),a[2]+w*(b[2]-a[2])];
  };
  return {point,at:(i:number)=>len[i]/total,total};
}
export const portalArc=arc(portalPath), portalPoint=portalArc.point;
// Segment boundaries: the ileal vein starts at point 1, the superior mesenteric vein reaches the
// splenic confluence at point 18, the portal vein begins at point 19, the right portal branch at
// point 29, the right hepatic vein at point 37 and the inferior vena cava at point 48.
export const ILEAL_AT=portalArc.at(1), SMV_AT=portalArc.at(18), PORTAL_AT=portalArc.at(19);
export const RPV_AT=portalArc.at(29), RHV_AT=portalArc.at(37), IVC_AT=portalArc.at(48);

// Local tube radius along the route, from the mean distance of nearby vertices of the carrier to
// the route point. Used to size the droplets and the sinusoid ink.
export const portalRadius=[
  {at:.00,r:.0062},{at:.12,r:.0068},{at:.30,r:.0074},{at:.48,r:.0070},{at:.62,r:.0064},
  {at:.76,r:.0068},{at:.90,r:.0062},{at:1.00,r:.0060},
] as const;
export function radiusAt(s:number){
  let i=0;while(i+1<portalRadius.length&&s>portalRadius[i+1].at)i++;
  const a=portalRadius[Math.max(0,i)],b=portalRadius[Math.min(portalRadius.length-1,i+1)];
  const w=b.at===a.at?0:Math.max(0,Math.min(1,(s-a.at)/(b.at-a.at)));
  return a.r+(b.r-a.r)*w;
}

// Label anchors are original vertices: the ileum wall where the ileal vein leaves it, the spleen
// where the splenic vein drains it, the portal vein in the porta hepatis, and the right lobe of the
// liver. The splenic vein itself is too thin in the landscape view to carry a label legibly.
export const ileumAnchor:P=[-0.0751,1.0177,0.0254];
export const spleenAnchor:P=[0.0752,1.1479,0.0149];
export const portalAnchor:P=[-0.0145,1.1584,0.0274];
export const liverAnchor:P=[-0.0012,1.2433,0.0194];

export const portalView:LessonView={
  key:PORTAL_KEY,close:true,
  focus:{center:[-0.020,1.108,0.030],direction:[.10,.04,1],distance:.62,width:.40,portraitReserve:340,pinClass:'portal-pin'},
  labels:[
    {name:'回肠',ids:[ILEUM],startPart:ILEUM,anchor:ileumAnchor,side:'left'},
    {name:'脾',ids:[SPLEEN,SPLENIC],anchor:spleenAnchor,side:'right'},
    {name:'门静脉',ids:[PORTAL],startPart:PORTAL,anchor:portalAnchor,side:'left'},
    {name:'肝脏',ids:LIVER,anchor:liverAnchor,side:'right'},
  ],
  state:{visible:['integumentary'],selected:[ILEUM,ILEAL_VEIN,SMV,SPLENIC,SPLEEN,PORTAL,RPV,RHV,...IVC,...LIVER],
    isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};

export const portalStages=[
  {at:0,inspectAt:2,short:'定位',title:'吸收的营养先走门静脉，而不是直接回心',text:'小肠和脾的静脉汇成门静脉，进入肝脏。门静脉系统从毛细血管开始、又在肝内的毛细血管（肝窦）结束；吸收的物质因此先经过肝脏处理，再进入体循环。'},
  {at:5,inspectAt:8,short:'回肠吸收',title:'回肠把吸收的物质送进肠壁静脉',text:'小肠绒毛吸收的葡萄糖、氨基酸等进入黏膜下的毛细血管，汇入回肠静脉。这一段血含氧较低，但带着刚吸收的营养。'},
  {at:10,inspectAt:13,short:'肠系膜上静脉',title:'回肠静脉汇入肠系膜上静脉',text:'肠系膜上静脉收集小肠、大肠上三分之二和胃的血液。它沿肠系膜上行，在胰颈后方与脾静脉汇合。'},
  {at:15,inspectAt:18,short:'脾静脉汇入',title:'脾静脉加入，门静脉在第二腰椎水平形成',text:'脾静脉收集脾、胰和部分胃的血液，也接收肠系膜下静脉。它与肠系膜上静脉汇合，形成较短的肝门静脉，向上进入肝门。'},
  {at:20,inspectAt:23,short:'入肝处理',title:'门静脉在肝门分左右支，血进入肝窦',text:'门静脉在肝门分为右支和左支。血液进入肝窦，肝细胞处理其中的营养物质、药物和毒素：一部分储存，一部分改造后释放回血液。'},
  {at:26,inspectAt:29,short:'肝静脉回流',title:'处理后的血经肝静脉回到下腔静脉',text:'肝窦的血汇入中央静脉，再经右、中、左肝静脉出肝，注入下腔静脉。至此，来自消化道的血才回到心脏，进入体循环。'},
] as const;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function move(a:number,b:number,t:number){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}

// Nutrient droplets leave the ileal wall one after another.
export const portalDrops=[0,.12,.24,.36,.48,.60,.72,.84] as const;
// Where each droplet starts: small offsets around the point where the ileal vein leaves the wall.
export const portalDropStarts:P[]=[
  [-.0628,1.0182,.0282],[-.0635,1.0151,.0261],[-.0622,1.0123,.0254],[-.0601,1.0108,.0262],
  [-.0596,1.0136,.0284],[-.0609,1.0168,.0301],[-.0631,1.0140,.0303],[-.0641,1.0165,.0273],
];
// The splenic vein from the spleen toward the portal confluence, as original vertices.
export const splenicPath:P[]=[
  [.0928,1.1513,-.0037],[.0905,1.1521,-.0038],[.0832,1.1583,-.0035],[.0757,1.1601,0],
  [.0675,1.1573,.0017],[.0591,1.1558,-.001],[.0514,1.1529,-.0013],[.0434,1.1505,.0033],
  [.0354,1.1476,.0057],[.0261,1.1480,.0153],[.0194,1.1458,.019],[.0119,1.1403,.0208],
  [.0039,1.1409,.0205],[-.0053,1.1353,.0196],
];
// The sinusoid exchange inside the right lobe, between the right portal branch and the right
// hepatic vein. The atlas has no sinusoids, so the ink is placed along the route between them.
export const sinusoidPath:P[]=portalPath.slice(29,38);
export const splenicArc=arc(splenicPath), splenicPoint=splenicArc.point;

export function portalFrame(time:number){
  const at=Math.max(0,Math.min(PORTAL_END,time));
  const phase=portalStages.reduce((n,s,i)=>at>=s.at?i:n,0);
  const enter=move(2,9,at);       // absorption at the ileum
  const collect=move(9,15,at);    // up the superior mesenteric vein
  const join=move(15,19,at);      // the splenic vein joins and the portal vein forms
  const portal=move(19,24,at);    // the portal vein through the porta hepatis
  const process=move(24,28,at);   // sinusoids inside the right lobe
  const drain=move(28,32,at);     // right hepatic vein into the inferior vena cava
  // One front along the whole route, each leg tied to its own arc length. The legs run one after
  // another, so the front only ever moves forward.
  const route=enter*ILEAL_AT
    +collect*(SMV_AT-ILEAL_AT)
    +join*(PORTAL_AT-SMV_AT)
    +portal*(RPV_AT-PORTAL_AT)
    +process*(RHV_AT-RPV_AT)
    +drain*(1-RHV_AT);
  const splenic=move(15,20,at)*(1-move(24,26,at)); // the splenic inflow, before processing
  const sinus=move(22,27,at);                      // exchange inside the liver
  const trace=1-move(30,32,at);                    // the moving front fades at the natural end
  return {at,phase,stage:portalStages[phase],enter,collect,join,portal,process,drain,route,splenic,sinus,trace,
    ended:at===PORTAL_END};
}
export type PortalFrame=ReturnType<typeof portalFrame>;

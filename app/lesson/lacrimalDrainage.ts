import type {LessonView} from './model';

export const TEAR_KEY=438, TEAR_END=30;
export const TEAR_TITLE='第二十四课｜泪液的流向：眼泪怎样从眼表流进鼻腔';
export const TEAR_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/14-1-sensory-perception';

// FJ1299 is the left lacrimal gland (FMA59103); FJ1289 the left cornea, FJ1298 the left
// canaliculus, FJ1309 the left lacrimal sac, FJ1302 the left nasolacrimal duct and FJ3263 the
// left inferior nasal concha, beside the duct's opening in the inferior meatus.
export const GLAND='FJ1299';
export const CORNEA='FJ1289';
export const CANALICULUS='FJ1298';
export const SAC='FJ1309';
export const DUCT='FJ1302';
export const CONCHA='FJ3263';
export const startsTear=(id:string)=>id===GLAND;
export const tearConcepts=new Set(['FMA59103','FMA59101','FMA58240','FMA59556']);

type P=[number,number,number];

// The tear route, recovered from the lesson meshes. The gland's ducts reach the superior fornix;
// the film crosses the cornea to the medial canthus; the canaliculus, sac and nasolacrimal duct
// carry tears down to the inferior meatus. Sac and duct points are the centroids of the meshes'
// own height slices.
export const ductPath:P[]=[
  [0.0400,1.6060,0.0574],[0.0388,1.6046,0.0614],[0.0371,1.6028,0.0643],[0.0350,1.6008,0.0660],
];
export const filmPath:P[]=[
  [0.0350,1.6008,0.0660],[0.0325,1.5988,0.0674],[0.0294,1.5960,0.0682],[0.0260,1.5945,0.0678],
  [0.0225,1.5935,0.0668],[0.0181,1.5933,0.0654],
];
export const sacPath:P[]=[
  [0.0181,1.5933,0.0654],[0.0164,1.5932,0.0652],[0.0143,1.5900,0.0627],[0.0146,1.5822,0.0603],
  [0.0146,1.5753,0.0601],[0.0135,1.5711,0.0567],[0.0127,1.5689,0.0547],[0.0127,1.5659,0.0557],
];
// The drawn route is the three segments in order.
export const tearPath:P[]=[...ductPath,...filmPath.slice(1),...sacPath.slice(1)];
function arc(points:P[]){
  const len:number[]=[0];
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    len.push(len[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]));
  }
  const total=len[len.length-1];
  const point=(s:number):P=>{
    const d=Math.max(0,Math.min(1,s))*total;
    let i=1;while(i<len.length&&len[i]<d)i++;
    const a=points[i-1],b=points[i];
    const w=(d-len[i-1])/(len[i]-len[i-1]||1);
    return [a[0]+w*(b[0]-a[0]),a[1]+w*(b[1]-a[1]),a[2]+w*(b[2]-a[2])];
  };
  return {point,at:(i:number)=>len[i]/total,total};
}
export const tearArc=arc(tearPath), filmArc=arc(filmPath), sacArc=arc(sacPath);
export const tearPoint=tearArc.point, filmPoint=filmArc.point, sacPoint=sacArc.point;
// The sac is the widening at the top of the duct, where the canaliculus joins it.
export const sacAt=sacArc.at(2);

// Label anchors are original vertices: the gland's lower lateral pole, the cornea's front surface
// and the lower end of the nasolacrimal duct.
export const glandAnchor:P=[0.041566,1.603071,0.056756];
export const corneaAnchor:P=[0.033219,1.595601,0.065163];
export const ductAnchor:P=[0.012722,1.565861,0.05577];

export const tearView:LessonView={
  key:TEAR_KEY,close:true,
  focus:{center:[0.025,1.591,0.0615],direction:[0.18,0.02,0.98],distance:.095,width:.048,portraitReserve:352,pinClass:'tear-pin'},
  labels:[
    {name:'泪腺',ids:[GLAND],startPart:GLAND,anchor:glandAnchor,side:'right'},
    {name:'角膜',ids:[CORNEA],anchor:corneaAnchor,side:'left'},
    {name:'鼻泪管',ids:[DUCT],anchor:ductAnchor,side:'left'},
  ],
  state:{visible:['integumentary'],selected:[GLAND,CORNEA,CANALICULUS,SAC,DUCT,CONCHA],isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};

export const tearStages=[
  {at:0,inspectAt:2,short:'定位',title:'泪腺在眼球外上方，泪液铺在眼表',text:'泪腺位于眼眶内、眼球的外上方。它持续分泌少量泪液，经小导管排到上眼睑内侧的结膜面，在角膜和结膜表面铺成一层薄薄的泪膜。'},
  {at:6,inspectAt:9,short:'分泌',title:'泪液从泪腺的小导管流出',text:'泪腺的分泌液沿几条小导管排到眼表，与睑板腺和结膜杯状细胞的分泌物一起构成泪膜。泪膜润滑眼表，也把落在角膜上的灰尘包住。'},
  {at:12,inspectAt:15,short:'铺展',title:'泪膜带着灰尘向鼻侧流动',text:'每次眨眼都把泪膜重新铺开，泪液在眼表由外上方向鼻侧汇集。角膜上的一粒灰尘被泪膜托起，随泪液向内侧眼角移动，而不是留在原地摩擦角膜。'},
  {at:18,inspectAt:21,short:'收集',title:'泪液进入泪点、泪小管和泪囊',text:'泪液到达内侧眼角后汇入泪湖，经上、下泪点进入泪小管，流入泪囊。泪囊是这段引流管的膨大部分，泪液在这里暂时汇集。'},
  {at:24,inspectAt:27,short:'入鼻腔',title:'泪液沿鼻泪管进入鼻腔',text:'泪囊向下延续为鼻泪管，在鼻腔下鼻道开口。多余的泪液由此排入鼻腔，所以流泪时鼻子也会觉得湿、需要擤鼻涕。'},
] as const;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function move(a:number,b:number,t:number){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}

// Six beads mark the resting film; four droplets descend the duct behind the front.
export const tearFilmDrops=[0,0.14,0.28,0.42,0.56,0.7] as const;
export const tearDuctDrops=[0,0.24,0.48,0.72] as const;
export const tearCohort={film:tearFilmDrops.length,duct:tearDuctDrops.length};
// One dust grain on the cornea appears at 8 s and is carried to the punctum by 23 s.
export const tearDust={appearsAt:8,startAt:10,endAt:23};

export function tearFrame(time:number){
  const at=Math.max(0,Math.min(TEAR_END,time));
  const phase=tearStages.reduce((n,s,i)=>at>=s.at?i:n,0);
  // The film front crosses the cornea, then the same volume descends the duct.
  const flow=move(10,23,at);
  const duct=move(23,30,at);
  // The sac fills as tears arrive and empties as they leave down the duct.
  const sac=move(16,21,at)*(1-move(23,27,at));
  // The film front fades once the tears have left the eye surface.
  const wave=1-move(27,29.5,at);
  const dust=at<tearDust.appearsAt?null:Math.min(1,move(tearDust.startAt,tearDust.endAt,at));
  return {at,phase,stage:tearStages[phase],flow,duct,sac,wave,dust,
    dustVisible:dust!==null&&at<tearDust.endAt+1.5,
    film:at<29,ended:at===TEAR_END};
}
export type TearFrame=ReturnType<typeof tearFrame>;

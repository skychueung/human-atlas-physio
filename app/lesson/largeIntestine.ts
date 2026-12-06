import type {LessonView} from './model';

export const COLON_KEY=441, COLON_END=32;
export const COLON_TITLE='第二十七课｜结肠的分节与成形：食糜怎样变成粪便';
export const COLON_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/23-5-the-small-and-large-intestines';

// The atlas carries the large intestine as separate pieces: the ileocecal junction, the three
// named parts of the colon, the rectum and the three teniae coli. Chyme enters through the
// ileocecal junction, is mixed by slow haustral contractions, loses water and salt across the
// wall, and is driven to the rectum by a mass movement that starts in the middle of the
// transverse colon.
export const ICJ='FJ2599';      // ileocecal junction, FMA11338
export const ASC='FJ2566';      // ascending colon, FMA14545
export const TRANS='FJ2572';    // transverse colon, FMA14546
export const DESC='FJ2567';     // descending colon, FMA14547
export const RECT='FJ2571';     // rectum, FMA14544
export const TAENIA=['FJ2568','FJ2569','FJ2570']; // tenia libera / mesocolica / omentalis, FMA15044/15042/15043
export const startsColon=(id:string)=>id===ASC||id===TRANS;
export const colonConcepts=new Set(['FMA11338','FMA14545','FMA14546','FMA14547','FMA14544','FMA15044','FMA15042','FMA15043']);

type P=[number,number,number];

// The route runs along the anterior surface of the colon, from the ileocecal junction down into
// the cecum, up the ascending colon, across the transverse colon, down the descending colon and
// into the rectum. Every point is an original vertex of the piece that carries it; the seams
// between pieces sit on vertices that belong to both neighbours.
export const colonPath:P[]=[
  [-0.0667,0.9847,0.0101],
  [-0.0947,0.9599,0.0357],[-0.0843,0.9718,0.0374],[-0.0803,0.9784,0.0371],[-0.0896,0.9931,0.0347],
  [-0.0896,1.0132,0.0323],[-0.0888,1.0325,0.0308],[-0.0893,1.0528,0.031],[-0.0859,1.0573,0.0309],
  [-0.086,1.0739,0.0306],[-0.0845,1.1001,0.0441],[-0.088,1.1066,0.0456],[-0.0862,1.1206,0.0415],
  [-0.0676,1.0951,0.0318],
  [-0.0593,1.1013,0.0791],[-0.0514,1.1015,0.0814],[-0.0392,1.0922,0.0872],[-0.0309,1.0961,0.0888],
  [-0.0192,1.0869,0.0929],[-0.0091,1.092,0.0946],[0.0019,1.0861,0.0962],[0.0052,1.0903,0.0969],
  [0.013,1.0938,0.0969],[0.0284,1.0912,0.0955],[0.0361,1.0903,0.0939],[0.0436,1.0955,0.09],
  [0.0532,1.0969,0.0842],[0.0631,1.0997,0.0782],[0.0738,1.1044,0.0683],[0.0829,1.1031,0.0569],
  [0.0966,1.1164,0.0365],
  [0.0955,1.1253,0.0324],[0.0964,1.1153,0.0362],[0.0926,1.0896,0.0338],[0.0935,1.0854,0.0341],
  [0.0921,1.0687,0.0338],[0.0968,1.0473,0.0309],[0.1001,1.028,0.0273],[0.0888,1.0036,0.0295],
  [0.0836,0.9871,0.0341],[0.0742,0.9703,0.0364],[0.072,0.9572,0.0411],[0.0616,0.9468,0.0416],
  [0.0461,0.9315,0.0396],[0.0374,0.917,0.0321],
  [0.0116,0.9033,-0.0352],
  [0.0062,0.9044,-0.0349],[0.0059,0.8891,-0.0521],[-0.0002,0.8713,-0.0444],[0.0004,0.8589,-0.0432],
  [-0.0011,0.8445,-0.0491],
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
export const colonArc=arc(colonPath), colonPoint=colonArc.point;
// Where the transverse colon begins, where the descending colon begins, and where the rectum
// begins. The mass movement starts at the middle of the transverse colon.
export const TRANS_AT=colonArc.at(13), DESC_AT=colonArc.at(30), RECT_AT=colonArc.at(45);
export const MASS_START=colonArc.at(20);

// Local tube radius along the route, from the mean distance of nearby vertices of the carrier to
// the route point plus a small margin. Used to size the haustral rings and the content dots.
export const colonRadius=[
  {at:.06,r:.0088},{at:.14,r:.0098},{at:.22,r:.0076},{at:.31,r:.0122},{at:.40,r:.0094},
  {at:.49,r:.0085},{at:.58,r:.0081},{at:.67,r:.0091},{at:.76,r:.0094},{at:.84,r:.0091},
] as const;
export function radiusAt(s:number){
  let i=0;while(i+1<colonRadius.length&&s>colonRadius[i+1].at)i++;
  const a=colonRadius[Math.max(0,i)],b=colonRadius[Math.min(colonRadius.length-1,i+1)];
  const w=b.at===a.at?0:Math.max(0,Math.min(1,(s-a.at)/(b.at-a.at)));
  return a.r+(b.r-a.r)*w;
}

// Label anchors are original vertices on the anterior wall. The entry sits on the ascending colon
// clear of the cecum and the transverse mesocolon; the others sit on their own piece.
export const entryAnchor:P=[-0.084331,0.971846,0.037358];
export const transAnchor:P=[0.005223,1.090331,0.096931];
export const descAnchor:P=[0.096843,1.047262,0.030863];
export const rectAnchor:P=[-0.00024,0.871291,-0.04436];

export const colonView:LessonView={
  key:COLON_KEY,close:true,
  focus:{center:[0.0,0.988,0.030],direction:[.02,.05,1],distance:.55,width:.30,portraitReserve:340,pinClass:'colon-pin'},
  labels:[
    {name:'升结肠',ids:[ASC],startPart:ASC,anchor:entryAnchor,side:'right'},
    {name:'横结肠',ids:[TRANS],anchor:transAnchor,side:'right'},
    {name:'降结肠',ids:[DESC],anchor:descAnchor,side:'left'},
    {name:'直肠',ids:[RECT],anchor:rectAnchor,side:'right'},
  ],
  state:{visible:['integumentary'],selected:[ICJ,ASC,TRANS,DESC,RECT,...TAENIA],isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};

export const colonStages=[
  {at:0,inspectAt:2,short:'定位',title:'食糜从回盲部进入结肠',text:'回肠内容物经回盲瓣进入盲肠和升结肠。结肠有结肠带、结肠袋和肠脂垂三个特有结构；直肠没有结肠带和结肠袋。'},
  {at:6,inspectAt:9,short:'分节混合',title:'结肠袋反复收缩，把内容物来回翻动',text:'结肠袋收缩是一种缓慢的分节运动，主要发生在横结肠和降结肠，大约每 30 分钟一次、每次约 1 分钟。袋壁收缩把内容物推入下一个结肠袋，同时翻动内容物，让它与黏膜充分接触。'},
  {at:13,inspectAt:16,short:'吸水成形',title:'水分和盐被吸收，内容物逐渐变成粪便',text:'结肠的主要功能是完成水和盐的吸收。随着水分被吸走，剩余内容物逐渐变成粪便；结肠细菌发酵未消化的糖类，并合成维生素 K 等。'},
  {at:20,inspectAt:23,short:'集团运动',title:'集团运动从横结肠中段把粪便推向直肠',text:'集团运动是强烈的蠕动波，从横结肠中段开始，迅速把内容物推向直肠。它多在进食时或餐后出现，每天约 3–4 次，由胃结肠反射引发。'},
  {at:26,inspectAt:29,short:'抵达直肠',title:'粪便进入直肠，等待排便',text:'直肠肌层发达，能产生排便所需的强收缩。肛门内括约肌是平滑肌、不受随意控制；肛门外括约肌是骨骼肌、可以随意收缩。本课停在粪便进入直肠，不演示排便。'},
] as const;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function move(a:number,b:number,t:number){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}

// Water droplets leave the lumen and cross the wall, spread along the absorbing colon.
export const colonDrops=[0.10,0.18,0.26,0.34,0.42,0.50,0.58,0.66] as const;

export function colonFrame(time:number){
  const at=Math.max(0,Math.min(COLON_END,time));
  const phase=colonStages.reduce((n,s,i)=>at>=s.at?i:n,0);
  const slow=move(2,20,at);       // sluggish peristalsis carries the contents forward
  const fast=move(20,27,at);      // the mass movement sweeps the rest toward the rectum
  const route=.06+slow*.50+fast*.44; // leading edge along the whole route
  const mix=move(6,13,at)*(1-move(20,26,at)); // haustral churn rises, then gives way to the mass movement
  const absorb=move(13,21,at);    // water and salt cross the wall
  const form=move(14,27,at);      // the residue darkens into feces
  const mass=move(20,27,at);      // the strong wave from the mid-transverse colon
  const fill=move(26,31,at);      // the rectum fills
  const trace=1-move(30,32,at);   // the moving front fades at the natural end
  return {at,phase,stage:colonStages[phase],slow,fast,route,mix,absorb,form,mass,fill,trace,ended:at===COLON_END};
}
export type ColonFrame=ReturnType<typeof colonFrame>;

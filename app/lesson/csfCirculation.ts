import type {LessonView} from './model';

export const CSF_KEY=439, CSF_END=30;
export const CSF_TITLE='第二十五课｜脑脊液的循环：脑室里的液体怎样回到血液';
export const CSF_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/13-3-circulation-and-the-central-nervous-system';

// FJ1755 is the choroid plexus (FMA61934), the membrane that filters blood into CSF. The fluid
// then passes FJ1767 left lateral ventricle (FMA78450) → FJ1752 interventricular foramen
// (FMA75351) → FJ1730 third ventricle (FMA78454) → FJ1738 cerebral aqueduct (FMA78467) →
// FJ1731 fourth ventricle (FMA78469). This atlas has no arachnoid or dural-sinus mesh, so the
// subarachnoid leg rides on the cerebellar and cerebral surface meshes and the reabsorption at
// the arachnoid granulation is drawn as a schematic.
export const PLEXUS='FJ1755';
export const LAT_VENTRICLE='FJ1767';
export const FORAMEN='FJ1752';
export const THIRD='FJ1730';
export const AQUEDUCT='FJ1738';
export const FOURTH='FJ1731';
export const CEREBELLUM='FJ1781';
export const OCCIPITAL='FJ1791';
export const PARIETAL='FJ1835';
export const FRONTAL='FJ1833';
export const startsCsf=(id:string)=>id===PLEXUS;
export const csfConcepts=new Set(['FMA61934','FMA78450','FMA75351','FMA78454','FMA78467','FMA78469']);

type P=[number,number,number];

// The intraventricular route, pulled onto the wall of each ventricle from the lesson meshes:
// plexus → lateral ventricle → interventricular foramen → third ventricle → cerebral aqueduct →
// fourth ventricle. Every point lies within 0.0012 of the surface that carries it.
export const csfVentricularPath:P[]=[
  [0.028726,1.619191,-0.014609],
  [0.021477,1.633413,-0.038659],[0.017266,1.637067,-0.032562],[0.013198,1.641795,-0.026624],
  [0.009294,1.644943,-0.017778],[0.007217,1.643391,-0.006905],[0.007228,1.643905,0.00051],
  [0.007038,1.644914,0.008369],
  [-0.002256,1.639534,-0.004429],
  [-0.002397,1.629854,-0.00216],[-0.000728,1.630226,-0.008155],[-0.000716,1.63118,-0.013473],
  [-0.002318,1.629973,-0.020412],[0.000764,1.628904,-0.02632],[-0.001497,1.628453,-0.03138],
  [-0.000583,1.621506,-0.02278],[-0.000729,1.615955,-0.024918],[-0.000608,1.60996,-0.026645],
  [-0.001109,1.604137,-0.028324],[-0.000317,1.598026,-0.035742],[-0.000747,1.590478,-0.035861],
  [-0.000626,1.582406,-0.036841],[-0.001083,1.574244,-0.040777],
];
// From the fourth ventricle the fluid leaves through the lateral aperture and climbs the
// subarachnoid space over the cerebellum, occipital, parietal and frontal surfaces to the vertex,
// where the arachnoid granulation returns it to the superior sagittal sinus.
export const csfSurfacePath:P[]=[
  [0.022045,1.580091,-0.035963],[0.034928,1.582881,-0.075709],[0.033383,1.597121,-0.073383],
  [0.043466,1.618651,-0.089008],[0.031865,1.630291,-0.092233],[0.032538,1.667161,-0.082795],
  [0.027953,1.681461,-0.069191],[0.018054,1.692261,-0.07031],[0.009496,1.708521,-0.026529],
];
export const csfPath:P[]=[...csfVentricularPath,...csfSurfacePath];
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
export const csfArc=arc(csfPath), csfPoint=csfArc.point;
// Fraction of the route at which the fourth ventricle ends and the subarachnoid leg begins.
export const CSF_LEG=csfArc.at(csfVentricularPath.length-1);
// The schematic arachnoid granulation sits just above the frontal crown where the route ends.
export const sinusCenter:P=[0.0095,1.714,-0.030];
export const sinusRadius=0.0062;
// Label anchors are original vertices: the medial end of the choroid plexus (the part of the
// ribbon the lesson camera actually sees, since the lateral end sits behind the ventricle wall),
// the anterior horn of the lateral ventricle and the fourth ventricle beside the cerebellum.
export const plexusAnchor:P=[0.009261,1.636811,-0.033589];
export const ventricleAnchor:P=[0.013801,1.643681,0.021779];
export const fourthAnchor:P=[0.010906,1.580301,-0.035974];

export const csfView:LessonView={
  key:CSF_KEY,close:true,
  focus:{center:[0.020,1.644,-0.036],direction:[.16,.10,1],distance:.27,width:.11,portraitReserve:352,pinClass:'csf-pin'},
  labels:[
    {name:'脉络丛',ids:[PLEXUS],startPart:PLEXUS,anchor:plexusAnchor,side:'right'},
    {name:'侧脑室',ids:[LAT_VENTRICLE],anchor:ventricleAnchor,side:'left'},
    {name:'第四脑室',ids:[FOURTH],anchor:fourthAnchor,side:'right'},
  ],
  state:{visible:['integumentary'],selected:[PLEXUS,LAT_VENTRICLE,FORAMEN,THIRD,AQUEDUCT,FOURTH,CEREBELLUM,OCCIPITAL,PARIETAL,FRONTAL],isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};

export const csfStages=[
  {at:0,inspectAt:2,short:'定位',title:'脑室是脑内充满液体的腔隙',text:'脑内有四个脑室：左右侧脑室在大脑半球深部，第三脑室位于间脑之间，第四脑室在脑干与小脑之间。它们和脊髓中央管相通，里面流动着清亮的脑脊液。'},
  {at:6,inspectAt:9,short:'分泌',title:'脉络丛把血液滤成脑脊液',text:'每个脑室里的脉络丛由室管膜细胞包着毛细血管，把血液滤成脑脊液。脑脊液主要是水、小分子和电解质，几乎不含血细胞和大分子蛋白；它不断生成，也把神经组织的代谢废物带走。'},
  {at:12,inspectAt:15,short:'经脑室',title:'脑脊液依次流过四个脑室',text:'侧脑室的脑脊液经室间孔进入第三脑室，再经中脑里的中脑水管进入第四脑室。脉络丛在沿途继续补充脑脊液，液流随心跳和呼吸的搏动向前推进。'},
  {at:20,inspectAt:23,short:'出脑室',title:'脑脊液从第四脑室进入蛛网膜下隙',text:'第四脑室经一个正中孔和一对外侧孔与蛛网膜下隙相通。脑脊液从这里流出脑室，进入包绕整个脑和脊髓的蛛网膜下隙，形成一层液体垫。'},
  {at:25,inspectAt:27,short:'回流',title:'蛛网膜颗粒把脑脊液送回静脉血',text:'蛛网膜下隙里的脑脊液沿脑表面向上流，在脑顶被蛛网膜颗粒滤回上矢状窦等硬脑膜静脉窦，随静脉血离开颅腔。每天约 500 毫升脑脊液生成又回流，循环保持平衡。'},
] as const;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function move(a:number,b:number,t:number){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}

// Four droplets cross from the subarachnoid film into the schematic sinus, one after another.
export const csfDrops=[0,0.3,0.58,0.84] as const;
export const csfCohort={drops:csfDrops.length};

export function csfFrame(time:number){
  const at=Math.max(0,Math.min(CSF_END,time));
  const phase=csfStages.reduce((n,s,i)=>at>=s.at?i:n,0);
  const make=move(6,12,at);       // choroid plexus filtering blood into CSF
  const fill=move(9,20,at);       // CSF front through the ventricles
  const spread=move(20,27,at);    // front over the subarachnoid space
  const absorb=move(27,29.5,at);  // droplets into the dural sinus
  const sinus=move(24.5,26,at);   // the schematic granulation appears at the outflow stage
  const trace=1-move(29.2,30,at); // the moving front fades at the natural end
  // One front along the whole route: the ventricular leg is CSF_LEG of the arc, the rest is surface.
  const route=fill*CSF_LEG+spread*(1-CSF_LEG);
  return {at,phase,stage:csfStages[phase],make,fill,spread,absorb,sinus,trace,route,ended:at===CSF_END};
}
export type CsfFrame=ReturnType<typeof csfFrame>;

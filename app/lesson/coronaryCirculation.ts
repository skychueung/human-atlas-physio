import type {LessonView} from './model';

export const CORONARY_KEY=440, CORONARY_END=32;
export const CORONARY_TITLE='第二十六课｜冠状动脉循环：心肌怎样得到自己的血';
export const CORONARY_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy';

// The left coronary artery leaves the ascending aorta at the left aortic sinus and runs in the
// coronary sulcus. Its anterior interventricular branch (LAD) descends the anterior
// interventricular groove to the apex, where the capillary bed of the myocardium sits. Venous
// blood returns through the middle cardiac vein and the coronary sinus, which opens into the right
// atrium. The atlas has vessels but no capillary bed, so the exchange leg is drawn as ink at the
// apex.
export const LCA='FJ2737';        // trunk of left coronary artery, FMA3855
export const LAD='FJ2631';        // trunk of anterior interventricular branch, FMA74912
export const CIRC='FJ2649';       // circumflex branch, FMA3895
export const MCV='FJ2678';        // middle cardiac vein, FMA4713
export const GCV='FJ2656';        // great cardiac vein, FMA4707
export const SINUS='FJ2655';      // coronary sinus, FMA4706
export const LV_CAVITY='FJ2422';  // cavity of left ventricle, FMA9466
export const RA_CAVITY='FJ2424';  // cavity of right atrium, FMA11359
export const AORTA='FJ3413';      // ascending aorta, FMA3736
export const WALL='FJ2428';       // wall of ventricle, FMA13884
export const startsCoronary=(id:string)=>id===LCA||id===LAD;
export const coronaryConcepts=new Set(['FMA3855','FMA74912','FMA3895','FMA4713','FMA4707','FMA4706']);

type P=[number,number,number];

// The route, pulled onto the vessels themselves: left coronary trunk → anterior interventricular
// branch down the anterior groove → apex → middle cardiac vein back up the posterior groove →
// coronary sinus → right atrium. Every point is an original vertex of the mesh that carries it.
export const coronaryPath:P[]=[
  [0.024169,1.338011,0.020429],
  [0.023463,1.336541,0.018788],[0.029878,1.335451,0.022391],[0.0334,1.3348,0.0233],
  [0.042436,1.330041,0.026982],[0.048634,1.325201,0.037436],[0.0499,1.321751,0.042816],
  [0.050057,1.320701,0.047503],[0.053037,1.316281,0.050362],[0.051336,1.311381,0.05736],
  [0.052883,1.309231,0.057618],[0.052247,1.305611,0.062353],[0.052498,1.301261,0.061391],
  [0.05251,1.298351,0.062834],[0.053075,1.294671,0.066599],[0.053861,1.290941,0.063881],
  [0.053994,1.287461,0.066162],[0.05509,1.284671,0.064044],[0.052725,1.280461,0.066971],
  [0.052654,1.277271,0.066766],[0.054255,1.273301,0.065976],[0.054287,1.269061,0.065958],
  [0.055865,1.267511,0.063002],[0.056316,1.264101,0.059823],[0.0638,1.2581,0.0528],
  [0.0646,1.2577,0.0519],[0.064849,1.257861,0.051209],[0.060844,1.254921,0.04833],
  [0.057966,1.255091,0.04607],[0.054107,1.255291,0.044565],[0.049418,1.256521,0.041891],
  [0.046282,1.256271,0.039356],[0.041402,1.256111,0.03903],[0.038324,1.256331,0.035116],
  [0.032553,1.258211,0.033177],[0.029944,1.257081,0.03322],[0.026781,1.258091,0.028511],
  [0.02295,1.260071,0.027416],[0.016676,1.260751,0.023509],[0.015806,1.262901,0.024565],
  [0.011723,1.262471,0.021865],[0.007118,1.268531,0.018156],[0.0031,1.2808,0.0098],
  [0.001952,1.283061,0.00679],[0.000958,1.289971,0.012261],[0.000689,1.291441,0.011671],
  [0.000046,1.293201,0.012241],[-0.002408,1.294741,0.011916],[-0.0053,1.2924,0.0117],
  [-0.0042,1.2941,0.0122],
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
export const coronaryArc=arc(coronaryPath), coronaryPoint=coronaryArc.point;
// The arterial leg ends where the anterior interventricular branch reaches the apex (point 24);
// the venous leg runs from there to the coronary sinus (point 48) and then into the right atrium.
export const CORONARY_APEX=coronaryArc.at(24);
export const SINUS_AT=coronaryArc.at(48);

// Label anchors are original vertices: the anterior interventricular branch where it is clear of
// the auricle and the ventricular wall (the trunk is only 121 vertices and partly hidden), the
// middle cardiac vein on the posterior surface and the coronary sinus at the posterior
// atrioventricular groove. The entry point must also win the scene's nearest-hit pick in both
// viewports, so it sits a little further down the branch than the bifurcation.
export const entryAnchor:P=[0.053037,1.316281,0.050362];
export const veinAnchor:P=[0.004414,1.279171,0.011743];
export const sinusAnchor:P=[-0.004653,1.289701,0.010129];
// Centroid of the right atrial cavity mesh, where the coronary sinus blood arrives.
export const raCenter:P=[-0.01475,1.31083,0.02007];

export const coronaryView:LessonView={
  key:CORONARY_KEY,close:true,
  focus:{center:[0.030,1.292,0.010],direction:[.5,-.1,.5],distance:.21,width:.13,portraitReserve:330,pinClass:'coronary-pin'},
  labels:[
    {name:'左冠状动脉',ids:[LCA,LAD],startPart:LCA,anchor:entryAnchor,side:'right'},
    {name:'心中静脉',ids:[MCV],anchor:veinAnchor,side:'left'},
    {name:'冠状窦',ids:[SINUS],anchor:sinusAnchor,side:'left'},
  ],
  state:{visible:['integumentary'],selected:[LCA,LAD,CIRC,MCV,GCV,SINUS,LV_CAVITY,RA_CAVITY,AORTA,WALL],isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};

export const coronaryStages=[
  {at:0,inspectAt:2,short:'定位',title:'冠状动脉伏在心脏表面',text:'心脏把自己的供血也挂在表面：左冠状动脉从左主动脉窦发出，沿冠状沟向左行，分出前室间支和回旋支，把血液送到左室壁和室间隔。'},
  {at:6,inspectAt:9,short:'舒张供血',title:'舒张期主动脉压把血推进冠状动脉',text:'心室收缩时心肌内血管被挤压，血流减少；舒张期主动脉瓣已经关闭，主动脉压仍然较高，血液被压进冠状动脉。左心的供血因此主要发生在舒张期。'},
  {at:12,inspectAt:15,short:'前室间支',title:'前室间支沿前室间沟下行到心尖',text:'前室间支（前降支）走在前室间沟里，向心室壁内发出分支，供应左室前壁、前室间隔和心尖。它到达心尖后与后室间支的分支吻合。'},
  {at:19,inspectAt:22,short:'心肌交换',title:'毛细血管把氧交给心肌，带走二氧化碳',text:'心肌内毛细血管网与心肌纤维紧贴：氧和营养物质进入心肌细胞，二氧化碳和代谢产物进入血液。这一段血流最慢，交换最充分。'},
  {at:25,inspectAt:28,short:'静脉回流',title:'静脉血经冠状窦回到右心房',text:'心肌毛细血管汇成心静脉，与动脉伴行。心中静脉沿后室间沟上行，注入位于心脏后下方冠状沟内的冠状窦；冠状窦开口于右心房，静脉血由此回到右心。'},
] as const;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function move(a:number,b:number,t:number){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}

// Three droplets leave the coronary sinus and enter the right atrium, one after another.
export const coronaryDrops=[0,0.34,0.68] as const;

export function coronaryFrame(time:number){
  const at=Math.max(0,Math.min(CORONARY_END,time));
  const phase=coronaryStages.reduce((n,s,i)=>at>=s.at?i:n,0);
  const supply=move(6,18,at);    // arterial front down the anterior interventricular branch
  const exchange=move(18,24,at); // capillary exchange in the apex
  const drain=move(24,29,at);    // venous front back up to the coronary sinus
  const sinus=move(27,28.5,at);  // the coronary sinus is highlighted as the collecting chamber
  const absorb=move(29,31,at);   // droplets cross from the sinus into the right atrium
  const trace=1-move(31,32,at);  // the moving front fades at the natural end
  const glow=exchange*(1-move(29,31,at)); // the capillary exchange fades as the last blood leaves
  // One front along the whole route: the arterial leg fills to the apex, then the venous leg
  // carries it back through the coronary sinus to the right atrium.
  const route=supply*CORONARY_APEX+drain*(1-CORONARY_APEX);
  return {at,phase,stage:coronaryStages[phase],supply,exchange,glow,drain,sinus,absorb,trace,route,ended:at===CORONARY_END};
}
export type CoronaryFrame=ReturnType<typeof coronaryFrame>;

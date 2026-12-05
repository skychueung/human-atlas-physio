import type {LessonView} from './model';

export const MUCO_KEY=437, MUCO_END=30;
export const MUCO_TITLE='第二十三课｜气管黏液纤毛清除：灰尘怎样被扫出气道';
export const MUCO_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/22-1-organs-and-structures-of-the-respiratory-system';

// FJ2541 is the trachea (FMA7394); FJ2808 is the thyroid cartilage of the larynx (FMA55099),
// the upper end the mucus sheet is carried to.
export const TRACHEA='FJ2541';
export const LARYNX='FJ2808';
export const startsMuco=(id:string)=>id===TRACHEA;
export const mucoConcepts=new Set(['FMA7394','FMA55099']);

type P=[number,number,number];

// A flat epithelium panel laid on the front of the trachea, facing the lesson camera. The panel
// runs from the lower trachea up to the larynx; it is an overlay on the surface, not a cut.
export const mucoCenter:P=[0.000826,1.420411,0.002262];
export const mucoHalfWidth=0.0055;
export const mucoHalfHeight=0.034;
// The panel floats just in front of the trachea's front wall.
export const mucoPanelOffset=0.0006;
// Orthonormal panel frame: R across, U up the airway, N toward the camera.
export const mucoRight:P=[0.999913633,-0.0131425451,0];
export const mucoUp:P=[0.0129544629,0.9856039306,0.1685736455];
export const mucoNormal:P=[-0.0022154867,-0.1685590863,0.9856890615];
export function mucoPoint(r:number,u:number,offset=0):P{
  return [mucoCenter[0]+mucoRight[0]*r+mucoUp[0]*u+mucoNormal[0]*offset,
    mucoCenter[1]+mucoRight[1]*r+mucoUp[1]*u+mucoNormal[1]*offset,
    mucoCenter[2]+mucoRight[2]*r+mucoUp[2]*u+mucoNormal[2]*offset];
}
// Label anchors are original vertices: the lower trachea wall, the mid trachea wall, and the
// front of the thyroid cartilage at the laryngeal prominence.
export const tracheaAnchor:P=[-0.005164,1.401051,-0.00176];
export const ciliaAnchor:P=[0.004982,1.422841,0.001283];
export const larynxAnchor:P=[-0.000398,1.485081,0.022446];

export const mucoView:LessonView={
  key:MUCO_KEY,close:true,
  focus:{center:[0.0010,1.432,0.0026],direction:[-0.0022154867,-0.1685590863,0.9856890615],distance:.23,width:.08,portraitReserve:352,pinClass:'muco-pin'},
  labels:[
    {name:'气管',ids:[TRACHEA],startPart:TRACHEA,anchor:tracheaAnchor,side:'left'},
    {name:'纤毛上皮',ids:[TRACHEA],anchor:ciliaAnchor,side:'right'},
    {name:'喉',ids:[LARYNX],anchor:larynxAnchor,side:'right'},
  ],
  state:{visible:['integumentary'],selected:[TRACHEA,LARYNX],isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};

export const mucoStages=[
  {at:0,inspectAt:2,short:'定位',title:'气管内面覆着黏液，纤毛在下面摆动',text:'气管的黏膜是假复层纤毛柱状上皮。杯状细胞不断分泌黏液，铺成一层薄膜；黏液下面是密集的纤毛，纤毛一直朝咽部方向摆动。'},
  {at:6,inspectAt:9,short:'黏附',title:'吸入的灰尘落到黏液上被粘住',text:'随空气进来的灰尘颗粒碰到黏液层就被粘住。黏液把颗粒固定住，不让它们沉到更深的支气管和肺泡。'},
  {at:12,inspectAt:15,short:'摆动',title:'纤毛协调摆动，推动黏液层',text:'纤毛不是各自乱摆，而是相邻的纤毛依次摆动，形成一道向咽部传播的波。摆动的纤毛把黏液层连同里面的颗粒一起向前推。'},
  {at:18,inspectAt:21,short:'上移',title:'黏液片连同灰尘向喉部上移',text:'黏液层像一条传送带，沿气管内面缓慢上移。灰尘越多，这一层被推得越明显；它不会向下进入肺。'},
  {at:24,inspectAt:27,short:'咽下',title:'黏液片到达喉部，被咽下',text:'黏液片被送到喉部，随吞咽进入食管和胃。气管表面重新变干净，纤毛继续摆动，等待下一批颗粒。'},
] as const;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function move(a:number,b:number,t:number){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}

// Six inhaled particles, each fixed in the moving mucus piece so it keeps a stable identity.
export const mucoParticles=[0.18,0.33,0.46,0.58,0.7,0.82] as const;
export const mucoCohort={particles:mucoParticles.length};
// The mucus layer covers the whole wall; a piece of it (this long, as a fraction of the panel)
// carries the trapped particles up to the larynx and is swallowed there.
export const mucoPiece=0.26;

export function mucoFrame(time:number){
  const at=Math.max(0,Math.min(MUCO_END,time));
  const phase=mucoStages.reduce((n,s,i)=>at>=s.at?i:n,0);
  // s is the leading (upper) edge of the moving piece; its trailing edge is s-mucoPiece.
  const s=mucoPiece+(1-mucoPiece)*move(12,29,at);
  // Each particle lands between 6.4 s and 9.15 s and then rides up with the piece.
  const landed=mucoParticles.reduce((n,_,i)=>n+(at>=6.4+i*.55?1:0),0);
  const dust=mucoParticles.map(q=>s-mucoPiece+q*mucoPiece);
  const beat=move(10.5,13,at);
  return {at,phase,stage:mucoStages[phase],s,piece:mucoPiece,landed,dust,beat,
    layer:at<29,swallowed:at>=29,ended:at===MUCO_END};
}
export type MucoFrame=ReturnType<typeof mucoFrame>;

// Inset: s=0 is the bottom of the strip (y=88), s=1 the larynx end (y=16).
export const insetY=(s:number)=>88-s*72;

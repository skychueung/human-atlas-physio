import type {LessonView} from './model';

export const THYMUS_KEY=436, THYMUS_END=30;
export const THYMUS_TITLE='第二十二课｜胸腺筛选：T 细胞怎样学会识别自身又不攻击自身';
export const THYMUS_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/21-3-the-adaptive-immune-response-t-lymphocytes-and-their-functional-types';

// FJ3150 and FJ3151 are the left and right lobes of the thymus (FMA71195, FMA71194).
// The lesson starts on the left lobe and keeps both lobes as the organ reference.
export const THYMUS_LEFT='FJ3150';
export const THYMUS_RIGHT='FJ3151';
export const startsThymus=(id:string)=>id===THYMUS_LEFT;
export const thymusConcepts=new Set(['FMA71195','FMA71194']);

type P=[number,number,number];

// An original vertex on the front face of the left lobe; the start pin and the real click.
export const thymusEntry:P=[0.01239,1.387,0.02607];
// The schematic lobule section: a flat panel laid on the lobe's front face, facing the lesson
// camera. The lobe is only a few millimetres thick, so this is an overlay on its surface, not a
// cut through its interior.
export const thymusDiscCenter:P=[0.00942,1.36287,0.04407];
export const thymusDiscRadius=0.0055;
// Orthonormal disc frame: normal toward the camera, right and up across the section.
export const thymusNormal:P=[0.1189986741,0.0495827809,0.9916556173];
export const thymusRight:P=[0.9928768385,0,-0.1191452206];
export const thymusUp:P=[-0.0059075514,0.9987700175,-0.0492295947];
// The medullary venule leaves the section toward the right edge.
export const thymusExit={u:1.42,v:-0.12};
export function thymusPoint(u:number,v:number,offset=0):P{
  return [thymusDiscCenter[0]+thymusRight[0]*u*thymusDiscRadius+thymusUp[0]*v*thymusDiscRadius+thymusNormal[0]*offset,
    thymusDiscCenter[1]+thymusRight[1]*u*thymusDiscRadius+thymusUp[1]*v*thymusDiscRadius+thymusNormal[1]*offset,
    thymusDiscCenter[2]+thymusRight[2]*u*thymusDiscRadius+thymusUp[2]*v*thymusDiscRadius+thymusNormal[2]*offset];
}
// Label anchors: original lobe vertices. The cortex anchor sits on the upper-left face, the
// medulla anchor on the lower-right face, so the two labels do not overlap the section.
export const cortexAnchor:P=[0.00248,1.37015,0.03757];
export const medullaAnchor:P=[0.0175,1.35934,0.04479];

export const thymusView:LessonView={
  key:THYMUS_KEY,close:true,
  focus:{center:[0.010,1.370,0.036],direction:[.12,.05,1],distance:.115,width:.082,portraitReserve:352,pinClass:'thymus-pin'},
  labels:[
    {name:'胸腺',ids:[THYMUS_LEFT],startPart:THYMUS_LEFT,anchor:thymusEntry,side:'right'},
    {name:'皮质',ids:[THYMUS_LEFT],anchor:cortexAnchor,side:'left'},
    {name:'髓质',ids:[THYMUS_LEFT],anchor:medullaAnchor,side:'right'},
  ],
  state:{visible:['integumentary'],selected:[THYMUS_LEFT,THYMUS_RIGHT],isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};

export const thymusStages=[
  {at:0,inspectAt:2,short:'定位',title:'胸腺分皮质与髓质，是 T 细胞成熟的地方',text:'胸腺位于胸骨与主动脉之间，分左右两叶。每叶外层是皮质，密布胸腺细胞；内层是髓质，胸腺细胞在离开前先经过这里。'},
  {at:5,inspectAt:8,short:'入叶',title:'骨髓来的胸腺细胞进入皮质',text:'T 细胞最初与 B 细胞一样由骨髓产生。未成熟的 T 细胞叫胸腺细胞，它们离开骨髓、随血流进入胸腺皮质，在这里开始成熟。'},
  {at:10,inspectAt:13,short:'阳性选择',title:'阳性选择：能识别自身 MHC 的细胞留下',text:'皮质上皮细胞在表面呈递自身的 MHC 分子。能识别自身 MHC 的胸腺细胞获得存活信号，不能识别的得不到信号而凋亡。留下的细胞开始表达 CD4 或 CD8。'},
  {at:17,inspectAt:20,short:'阴性选择',title:'阴性选择：强烈识别自身抗原的细胞被淘汰',text:'胸腺细胞迁入髓质。髓质里，专业抗原呈递细胞把全身各处的自身抗原带进来；强烈识别这些自身抗原的细胞被淘汰。这一步建立对自身的耐受，避免日后攻击自身组织。'},
  {at:24,inspectAt:26,short:'出叶',title:'少数成熟 T 细胞经髓质静脉离开胸腺',text:'经过两道筛选，只有约 2% 的胸腺细胞作为成熟的单阳性 T 细胞离开胸腺，经髓质里的静脉进入血流，再迁往淋巴结等外周淋巴组织。'},
] as const;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function move(a:number,b:number,t:number){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}

// Nine thymocytes enter one lobule. Four fail positive selection in the cortex; of the five that
// enter the medulla, three are eliminated by negative selection and two leave as mature T cells.
const ENTRIES:[number,number][]=Array.from({length:9},(_,i)=>{
  const a=-Math.PI/2+i*(Math.PI*2/9)+0.18;
  return [Math.cos(a),Math.sin(a)];
});
const CORTEX_FAIL=new Set([0,3,6,8]);
const MEDULLA_FAIL=new Set([1,4,7]);
const MATURE=ENTRIES.map((_,i)=>i).filter(i=>!CORTEX_FAIL.has(i)&&!MEDULLA_FAIL.has(i));
export const thymusCohort={enter:9,cortexFail:4,medullaFail:3,mature:2};

export function thymusFrame(time:number){
  const at=Math.max(0,Math.min(THYMUS_END,time));
  const phase=thymusStages.reduce((n,s,i)=>at>=s.at?i:n,0);
  // One slot per entering thymocyte, so the drawn cohort keeps a stable identity.
  const cells:{u:number;v:number;alive:number;mature:boolean;entered:boolean}[]=[];
  let entered=0,eliminated=0,matureCount=0;
  for(let i=0;i<ENTRIES.length;i++){
    const [eu,ev]=ENTRIES[i];
    const start=5.2+i*.2;
    if(at<start){cells.push({u:eu*1.06,v:ev*1.06,alive:0,mature:false,entered:false});continue;}
    entered++;
    let u=eu*1.06,v=ev*1.06,alive=1,mature=false;
    // Capsule edge → cortex.
    const r1=1.06-(1.06-.66)*move(start+.2,8.6+i*.12,at);
    u=eu*r1;v=ev*r1;
    if(CORTEX_FAIL.has(i))alive*=1-move(12.4+i*.15,15.2+i*.15,at);
    else{
      // Cortex → medulla boundary.
      const r2=.66-(.66-.36)*move(13.2,17,at);
      u=eu*r2;v=ev*r2;
      if(MEDULLA_FAIL.has(i))alive*=1-move(18.6+i*.12,21.4+i*.12,at);
      else{
        const r3=.36-(.36-.14)*move(19,23,at);
        u=eu*r3;v=ev*r3;
        // Medulla → out along the venule. The two survivors leave one after the other and travel
        // in separate lanes, so neither stacks into a single dot on the way out.
        const lane=MATURE.indexOf(i);
        const exit=move(24.4+lane*1.8,29.6,at);
        if(exit>0){
          const spread=(lane-(MATURE.length-1)/2)*2;
          const ex=thymusExit.u+spread*.1, ey=thymusExit.v+spread*.12;
          u+=(ex-eu*r3)*exit;v+=(ey-ev*r3)*exit;
        }
        mature=at>=22;
      }
    }
    if(alive<=.002)eliminated++;
    if(mature&&alive>.5)matureCount++;
    cells.push({u,v,alive,mature,entered:true});
  }
  return {at,phase,stage:thymusStages[phase],cells,mature:matureCount,entered,eliminated,
    cortex:at>=5&&at<10,ended:at===THYMUS_END};
}
export type ThymusFrame=ReturnType<typeof thymusFrame>;

// Inset: disc centre (150,52), radius 34; u runs right, v runs up.
export const insetPoint=(u:number,v:number):[number,number]=>[150+u*34,52-v*34];

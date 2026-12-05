import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {HEMOSTASIS_END, HEMOSTASIS_SOURCE, hemostasisFractions, hemostasisFrame, hemostasisStages, insetX, type HemostasisFrame} from './hemostasis';
import './hemostasis.css';

const UP_X=insetX(hemostasisFractions.upstream), INJURY_X=insetX(hemostasisFractions.injury), DOWN_X=insetX(hemostasisFractions.downstream);
const WALL_TOP=36, WALL_H=28, LUMEN_TOP=43, LUMEN_H=14;

function SectionInset({frame}:{frame:HemostasisFrame}) {
  const narrow=1-.42*frame.spasm, lumenH=LUMEN_H*narrow, lumenY=LUMEN_TOP+(LUMEN_H-lumenH)/2;
  const gapW=Math.max(0,11*frame.injuryOpen*(1-.35*frame.spasm));
  const cells=[0,1,2,3,4].map(i=>{
    const phase=((i/5)+frame.at*.055*Math.max(.2,frame.flow))%1;
    return {x:UP_X+(DOWN_X-UP_X)*phase,y:lumenY+lumenH/2+(i-2)*1.4};
  });
  const caption=frame.ended?'血块封住破口，管腔重新通血'
    :frame.phase===1?'管壁平滑肌收缩，管腔与破口变窄'
    :frame.phase===2?'血小板黏附在暴露的胶原上，聚成栓'
    :frame.phase===3?'纤维蛋白网把血细胞网在栓里'
    :'一段完整的小动脉，血液在管腔里流动';
  return <figure className="mechanism-inset hemostasis-inset" data-phase={frame.phase} data-spasm={frame.spasm>.3?'1':'0'} data-gap={frame.injuryOpen>.08?'1':'0'} data-fibrin={frame.fibrin>0?'1':'0'} data-clot={frame.clot>0?'1':'0'}>
    <svg viewBox="0 0 300 100" role="img" aria-label={`小动脉管壁剖面放大示意。${caption}。`}>
      <rect className="hemo-wall" x={UP_X} y={WALL_TOP} width={DOWN_X-UP_X} height={WALL_H} rx="7"/>
      <rect className="hemo-lumen" x={UP_X} y={lumenY} width={DOWN_X-UP_X} height={lumenH} rx="5"/>
      {frame.injuryOpen>.08&&<>
        <rect className="hemo-gap" x={INJURY_X-gapW/2} y={WALL_TOP} width={gapW} height={LUMEN_TOP-WALL_TOP}/>
        <rect className="hemo-gap" x={INJURY_X-gapW/2} y={LUMEN_TOP+LUMEN_H} width={gapW} height={WALL_TOP+WALL_H-(LUMEN_TOP+LUMEN_H)}/>
      </>}
      <line className="hemo-collagen" x1={INJURY_X-gapW/2-1} y1={LUMEN_TOP-2.5} x2={INJURY_X+gapW/2+1} y2={LUMEN_TOP-2.5}/>
      {cells.map((c,i)=><circle key={i} className="hemo-cell" cx={c.x} cy={c.y} r="2.4"/>)}
      {Array.from({length:frame.plateletCount},(_,i)=><circle key={i} className="hemo-platelet" cx={INJURY_X+(i%3-1)*4.2} cy={WALL_TOP+4+Math.floor(i/3)*4} r="2.6"/>)}
      {frame.fibrin>0&&Array.from({length:5},(_,i)=><line key={i} className="hemo-fibrin" x1={INJURY_X-7} y1={WALL_TOP+7+i*2.4} x2={INJURY_X+7} y2={WALL_TOP+5+((i+2)%5)*2.4} strokeWidth={.8+1.4*frame.fibrin}/>)}
      {frame.clot>0&&<ellipse className="hemo-clot" cx={INJURY_X} cy={WALL_TOP+WALL_H/2} rx={3+4*frame.clot} ry={4+5*frame.clot}/>}
      <text x={UP_X} y="90" textAnchor="middle">近心段</text>
      <text x={INJURY_X} y="24" textAnchor="middle">损伤处</text>
      <text x={DOWN_X} y="90" textAnchor="middle">远心段</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function HemostasisHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=hemostasisFrame(props.play.at),started=props.play.started;
  return <MechanismPanel {...props} prefix="hemostasis" number="二十" name="止血三联反应" region="止血三联反应原位演示"
    end={HEMOSTASIS_END} stages={hemostasisStages} current={frame.ended?null:frame.phase}
    heading={!started?'小动脉破损后怎样自己封住？':frame.ended?'血块封住破口，管腔重新通血':frame.stage.title}
    copy={!started?'点左肱动脉开始。看血管痉挛、血小板栓与凝血三步怎样先后接上，把破口封住。':frame.stage.text}
    note="管壁剖面与血细胞为放大示意；左肱动脉为原图谱" source={HEMOSTASIS_SOURCE} sourceLabel="教材 §18.5">
    <SectionInset frame={frame}/>
  </MechanismPanel>;
}

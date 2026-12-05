import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {SPLEEN_END, SPLEEN_SOURCE, insetX, spleenFractions, spleenFrame, spleenStages, type SpleenFrame} from './spleenFilter';
import './spleenFilter.css';

const CAPSULE_X=insetX(spleenFractions.capsule), CORD_X=insetX(spleenFractions.cord), SINUS_X=insetX(spleenFractions.sinus);

function SectionInset({frame}:{frame:SpleenFrame}) {
  const agedX=insetX(Math.max(0,Math.min(1,frame.agedF)));
  const healthyX=insetX(Math.max(0,Math.min(1,frame.healthyF)));
  const caption=frame.ended?'衰老的留在红髓，正常的经静脉窦离开'
    :frame.phase===1?'衰老红细胞在脾索被巨噬细胞扣留'
    :frame.phase===2?'血红蛋白被拆解，铁被回收'
    :frame.phase===3?'正常红细胞进入静脉窦，汇入脾静脉'
    :'血液从被膜侧进入红髓，穿过滤网';
  return <figure className="mechanism-inset spleen-inset" data-phase={frame.phase} data-hold={frame.hold?'1':'0'}>
    <svg viewBox="0 0 300 100" role="img" aria-label={`脾红髓剖面放大示意。${caption}。`}>
      <rect className="spl-pulp" x={CAPSULE_X} y="34" width={SINUS_X-CAPSULE_X} height="30" rx="4"/>
      <line className="spl-capsule" x1={CAPSULE_X} y1="28" x2={CAPSULE_X} y2="70"/>
      <rect className="spl-cord" x={CORD_X-2} y="34" width="4" height="30"/>
      <rect className="spl-sinus" x={SINUS_X} y="34" width={Math.max(6,282-SINUS_X)} height="30" rx="4"/>
      <text x={CAPSULE_X} y="86" textAnchor="middle">被膜侧</text>
      <text x={CORD_X} y="24" textAnchor="middle">脾索</text>
      <text x={SINUS_X+14} y="86" textAnchor="middle">静脉窦</text>
      <g className="spl-glyph" data-macrophage={frame.macrophage?'1':'0'}>
        <circle className="spl-macro" cx={CORD_X} cy="49" r="5"/>
      </g>
      {frame.at>=3&&frame.at<16&&<circle className="spl-aged" data-aged cx={agedX} cy="40" r="3.6"/>}
      {frame.at>=6&&frame.at<21&&<circle className="spl-healthy" data-healthy cx={healthyX} cy="57" r="3.2"/>}
      {frame.iron>0&&<circle className="spl-iron" data-iron cx={CORD_X+10*frame.iron} cy="62" r="2.8"/>}
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function SpleenHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=spleenFrame(props.play.at),started=props.play.started;
  return <MechanismPanel {...props} prefix="spleen" number="十九" name="脾脏滤血" region="脾脏滤血原位演示"
    end={SPLEEN_END} stages={spleenStages} current={frame.ended?null:frame.phase}
    heading={!started?'脾脏怎样筛掉衰老的红细胞？':frame.ended?'衰老的留在红髓，正常的经静脉窦离开':frame.stage.title}
    copy={!started?'点脾开始。看血液进入红髓的脾索，衰老红细胞被巨噬细胞扣留，正常红细胞进入静脉窦。':frame.stage.text}
    note="细胞与脾索为放大示意；脾、脾动静脉为原图谱" source={SPLEEN_SOURCE} sourceLabel="教材 §21.1">
    <SectionInset frame={frame}/>
  </MechanismPanel>;
}

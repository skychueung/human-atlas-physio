import MechanismPanel from './MechanismPanel';
import type { PlaybackActions } from './StagePlayback';
import { BREATH_END,BREATH_SOURCE,breathFrame,breathStages,type BreathFrame } from './tidalBreath';
import './tidalBreath.css';

function Section({f}:{f:BreathFrame}){
  const {fill}=f,x=22-4*fill,lat=87+7*fill,mid=78+15*fill,curve=53+33*fill;
  const lung=`M77 20 C55 15 ${x+4} 46 ${x} ${lat} Q51 ${curve} 87 ${mid} Q83 63 82 47 Z`;
  return <figure className="mechanism-inset breath-inset" data-phase={f.i}>
    <svg viewBox="0 0 315 118" role="img" aria-label={`胸部剖面示意；${f.pressure}，${f.direction}`}>
      <path className="breath-lung" data-lung="right" d={lung}/><path className="breath-lung" data-lung="left" d={lung} transform="translate(180 0) scale(-1 1)"/>
      <path className="breath-airway" d="M86 6V38L61 55 M94 6V38L119 55"/>
      <text x="39" y="57">肺</text>
      {f.flow!=='none'&&<g data-air={f.flow} className="breath-arrow" transform={f.flow==='out'?'rotate(180 90 22)':undefined}><path d="M90 8V35 M86 30L90 36L94 30"/></g>}
      <path className="breath-dome" data-dome="" d={`M${x-3} ${lat+4} Q51 ${curve+4} 90 ${mid+4} Q129 ${curve+4} ${183-x} ${lat+4}`}/>
      <text x="76" y="114">膈肌</text>
      <text x="188" y="16">肺泡压相对大气压</text>
      <path className="breath-rail" d="M213 29V95"/><path className="breath-ref" d="M198 62H239"/>
      <text x="245" y="36">较高</text><text x="245" y="66">相等</text><text x="245" y="97">较低</text>
      <circle data-pressure-mark="" className="breath-pressure" cx="213" cy={62-28*f.delta} r="5"/>
    </svg><figcaption>{f.pressure} · {f.direction}</figcaption>
  </figure>;
}
export default function TidalBreathHUD(props:PlaybackActions&{exit:()=>void}){
  const f=breathFrame(props.play.at);
  return <MechanismPanel {...props} prefix="breath" number="九" name="平静呼吸" region="平静呼吸原位演示" end={BREATH_END} stages={breathStages} current={f.ended?null:f.i}
    heading={!props.play.started?'一次平静呼吸':f.ended?'一息结束：气流停止，肺未排空':f.stage.title}
    copy={!props.play.started?'点胸腹之间的膈肌开始。对比吸气中与吸气末的膈穹隆、肺泡压和气道里的箭头。':f.ended?'肺泡压与大气压相等。膈穹隆和肺容积都回到呼气末水平，肺内仍有功能残气量。':f.stage.text}
    note="圆点：膈顶；虚线：起始高度。剖面与时间为示意" source={BREATH_SOURCE} sourceLabel="教材 §22.3"><Section f={f}/></MechanismPanel>;
}

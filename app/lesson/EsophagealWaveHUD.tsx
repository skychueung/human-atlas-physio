import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {gateX,lumen,SWALLOW_END,SWALLOW_SOURCE,swallowFrame,swallowStages,type SwallowFrame} from './esophagealWave';
import './esophagealWave.css';

function Cutaway({f}:{f:SwallowFrame}){
  const cy=53,xs=Array.from({length:150},(_,i)=>9+2*i);
  const wall=(sign:number,xx:number[])=>xx.map(x=>`${x},${(cy+sign*lumen(x,f)).toFixed(2)}`).join(' L');
  const top=wall(-1,xs),bottom=wall(1,xs),gap=lumen(gateX,f);
  return <figure className="mechanism-inset swallow-inset" data-phase={f.i}>
    <svg viewBox="0 0 320 108" role="img" aria-label={`食管纵剖示意，由口侧向胃侧；${f.stage.caption}。下括约区${f.gate}。`}>
      <text x="9" y="17">口侧</text><path className="sw-direction" d="M42 13H79m-6-4 6 4-6 4"/>
      <text x={gateX} y="17" textAnchor="middle">下括约区</text><text x="296" y="17" textAnchor="middle">胃侧</text>
      <path className="sw-channel" d={`M${top} Q320 ${cy} ${xs.at(-1)},${cy+lumen(xs.at(-1)!,f)} L${wall(1,[...xs].reverse())}Z`}/>
      <path className="sw-wall" data-wall="top" d={`M${top}`}/><path className="sw-wall" data-wall="bottom" d={`M${bottom}`}/>
      <path className="sw-station" data-station="les" d={`M${gateX} 20V32`}/>
      <g className="sw-gate" data-gate="les"><path d={`M${gateX-4} ${cy-gap-3}v3h8v-3 M${gateX-4} ${cy+gap+3}v-3h8v3`}/></g>
      {f.wave&&<g className="sw-wave" data-wave="wall" transform={`translate(${f.waveX} ${cy})`}><path d={`M-4 ${-lumen(f.waveX,f)-2}h8 M-4 ${lumen(f.waveX,f)+2}h8`}/></g>}
      <ellipse data-bolus="B1" className="sw-bolus" cx={f.foodX} cy={cy} rx="6.2" ry="4.6"/>
      <ellipse className="sw-bolus" cx="17" cy="93" rx="5" ry="3.7"/><text x="28" y="97">食团</text><path className="sw-wave" d="M90 89h10m-10 6h10"/><text x="108" y="97">收缩带</text>
      <text x="308" y="97" textAnchor="end">下括约区：{f.gate}</text>
    </svg><figcaption>{f.stage.caption}</figcaption>
  </figure>;
}
export default function EsophagealWaveHUD(props:PlaybackActions&{exit:()=>void}){
  const f=swallowFrame(props.play.at);
  return <MechanismPanel {...props} prefix="swallow" number="十一" name="食管蠕动" region="食管蠕动原位演示" end={SWALLOW_END} stages={swallowStages} current={f.ended?null:f.i}
    heading={!props.play.started?'食管怎样把食团送入胃？':f.ended?'食团已入胃，下括约区恢复张力':f.stage.title}
    copy={!props.play.started?'点人体上的食管开始。跟随蓝色食团，对比移动的收缩带和位置固定的下括约区。':f.ended?'同一个食团留在胃内。食管内的推进波已经结束，下括约区恢复静息张力，有助于防止内容物反流。':f.stage.text}
    note="管腔纵剖、括约区和教学时间为示意" source={SWALLOW_SOURCE} sourceLabel="教材 §23.3"><Cutaway f={f}/></MechanismPanel>;
}

import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {nodes, SALTATORY_END, SALTATORY_SOURCE, saltatoryFrame, saltatoryStages, stateText, type SaltatoryFrame} from './saltatoryConduction';
import './saltatoryConduction.css';

function AxonSection({frame}:{frame:SaltatoryFrame}) {
  const x=(u:number)=>12+276*u, y=46;
  const caption=frame.ended?'本段已传过一次信号，三个结点均恢复静息':'蓝线显示结间段的局部电流，实心点标出兴奋的结点';
  const description=nodes.map((n,i)=>`${n.name} 结${stateText[frame.states[i]]}`).join('，');
  return <figure className="mechanism-inset saltatory-inset" data-phase={frame.phase}>
    <svg viewBox="0 0 300 96" role="img" aria-label={`单根有髓轴突放大，从额部侧到眶深侧。${description}。`}>
      <path className="salt-axis" d={`M12 ${y} H288`}/>
      {frame.forward.map(({reach,intensity},i)=>{
        const a=x(nodes[i].u),b=x(nodes[i+1].u);
        return <g key={i}>
          <rect className="salt-myelin" x={a+12} y={y-6} width={b-a-24} height="12" rx="6"/>
          <line className="salt-spread" data-interval={i} x1={a} x2={a+(b-a)*reach} y1={y} y2={y} opacity={reach>0?intensity:0}/>
        </g>;
      })}
      {nodes.map((n,i)=>{const state=frame.states[i],cx=x(n.u);return <g key={n.name} data-node={n.name} data-state={state}>
        <circle cx={cx} cy={y} r="5.5" className={`salt-node ${state==='active'?'salt-firing':''}`}/>
        {state==='recovering'&&<path className="salt-bar" d={`M${cx-2.8} ${y}h5.6`}/>}
        {state==='active'&&<g data-sodium={n.name}><text x={cx} y="16" textAnchor="middle">Na⁺</text><path className="salt-influx" d={`M${cx} 20v15m-4-5 4 5 4-5`}/></g>}
        <text x={cx} y="71" textAnchor="middle">{n.name} · {stateText[state]}</text>
      </g>;})}
      <text x="6" y="92">额部侧</text><text x="294" y="92" textAnchor="end">眶深侧 →</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function SaltatoryHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=saltatoryFrame(props.play.at),started=props.play.started;
  return <MechanismPanel {...props} prefix="saltatory" number="十五" name="跳跃式传导" region="跳跃式传导原位演示"
    end={SALTATORY_END} stages={saltatoryStages} current={frame.ended?null:frame.phase}
    heading={!started?'触觉信号怎样传过有髓神经？':frame.ended?'信号已传至眶深侧，本段恢复静息':frame.stage.title}
    copy={!started?'点左额神经开始。跟随额部的一次触觉信号，观察同一条轴突上的三个结点怎样依次兴奋。':frame.stage.text}
    note="单纤维、髓鞘与结点为放大示意" source={SALTATORY_SOURCE} sourceLabel="教材 §12.4">
    <AxonSection frame={frame}/>
  </MechanismPanel>;
}

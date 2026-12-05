import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {CALF_END, CALF_SOURCE, aperture, calfFrame, calfStages, inward, valves, type CalfFrame} from './calfPump';
import './calfPump.css';

function VeinSection({f}:{f:CalfFrame}) {
  const x=(u:number)=>18+264*u, axis=50, half=(u:number)=>15*(1-inward(u)*f.empty);
  const wall=(sign:number)=>Array.from({length:65},(_,i)=>[x(i/64),axis+sign*half(i/64)].join(',')).join(' ');
  const gates=[{id:'foot',name:'足侧瓣',u:valves.foot,open:f.footOpen},{id:'heart',name:'近心瓣',u:valves.heart,open:f.heartOpen}];
  const caption=['圆点在两瓣之间，菱形在足侧等待','外压升高：足侧瓣闭，近心瓣开','圆点越过近心瓣，向膝部排出','近心瓣关闭，挡住已排出的血','菱形从足侧补入，圆点留在近心侧'][f.phase];
  return <figure className="mechanism-inset calf-inset" data-phase={f.phase}>
    <svg viewBox="0 0 300 92" role="img" aria-label={`左胫后静脉局部纵剖，左为足侧、右为近心侧。${caption}。`}>
      <polygon className="calf-channel" points={`${wall(-1)} ${wall(1).split(' ').reverse().join(' ')}`}/>
      {[-1,1].map(sign=><polyline key={sign} className="calf-wall" data-wall={sign} points={wall(sign)}/>)}
      {gates.map(({id,name,u,open})=>{
        const xx=x(u),h=half(u),gap=h*.76*open;
        return <g key={id} data-valve={id} data-open={open}>
          <text x={xx} y="16" textAnchor="middle">{name} · {aperture(open)}</text>
          <path className="calf-cusps" d={[-1,1].map(s=>`M${xx-11} ${axis+s*h} Q${xx-4} ${axis+s*h} ${xx+2*open} ${axis+s*gap}`).join(' ')}/>
        </g>;
      })}
      <circle className="calf-a" data-trace="A" cx={x(f.a)} cy={axis} r="4.6"/>
      <path className="calf-b" data-trace="B" transform={`translate(${x(f.b)} ${axis})`} d="M0 -5.5 5.5 0 0 5.5 -5.5 0 Z"/>
      <text x="8" y="87">足侧</text><text x="292" y="87" textAnchor="end">近心侧 →</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function CalfPumpHUD(props:PlaybackActions & {exit:()=>void}) {
  const f=calfFrame(props.play.at);
  return <MechanismPanel {...props} prefix="calf" number="十三" name="小腿肌泵" region="小腿肌泵原位演示" end={CALF_END} stages={calfStages} current={f.ended?null:f.phase}
    heading={!props.play.started?'小腿一收一松，血怎样向心回流？':f.ended?'静脉段已重新充盈，净回流向心':f.stage.title}
    copy={!props.play.started?'点左比目鱼肌开始。透过肌肉观察左胫后静脉：跟随圆点向膝部排出，再看足侧的菱形补入。':f.stage.text}
    note="瓣位为示意，血流标记已放大" source={CALF_SOURCE} sourceLabel="教材图 20.15"><VeinSection f={f}/></MechanismPanel>;
}

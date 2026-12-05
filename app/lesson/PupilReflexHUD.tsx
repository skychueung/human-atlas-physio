import MechanismPanel from './MechanismPanel';
import type { PlaybackActions } from './StagePlayback';
import { PUPIL_END,PUPIL_SOURCE,pupilFrame,pupilStages,type PupilFrame } from './pupillaryReflex';
import './pupillaryReflex.css';

function Eye({side,x,aperture}:{side:'right'|'left';x:number;aperture:number}){
  return <g transform={`translate(${x} 62)`}>
    <path className="pupil-sclera" d="M-32 0 Q0 -29 32 0 Q0 29 -32 0Z"/>
    <circle className="pupil-iris" data-iris={side} r="14"/>
    <circle className="pupil-opening" data-aperture={side} r={14*aperture}/>
    <text y="37" textAnchor="middle">{side==='right'?'右眼 · 受光':'左眼 · 未直接受光'}</text>
  </g>;
}
function Comparison({f}:{f:PupilFrame}){
  return <figure className="mechanism-inset pupil-inset" data-phase={f.i}>
    <svg viewBox="0 0 320 106" role="img" aria-label={'正面双眼，光只进入右眼。'+(f.i===4?'两侧瞳孔同步缩小。':f.stage.route)}>
      <defs><marker id="pupil-neural-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="3.5" markerHeight="3.5" orient="auto"><path d="M0 0L8 4L0 8Z" className="pupil-tip"/></marker></defs>
      <Eye side="right" x={65} aperture={f.aperture}/><Eye side="left" x={255} aperture={f.aperture}/>
      <g data-incident-at="right" className="pupil-light"><path d="M21 26L63 60 M24 22L57 50"/><path d="M56 58L63 60L61 53"/></g><text x="5" y="17">入射光</text>
      {f.i>=1&&<path data-relay="afferent" d="M86 44 Q111 16 136 20" className="pupil-signal afferent" markerEnd="url(#pupil-neural-arrow)"/>}
      <rect x="137" y="9" width="46" height="23" rx="8" className="pupil-relay"/><text x="160" y="25" textAnchor="middle">中脑</text>
      {f.i>=2&&<g className="pupil-signal" data-relay="bilateral"><path d="M155 32L130 45"/><path d="M165 32L190 45"/><circle cx="130" cy="45" r="3"/><circle cx="190" cy="45" r="3"/></g>}
      {f.i>=3&&<g className="pupil-signal" data-relay="efferent" markerEnd="url(#pupil-neural-arrow)"><path d="M129 48Q117 59 100 61"/><path d="M191 48Q203 59 220 61"/></g>}
    </svg>
    <figcaption>{f.stage.route}</figcaption>
  </figure>;
}
export default function PupilReflexHUD(props:PlaybackActions&{exit:()=>void}){
  const f=pupilFrame(props.play.at);
  return <MechanismPanel {...props} prefix="pupil" number="八" name="对光反射" region="瞳孔对光反射原位演示" end={PUPIL_END} stages={pupilStages} current={f.ended?null:f.i}
    heading={!props.play.started?'单眼受光与双眼缩瞳':f.ended?'右眼仍受光，双眼瞳孔均已缩小':f.stage.title}
    copy={!props.play.started?'点人体右眼的虹膜或其标签开始。正面看，人体的右眼在你的左边。':f.ended?'右眼是直接对光反射，左眼是间接（共同）对光反射。左眼没有被照亮，也不需要另一束光。':f.stage.text}
    note="神经连线、瞳孔大小与教学时间为示意" source={PUPIL_SOURCE} sourceLabel="教材图 7.3"><Comparison f={f}/></MechanismPanel>;
}

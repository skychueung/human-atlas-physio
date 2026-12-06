import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {RETINA_END, RETINA_SOURCE, retinaFrame, retinaStages, type RetinaFrame} from './retinaSignal';
import './retinaSignal.css';

// Schematic: the eye in profile with the cornea at the front (left), the lens behind it, the retina
// lining the back (right), and the optic nerve leaving posteriorly toward the brain. A gold light
// front travels cornea → lens → retina; gold photon dots are absorbed on the retina; a blue
// electrical signal then travels retina → optic nerve → brain.
function RetinaInset({frame}:{frame:RetinaFrame}) {
  const caption=frame.ended?'光信号已转化为神经信号并传向脑'
    :frame.phase===5?'信号经视神经传向脑'
    :frame.phase===4?'电信号沿视神经向后传导'
    :frame.phase===3?'感光细胞把光信号转化为电信号'
    :frame.phase===2?'视网膜感光细胞吸收光子'
    :frame.phase===1?'光线经角膜与晶状体聚焦到视网膜'
    :'角膜、晶状体、视网膜与视神经随时就位';
  const op=(n:number)=>Math.max(0,Math.min(1,n));
  return <figure className="mechanism-inset retina-inset" data-phase={frame.phase}
    data-light={frame.light.toFixed(3)} data-absorb={frame.absorb.toFixed(3)} data-transduce={frame.transduce.toFixed(3)}
    data-signal={frame.signal.toFixed(3)} data-trace={frame.trace.toFixed(3)}>
    <svg viewBox="0 0 300 176" role="img" aria-label={`视觉信号示意。${caption}。`}>
      {/* The eyeball globe, with the cornea bulging at the front and the retina lining the back. */}
      <path className="retina-globe" d="M150 88 A42 34 0 1 1 70 88 A42 34 0 1 1 150 88 Z"/>
      {/* The cornea as a forward bulge at the front of the globe. */}
      <path className="retina-cornea" d="M70 74 Q54 88 70 102 Q78 96 78 88 Q78 80 70 74 Z"/>
      {/* The lens behind the cornea, as a small biconvex shape. */}
      <path className="retina-lens" d="M96 78 Q104 88 96 98 Q88 88 96 78 Z"/>
      {/* The retina as the back arc of the globe, where the photons land. */}
      <path className="retina-sheet" d="M120 58 A42 34 0 0 1 150 88 A42 34 0 0 1 120 118" />
      {/* The optic nerve leaving the back of the eye toward the brain. */}
      <path className="retina-nerve" d="M150 88 Q176 84 196 82 L232 80" />
      <ellipse className="retina-brain" cx="244" cy="80" rx="14" ry="12"/>
      {/* The gold light front travels cornea → lens → retina. */}
      {frame.light>.01&&<path className="retina-light" data-front pathLength="1" d="M70 88 L96 88 L150 88" strokeDasharray={`${frame.light} 1`}/>}
      {/* The gold photon dots absorbed on the retina as the rods and cones respond. */}
      <g className="retina-absorb" opacity={op(frame.absorb*(1-frame.transduce*.6))}>
        {[[132,72],[140,70],[148,72],[144,82],[152,82],[136,92],[146,94],[132,98]].map(([x,y],i)=>
          <circle key={i} cx={x} cy={y} r={1.4+0.6*Math.abs(Math.sin(frame.at*3+i))}/>)}
      </g>
      {/* The blue electrical signal travels retina → optic nerve → brain. */}
      {frame.signal>.01&&<path className="retina-signal" data-front pathLength="1" d="M150 88 L196 82 L232 80" strokeDasharray={`${frame.signal} 1`}/>}
      <text x="60" y="100" textAnchor="middle">角膜</text>
      <text x="96" y="70" textAnchor="middle">晶状体</text>
      <text x="138" y="62" textAnchor="middle">视网膜</text>
      <text x="196" y="74" textAnchor="middle">视神经</text>
      <text x="244" y="104" textAnchor="middle">脑</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function RetinaHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=retinaFrame(props.play.at), started=props.play.started;
  return <MechanismPanel {...props} prefix="retina" number="三十一" name="视觉信号" region="视觉信号原位演示"
    end={RETINA_END} stages={retinaStages} current={frame.ended?null:frame.phase}
    heading={!started?'光线进入眼睛后，怎样变成传向脑的信号？':frame.ended?'光信号已转化为神经信号并传向脑':frame.stage.title}
    copy={!started?'点视网膜开始。看光线经角膜与晶状体聚焦落在视网膜，感光细胞把光信号转化为电信号，再沿视神经传向脑。':frame.stage.text}
    note="光线、感光小点、电信号与神经路径为放大示意；角膜、晶状体、视网膜与视神经为原图谱" source={RETINA_SOURCE} sourceLabel="教材 §15.1">
    <RetinaInset frame={frame}/>
  </MechanismPanel>;
}

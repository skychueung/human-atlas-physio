import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {COLON_END, COLON_SOURCE, colonFrame, colonStages, type ColonFrame} from './largeIntestine';
import './largeIntestine.css';

// Frontal schematic of the colon frame: the ileocecal junction and cecum at the lower left, the
// ascending colon up, the transverse colon across, the descending colon down, and the rectum at
// the bottom. The inset marks the slow haustral churn, the water leaving the wall, the darkening
// of the residue, and the mass movement from the middle of the transverse colon.
function ColonInset({frame}:{frame:ColonFrame}) {
  const caption=frame.ended?'粪便进入直肠，等待排便'
    :frame.phase===4?'直肠肌层发达，粪便在此等待'
    :frame.phase===3?'集团运动从横结肠中段推向直肠'
    :frame.phase===2?'水分和盐被吸收，内容物变成粪便'
    :frame.phase===1?'结肠袋反复收缩，把内容物来回翻动'
    :'食糜从回盲部进入结肠';
  // The colon frame as one polyline, drawn in the order the contents travel.
  const path='M78 128 L62 118 L58 96 L58 74 L62 54 L80 44 L100 40 L124 38 L148 38 L172 40 L192 44 L204 54 L206 74 L206 96 L204 114 L192 128 L168 138 L140 142 L116 140';
  const rectum='M116 140 L114 156 L112 170';
  const filled=frame.route;
  const lumen=frame.route>.01?frame.route:0;
  return <figure className="mechanism-inset colon-inset" data-phase={frame.phase}
    data-slow={frame.slow.toFixed(3)} data-fast={frame.fast.toFixed(3)} data-route={frame.route.toFixed(3)}
    data-mix={frame.mix.toFixed(3)} data-absorb={frame.absorb.toFixed(3)} data-form={frame.form.toFixed(3)}
    data-mass={frame.mass.toFixed(3)} data-fill={frame.fill.toFixed(3)} data-trace={frame.trace.toFixed(3)}>
    <svg viewBox="0 0 300 176" role="img" aria-label={`结肠分节与成形示意。${caption}。`}>
      {/* The colon frame, drawn as a tube. */}
      <path className="colon-tube" d={path}/>
      <path className="colon-rectum" d={rectum}/>
      {/* Teniae coli: three thin bands running along the colon. */}
      <path className="colon-taenia" d="M74 126 L56 94 L56 72 L60 52 L80 40 L124 34 L172 36 L196 42 L210 54 L212 76 L212 96 L210 114"/>
      <path className="colon-taenia colon-taenia-mid" d="M82 130 L64 98 L64 76 L66 58 L84 48 L126 44 L170 46 L192 52 L198 60 L198 78 L198 98 L196 112"/>
      {/* Haustral pouches: shallow notches along the tube. */}
      <g className="colon-haustra" opacity={0.25+0.75*frame.mix}>
        {[[66,88],[64,66],[78,48],[106,40],[134,38],[160,40],[186,48],[200,68],[202,92],[198,112],[180,132],[152,140],[126,140]].map(([x,y],i)=>
          <circle key={i} cx={x} cy={y} r={3.4+2.2*Math.abs(Math.sin(frame.at*2.4+i))}/>)}
      </g>
      {/* The contents: a chyme line that darkens as water leaves and it becomes feces. */}
      {lumen>0&&<path className="colon-chyme" data-front pathLength="1" d={path} strokeDasharray={`${lumen} 1`}
        style={{stroke:`rgb(${Math.round(154-(154-93)*frame.form)},${Math.round(138-(138-63)*frame.form)},${Math.round(70-(70-42)*frame.form)})`}}/>}
      {/* Water droplets leaving the wall during absorption. */}
      <g className="colon-water" opacity={frame.absorb>0&&frame.absorb<1?1:0}>
        {[[56,88],[54,64],[92,38],[140,32],[190,40],[210,70],[210,100]].map(([x,y],i)=>
          <circle key={i} cx={x-7*frame.absorb} cy={y} r={2.2}/>)}
      </g>
      {/* The mass movement: a bright band from the middle of the transverse colon. */}
      {frame.mass>0&&frame.mass<1&&<circle className="colon-mass" cx={124+80*frame.mass} cy={frame.mass<.45?36:frame.mass<.6?52:120} r="5.5"/>}
      {/* Feces reaching the rectum. */}
      <g opacity={frame.fill}>
        <rect className="colon-fill" x="104" y="142" width="20" height={26*frame.fill} rx="9"/>
      </g>
      <text x="28" y="130" textAnchor="start">盲肠</text>
      <text x="34" y="60" textAnchor="start">升结肠</text>
      <text x="132" y="24" textAnchor="middle">横结肠</text>
      <text x="236" y="80" textAnchor="start">降结肠</text>
      <text x="76" y="166" textAnchor="middle">直肠</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function ColonHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=colonFrame(props.play.at),started=props.play.started;
  return <MechanismPanel {...props} prefix="colon" number="二十七" name="结肠的分节与成形" region="结肠分节与成形原位演示"
    end={COLON_END} stages={colonStages} current={frame.ended?null:frame.phase}
    heading={!started?'食糜怎样变成粪便？':frame.ended?'粪便进入直肠，等待排便':frame.stage.title}
    copy={!started?'点升结肠开始。看食糜从回盲部进入结肠，被结肠袋的慢收缩反复翻动，水分和盐被吸收，最后经集团运动被推向直肠。':frame.stage.text}
    note="结肠袋收缩环、内容物、水滴与集团运动波为放大示意；回盲部、升/横/降结肠、直肠与结肠带为原图谱" source={COLON_SOURCE} sourceLabel="教材 §23.5">
    <ColonInset frame={frame}/>
  </MechanismPanel>;
}

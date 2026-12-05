import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {
  GLOTTAL_END, GLOTTAL_SOURCE, glottalFrame, glottalStages, marks, sides, tissuePoint,
  type GlottalFrame, type Point,
} from './glottalOpening';
import './glottalOpening.css';

// Superior view with anterior at the top, matching the initial orientation of the atlas.
function superior([x, , z]:Point) {
  return {x:99 - (x + .00065) * 6700, y:77 - (z - .0027) * 4650};
}

function GlottisSection({frame}:{frame:GlottalFrame}) {
  const folds = sides.map(side => ({
    side,
    front:superior(marks[side].front),
    back:superior(tissuePoint(side, 'ligament', marks[side].back, frame.open)),
  }));
  const corners = [folds[0].front, folds[0].back, folds[1].back, folds[1].front];
  const caption = ['静息时，两侧声带之间已有间隙', '两侧肌突受到环杓后肌牵拉', '后端圆点分开，前端方点留在原处',
    '空气标记穿过扩大的声门裂，向气管移动', '后端回到静息位置，通气间隙仍在'][frame.phase];
  return <figure className="mechanism-inset glottal-inset" data-phase={frame.phase}>
    <svg viewBox="0 0 300 105" role="img" aria-label={`左图从上方看声门裂，右图示吸气方向。${caption}。`}>
      <polygon className="gl-gap" points={corners.map(p => `${p.x},${p.y}`).join(' ')}/>
      {folds.map(({side, front, back}) => <g key={side} data-side={side}>
        <path className="gl-lig" d={`M ${front.x} ${front.y} L ${back.x} ${back.y}`}/>
        <rect className="gl-front" x={front.x-3} y={front.y-3} width="6" height="6"/>
        <circle className="gl-back" cx={back.x} cy={back.y} r="4.5"/>
      </g>)}
      <text x="8" y="24">前端</text><text x="8" y="81">后端</text>
      <text x="99" y="101" textAnchor="middle">声门裂俯视</text>
      <text x="237" y="14" textAnchor="middle">咽侧</text>
      <path className="gl-guide" d="M237 23 V79"/>
      <path className="gl-brace" d="M205 51 H227 M247 51 H269"/>
      {frame.air !== null && <path className="gl-air" data-air="trace" transform={`translate(237 ${23+56*frame.air})`} d="M-4 -5 L0 -2 L4 -5 L4 0 L0 4 L-4 0 Z"/>}
      <text x="237" y="101" textAnchor="middle">气管侧</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}

export default function GlottalOpeningHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=glottalFrame(props.play.at);
  return <MechanismPanel {...props} prefix="glottal" number="十四" name="声门外展" region="声门外展原位演示"
    end={GLOTTAL_END} stages={glottalStages} current={frame.ended ? null : frame.phase}
    heading={!props.play.started ? '吸气时，喉后方的肌肉怎样打开声门？' : frame.ended ? '声门裂已回到静息通气位' : frame.stage.title}
    copy={!props.play.started ? '点环杓后肌开始。从喉的后上方看一次较深吸气，比较声韧带前端方点与后端圆点的位置。' : frame.stage.text}
    note="教学时间与关节运动幅度均为示意" source={GLOTTAL_SOURCE} sourceLabel="环杓后肌解剖">
    <GlottisSection frame={frame}/>
  </MechanismPanel>;
}

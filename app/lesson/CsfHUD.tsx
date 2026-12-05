import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {CSF_END, CSF_SOURCE, csfFrame, csfStages, type CsfFrame} from './csfCirculation';
import './csfCirculation.css';

// Coronal schematic of the ventricular system: the lateral ventricles upper left and right, the
// third ventricle midline below them, the cerebral aqueduct down the middle, the fourth ventricle
// below, and the subarachnoid space as the outer rim that the fluid leaves through. The arachnoid
// granulation and sagittal sinus sit at the top right.
function CsfInset({frame}:{frame:CsfFrame}) {
  const caption=frame.ended?'脑脊液经蛛网膜颗粒回到静脉血'
    :frame.phase===4?'蛛网膜下隙的脑脊液经颗粒滤回上矢状窦'
    :frame.phase===3?'脑脊液经第四脑室的孔进入蛛网膜下隙'
    :frame.phase===2?'脑脊液经室间孔、中脑水管流过脑室'
    :frame.phase===1?'脉络丛把血液滤成脑脊液'
    :'四个脑室里流动着清亮的脑脊液';
  // One polyline: lateral ventricle → interventricular foramen → third ventricle → aqueduct →
  // fourth ventricle → lateral aperture → up the subarachnoid space to the sagittal sinus.
  const path='M106 38 L150 52 L150 66 L150 84 L150 96 L172 100 Q210 98 226 78 Q238 50 238 18 L238 12';
  const filled=frame.route;
  const tuft=0.3+0.7*frame.make;
  return <figure className="mechanism-inset csf-inset" data-phase={frame.phase}
    data-make={frame.make.toFixed(3)} data-fill={frame.fill.toFixed(3)} data-spread={frame.spread.toFixed(3)}
    data-absorb={frame.absorb.toFixed(3)} data-sinus={frame.sinus.toFixed(3)} data-route={frame.route.toFixed(3)}>
    <svg viewBox="0 0 300 118" role="img" aria-label={`脑室系统与脑脊液循环冠状面示意。${caption}。`}>
      {/* The subarachnoid space as the space around the whole brain. */}
      <ellipse className="csf-sas" cx="150" cy="60" rx="88" ry="49"/>
      <ellipse className="csf-sas-rim" cx="150" cy="60" rx="88" ry="49"/>
      {/* Lateral ventricles, third ventricle, aqueduct and fourth ventricle. */}
      <path className="csf-vent" d="M92 34 Q104 26 120 30 Q128 36 124 46 Q114 54 100 50 Q90 46 92 34 Z"/>
      <path className="csf-vent" d="M208 34 Q196 26 180 30 Q172 36 176 46 Q186 54 200 50 Q210 46 208 34 Z"/>
      <path className="csf-vent" d="M144 56 Q150 53 156 56 L155 76 Q150 80 145 76 Z"/>
      <rect className="csf-vent" x="147" y="76" width="6" height="14" rx="3"/>
      <path className="csf-vent" d="M136 90 Q150 84 164 90 L162 102 Q150 107 138 102 Z"/>
      {/* The advancing front along the route. */}
      {filled>.01&&<path className="csf-front" data-front pathLength="1" d={path} strokeDasharray={`${filled} 1`}/>}
      {/* Choroid plexus tufts in both lateral ventricles and the third ventricle. */}
      <path className="csf-plexus" d="M100 42 q6 -6 12 0 q6 -6 12 0" opacity={tuft}/>
      <path className="csf-plexus" d="M188 42 q6 -6 12 0 q6 -6 12 0" opacity={tuft}/>
      <path className="csf-plexus" d="M144 64 q6 -5 12 0" opacity={tuft}/>
      {/* Arachnoid granulation emerging into the superior sagittal sinus. */}
      <g opacity={0.25+0.75*frame.sinus}>
        <rect className="csf-sinus" x="222" y="6" width="44" height="12" rx="3"/>
        <path className="csf-villus" d="M232 24 L238 16 L244 24"/>
      </g>
      <text x="90" y="20" textAnchor="start">侧脑室</text>
      <text x="160" y="60" textAnchor="start">第三脑室</text>
      <text x="104" y="98" textAnchor="start">第四脑室</text>
      <text x="198" y="17" textAnchor="end">静脉窦</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function CsfHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=csfFrame(props.play.at),started=props.play.started;
  return <MechanismPanel {...props} prefix="csf" number="二十五" name="脑脊液循环" region="脑脊液循环原位演示"
    end={CSF_END} stages={csfStages} current={frame.ended?null:frame.phase}
    heading={!started?'脑脊液从哪里来，又到哪里去？':frame.ended?'脑脊液经蛛网膜颗粒回到静脉血':frame.stage.title}
    copy={!started?'点脉络丛开始。看脑脊液从脉络丛生成，依次流过侧脑室、室间孔、第三脑室、中脑水管和第四脑室，再经外侧孔进入蛛网膜下隙，最后在脑顶经蛛网膜颗粒回到静脉血。':frame.stage.text}
    note="脑脊液、流动前缘、液滴与蛛网膜颗粒为放大示意；脉络丛与四个脑室为原图谱，脑表面用邻近脑叶" source={CSF_SOURCE} sourceLabel="教材 §13.3">
    <CsfInset frame={frame}/>
  </MechanismPanel>;
}

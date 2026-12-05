import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {CORONARY_END, CORONARY_SOURCE, coronaryFrame, coronaryStages, type CoronaryFrame} from './coronaryCirculation';
import './coronaryCirculation.css';

// Frontal schematic of the heart surface: the ascending aorta at the top left, the left coronary
// trunk leaving the aortic sinus, the anterior interventricular branch descending to the apex, the
// capillary bed at the apex, and the venous return up the posterior groove into the coronary sinus
// and the right atrium.
function CoronaryInset({frame}:{frame:CoronaryFrame}) {
  const caption=frame.ended?'冠状窦的静脉血回到右心房'
    :frame.phase===4?'心静脉汇入冠状窦，回到右心房'
    :frame.phase===3?'毛细血管把氧交给心肌'
    :frame.phase===2?'前室间支沿前室间沟下行到心尖'
    :frame.phase===1?'舒张期主动脉压把血推进冠状动脉'
    :'冠状动脉伏在心脏表面';
  // One polyline: aortic sinus → left coronary trunk → anterior groove → apex → posterior groove
  // → coronary sinus → right atrium.
  const path='M96 44 L112 52 L120 62 L124 78 L126 96 L127 114 L128 128 L132 138 L140 146 L152 150 L166 146 L180 136 L190 124 L196 110 L198 98';
  const filled=frame.route;
  return <figure className="mechanism-inset coronary-inset" data-phase={frame.phase}
    data-supply={frame.supply.toFixed(3)} data-exchange={frame.exchange.toFixed(3)} data-glow={frame.glow.toFixed(3)}
    data-drain={frame.drain.toFixed(3)} data-sinus={frame.sinus.toFixed(3)} data-absorb={frame.absorb.toFixed(3)}
    data-route={frame.route.toFixed(3)}>
    <svg viewBox="0 0 300 168" role="img" aria-label={`心脏前面观与冠状动脉循环示意。${caption}。`}>
      {/* Heart outline and the four chambers seen from the front. */}
      <path className="coronary-heart" d="M74 40 Q108 20 150 30 Q196 24 222 52 Q240 80 228 112 Q212 150 166 158 Q130 164 110 146 Q90 128 86 100 Q82 66 74 40 Z"/>
      <path className="coronary-chamber" d="M92 48 Q116 38 138 44 L138 100 Q118 118 98 104 Q88 78 92 48 Z"/>
      <path className="coronary-chamber" d="M150 44 Q180 38 204 54 Q212 78 204 104 Q184 116 164 104 L164 46 Z"/>
      {/* Aorta rising from the left ventricular outflow. */}
      <path className="coronary-aorta" d="M84 42 Q76 20 92 10 Q110 2 122 16 Q128 26 120 44"/>
      {/* Left coronary trunk and anterior interventricular branch. */}
      <path className="coronary-artery" d="M112 52 Q120 58 124 72 Q126 92 128 112 Q130 130 142 144 Q152 150 166 145"/>
      <path className="coronary-artery coronary-circ" d="M124 66 Q146 62 168 66"/>
      {/* Middle cardiac vein and coronary sinus. */}
      <path className="coronary-vein" d="M166 146 Q182 136 192 120 Q198 108 200 98"/>
      <rect className="coronary-sinus" x="196" y="88" width="26" height="12" rx="5"/>
      {/* The advancing front along the route. */}
      {filled>.01&&<path className="coronary-front" data-front pathLength="1" d={path} strokeDasharray={`${filled} 1`}/>}
      {/* The capillary bed at the apex. */}
      <g opacity={0.2+0.8*frame.glow}>
        {Array.from({length:6},(_,i)=><circle key={i} className="coronary-cap" cx={142+Math.cos(i/6*Math.PI*2)*8} cy={146+Math.sin(i/6*Math.PI*2)*6} r="2.1"/>)}
      </g>
      {/* Blood leaving the coronary sinus for the right atrium. */}
      {frame.absorb>0&&frame.absorb<1&&<circle className="coronary-drop" cx={198-10*frame.absorb} cy={94} r="2.4"/>}
      <text x="96" y="16" textAnchor="start">主动脉</text>
      <text x="132" y="120" textAnchor="start">前室间支</text>
      <text x="204" y="86" textAnchor="start">冠状窦</text>
      <text x="172" y="158" textAnchor="middle">心尖</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function CoronaryHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=coronaryFrame(props.play.at),started=props.play.started;
  return <MechanismPanel {...props} prefix="coronary" number="二十六" name="冠状动脉循环" region="冠状动脉循环原位演示"
    end={CORONARY_END} stages={coronaryStages} current={frame.ended?null:frame.phase}
    heading={!started?'心肌的血从哪里来？':frame.ended?'冠状窦的静脉血回到右心房':frame.stage.title}
    copy={!started?'点心脏上的左冠状动脉开始。看血液在舒张期进入冠状动脉，沿前室间支下到心尖，在心肌毛细血管交换，再经心中静脉和冠状窦回到右心房。':frame.stage.text}
    note="血流前缘、毛细血管交换点与冠状窦环为放大示意；冠状动脉、心静脉、冠状窦、心室壁与心房腔为原图谱" source={CORONARY_SOURCE} sourceLabel="教材 §19.1">
    <CoronaryInset frame={frame}/>
  </MechanismPanel>;
}

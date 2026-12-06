import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {SALIVA_END, SALIVA_SOURCE, salivaFrame, salivaStages, type SalivaFrame} from './salivaSecretion';
import './salivarySecretion.css';

// Sagittal schematic: the mouth and tongue at the front, the two glands under the floor of the
// mouth, the medulla at the back of the head with the salivary nuclei, and the afferent/efferent
// arcs between them. The bolus carries a starch chain; the maltose fragments appear as it is cut.
function SalivaInset({frame}:{frame:SalivaFrame}) {
  const caption=frame.ended?'淀粉在口腔内被切成麦芽糖，食团准备吞咽'
    :frame.phase===5?'唾液淀粉酶把淀粉切成麦芽糖'
    :frame.phase===4?'唾液沿导管进入口腔，润湿食团'
    :frame.phase===3?'腺泡分泌含淀粉酶的唾液'
    :frame.phase===2?'信号送往延髓，指令发回腺体'
    :frame.phase===1?'食物刺激舌与口腔黏膜'
    :'下颌下腺和舌下腺随时准备分泌';
  const op=(n:number)=>Math.max(0,Math.min(1,n));
  return <figure className="mechanism-inset saliva-inset" data-phase={frame.phase}
    data-food={frame.food.toFixed(3)} data-afferent={frame.afferent.toFixed(3)} data-efferent={frame.efferent.toFixed(3)}
    data-secrete={frame.secrete.toFixed(3)} data-flow={frame.flow.toFixed(3)} data-digest={frame.digest.toFixed(3)} data-trace={frame.trace.toFixed(3)}>
    <svg viewBox="0 0 300 176" role="img" aria-label={`唾液分泌与淀粉消化示意。${caption}。`}>
      {/* The head in profile as a positional frame; the mouth opens at the face on the left. */}
      <path className="saliva-head" d="M120 16 Q88 14 64 30 Q40 44 28 66 Q20 80 24 96 Q26 110 32 122 Q36 134 50 140 L62 146 Q78 152 96 150 L128 146 Q150 140 154 118 L156 80 Q156 44 142 30 Q132 20 120 16 Z"/>
      <path className="saliva-mouth" d="M30 84 Q46 76 74 76 Q102 76 114 84 Q120 92 118 102 L112 110 Q88 116 58 114 Q36 112 30 104 Q26 96 30 84 Z"/>
      <path className="saliva-tongue" d="M36 106 Q62 98 96 98 Q110 98 114 104 L112 110 Q86 116 60 114 Q44 114 36 110 Z"/>
      {/* The food bolus on the tongue, the starch chain it carries, and the maltose fragments. */}
      <g className="saliva-bolus" opacity={op(frame.food)}>
        {[[50,101],[56,99],[62,102],[53,106],[59,106]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="2.1"/>)}
      </g>
      <path className="saliva-starch" d="M44 88 L50 84 L56 88 L62 84 L68 88" opacity={0.45+0.35*op(frame.food)}/>
      <g className="saliva-maltose" opacity={op(frame.digest)}>
        {[[68,109],[74,111],[70,114],[76,116]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="1.7"/>)}
      </g>
      {/* The two glands under the floor of the mouth and their short ducts. */}
      <ellipse className="saliva-gland" cx="68" cy="132" rx="14" ry="9"/>
      <ellipse className="saliva-gland" cx="100" cy="124" rx="14" ry="6.5" transform="rotate(-12 100 124)"/>
      <path className="saliva-duct" d="M74 125 Q82 120 90 116"/>
      <path className="saliva-duct" d="M104 118 L108 114"/>
      {/* The saliva front along the ducts and the enzyme dots inside the glands. */}
      {frame.flow>.01&&<path className="saliva-front" data-front pathLength="1" d="M76 126 Q90 120 94 114 Q100 108 108 106" strokeDasharray={`${frame.flow} 1`}/>}
      {frame.flow>.01&&<path className="saliva-front" pathLength="1" d="M104 118 L110 110" strokeDasharray={`${frame.flow} 1`}/>}
      <g className="saliva-enzyme" opacity={op(frame.secrete)}>
        {[[64,130],[70,128],[66,135],[73,133],[96,123],[102,121],[99,126]].map(([x,y],i)=>
          <circle key={i} cx={x} cy={y} r={1.3+0.6*Math.abs(Math.sin(frame.at*2.8+i))}/>)}
      </g>
      {/* The medulla with the salivary nuclei, and the two neural arcs. */}
      <ellipse className="saliva-medulla" cx="142" cy="88" rx="9" ry="15"/>
      <g className="saliva-nuclei">
        {[[142,82],[142,88],[142,94]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="1.5"/>)}
      </g>
      <path className="saliva-afferent" d="M108 106 Q124 98 132 92 Q136 90 138 88" opacity={0.3+0.7*op(frame.afferent)}/>
      <path className="saliva-efferent" d="M142 103 Q136 118 124 126 Q108 136 84 136 L74 133" opacity={0.3+0.7*op(frame.efferent)}/>
      <text x="158" y="80" textAnchor="start">延髓唾液核</text>
      <text x="52" y="96" textAnchor="middle">食团</text>
      <text x="92" y="96" textAnchor="middle">舌</text>
      <text x="68" y="152" textAnchor="middle">下颌下腺</text>
      <text x="108" y="140" textAnchor="middle">舌下腺</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function SalivaHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=salivaFrame(props.play.at), started=props.play.started;
  return <MechanismPanel {...props} prefix="saliva" number="三十" name="唾液分泌与淀粉消化" region="唾液分泌原位演示"
    end={SALIVA_END} stages={salivaStages} current={frame.ended?null:frame.phase}
    heading={!started?'食物入口后，唾液腺为什么会自动分泌？':frame.ended?'淀粉在口腔内开始分解，食团准备吞咽':frame.stage.title}
    copy={!started?'点下颌下腺开始。看食物刺激舌与口腔黏膜，信号送到延髓唾液核，副交感指令让下颌下腺和舌下腺分泌；唾液润湿食团，淀粉酶把淀粉切成麦芽糖。':frame.stage.text}
    note="神经路径、食物团、唾液前缘、淀粉与麦芽糖为放大示意；下颌下腺、舌下腺、舌与延髓为原图谱" source={SALIVA_SOURCE} sourceLabel="教材 §23.3">
    <SalivaInset frame={frame}/>
  </MechanismPanel>;
}
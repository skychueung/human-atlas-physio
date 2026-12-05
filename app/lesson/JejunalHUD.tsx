import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {insetX, JEJUNAL_END, JEJUNAL_SOURCE, jejunalFrame, jejunalStages, type JejunalFrame} from './jejunalGlucose';
import './jejunalGlucose.css';

function SectionInset({frame}:{frame:JejunalFrame}) {
  const gx=insetX(frame.glucose), enter=frame.enter!==null, pumping=frame.pumping!==null;
  const caption=frame.ended?'葡萄糖已在组织液中，可进入绒毛毛细血管'
    :frame.phase===1?'葡萄糖与 Na⁺ 同向进入细胞'
    :frame.phase===2?'Na⁺/K⁺ 泵把 Na⁺ 泵出，维持梯度'
    :frame.phase===3?'葡萄糖经 GLUT2 进入组织液'
    :'肠腔 → 顶端膜 → 上皮细胞 → 基底外侧膜 → 组织液';
  return <figure className="mechanism-inset jejunal-inset" data-phase={frame.phase} data-place={frame.place}>
    <svg viewBox="0 0 300 100" role="img" aria-label={`单个小肠上皮细胞放大示意。${caption}。`}>
      <rect className="jej-cell" x="78" y="30" width="118" height="38" rx="7"/>
      <line className="jej-membrane" x1="78" x2="78" y1="28" y2="70"/>
      <line className="jej-membrane" x1="196" x2="196" y1="28" y2="70"/>
      <g className="jej-glyph" data-sglt="1" data-on={frame.sglt1?'1':'0'}>
        <rect className="jej-transporter" x="74" y="39" width="4.5" height="9" rx="1.4"/>
        <rect className="jej-transporter" x="74" y="51" width="4.5" height="9" rx="1.4"/>
      </g>
      <text x="78" y="24" textAnchor="middle">SGLT1</text>
      <g className="jej-glyph" data-glut="1" data-on={frame.glut2?'1':'0'}>
        <rect className="jej-transporter" x="194" y="35" width="4.5" height="9" rx="1.4"/>
        <rect className="jej-transporter" x="194" y="47" width="4.5" height="9" rx="1.4"/>
      </g>
      <text x="196" y="24" textAnchor="middle">GLUT2</text>
      <g className="jej-glyph" data-pump="1" data-on={pumping?'1':'0'}>
        <circle className="jej-pump-ring" cx="196" cy="63" r="3.4"/>
        <path className="jej-pump-arrow" d="M200 63h8m-3-3 3 3-3 3"/>
      </g>
      <text x="206" y="67">Na⁺/K⁺ 泵</text>
      <circle className="jej-glucose" data-glucose cx={gx} cy="49" r="4.8"/>
      {enter&&<g className="jej-sodium" data-sodium="enter">
        <circle className="jej-na" cx={gx-7} cy="37" r="3.2"/>
        <path className="jej-na-arrow" d={`M${gx-5} 40l5 5`}/>
      </g>}
      {pumping&&<g className="jej-sodium" data-sodium="pump">
        <circle className="jej-na" cx="198" cy="63" r="2.8"/>
      </g>}
      <text x="30" y="90" textAnchor="middle">肠腔</text>
      <text x="137" y="90" textAnchor="middle">上皮细胞</text>
      <text x="246" y="90" textAnchor="middle">组织液</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function JejunalHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=jejunalFrame(props.play.at),started=props.play.started;
  return <MechanismPanel {...props} prefix="jejunal" number="十六" name="葡萄糖跨上皮" region="空肠葡萄糖吸收原位演示"
    end={JEJUNAL_END} stages={jejunalStages} current={frame.ended?null:frame.phase}
    heading={!started?'葡萄糖怎样穿过肠壁进入组织液？':frame.ended?'葡萄糖已到达组织液，可进入绒毛毛细血管':frame.stage.title}
    copy={!started?'点近段空肠开始。跟随肠腔中的一枚葡萄糖，比较它进细胞和出细胞的两条转运路径。':frame.stage.text}
    note="单层上皮、膜与转运体为放大示意；肠段为原图谱网格" source={JEJUNAL_SOURCE} sourceLabel="教材 §23.7">
    <SectionInset frame={frame}/>
  </MechanismPanel>;
}
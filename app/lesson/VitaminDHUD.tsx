import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {VITD_END, VITD_SOURCE, vitdFrame, vitdStages, type VitdFrame} from './vitaminD';
import './vitaminD.css';

// Schematic: the five stations (skin, liver, kidney, duodenum, rib). UVB makes vitamin D3 in the
// skin; the liver 25-hydroxylates it; the kidney 1alpha-hydroxylates it into calcitriol; calcitriol
// drives Ca2+ absorption in the duodenum, and the calcium is used for bone mineralisation.
function VitdInset({frame}:{frame:VitdFrame}) {
  const caption=frame.ended?'骨矿化完成'
    :frame.phase===5?'Ca²⁺ 进入骨'
    :frame.phase===4?'小肠吸收 Ca²⁺'
    :frame.phase===3?'肾 1α-羟化'
    :frame.phase===2?'肝 25-羟化'
    :frame.phase===1?'皮肤合成维生素D3'
    :'皮肤、肝、肾、小肠与骨随时就位';
  const op=(n:number)=>Math.max(0,Math.min(1,n));
  const on=(v:number)=>v>.001;
  return <figure className="mechanism-inset vitd-inset" data-phase={frame.phase}
    data-uv={frame.uv.toFixed(3)} data-d3={frame.d3.toFixed(3)} data-calcidiol={frame.calcidiol.toFixed(3)}
    data-calcitriol={frame.calcitriol.toFixed(3)} data-ca={frame.ca.toFixed(3)} data-bone={frame.bone.toFixed(3)}
    data-cabar={frame.caBar.toFixed(3)} data-trace={frame.trace.toFixed(3)}>
    <svg viewBox="0 0 300 176" role="img" aria-label={`维生素D活化示意。${caption}。`}>
      {/* The five stations, left to right in the order the route visits them. */}
      <g className="vitd-node vitd-skin"><rect x="4" y="8" width="50" height="20" rx="5"/><text x="29" y="21">皮肤</text><text className="vitd-sub" x="29" y="36">D3</text></g>
      <g className="vitd-node vitd-liver"><rect x="62" y="8" width="50" height="20" rx="5"/><text x="87" y="21">肝</text><text className="vitd-sub" x="87" y="36">25-OH</text></g>
      <g className="vitd-node vitd-kidney"><rect x="120" y="8" width="50" height="20" rx="5"/><text x="145" y="21">肾</text><text className="vitd-sub" x="145" y="36">1,25-(OH)₂</text></g>
      <g className="vitd-node vitd-gut"><rect x="178" y="8" width="50" height="20" rx="5"/><text x="203" y="21">小肠</text><text className="vitd-sub" x="203" y="36">Ca²⁺</text></g>
      <g className="vitd-node vitd-bone-node"><rect x="236" y="8" width="50" height="20" rx="5"/><text x="261" y="21">骨</text><text className="vitd-sub" x="261" y="36">矿化</text></g>
      {/* UVB enters the skin; each later arrow carries the next product. */}
      <g className="vitd-link vitd-link-uv" opacity={on(frame.uv)?1:.35}>
        <path d="M29 0 V4"/><path d="M26.5 4 L29 8 L31.5 4 Z"/>
      </g>
      <g className="vitd-link vitd-link-d3" opacity={on(frame.d3)?1:.35}>
        <path d="M54 18 H57"/><path d="M57 15.5 L61 18 L57 20.5 Z"/>
      </g>
      <g className="vitd-link vitd-link-25" opacity={on(frame.calcidiol)?1:.35}>
        <path d="M112 18 H115"/><path d="M115 15.5 L119 18 L115 20.5 Z"/>
      </g>
      <g className="vitd-link vitd-link-125" opacity={on(frame.calcitriol)?1:.35}>
        <path d="M170 18 H173"/><path d="M173 15.5 L177 18 L173 20.5 Z"/>
      </g>
      <g className="vitd-link vitd-link-ca" opacity={on(frame.ca)?1:.35}>
        <path d="M228 18 H231"/><path d="M231 15.5 L235 18 L231 20.5 Z"/>
      </g>
      <text className="vitd-tag" x="10" y="47">血钙</text>
      <rect className="vitd-cabar-track" x="10" y="50" width="124" height="8" rx="3"/>
      <rect className="vitd-cabar-fill" x="10" y="50" width={124*frame.caBar} height="8" rx="3"/>
      <text className="vitd-note" x="10" y="64">低</text><text className="vitd-note" x="134" y="64" textAnchor="end">正常</text>
      <text className="vitd-tag" x="160" y="47">骨矿化</text>
      <rect className="vitd-bone-track" x="160" y="50" width="124" height="8" rx="3"/>
      <rect className="vitd-bone-fill" x="160" y="50" width={124*frame.bone} height="8" rx="3"/>
      <text className="vitd-note" x="160" y="64">0</text><text className="vitd-note" x="284" y="64" textAnchor="end">满</text>
      {/* The duodenal epithelium: Ca2+ crosses from the lumen into the blood with calbindin. */}
      <rect className="vitd-cell" x="10" y="72" width="130" height="50" rx="7"/>
      <path className="vitd-wall" d="M70 74 V120"/>
      <text className="vitd-note" x="14" y="84">肠腔</text><text className="vitd-note" x="76" y="84">上皮</text><text className="vitd-note" x="108" y="84">血</text>
      <text className="vitd-note" x="76" y="116">钙结合蛋白</text>
      <g className="vitd-ca" opacity={op(frame.ca*3)}>
        {[0,1,2].map(i=><circle key={i} cx={30+82*frame.ca+i*7} cy={96+(i%2)*8} r="2.6"/>)}
      </g>
      {/* The bone matrix takes up Ca2+ and phosphate during mineralisation. */}
      <rect className="vitd-bone-box" x="160" y="72" width="130" height="50" rx="7"/>
      <text className="vitd-note" x="166" y="84">骨基质</text>
      <g className="vitd-mineral">
        {[0,1,2].map(i=><circle key={i} cx={196+i*16} cy={96+(i%2)*8} r="2.6" opacity={op(frame.bone*3-i*.5)}/>)}
      </g>
      <text className="vitd-note" x="166" y="116">Ca²⁺ + 磷酸盐</text>
      <circle className="vitd-key vitd-key-uv" cx="10" cy="137" r="2.6"/><text className="vitd-note" x="18" y="140">UVB</text>
      <circle className="vitd-key vitd-key-d3" cx="58" cy="137" r="2.6"/><text className="vitd-note" x="66" y="140">D3</text>
      <circle className="vitd-key vitd-key-25" cx="98" cy="137" r="2.6"/><text className="vitd-note" x="106" y="140">25-OH</text>
      <circle className="vitd-key vitd-key-125" cx="154" cy="137" r="2.6"/><text className="vitd-note" x="162" y="140">1,25</text>
      <circle className="vitd-key vitd-key-ca" cx="198" cy="137" r="2.6"/><text className="vitd-note" x="206" y="140">Ca²⁺</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function VitaminDHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=vitdFrame(props.play.at), started=props.play.started;
  return <MechanismPanel {...props} prefix="vitd" number="三十三" name="维生素D 活化" region="维生素D 原位演示"
    end={VITD_END} stages={vitdStages} current={frame.ended?null:frame.phase}
    heading={!started?'阳光中的 UVB 怎样把皮肤里的前体变成骨化三醇，并让小肠吸收钙？':frame.ended?'钙吸收与骨矿化完成：一次维生素D活化':frame.stage.title}
    copy={!started?'点皮肤开始。看 UVB 在皮肤生成维生素D3，经肝 25-羟化和肾 1α-羟化变成骨化三醇，再到小肠促进 Ca²⁺ 吸收，最后供骨矿化。':frame.ended?'骨化三醇促进小肠吸收 Ca²⁺，血钙回升；Ca²⁺ 与磷酸盐进入骨参与矿化。图中 UVB、维生素D3、25-羟维生素D、骨化三醇与 Ca²⁺ 为示意。':frame.stage.text}
    note="UVB、维生素D3、25-羟维生素D、骨化三醇与 Ca²⁺ 小点为放大示意；皮肤、肝、肾、十二指肠与左第7肋为原图谱" source={VITD_SOURCE} sourceLabel="教材 §6.6">
    <VitdInset frame={frame}/>
  </MechanismPanel>;
}

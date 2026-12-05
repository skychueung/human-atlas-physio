import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {gastricCytosolFraction, gastricFrame, gastricSpan, GASTRIC_END, GASTRIC_SOURCE, gastricStages, insetX, type GastricFrame} from './gastricAcid';
import './gastricAcid.css';

const LUMEN=insetX(0), BLOOD=insetX(1), CYTOSOL=insetX(gastricCytosolFraction);
const APICAL=insetX((gastricSpan.apical-gastricSpan.lumen)/(gastricSpan.blood-gastricSpan.lumen));
const BASAL=insetX((gastricSpan.basal-gastricSpan.lumen)/(gastricSpan.blood-gastricSpan.lumen));

function SectionInset({frame}:{frame:GastricFrame}) {
  const proton=frame.h!==null?insetX(frame.h):null, bicarb=frame.hco3!==null?insetX(frame.hco3):null;
  const carbon=frame.co2!==null?insetX(frame.co2):null, cl=frame.cl!==null?insetX(frame.cl):null;
  const caption=frame.ended?'胃腔已酸化，进入血液的 HCO₃⁻ 形成短暂碱潮'
    :frame.phase===1?'碳酸酐酶把 CO₂ 与水合成 H⁺ 和 HCO₃⁻'
    :frame.phase===2?'H⁺/K⁺ 泵把 H⁺ 泵入胃腔，Cl⁻ 随之进入'
    :frame.phase===3?'基底外侧 Cl⁻/HCO₃⁻ 交换把 HCO₃⁻ 送入血液'
    :'血液 → 壁细胞 → 胃腔；同一份 H⁺ 与 HCO₃⁻ 走向相反';
  return <figure className="mechanism-inset gastric-inset" data-phase={frame.phase} data-split={frame.split?'1':'0'}>
    <svg viewBox="0 0 300 100" role="img" aria-label={`单个胃壁细胞放大示意。${caption}。`}>
      <rect className="gastric-cell" x={APICAL} y="30" width={BASAL-APICAL} height="38" rx="7"/>
      <line className="gastric-membrane" x1={APICAL} x2={APICAL} y1="28" y2="70"/>
      <line className="gastric-membrane" x1={BASAL} x2={BASAL} y1="28" y2="70"/>
      <g className="gastric-glyph" data-pump="1" data-on={frame.pumpOn?'1':'0'}>
        <rect className="gastric-transporter" x={APICAL-4.5} y="38" width="4.5" height="9" rx="1.4"/>
        <rect className="gastric-transporter" x={APICAL-4.5} y="52" width="4.5" height="9" rx="1.4"/>
      </g>
      <text x={APICAL-2} y="24" textAnchor="end">H⁺/K⁺ 泵</text>
      <g className="gastric-glyph" data-exchange="1" data-on={frame.exchangerOn?'1':'0'}>
        <rect className="gastric-transporter" x={BASAL} y="38" width="4.5" height="9" rx="1.4"/>
        <rect className="gastric-transporter" x={BASAL} y="52" width="4.5" height="9" rx="1.4"/>
      </g>
      <text x={BASAL+2} y="24" textAnchor="start">Cl⁻/HCO₃⁻</text>
      <g className="gastric-glyph" data-split="1" data-on={frame.split?'1':'0'}>
        <circle className="gastric-enzyme" cx={CYTOSOL} cy="64" r="3.2"/>
      </g>
      <text x={CYTOSOL} y="74" textAnchor="middle">碳酸酐酶</text>
      {proton!==null&&<circle className="gastric-glucose" data-proton cx={proton} cy="47" r="4.4"/>}      {carbon!==null&&<circle className="gastric-co2" data-co2 cx={carbon} cy="47" r="3.6"/>}
      {bicarb!==null&&<circle className="gastric-hco3" data-hco3 cx={bicarb} cy="41" r="3.8"/>}
      {cl!==null&&<circle className="gastric-cl" data-cl cx={cl} cy="54" r="3.2"/>}
      <text x="26" y="90" textAnchor="middle">胃腔</text>
      <text x={CYTOSOL} y="90" textAnchor="middle">壁细胞</text>
      <text x="262" y="90" textAnchor="middle">血液</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function GastricHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=gastricFrame(props.play.at),started=props.play.started;
  return <MechanismPanel {...props} prefix="gastric" number="十七" name="胃酸与碱潮" region="胃酸分泌原位演示"
    end={GASTRIC_END} stages={gastricStages} current={frame.ended?null:frame.phase}
    heading={!started?'胃酸从哪来，为什么血液会暂时变碱？':frame.ended?'胃腔变酸，血液暂时偏碱':frame.stage.title}
    copy={!started?'点胃开始。跟随同一份 H⁺ 和 HCO₃⁻，看它们怎样从同一个壁细胞走向两侧。':frame.stage.text}
    note="壁细胞、膜与转运体为放大示意；胃为原图谱网格" source={GASTRIC_SOURCE} sourceLabel="教材 §23.4">
    <SectionInset frame={frame}/>
  </MechanismPanel>;
}

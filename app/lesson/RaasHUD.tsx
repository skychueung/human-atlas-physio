import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {RAAS_END, RAAS_SOURCE, raasFrame, raasStages, type RaasFrame} from './raas';
import './raas.css';

// Schematic: the four stations (kidney, liver, lung, adrenal) with the hormone route that links
// them. Renin leaves the kidney, angiotensin I is made at the liver, pulmonary ACE makes
// angiotensin II, aldosterone returns from the adrenal to the kidney; the kidney then reabsorbs
// Na+, secretes K+ and keeps water, and the blood-pressure bar rises.
function RaasInset({frame}:{frame:RaasFrame}) {
  const caption=frame.ended?'血压回升：钠水保留完成'
    :frame.phase===5?'肾小管保钠保水'
    :frame.phase===4?'醛固酮作用于肾小管'
    :frame.phase===3?'血管紧张素Ⅱ生成'
    :frame.phase===2?'血管紧张素Ⅰ生成'
    :frame.phase===1?'肾素释放入血'
    :'肾、肝、肺与肾上腺随时就位';
  const op=(n:number)=>Math.max(0,Math.min(1,n));
  const on=(v:number)=>v>.001;
  return <figure className="mechanism-inset raas-inset" data-phase={frame.phase}
    data-renin={frame.renin.toFixed(3)} data-ang1={frame.ang1.toFixed(3)} data-ang2={frame.ang2.toFixed(3)}
    data-aldo={frame.aldo.toFixed(3)} data-retain={frame.retain.toFixed(3)} data-bp={frame.bp.toFixed(3)}
    data-trace={frame.trace.toFixed(3)}>
    <svg viewBox="0 0 300 176" role="img" aria-label={`肾素-血管紧张素-醛固酮示意。${caption}。`}>
      {/* The four stations, left to right in the order the route visits them. */}
      <g className="raas-node raas-kidney"><rect x="6" y="12" width="56" height="20" rx="5"/><text x="34" y="26">左肾</text></g>
      <g className="raas-node raas-liver"><rect x="82" y="12" width="56" height="20" rx="5"/><text x="110" y="26">肝</text></g>
      <g className="raas-node raas-lung"><rect x="158" y="12" width="56" height="20" rx="5"/><text x="186" y="26">肺（ACE）</text></g>
      <g className="raas-node raas-adrenal"><rect x="234" y="12" width="56" height="20" rx="5"/><text x="262" y="26">肾上腺</text></g>
      {/* Renin → angiotensin I → angiotensin II, station by station. */}
      <g className="raas-link raas-link-renin" opacity={on(frame.renin)?1:.35}>
        <path d="M62 22 H81"/><path d="M81 19.5 L85 22 L81 24.5 Z"/>
      </g>
      <g className="raas-link raas-link-ang1" opacity={on(frame.ang1)?1:.35}>
        <path d="M138 22 H157"/><path d="M157 19.5 L161 22 L157 24.5 Z"/>
      </g>
      <g className="raas-link raas-link-ang2" opacity={on(frame.ang2)?1:.35}>
        <path d="M214 22 H233"/><path d="M233 19.5 L237 22 L233 24.5 Z"/>
      </g>
      <text className="raas-tag raas-tag-renin" x="72" y="42" textAnchor="middle">肾素</text>
      <text className="raas-tag raas-tag-ang1" x="148" y="42" textAnchor="middle">AngⅠ</text>
      <text className="raas-tag raas-tag-ang2" x="224" y="42" textAnchor="middle">AngⅡ</text>
      {/* Aldosterone returns from the adrenal cortex to the kidney. */}
      <g className="raas-link raas-link-aldo" opacity={on(frame.aldo)?1:.35}>
        <path d="M262 32 V80 H34 V38"/><path d="M30.5 38 L34 33 L37.5 38 Z"/>
      </g>
      <text className="raas-tag raas-tag-aldo" x="148" y="90" textAnchor="middle">醛固酮</text>
      {/* Blood pressure: low at rest, rising as sodium and water are retained. */}
      <text className="raas-tag" x="10" y="102">血压</text>
      <rect className="raas-bp-track" x="10" y="106" width="124" height="8" rx="3"/>
      <rect className="raas-bp-fill" x="10" y="106" width={124*frame.bp} height="8" rx="3"/>
      <text className="raas-note" x="10" y="126">下降</text>
      <text className="raas-note" x="134" y="126" textAnchor="end">回升</text>
      {/* The late tubule and collecting duct: Na+ back to blood, K+ into urine, water retained. */}
      <text className="raas-note" x="160" y="102">血</text>
      <text className="raas-note" x="284" y="102" textAnchor="end">尿</text>
      <rect className="raas-cell" x="200" y="106" width="48" height="40" rx="7"/>
      <path className="raas-wall" d="M200 108 V144 M248 108 V144"/>
      <g className="raas-na" opacity={op(frame.retain*3)}>
        {[0,1,2].map(i=><circle key={i} cx={250-46*frame.retain+i*12} cy="116" r="2.6"/>)}
      </g>
      <g className="raas-k" opacity={op(frame.retain*3)}>
        {[0,1,2].map(i=><circle key={i} cx={200+44*frame.retain-i*12} cy="129" r="2.6"/>)}
      </g>
      <g className="raas-water" opacity={op((frame.retain-.1)*2.5)}>
        {[0,1].map(i=><path key={i} className="raas-drop" d={`M${244-38*frame.retain+i*14} 138 q3 4 0 6 q-3 -2 0 -6`}/>)}
      </g>
      <circle className="raas-key raas-key-na" cx="156" cy="157" r="2.6"/>
      <text className="raas-note" x="164" y="160">Na⁺ 回血</text>
      <circle className="raas-key raas-key-k" cx="204" cy="157" r="2.6"/>
      <text className="raas-note" x="212" y="160">K⁺ 入尿</text>
      <circle className="raas-key raas-key-water" cx="250" cy="157" r="2.6"/>
      <text className="raas-note" x="258" y="160">水</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function RaasHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=raasFrame(props.play.at), started=props.play.started;
  return <MechanismPanel {...props} prefix="raas" number="三十二" name="RAAS 升压" region="RAAS 原位演示"
    end={RAAS_END} stages={raasStages} current={frame.ended?null:frame.phase}
    heading={!started?'血压下降时，肾素-血管紧张素-醛固酮系统怎样把血压调回来？':frame.ended?'钠水保留，血压回升：系统完成一次调节':frame.stage.title}
    copy={!started?'点左肾开始。看肾素怎样从肾出发，经肝的血管紧张素原和肺的 ACE 生成血管紧张素Ⅱ，再刺激肾上腺释放醛固酮，最后回到肾保钠保水。':frame.ended?'血管紧张素Ⅱ使小动脉收缩，醛固酮使肾小管重吸收钠、排出钾，水随钠保留，血压回升。图中激素、酶与离子为示意。':frame.stage.text}
    note="激素、酶与钠钾水小点为放大示意；肾、肝、肺与肾上腺为原图谱" source={RAAS_SOURCE} sourceLabel="教材 §25.8">
    <RaasInset frame={frame}/>
  </MechanismPanel>;
}

import { Pause, Play, RotateCcw, X } from 'lucide-react';
import type { FlowPlay } from './bodyFlow';
import { carbonPositions, CORI_END, CORI_SOURCE, coriFrame, coriStages } from './cori';
import './cori.css';

type Props = {play: FlowPlay; toggle:()=>void; replay:()=>void; seek:(t:number)=>void; exit:()=>void};
const reactions = [
  'NADH → NAD⁺　·　糖酵解可继续', '工作肌 → 血液 → 肝', 'NAD⁺ → NADH　·　乳酸被氧化',
  '糖异生耗能　·　2 × 3C → 1 × 6C', '肝 → 血液 → 工作肌', '六个碳回到肌肉，可再利用',
];

export default function CoriHUD({play,toggle,replay,seek,exit}:Props) {
  const f = coriFrame(play.at);
  const label = f.ended ? '葡萄糖已回到工作肌' : f.stage.title;
  return <>
    {play.started && <span className="cori-tag" aria-hidden="true" data-cori-carrier={f.kind}>{f.species}</span>}
    <section className="course-ui cori-panel" lang="zh-CN" aria-label="乳酸循环原位演示">
      <header><span>415 生理生化 <b>/</b> 第五课</span><button type="button" onClick={exit} aria-label="退出演示"><X size={15}/>退出</button></header>
      <p className="cori-kicker">{play.started ? `${String(f.i+1).padStart(2,'0')} / 06　${f.stage.site}` : '碳的去向　/　骨骼肌与肝脏'}</p>
      <h2 aria-live="polite">{play.started ? label : '乳酸的碳，怎样回到肌肉？'}</h2>
      <p className="cori-copy">{play.started ? f.stage.text : '点右大腿的股外侧肌、肝脏或相应标签开始。跟住六个碳：从工作肌出发，看肝送回什么。'}</p>
      {play.started && <>
        <div className="cori-ledger" aria-label="碳骨架示意" data-species={f.kind} data-location={f.stage.site}>
          <svg viewBox="-39 -20 78 40" role="img" aria-label={`${f.species}，每个实心点代表一个碳`}>
            {carbonPositions(f.fold).map(([x,y],i)=><circle key={i} data-carbon={i+1} cx={x} cy={y} r="4.1"/>)}
          </svg>
          <div><strong>{f.species}</strong><span>{reactions[f.i]}</span></div>
        </div>
        <nav aria-label="乳酸循环阶段">{coriStages.map((s,i)=><button key={s.at} type="button" aria-label={`阶段 ${i+1}：${s.short}`}
          aria-current={i===f.i?'step':undefined} onClick={()=>seek(s.at + ((coriStages[i+1]?.at ?? CORI_END)-s.at)*.65)}>{s.short}</button>)}</nav>
        <div className="cori-controls">
          {!f.ended && <button className="cori-play" type="button" onClick={toggle}>{play.running?<Pause size={14}/>:<Play size={14}/>} {play.running?'暂停':'继续'}</button>}
          <button className={f.ended?'cori-play':''} type="button" onClick={replay}><RotateCcw size={14}/>重播</button>
          <input type="range" aria-label="乳酸循环演示进度" min={0} max={CORI_END} step="0.1" value={f.at} onChange={e=>seek(Number(e.target.value))}/>
        </div>
      </>}
      <footer>每点代表一个碳；形状、血流路线与时间为示意。 <a href={CORI_SOURCE} target="_blank" rel="noreferrer">教材 ↗</a></footer>
    </section>
  </>;
}

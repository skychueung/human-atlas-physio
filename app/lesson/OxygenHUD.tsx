import { Pause, Play, RotateCcw, X } from 'lucide-react';
import type { FlowPlay } from './bodyFlow';
import { OXYGEN_END, OXYGEN_STAGES, oxygenFrame, type LungSide } from './oxygenTimeline';
import './oxygen.css';

type Frame = ReturnType<typeof oxygenFrame>;
type Props = { play:FlowPlay; side:LungSide; onToggle:()=>void; onReplay:()=>void; onSeek:(at:number)=>void; onExit:()=>void };
const mix=(a:number,b:number,q:number)=>a+(b-a)*q;
const smooth=(q:number)=>q*q*(3-2*q);

function OxygenPair({x,y,role}:{x:number;y:number;role:string}) {
  return <g data-mark={role} transform={`translate(${x} ${y})`}><title>氧分子 O₂（放大示意）</title>
    <circle className="o2-molecule" cx="-3" r="3.8"/><circle className="o2-molecule" cx="3" r="3.8"/></g>;
}
function RedCell({x,y}:{x:number;y:number}) {
  return <g data-mark="r1" transform={`translate(${x} ${y})`}><title>同一个红细胞 R1，位于血管腔内</title>
    <ellipse className="o2-disc" rx="22" ry="11.5"/><ellipse className="o2-dimple" rx="10" ry="4"/>
    <OxygenPair x={-9} y={-2} role="retained-oxygen"/>
    <text x="27" y="4" className="o2-svg-id">R1</text></g>;
}
function ExchangeLens({f,side}:{f:Frame;side:LungSide}) {
  const lung=f.stage===1, returning=f.stage===5, ended=f.at===OXYGEN_END;
  // R1 travels horizontally INSIDE the lumen. The independent O₂ trajectory
  // alone traverses the barrier. Once R1 has passed the field, show only O₂ in muscle.
  const x=lung?mix(127,179,f.fraction):returning?mix(170,330,Math.min(1,f.fraction*2.5)):mix(125,170,f.fraction);
  const y=lung?88:41, gone=returning&&x>315, diff=smooth(lung?f.uptake:f.release);
  const pairX=lung?mix(89,x+8,diff):mix(x+8,190,diff), pairY=lung?mix(25,y+1,diff):mix(y+1,111,diff);
  const name=lung?`${side==='right'?'右':'左'}肺 · 肺泡摄氧`:'右股外侧肌 · 毛细血管交换';
  return <><i aria-hidden="true" className="oxygen-leader"/><aside className="oxygen-lens" aria-label={name} data-site={lung?'lung':'muscle'}>
    <header><span>局部放大 · 示意</span><strong>{name}</strong></header>
    <svg viewBox="0 0 280 132" role="img" aria-label={lung?'氧从肺泡气侧跨过屏障，与血管内 R1 的血红蛋白结合':'氧从 R1 跨过管壁进入肌纤维，红细胞始终在管腔内'}>
      <defs><marker id="o2-diff-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4 0 8z" className="o2-arrowhead"/></marker></defs>
      {lung?<>
        <rect className="o2-air" width="280" height="46"/><rect className="o2-wall" y="46" width="280" height="8"/>
        <rect className="o2-lumen" data-compartment="lumen" y="54" width="280" height="78"/>
        <path className="o2-boundary" d="M0 46h280M0 54h280"/><text x="9" y="17">肺泡气</text><text x="271" y="42" textAnchor="end">肺泡－血屏障</text>
        <text x="9" y="72">肺毛细血管腔</text><path className="o2-diff-arrow" d="M88 29Q90 59 120 78" markerEnd="url(#o2-diff-arrow)"/>
        <text x="9" y="119">血流 →</text><text x="271" y="119" textAnchor="end">Hb 可逆结合</text>
      </>:<>
        <rect className="o2-lumen" data-compartment="lumen" width="280" height="63"/><rect className="o2-wall" y="63" width="280" height="7"/>
        <rect className="o2-space" y="70" width="280" height="19"/><rect className="o2-fibre" data-compartment="fibre" y="89" width="280" height="43"/>
        <path className="o2-boundary" d="M0 63h280M0 70h280M0 89h280"/><text x="9" y="17">肌毛细血管腔</text><text x="219" y="17">血流 →</text>
        <text x="9" y="84">组织间液</text><text x="9" y="114">肌纤维内</text><text x="219" y="60">管壁</text>
        <path className="o2-diff-arrow" d="M146 51Q155 77 185 105" markerEnd="url(#o2-diff-arrow)"/>
      </>}
      {!gone&&<RedCell x={x} y={y}/>}
      <OxygenPair x={pairX} y={pairY} role="exchanged-oxygen"/>
    </svg>
    <p>{lung?'跨过屏障的是氧，不是红细胞。':returning?(ended?'氧已在肌纤维内；R1 已回右心房。':'氧留在肌纤维内；R1 随静脉回流。'):'只有氧跨壁；R1 留在管腔内。'}</p>
  </aside></>;
}

export default function OxygenHUD({play,side,onToggle,onReplay,onSeek,onExit}:Props) {
  const f=oxygenFrame(play.at),s=OXYGEN_STAGES[f.stage],ended=play.at>=OXYGEN_END;
  const lung=side==='right'?'右肺':'左肺';
  return <>
    {play.started&&<span aria-hidden="true" className="oxygen-cell-tag" data-cell-id="R1">R1{ended?' · 右心房':''}</span>}
    {play.started&&(f.stage===1||f.stage>=4)&&<ExchangeLens f={f} side={side}/>}
    <section className="oxygen-panel course-ui" aria-label="氧运输原位演示" lang="zh-CN">
      <div className="o2-topline"><span>415 生理学 <b>/</b> 第四课</span><button type="button" className="o2-exit" aria-label="退出演示" onClick={onExit}><X size={15}/>退出</button></div>
      <div className="o2-status">{play.started?`${String(f.stage+1).padStart(2,'0')} / 06　${ended?'已回到右心房':lung+'起程'}`:'原位追踪　/　肺 · 心脏 · 骨骼肌'}</div>
      <h2 aria-live="polite">{play.started?(ended?'R1 已回到右心房':s.title):'点肺，跟住一枚红细胞'}</h2>
      <p className="o2-copy">{play.started?s.detail:'点人体上的左肺、右肺或其标签开始。跟着 R1 看氧从哪里进入血液，又在哪里离开。拖动人体可自由旋转。'}</p>
      <div className="o2-legend" aria-label="符号说明"><span><i className="o2-rbc-symbol"/>R1 · 同一红细胞</span><span><i className="o2-pair-symbol"/>O₂ · 氧分子</span></div>
      {play.started&&<>
        <nav className="o2-steps" aria-label="分步观看">{OXYGEN_STAGES.map((item,i)=><button key={item.at} type="button" aria-current={i===f.stage?'step':undefined}
          aria-label={`阶段 ${i+1}：${item.short}`} title={`分步观看：${item.short}`} onClick={()=>onSeek(item.at+((OXYGEN_STAGES[i+1]?.at??OXYGEN_END)-item.at)*.7)}>{item.short}</button>)}</nav>
        <div className="o2-controls">{!ended&&<button type="button" className="o2-transport" onClick={onToggle}>{play.running?<Pause size={15}/>:<Play size={15}/>} {play.running?'暂停':'继续'}</button>}
          <button type="button" className={ended?'o2-transport':'o2-replay'} onClick={onReplay}><RotateCcw size={15}/>重播</button>
          <input type="range" aria-label="氧运输演示进度" min="0" max={OXYGEN_END} step="0.1" value={play.at} onChange={e=>onSeek(Number(e.target.value))}/>
        </div></>}
      <small className="o2-note">血管路线简化；细胞、氧和时间为教学示意。 <a href="https://openstax.org/books/anatomy-and-physiology-2e/pages/22-4-gas-exchange" target="_blank" rel="noreferrer">教材 ↗</a></small>
    </section>
  </>;
}

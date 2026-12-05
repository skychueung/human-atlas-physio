import { X } from 'lucide-react';
import { CYCLE_END, CYCLE_SOURCE, cycleFrame, cycleStages, type CycleFrame } from './cardiacCycle';
import StagePlayback, {type PlaybackActions} from './StagePlayback';
import './cardiacCycle.css';

const fillingPath=[[59,32],[62,45],[63,55],[70,63],[87,74]];
const ejectionPath=[[86,74],[101,64],[122,49],[128,33],[137,16]];
function BloodStream({frame}:{frame:CycleFrame}) {
  if(frame.flow==='closed') return null;
  const path=frame.flow==='in'?fillingPath:ejectionPath;
  const along=(frame.at/2.8%1)*(path.length-1), segment=Math.floor(along), local=along-segment;
  const [x,y]=path[segment], [nextX,nextY]=path[segment+1];
  return <g data-stream={frame.flow}>
    <polyline points={path.map(p=>p.join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth="2.3" markerEnd="url(#cycle-direction)"/>
    <circle data-blood-dot="" cx={x+(nextX-x)*local} cy={y+(nextY-y)*local} r="3.5" fill="currentColor"/>
  </g>;
}
function HeartSection({frame:f}:{frame:CycleFrame}) {
  const e=f.expansion, bottom=83+26*e;
  // At minimum size the cavity is still filled with end-systolic blood.
  const cavity=`M48 48 C${44-17*e} ${64+9*e} ${59-15*e} ${bottom-6} 97 ${bottom} C${114+13*e} ${bottom-2} ${136+12*e} ${65+10*e} 138 48`;
  const pressureY=91-60*f.pressure;
  return <figure className="cycle-inset" data-phase={f.ended?'end':f.i}>
    <svg viewBox="0 0 262 116" role="img" aria-label={`左心剖面示意，${f.flowLabel}，${f.ended?'已回到舒张末容积':f.stage.volume}`}>
      <defs><marker id="cycle-direction" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L8 4 L0 8z" className="cycle-arrowhead"/></marker></defs>
      <g className="cycle-chambers">
        <path d="M48 48 C44 39 25 36 28 22 C32 3 70 4 82 16 C89 27 82 36 78 48"/>
        <path d="M108 48 Q110 30 123 8 L150 11 Q141 30 138 48"/>
        <path data-cavity="lv" d={cavity}/><path d="M78 48 Q93 44 108 48" fill="none"/>
      </g>
      <g className="cycle-leaflets">
        <path data-valve="mitral" data-open={f.mitral} d={f.mitral?'M48 48 Q48 57 53 63 M78 48 Q78 57 73 63':'M48 48 Q54 50 63 52 Q71 50 78 48'}/>
        <path data-valve="aortic" data-open={f.aortic} d={f.aortic?'M108 48 Q109 40 111 35 M138 48 Q137 40 135 35':'M108 48 Q114 47 123 43 Q132 47 138 48'}/>
      </g>
      <BloodStream frame={f}/>
      <text x="32" y="28">左房</text><text x="5" y="83">左室</text><text x="150" y="25">主动脉</text>
      <line className="cycle-guide" x1="33" y1="78" x2={54-13*e} y2="69"/>
      <line className="cycle-divider" x1="197" x2="197" y1="12" y2="104"/>
      <text x="203" y="20">左室压</text><text x="231" y="39">高</text><text x="231" y="96">低</text>
      <line className="cycle-rail" x1="217" x2="217" y1="31" y2="91"/>
      <circle className="cycle-pressure" data-pressure-mark="" cx="217" cy={pressureY} r="4.7"/>
    </svg>
    <figcaption><span>二尖瓣 <b>{f.mitral?'开放':'关闭'}</b></span><span>主动脉瓣 <b>{f.aortic?'开放':'关闭'}</b></span></figcaption>
  </figure>;
}

export default function CardiacCycleHUD({play,toggle,replay,seek,exit}:PlaybackActions & {exit:()=>void}) {
  const f=cycleFrame(play.at);
  return <section className="course-ui cycle-panel" lang="zh-CN" aria-label="左心室心动周期原位演示">
    <header><span>415 生理生化 <b>/</b> 第七课</span><button type="button" aria-label="退出演示" onClick={exit}><X size={15}/>退出</button></header>
    <h2 aria-live="polite">{!play.started?'左心室的一次心动周期':f.ended?'二尖瓣再闭，一搏完成':f.stage.title}</h2>
    <p className="cycle-copy">{!play.started?'点人体上的左心室腔或其标签开始。从一次二尖瓣关闭跟到下一次，观察室压、容积和血流。':f.ended?'左室已充盈至舒张末容积。新一搏开始，左室压再次超过左房压，二尖瓣关闭。':f.stage.text}</p>
    {play.started && <>
      <HeartSection frame={f}/>
      <p className="cycle-state"><strong>{f.flowLabel}</strong><span>{f.ended?'回到舒张末容积':f.stage.volume}</span></p>
      <StagePlayback name="心动周期" prefix="cycle" end={CYCLE_END} current={f.ended?null:f.i} stages={cycleStages}
        play={play} toggle={toggle} replay={replay} seek={seek}/>
    </>}
    <footer>剖面、相对压力与教学时间为示意　<a href={CYCLE_SOURCE} target="_blank" rel="noreferrer">教材 ↗</a></footer>
  </section>;
}

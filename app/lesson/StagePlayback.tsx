import { Pause, Play, RotateCcw } from 'lucide-react';
import type { FlowPlay } from './bodyFlow';

export type PlaybackActions = {play:FlowPlay; toggle:()=>void; replay:()=>void; seek:(at:number)=>void};
type Props = PlaybackActions & {
  name:string; prefix:string; end:number; current:number|null;
  stages:readonly {short:string; inspectAt:number}[];
};
export default function StagePlayback({name,prefix,end,current,stages,play,toggle,replay,seek}:Props) {
  const ended=play.at>=end;
  return <>
    <nav aria-label={`${name}阶段`}>{stages.map((stage,i)=><button key={stage.short} type="button"
      aria-current={i===current?'step':undefined} aria-label={`阶段 ${i+1}：${stage.short}`} onClick={()=>seek(stage.inspectAt)}>{stage.short}</button>)}</nav>
    <div className={`${prefix}-controls stage-controls`}>
      {!ended && <button type="button" className={`${prefix}-primary stage-primary`} onClick={toggle}>
        {play.running?<Pause size={14}/>:<Play size={14}/>} {play.running?'暂停':'继续'}</button>}
      <button type="button" className={ended?`${prefix}-primary stage-primary`:''} onClick={replay}><RotateCcw size={14}/>重播</button>
      <input type="range" aria-label={`${name}演示进度`} min={0} max={end} step="0.1" value={play.at} onChange={e=>seek(Number(e.target.value))}/>
      <output aria-label="教学时间">{Math.floor(play.at)} / {end} s</output>
    </div>
  </>;
}

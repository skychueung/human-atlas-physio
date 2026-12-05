import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import StagePlayback,{type PlaybackActions} from './StagePlayback';
import './mechanismPanel.css';

type Props=PlaybackActions&{exit:()=>void;prefix:string;number:string;name:string;region:string;heading:string;copy:string;
  end:number;current:number|null;stages:readonly {short:string;inspectAt:number}[];note:string;source:string;sourceLabel:string;children:ReactNode};
export default function MechanismPanel({exit,prefix,number,name,region,heading,copy,end,current,stages,note,source,sourceLabel,children,...playback}:Props){
  return <section className={`course-ui mechanism-panel ${prefix}-panel`} lang="zh-CN" aria-label={region}>
    <header><span>415 生理生化 / 第{number}课</span><button type="button" aria-label="退出演示" onClick={exit}><X size={15}/>退出</button></header>
    <h2 aria-live="polite">{heading}</h2><p className={`mechanism-copy ${prefix}-copy`}>{copy}</p>
    {playback.play.started&&<>{children}<StagePlayback name={name} prefix={prefix} end={end} current={current} stages={stages} {...playback}/></>}
    <footer>{note}　<a href={source} target="_blank" rel="noreferrer">{sourceLabel} ↗</a></footer>
  </section>;
}

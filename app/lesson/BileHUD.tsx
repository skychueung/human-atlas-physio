import { X } from 'lucide-react';
import StagePlayback, {type PlaybackActions} from './StagePlayback';
import { BILE_END, BILE_SOURCE, bileFrame, bileStages, type BileFrame } from './bile';
import './bile.css';

type Props = PlaybackActions & {exit:()=>void};
const drops = [[40,23],[84,21],[38,59],[82,57]];
function FatDroplets({frame:f}:{frame:BileFrame}) {
  const spread=f.dispersion;
  const caption = f.i>=3 ? (f.binding===1?'胰脂肪酶已结合到界面':'胰脂肪酶靠近小脂滴')
    : spread===1?'多个小脂滴，接触面增大':spread>0?'胆盐稳定分散的小滴':'一个大脂滴';
  return <figure><figcaption>十二指肠腔 · 脂滴</figcaption>
    <svg viewBox="0 0 145 82" role="img" aria-label={caption} data-dispersion={spread} data-binding={f.binding}>
      <circle className="fat-drop" cx="63" cy="41" r="23" opacity={Math.max(0,1-spread*2.5)} />
      <g opacity={Math.min(1,spread*2.5)}>{drops.map(([x,y],i)=><g key={i} transform={`translate(${63+(x-63)*spread} ${41+(y-41)*spread})`}>
        <circle className="fat-drop" r="14.5"/><path className="bile-salts" d="M-16 -2a16 16 0 0 1 7-11 M3 16a16 16 0 0 0 9-6"/>
      </g>)}</g>
      {f.i>=3 && <path className="bound-lipase" data-mark="lipase" transform={`translate(${130-33*f.binding} ${8+5*f.binding})`}
        d="M-3 -5 Q2 -10 8 -5 L11 -1 Q13 5 7 8 L1 8 Q1 2 -5 1 Z"/>}
    </svg><small>{caption}</small></figure>;
}

function TrackedLipid({frame:f}:{frame:BileFrame}) {
  const remaining=3-f.freeAcids;
  const species=['甘油三酯','二酰甘油','2-单酰甘油'][f.freeAcids];
  const caption=f.freeAcids===0?'3 条酯键完整':`${species} + ${f.freeAcids} 份游离脂肪酸`;
  return <figure><figcaption>跟踪同一个甘油三酯</figcaption>
    <svg viewBox="0 0 156 82" role="img" aria-label={`${species}，${remaining} 条酯键，${f.freeAcids} 份游离脂肪酸`}
      data-tracked="lipid-1" data-ester-bonds={remaining} data-free-acids={f.freeAcids}>
      <path className="glycerol" d="M37 23 V59"/>
      {[f.firstRelease,0,f.secondRelease].map((release,i)=>{
        const y=23+18*i;
        return <g key={i}><rect className="backbone-site" x="33.5" y={y-3.5} width="7" height="7" rx="1.5"/>
          {release===0 && <path className="ester-bond" data-bond={i+1} d={`M41 ${y} h15`}/>}
          <g data-chain={i+1} data-free={release>0} transform={`translate(${56+25*release} ${y+(i===0?-11:11)*release})`}>
            <path className="acyl-chain" d="M0 0 l8 -4 8 6 8 -6 8 6 8 -6 8 6 8 -5"/>
            {release>0 && <circle className="acid-end" r="3.2"/>}
          </g></g>;
      })}
    </svg><small>{caption}</small></figure>;
}

export default function BileHUD({play,toggle,replay,seek,exit}:Props) {
  const f=bileFrame(play.at);
  return <section className="course-ui bile-panel" lang="zh-CN" aria-label="脂肪消化原位演示">
    <header><span>415 生理生化 <b>/</b> 第六课</span><button type="button" aria-label="退出演示" onClick={exit}><X size={15}/>退出</button></header>
    <h2 aria-live="polite">{play.started ? f.stage.title : '脂滴变小，分子也变了吗？'}</h2>
    <p className="bile-copy">{play.started ? f.stage.text : '点人体上的胆囊或胆囊标签开始。在十二指肠里先看脂滴大小，再看同一个甘油三酯的三条链。'}</p>
    {play.started && <>
      <div className="bile-inset" data-stage={f.i} data-site="十二指肠腔"><FatDroplets frame={f}/><TrackedLipid frame={f}/></div>
      {f.i===1 && <p className="secretion-key"><span><i className="biliary-mark"/>胆汁</span><span><i className="pancreatic-mark"/>胰液</span>胆总管段用虚线示意</p>}
      <StagePlayback name="脂肪消化" prefix="bile" end={BILE_END} current={f.i} stages={bileStages}
        play={play} toggle={toggle} replay={replay} seek={seek}/>
    </>}
    <footer>人体定位 · 通路、分子和教学时间为示意　<a href={BILE_SOURCE} target="_blank" rel="noreferrer">教材 ↗</a></footer>
  </section>;
}

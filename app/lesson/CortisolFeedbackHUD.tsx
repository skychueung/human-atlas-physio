import MechanismPanel from './MechanismPanel';
import type { PlaybackActions } from './StagePlayback';
import { HPA_END,HPA_SOURCE,hpaFrame,hpaStages,type HpaFrame } from './cortisolFeedback';
import './cortisol.css';

function Release({x,kind,drive}:{x:number;kind:'crh'|'acth';drive:number}){
  return <g transform={`translate(${x},0)`}>
    <rect className="hpa-node" x="-34" y="22" width="68" height="37" rx="7"/>
    {kind==='crh'?<circle className="hpa-signal" cx="-20" cy="35" r="4"/>:<path className="hpa-signal" d="M-20 30l5 5-5 5-5-5z"/>}
    <text x="7" y="39" textAnchor="middle">{kind.toUpperCase()}</text>
    <rect className="hpa-track" x="-25" y="47" width="50" height="5" rx="2"/>
    <rect className="hpa-signal" x="-25" y="47" width={50*drive} height="5" rx="2" data-release={kind}/>
  </g>;
}
function Axis({f}:{f:HpaFrame}){
  const brakes=f.feedback>.05;
  return <figure className="mechanism-inset hpa-inset" data-phase={f.i}>
    <svg viewBox="0 0 330 116" role="img" aria-label={`应激输入持续；${f.stage.route}。${brakes?'皮质醇抑制两处分泌，两条释放条均未归零。':'条长定性表示 CRH 与 ACTH 的释放强弱。'}`}>
      <text x="43" y="15" textAnchor="middle">下丘脑</text><text x="156" y="15" textAnchor="middle">垂体前叶</text><text x="277" y="15" textAnchor="middle">肾上腺剖面</text>
      <Release x={43} kind="crh" drive={f.crhDrive}/><Release x={156} kind="acth" drive={f.acthDrive}/>
      <g className={'hpa-route'+(f.i===1?' current':'')} data-route="portal"><path d="M80 44h38m-5-4 5 4-5 4"/><text x="99" y="34" textAnchor="middle">门脉</text></g>
      <g className={'hpa-route'+(f.i===2?' current':'')} data-route="systemic"><path d="M193 44h40m-5-4 5 4-5 4"/><text x="213" y="34" textAnchor="middle">体循环</text></g>
      {/* Representative adrenal: the striped band is cortex; the central medulla has no secretion marker. */}
      <path className="hpa-cortex" d="M237 53 Q244 21 273 23 Q296 19 314 49 Q320 62 303 61 Q280 53 260 61 Q238 68 237 53Z"/>
      <path data-band="fasciculata" className="hpa-band" d="M243 49 Q253 27 273 28 Q293 25 306 44"/>
      <path className="hpa-medulla" d="M252 50 Q260 35 277 35 Q293 34 302 50 Q282 45 264 53 Q255 56 252 50Z"/>
      <text className="hpa-small" x="277" y="47" textAnchor="middle">髓质</text>
      <path className="hpa-leader" d="M245 47l-9 18"/><text className="hpa-small" x="238" y="76" textAnchor="middle">束状带</text>
      {f.i>=3&&<g data-output="cortisol"><path className="hpa-release-path" d="M301 38q18 9 16 26m-3-4 3 4 3-4"/><path className="hpa-signal" d="m312 69 3-2h4l3 3-2 4h-6z"/><text className="hpa-small" x="294" y="77" textAnchor="middle">皮质醇</text></g>}
      {brakes&&<g className="hpa-feedback"><path d="M317 79v11H43"/>
        <path data-inhibit="hypothalamus" d="M43 90V64m-7 0h14"/><path data-inhibit="pituitary" d="M156 90V64m-7 0h14"/></g>}
      <text className="hpa-caption" x="9" y="109">应激输入持续 · 条长示释放强弱</text>
      <text className="hpa-caption" x="322" y="109" textAnchor="end">{brakes?'T 端：负反馈':f.i===3?'皮质醇入血':'一侧剖面示意'}</text>
    </svg><figcaption>{f.stage.route}</figcaption>
  </figure>;
}
export default function CortisolHUD(props:PlaybackActions&{exit:()=>void}){
  const f=hpaFrame(props.play.at);
  return <MechanismPanel {...props} prefix="hpa" number="十" name="皮质醇负反馈" region="皮质醇负反馈原位演示" end={HPA_END} stages={hpaStages} current={f.ended?null:f.i}
    heading={!props.play.started?'皮质醇的两处负反馈':f.ended?'两处负反馈：CRH 与 ACTH 分泌减弱':f.stage.title}
    copy={!props.play.started?'点任一侧肾上腺开始。先看信息怎样从脑到肾上腺，再看皮质醇升高后，哪两个部位的分泌会减弱。':f.ended?'应激输入仍在，升高的皮质醇抑制下丘脑和垂体前叶。两条释放条均比反馈前短，但分泌没有停止。':f.stage.text}
    note="圆 CRH｜菱形 ACTH｜六角皮质醇；时间与路线示意" source={HPA_SOURCE} sourceLabel="反馈依据"><Axis f={f}/></MechanismPanel>;
}

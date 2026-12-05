import {strength,stageAt,stages} from './muscle';
import type {FlowPlay} from './bodyFlow';
export default function MuscleHUD({p,toggle,seek,exit}:{p:FlowPlay;toggle:()=>void;seek:(v:number)=>void;exit:()=>void}){
const t=p.at,k=stageAt(t),a=strength(t),z=30+22*a,ca=Math.max(0,Math.min(1,(t-10)/5,(31-t)/8));
return <section className="bodyflow-ui course-ui" aria-label="骨骼肌兴奋收缩耦联"><small>415 基础机制　/　右股外侧肌</small><h2>{p.started?stages[k][0]:'点击右侧大腿的股外侧肌开始'}</h2>
<p>{p.started?stages[k][1]:'在原位人体上看一次兴奋、收缩和舒张。可旋转观察，或点击肌肉旁的标签。'}</p>
{p.started&&<><svg role="img" aria-label="局部放大：肌质网钙与肌节" viewBox="0 0 300 83" style={{width:'100%',maxHeight:85,background:'#edf4ef',borderRadius:6}}>
<text x="8" y="15" fontSize="11">肌质网</text><path stroke="#478579" d="M52 16h110"/>{Array.from({length:8},(_,i)=><circle key={i} cx={65+i*13} cy={10+ca*(16+i%3*3)} r="2.7" fill="#008eb0"/>)}<text x="166" y="20" fontSize="11">蓝点：Ca²⁺</text>
{[z,204-z].map(x=><path key={x} d={`M${x} 43v27`} stroke="#305c52" strokeWidth="3"/>)}<path stroke="#d57e51" strokeWidth="4" d={`M${z} 51h48 M${204-z} 62h-48`}/><path stroke="#6a4e90" strokeWidth="7" d="M73 56h58"/><text x="210" y="58" fontSize="11">肌节 · Z 线</text></svg>
<div><button onClick={toggle}>{t>=32?'重播':p.running?'暂停':'继续'}</button><input aria-label="肌肉演示进度" type="range" min="0" max="32" step=".1" value={t} onChange={e=>seek(+e.target.value)}/></div></>}
<small>神经支走行、局部形变与时间均为教学示意。　<a href="https://openstax.org/books/anatomy-and-physiology-2e/pages/10-3-muscle-fiber-contraction-and-relaxation" target="_blank" rel="noreferrer">教材依据 ↗</a></small><div><button onClick={exit}>退出演示</button></div></section>}

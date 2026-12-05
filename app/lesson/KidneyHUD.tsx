import type {FlowPlay} from './bodyFlow';
const stages=[
 ['垂体后叶释放 ADH','以缺水、血浆渗透压升高为例。抗利尿激素（ADH）由下丘脑神经元合成，从垂体后叶的神经末梢释放入血。'],
 ['循环把信号送到双肾','紫色菱形随静脉回流，经过右心、肺循环、左心和主动脉，再分入左右肾动脉。'],
 ['集合管增加水通道','ADH 从血侧结合主细胞基底外侧的 V2 受体，经 cAMP–PKA 信号使储存的 AQP2 插入管腔侧膜，而不是把水直接泵入血液。'],
 ['水从管腔回到血液','在肾髓质渗透梯度存在时，水经 AQP2 进入主细胞，再经 AQP3/4 从血侧膜离开，经过间质进入直小血管，汇入静脉回流。'],
 ['排出的尿量减少','其他条件相同时，集合管回收更多水，留在管液中排出的水减少：单位时间尿量下降，尿液通常更浓，并不是停止排尿。']
];
export default function KidneyHUD({p,toggle,seek,exit}:{p:FlowPlay;toggle:()=>void;seek:(v:number)=>void;exit:()=>void}){
 const t=p.at,k=t<4?0:t<11?1:t<20?2:t<27?3:4;const inc=Math.min(1,Math.max(0,(t-12)/7)),urine=Math.min(1,Math.max(0,(t-26)/5));
 return <section className="bodyflow-ui course-ui" aria-label="ADH 与集合管"><small>415 基础机制 03　·　人体原位</small><h2>{p.started?stages[k][0]:'点击左肾或右肾开始'}</h2><p>{p.started?stages[k][1]:'双肾同时响应。先看紫色激素从头部入血，再看蓝色水从集合管回到血液。'}</p>
 {p.started&&k>=2&&<svg viewBox="0 0 300 103" role="img" aria-label="肾内集合管局部放大" style={{width:'100%',background:'#f1f7f3',borderRadius:8}}><rect x="4" y="18" width="66" height="64" fill="#fff0d1"/><rect x="70" y="18" width="97" height="64" fill="#d9eee4"/><rect x="167" y="18" width="64" height="64" fill="#e6edd9"/><rect x="231" y="18" width="65" height="64" fill="#f4dedc"/>
 {['管腔','主细胞','间质','直小血管'].map((v,i)=><text key={v} x={[18,95,181,234][i]} y="14" fontSize="11">{v}</text>)}
 {[29,48,67].map((y,i)=><g key={y}><path d={`M${70+(i+1)*12*(1-inc)} ${y-4}v8`} stroke="#087b6a" strokeWidth="6"/><path d={`M167 ${y-4}v8`} stroke="#416e70" strokeWidth="5"/>{t>=20&&<circle r="3.3" fill="#007fb2" cx={16+((t-20+i*.9)%3)/3*262} cy={y}/>}</g>)}
 <text x="52" y="96" fontSize="10">AQP2</text><text x="144" y="96" fontSize="10">AQP3/4</text><text x="223" y="96" fontSize="10">水流向 →</text></svg>}
 {k===4&&<div aria-label="相对尿流量"><small>尿流量（相对）</small><span style={{display:'inline-block',width:100,height:8,background:'#e7e6d9'}}><i style={{display:'block',width:(100-58*urine)+'%',height:'100%',background:'#b38a38'}}/></span> ↓</div>}
 <small>◆ 紫：ADH　● 蓝：水　｜　垂体整体定位，路径、比例和时间为示意。 <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4284417/" target="_blank" rel="noreferrer">机制依据 ↗</a></small>
 <div>{p.started&&<><button onClick={toggle}>{t>=32?'重播':p.running?'暂停':'继续'}</button><input aria-label="肾脏演示进度" type="range" min="0" max="32" step=".1" value={t} onChange={e=>seek(+e.target.value)}/></>}<button onClick={exit}>退出演示</button></div></section>}

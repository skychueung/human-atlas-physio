import {useEffect,useRef,useState} from 'react';
import './network.css';
const stages=[
 ['吸收','小肠吸收的葡萄糖随门静脉血到肝脏；未被肝脏摄取的部分进入体循环。','肠道输入增加','血糖开始上升'],
 ['传信','升高的血糖刺激胰岛 β 细胞分泌胰岛素。紫色信号先随门静脉血到肝脏，一部分再进入体循环。','β 细胞增加分泌','信号向组织传递'],
 ['组织响应','同时看肝脏和骨骼肌：肝脏减少向血中供糖、增加糖原合成；肌肉对胰岛素作出响应，从血中摄取更多葡萄糖。','肝输出减少','肌肉摄取增加'],
 ['回落','肠道仍有少量葡萄糖进入血液，但当总摄取超过总输入，血糖就回落；β 细胞受到的刺激也随之减弱。','肠道输入渐弱','追加分泌减弱']
];
const routes=[
 ['gut','M134 99 C214 99 198 144 262 150','M262 150 Q313 151 356 125'],
 ['pancreas','M134 241 C204 241 206 181 262 169','M262 169 Q321 167 357 140'],
 ['out','M434 155 Q510 188 490 245'],
 ['sense','M439 283 Q278 363 132 260'],
 ['take','M529 275 Q578 276 627 249']
];
function Net(){
 const svg=useRef<SVGSVGElement>(null),clock=useRef(0);const [t,T]=useState(0),[run,R]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches),[filter,F]=useState('全部');
 const k=Math.min(3,Math.floor(t/6)),s=stages[k];
 function setTime(v:number){clock.current=v;T(v);svg.current?.setCurrentTime(v)}
 useEffect(()=>{svg.current?.pauseAnimations();if(!run)return;let id=0,last=performance.now();const tick=(now:number)=>{const dt=Math.max(0,Math.min(.15,(now-last)/1000));last=now;const v=Math.min(24,clock.current+dt);setTime(v);if(v<24)id=requestAnimationFrame(tick);else R(false)};id=requestAnimationFrame(tick);return()=>cancelAnimationFrame(id)},[run]);
 const sugar='#ab5a09',ins='#66479b';
 function stream(id:number,signal:boolean,num:number,duration:number){
 const path=routes[id].slice(1).join(' ').replace(/ M262 1(50|69) /,' '),c=signal?ins:sugar;
 if(!num||(filter==='葡萄糖'&&signal)||(filter==='胰岛素'&&!signal))return null;
 return <g key={id+String(signal)}><path d={path} fill="none" stroke={c} strokeWidth={signal?2:2.8} strokeDasharray={signal?'5 5':undefined} opacity=".65" markerEnd={'url(#'+(signal?'ia':'ga')+')'}/>{Array.from({length:num},(_,i)=><g key={i} fill={c} stroke="white" strokeWidth=".7">{signal?<path d="M0 -5L5 4H-5Z"/>:<circle r="4"/>}<animateMotion dur={duration+'s'} repeatCount="indefinite" begin={(-duration*i/num)+'s'} path={path}/></g>)}</g>
 }
 function organ(id:string,x:number,y:number,title:string,note:string){return <g transform={`translate(${x} ${y})`}><image href={'/tissues/'+id+'.png'} x="-51" y="-52" width="102" height="96"/><text y="54" className="organ">{title}</text><text y="74" className="note">{note}</text></g>}
 return <main className="network"><header><small>HUMAN ATLAS　/　基础生理 01</small><h1>一餐之后，组织怎样协作？</h1><p>追踪同一张图上的两种物质：<b>● 葡萄糖</b>是底物，<strong>▲ 胰岛素</strong>是信号。</p></header>
 <section className="netcanvas"><div className="netfilters" aria-label="显示物质">{['全部','葡萄糖','胰岛素'].map(v=><button key={v} aria-pressed={filter===v} onClick={()=>F(v)}>{v}</button>)}</div>
 <div className="netscroll"><svg ref={svg} viewBox="0 0 740 368" role="img" aria-label="小肠、胰腺、肝、体循环和骨骼肌之间的物质运输示意"><defs>{[[ins,'ia'],[sugar,'ga']].map(([c,id])=><marker key={id} id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path fill={c} d="M0 0L10 5L0 10z"/></marker>)}</defs>
 {stream(0,false,k===3?1:5,k===3?5:3)}{stream(1,true,k===0?0:k===3?1:4,3.2)}
 {stream(2,false,k<2?4:2,3)}{stream(2,true,k===0?0:k===3?1:2,3.7)}
 {stream(3,false,k===3?1:2,4)}{stream(4,false,k>=2?5:1,2.8)}{stream(4,true,k===0?0:1,4.1)}
 {organ('gut',89,82,'小肠',k===3?'吸收渐弱':'吸收入血')}{organ('pancreas',89,237,'胰腺',k===0?'基础分泌':k===3?'分泌刺激减弱':'β 细胞释放胰岛素')}
 {organ('liver',399,93,'肝脏',k>=2?'自身供糖 ↓　糖原合成 ↑':'门静脉血先到肝')}{organ('muscle',665,214,'骨骼肌',k>=2?'葡萄糖摄取 ↑':'接收循环血')}
 <rect x="434" y="245" width="99" height="49" rx="22" fill="#e1ece8" stroke="#96b6a8"/><text x="483" y="275" className="organ">体循环</text>
 <text x="255" y="125" className="note">门静脉血</text><text x="276" y="341" className="note">血糖变化作用于胰岛</text>
 </svg></div></section>
 <nav>{stages.map(([a],i)=><button key={a} aria-pressed={k===i} onClick={()=>setTime(i*6)}>{i+1} · {a}</button>)}</nav>
 <article><small>阶段 0{k+1} / 04</small><h2>{s[2]} · {s[3]}</h2><p>{s[1]}</p></article>
 <div className="netbar"><button onClick={()=>{if(t>=24)setTime(0);R(!run)}}>{run?'暂停':t>=24?'重新播放':'播放'}</button><input aria-label="演示进度" type="range" min="0" max="24" step=".1" value={t} onChange={e=>setTime(Number(e.target.value))}/></div>
 <footer>健康成人 · 路径示意，位置与时间非按比例。粒子显示流向和相对变化，不表示实测浓度。肝至体循环的路径包含过肝血流，不等同于肝自身产糖。<br/><a href="/?view=cell">查看 β 细胞内机制</a>　·　<a href="/">返回三维图谱</a>　·　<a href="/ATTRIBUTION.md">器官图据 BodyParts3D 模型投影制作</a></footer></main>
}export default Net;


import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {MUCO_END, MUCO_SOURCE, insetY, mucoFrame, mucoPiece, mucoStages, type MucoFrame} from './mucociliaryClearance';
import './mucociliaryClearance.css';

const X0=44,X1=256;

function SectionInset({frame}:{frame:MucoFrame}) {
  const caption=frame.ended?'黏液片已咽下，气管表面重新变干净'
    :frame.phase===4?'黏液片到达喉部，随吞咽被咽下'
    :frame.phase===3?'黏液片连同灰尘向喉部上移'
    :frame.phase===2?'纤毛协调摆动，推动黏液层'
    :frame.phase===1?'灰尘落到黏液上被粘住'
    :'气管内面覆着黏液，纤毛在下面摆动';
  const lo=Math.max(0,frame.s-mucoPiece),hi=Math.min(1,frame.s);
  const y0=insetY(hi),y1=insetY(lo);
  return <figure className="mechanism-inset muco-inset" data-phase={frame.phase} data-layer={frame.layer?'1':'0'} data-landed={frame.landed} data-piece={lo.toFixed(3)}>
    <svg viewBox="0 0 300 104" role="img" aria-label={`气管黏膜放大示意。${caption}。`}>
      <rect className="muc-wall" x={X0} y="16" width={X1-X0} height="72" rx="6"/>
      <text x={X0-2} y="99" textAnchor="start">下段</text>
      <text x={X1+2} y="99" textAnchor="end">喉</text>
      {frame.layer&&<rect className="muc-layer" x={X0+2} y="17" width={X1-X0-4} height="70" rx="4"/>}
      {Array.from({length:9},(_,i)=><line key={i} className="muc-cilia" x1={X0+8+i*(X1-X0-16)/8} y1="88" x2={X0+8+i*(X1-X0-16)/8} y2="84"/>)}
      {frame.layer&&<rect className="muc-piece" data-piece x={X0+2} y={y0} width={X1-X0-4} height={Math.max(2,y1-y0)} rx="1.6"/>}
      {frame.dust.map((u,i)=>i<frame.landed&&frame.layer&&u<0.985?<circle key={i} className="muc-dust" data-dust cx={150+Math.sin(i*2.1)*70} cy={insetY(u)} r="2.3"/>:null)}
      <text x="150" y="12" textAnchor="middle">气管内面</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function MucociliaryHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=mucoFrame(props.play.at),started=props.play.started;
  return <MechanismPanel {...props} prefix="muco" number="二十三" name="黏液纤毛清除" region="气管黏液纤毛清除原位演示"
    end={MUCO_END} stages={mucoStages} current={frame.ended?null:frame.phase}
    heading={!started?'灰尘怎样被扫出气道？':frame.ended?'黏液片已咽下，气管表面重新变干净':frame.stage.title}
    copy={!started?'点气管开始。看吸入的灰尘落到黏液上，纤毛怎样把黏液片连同颗粒一起向上推到喉部咽下。':frame.stage.text}
    note="黏液片、纤毛与灰尘颗粒为放大示意；气管与喉为原图谱" source={MUCO_SOURCE} sourceLabel="教材 §22.1">
    <SectionInset frame={frame}/>
  </MechanismPanel>;
}

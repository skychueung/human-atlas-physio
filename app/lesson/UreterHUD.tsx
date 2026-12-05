import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {URETER_END, URETER_SOURCE, insetX, ureterFractions, ureterFrame, ureterStages, type UreterFrame} from './ureteralPeristalsis';
import './ureteralPeristalsis.css';

const PELVIS_X=insetX(ureterFractions.pelvis), MID_X=insetX(ureterFractions.mid), ENTRY_X=insetX(ureterFractions.entry);
const TUBE_Y=46, TUBE_H=16;

function SectionInset({frame}:{frame:UreterFrame}) {
  const x=insetX(frame.s);
  const ringX=insetX(Math.min(1,frame.s+.14));
  const wall=1-.28*frame.squeeze;
  const caption=frame.ended?'尿团进入膀胱，斜行隧道重新压闭'
    :frame.phase===4?'尿团推开斜行隧道进入膀胱，随后隧道被压闭'
    :frame.phase===1?'肾盂起搏点发起一次蠕动波'
    :frame.phase===2?'环行肌收缩、纵行肌缩短，尿团被推向前'
    :frame.phase===3?'尿团在蠕动波之间逐段推进'
    :'尿液经肾盂进入输尿管，等待下一次蠕动波';
  return <figure className="mechanism-inset ureter-inset" data-phase={frame.phase} data-squeeze={frame.squeeze>.3?'1':'0'} data-valve={frame.valve>.3?'1':'0'}>
    <svg viewBox="0 0 300 100" role="img" aria-label={`输尿管与膀胱入口剖面放大示意。${caption}。`}>
      <path className="ure-kidney" d="M228 34c14-8 30-4 34 8 3 9-4 18-14 21-10 3-20-2-23-10-2-7-1-15 3-19z"/>
      <text x="240" y="22" textAnchor="middle">肾盂</text>
      <rect className="ure-wall" x={ENTRY_X} y={TUBE_Y-(TUBE_H/2)*wall} width={PELVIS_X-ENTRY_X} height={TUBE_H*wall} rx={TUBE_H*wall/2}/>
      <rect className="ure-lumen" x={ENTRY_X} y={TUBE_Y-(TUBE_H/2)*wall*.55} width={PELVIS_X-ENTRY_X} height={TUBE_H*wall*.55} rx={TUBE_H*wall*.28}/>
      <path className="ure-bladder" d={`M${ENTRY_X-4} 62c-6 14 2 26 18 28 16 2 30-6 32-18 2-10-8-18-22-19z`}/>
      <text x={ENTRY_X+22} y="94" textAnchor="middle">膀胱</text>
      <g className="ure-ring" data-on={frame.squeeze>.3?'1':'0'}>
        <rect className="ure-band" x={ringX-3} y={TUBE_Y-(TUBE_H/2)*wall} width="6" height={TUBE_H*wall} rx="2"/>
      </g>
      {frame.bolusShown&&<ellipse className="ure-bolus" data-bolus cx={x} cy={TUBE_Y} rx={5.4*(1-.5*frame.entry)} ry={4.2*(1-.3*frame.entry)}/>}
      <line className="ure-valve" x1={ENTRY_X} y1={TUBE_Y+8} x2={ENTRY_X+16} y2={TUBE_Y+18} strokeWidth={frame.valve>.3?3.2:1.6}/>
      <text x={MID_X} y="30" textAnchor="middle">输尿管</text>
      <text x={PELVIS_X-4} y="76" textAnchor="middle">蠕动波</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function UreterHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=ureterFrame(props.play.at),started=props.play.started;
  return <MechanismPanel {...props} prefix="ureter" number="二十一" name="输尿管蠕动" region="输尿管蠕动原位演示"
    end={URETER_END} stages={ureterStages} current={frame.ended?null:frame.phase}
    heading={!started?'尿液怎样被送进膀胱？':frame.ended?'尿团进入膀胱，斜行隧道重新压闭':frame.stage.title}
    copy={!started?'点输尿管开始。看一次蠕动波怎样从肾盂出发，把尿团逐段推向膀胱，再由斜行入口的单向阀防止返流。':frame.stage.text}
    note="蠕动波、尿团与入口为放大示意；输尿管、肾与膀胱为原图谱" source={URETER_SOURCE} sourceLabel="教材 §25.2">
    <SectionInset frame={frame}/>
  </MechanismPanel>;
}

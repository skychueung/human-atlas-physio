import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {MICTURITION_END, MICTURITION_SOURCE, insetX, micturitionFrame, micturitionStages, type MicturitionFrame} from './micturition';
import './micturition.css';

const BLADDER_X=insetX.bladder, INTERNAL_X=insetX.internal, EXTERNAL_X=insetX.external, OUTLET_X=insetX.outlet;

function SectionInset({frame}:{frame:MicturitionFrame}) {
  const urine=BLADDER_X+18+frame.volume*54;
  const bolusX=frame.bolusShown?INTERNAL_X+(OUTLET_X-INTERNAL_X)*frame.bolus:null;
  const caption=frame.ended?'膀胱已排空，两处括约肌重新关闭'
    :frame.phase===1?'膀胱壁被牵张，信号送往骶髓'
    :frame.phase===2?'副交感传出使逼尿肌收缩、内括约肌放松'
    :frame.phase===3?'外括约肌放松，尿液经尿道排出'
    :'逼尿肌放松，内、外括约肌关闭，尿液留在膀胱';
  return <figure className="mechanism-inset micturition-inset" data-phase={frame.phase} data-voiding={frame.bolusShown?'1':'0'}>
    <svg viewBox="0 0 300 100" role="img" aria-label={`膀胱与尿道放大示意。${caption}。`}>
      <path className="mic-bladder" d="M28 58c0-18 14-30 32-30s32 12 32 30c0 12-6 20-14 24h-36c-8-4-14-12-14-24z"/>
      <rect className="mic-urine" x={urine} y="46" width={Math.max(0,frame.volume*54)} height={frame.volume>0?14:0} rx="5"/>
      <text x={BLADDER_X} y="92" textAnchor="middle">膀胱</text>
      <g className="mic-glyph" data-internal="1" data-on={frame.internalOpen>.5?'1':'0'}>
        <rect className="mic-sphincter" x={INTERNAL_X-3} y="52" width="6" height="16" rx="2"/>
      </g>
      <text x={INTERNAL_X} y="40" textAnchor="middle">内括约肌</text>
      <g className="mic-glyph" data-external="1" data-on={frame.externalOpen>.5?'1':'0'}>
        <rect className="mic-sphincter" x={EXTERNAL_X-3} y="52" width="6" height="16" rx="2"/>
      </g>
      <text x={EXTERNAL_X} y="40" textAnchor="middle">外括约肌</text>
      <line className="mic-urethra" x1={BLADDER_X+62} y1="60" x2={OUTLET_X} y2="60"/>
      <text x={OUTLET_X} y="92" textAnchor="middle">尿道外口</text>
      {bolusX!==null&&<circle className="mic-bolus" data-bolus cx={bolusX} cy="60" r="4.2"/>}
      {(frame.afferent||frame.efferent)&&<circle className="mic-signal" data-signal={frame.afferent?'afferent':'efferent'} cx={BLADDER_X+20} cy="30" r="3.4"/>}
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function MicturitionHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=micturitionFrame(props.play.at),started=props.play.started;
  return <MechanismPanel {...props} prefix="micturition" number="十八" name="排尿反射" region="排尿反射原位演示"
    end={MICTURITION_END} stages={micturitionStages} current={frame.ended?null:frame.phase}
    heading={!started?'膀胱怎样在合适的时候排空？':frame.ended?'膀胱排空，两处括约肌重新关闭':frame.stage.title}
    copy={!started?'点膀胱开始。看一条骶髓反射弧怎样让逼尿肌收缩、两处括约肌依次开放，把尿液送进尿道。':frame.stage.text}
    note="括约肌与尿液为放大示意；膀胱、尿道为原图谱" source={MICTURITION_SOURCE} sourceLabel="教材 §25.2">
    <SectionInset frame={frame}/>
  </MechanismPanel>;
}

import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {THYMUS_END, THYMUS_SOURCE, insetPoint, thymusFrame, thymusStages, type ThymusFrame} from './thymusSelection';
import './thymusSelection.css';

function SectionInset({frame}:{frame:ThymusFrame}) {
  const caption=frame.ended?'两个成熟的 T 细胞离开胸腺'
    :frame.phase===4?'约 2% 的胸腺细胞成为成熟 T 细胞离开'
    :frame.phase===1?'骨髓来的胸腺细胞进入皮质'
    :frame.phase===2?'阳性选择：认不出自身 MHC 的细胞凋亡'
    :frame.phase===3?'阴性选择：强烈识别自身抗原的细胞被淘汰'
    :'胸腺分皮质与髓质，T 细胞在这里成熟';
  return <figure className="mechanism-inset thymus-inset" data-phase={frame.phase} data-entered={frame.entered} data-eliminated={frame.eliminated}>
    <svg viewBox="0 0 300 104" role="img" aria-label={`胸腺小叶剖面放大示意。${caption}。`}>
      <circle className="thy-cortex" cx="150" cy="52" r="34"/>
      <circle className="thy-cortex-rim" cx="150" cy="52" r="34"/>
      <circle className="thy-medulla" cx="150" cy="52" r="17.7"/>
      <circle className="thy-medulla-rim" cx="150" cy="52" r="17.7"/>
      <line className="thy-venule" x1={insetPoint(0.2,0.1)[0]} y1={insetPoint(0.2,0.1)[1]} x2={insetPoint(1.42,-0.12)[0]} y2={insetPoint(1.42,-0.12)[1]}/>
      <text x="150" y="14" textAnchor="middle">胸腺小叶</text>
      <text x="150" y="100" textAnchor="middle">皮质 → 髓质 → 静脉</text>
      {frame.cells.map((c,i)=>{
        const [x,y]=insetPoint(c.u,c.v);
        return c.entered&&c.alive>.02?<circle key={i} className={`thy-cell${c.mature?' is-mature':''}`} data-cell={i} cx={x} cy={y} r={3.1*(0.55+0.45*c.alive)}/>:null;
      })}
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function ThymusHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=thymusFrame(props.play.at),started=props.play.started;
  return <MechanismPanel {...props} prefix="thymus" number="二十二" name="胸腺筛选" region="胸腺筛选原位演示"
    end={THYMUS_END} stages={thymusStages} current={frame.ended?null:frame.phase}
    heading={!started?'T 细胞怎样学会不攻击自身？':frame.ended?'两个成熟的 T 细胞离开胸腺':frame.stage.title}
    copy={!started?'点胸腺开始。看骨髓来的胸腺细胞在皮质接受阳性选择、在髓质接受阴性选择，最后只有少数成熟 T 细胞离开。':frame.stage.text}
    note="胸腺细胞、小叶剖面与静脉为放大示意；胸腺两叶为原图谱" source={THYMUS_SOURCE} sourceLabel="教材 §21.3">
    <SectionInset frame={frame}/>
  </MechanismPanel>;
}

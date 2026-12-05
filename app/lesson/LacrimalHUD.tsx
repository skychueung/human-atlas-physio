import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {TEAR_END, TEAR_SOURCE, tearFrame, tearStages, type TearFrame} from './lacrimalDrainage';
import './lacrimalDrainage.css';

// Front view of the left eye from the temporal side: gland upper right, cornea across the middle,
// punctum and sac at the medial canthus on the left, duct descending to the nasal floor.
const X0=112, X1=246, Y=54;

function TearInset({frame}:{frame:TearFrame}) {
  const caption=frame.ended?'泪液沿鼻泪管进入鼻腔，眼表恢复清亮'
    :frame.phase===4?'泪液沿鼻泪管下行，在鼻腔开口'
    :frame.phase===3?'泪液经泪点、泪小管汇入泪囊'
    :frame.phase===2?'泪膜带着灰尘向内侧眼角汇集'
    :frame.phase===1?'泪腺把泪液排到眼表'
    :'泪腺在外上方，泪液铺在角膜和结膜表面';
  const fx=(s:number)=>X1-(X1-X0)*s;
  const front=fx(frame.flow);
  const ductTop=76, ductBottom=100;
  const ductY=ductTop+(ductBottom-ductTop)*frame.duct;
  return <figure className="mechanism-inset tear-inset" data-phase={frame.phase} data-flow={frame.flow.toFixed(3)} data-duct={frame.duct.toFixed(3)} data-sac={frame.sac.toFixed(3)} data-dust={frame.dust===null?'-':frame.dust.toFixed(3)}>
    <svg viewBox="0 0 300 112" role="img" aria-label={`左眼泪液引流正面示意。${caption}。`}>
      <ellipse className="tear-sclera" cx={179} cy={Y} rx={67} ry={27}/>
      <path className="tear-cornea" d={`M${X1-22} ${Y-20} Q${X1+6} ${Y} ${X1-22} ${Y+20}`}/>
      <path className="tear-lid" d={`M${X0-4} ${Y-26} Q${(X0+X1)/2} ${Y-36} ${X1+22} ${Y-23}`}/>
      {/* Lacrimal gland and its ducts. */}
      <path className="tear-gland" d={`M${X1+10} 21 q15 -6 21 4 q5 10 -8 14 q-13 4 -17 -6 q-2 -8 4 -12Z`}/>
      <path className="tear-duct-line" d={`M${X1+14} 36 L${X1-4} ${Y-19} M${X1+20} 39 L${X1+4} ${Y-17}`}/>
      {/* The resting film, then the advancing front. */}
      <path className="tear-film" d={`M${X1-2} ${Y-21} Q${(X0+X1)/2} ${Y-29} ${X0} ${Y-6}`}/>
      {frame.flow>0&&<path className="tear-front" data-front d={`M${X1-2} ${Y-21} Q${(X1+front)/2} ${Y-29} ${front} ${Y-21+19*Math.pow((X1-front)/(X1-X0),2)}`}/>}
      {Array.from({length:6},(_,i)=>{const s=i/5,x=fx(s);return <circle key={i} className="tear-bead" data-bead={i} cx={x} cy={Y-21+19*Math.pow((X1-x)/(X1-X0),2)} r="1.9"/>;})}
      {/* Punctum, canaliculus and sac at the medial canthus. */}
      <circle className="tear-punctum" cx={X0} cy={Y-1} r="2.6"/>
      <path className="tear-canaliculus" d={`M${X0} ${Y-1} L${X0-9} ${Y+4} L${X0-11} ${Y+9}`}/>
      <circle className="tear-sac" data-sac-bulge cx={X0-11} cy={Y+14} r={3.2+4.2*frame.sac}/>
      {/* Nasolacrimal duct to the inferior meatus. */}
      <path className="tear-nasolacrimal" d={`M${X0-11} ${Y+19} L${X0-15} ${ductBottom}`}/>
      {frame.duct>0&&<circle className="tear-duct-drop" data-duct-drop cx={X0-11-4*frame.duct} cy={ductY} r="2.2"/>}
      <path className="tear-concha" d={`M${X0-25} ${ductBottom} q9 -6 18 -2 q4 6 -5 8 q-11 2 -13 -6Z`}/>
      {frame.dust!==null&&frame.dustVisible&&<circle className="tear-dust" data-dust-grain cx={fx(frame.dust)} cy={Y-19+19*Math.pow((X1-fx(frame.dust))/(X1-X0),2)} r="2.4"/>}
      <text x={X1+6} y="13" textAnchor="end">泪腺</text>
      <text x={X0-13} y="110" textAnchor="start">鼻腔</text>
      <text x={X1-4} y={Y+38} textAnchor="end">角膜</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function LacrimalHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=tearFrame(props.play.at),started=props.play.started;
  return <MechanismPanel {...props} prefix="tear" number="二十四" name="泪液引流" region="泪液引流原位演示"
    end={TEAR_END} stages={tearStages} current={frame.ended?null:frame.phase}
    heading={!started?'眼泪流到哪里去了？':frame.ended?'泪液沿鼻泪管进入鼻腔，眼表恢复清亮':frame.stage.title}
    copy={!started?'点左眼上方的泪腺开始。看泪液铺在眼表、带着灰尘汇向内眼角，再经泪点、泪小管、泪囊和鼻泪管流进鼻腔。':frame.stage.text}
    note="泪液、灰尘与引流路径为放大示意；泪腺、角膜、泪小管、泪囊、鼻泪管与下鼻甲为原图谱" source={TEAR_SOURCE} sourceLabel="教材 §14.1">
    <TearInset frame={frame}/>
  </MechanismPanel>;
}

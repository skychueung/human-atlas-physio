import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {SPERM_END, SPERM_SOURCE, spermFrame, spermStages, type SpermFrame} from './spermTransport';
import './spermTransport.css';

// Schematic of the male tract on one side: the testis and epididymis below, the deferent duct looping
// up and over the bladder, the seminal vesicle joining the ampulla, the prostate around the urethra,
// and the urethra running down to the external orifice.
function SpermInset({frame}:{frame:SpermFrame}) {
  const caption=frame.ended?'精液经尿道外口排出体外'
    :frame.expel>.01?'尿道把精液送向尿道外口'
    :frame.prostatic>.01?'前列腺液加入，精液经射精管进入尿道'
    :frame.vesicle>.01?'精囊液加入输精管壶腹'
    :frame.transport>.01?'输精管把精子送向壶腹'
    :frame.mature>.01?'精子在附睾内成熟'
    :frame.produce>.01?'睾丸产生精子'
    :'精子在附睾成熟，再沿输精管排出';
  const path='M104 124 C110 114 124 106 142 100 C160 94 184 86 194 70 C202 56 196 36 178 26 C162 18 146 24 142 38 C138 52 140 66 132 80 C127 90 134 98 144 104 C148 108 150 112 150 121 C150 131 149 138 152 146 C154 152 153 157 153 160';
  return <figure className="mechanism-inset sperm-inset" data-phase={frame.phase}
    data-produce={frame.produce.toFixed(3)} data-mature={frame.mature.toFixed(3)} data-transport={frame.transport.toFixed(3)}
    data-route={frame.route.toFixed(3)} data-vesicle={frame.vesicle.toFixed(3)} data-prostatic={frame.prostatic.toFixed(3)} data-trace={frame.trace.toFixed(3)}>
    <svg viewBox="0 0 300 176" role="img" aria-label={`精子成熟与输送示意。${caption}。`}>
      {/* The bladder as a positional landmark for the duct's loop. */}
      <path className="sperm-bladder" d="M124 56 Q122 34 146 28 Q172 24 178 44 Q182 64 164 72 Q138 78 126 66 Z"/>
      {/* The testis and epididymis. */}
      <ellipse className="sperm-testis" cx="96" cy="140" rx="16" ry="21"/>
      <path className="sperm-epididymis" d="M110 122 Q118 134 114 152 Q112 158 104 159"/>
      {/* The deferent duct across the cord and around the bladder, and the urethra. */}
      <path className="sperm-duct" d="M104 126 Q112 116 126 108 Q144 100 160 94 Q182 88 194 72 Q202 60 198 46 Q190 30 170 24 Q152 20 144 30 Q138 40 144 52 Q150 62 140 74 Q130 86 132 94 Q134 100 142 104"/>
      <path className="sperm-urethra" d="M150 121 Q147 132 151 142 Q155 152 153 160"/>
      {/* The seminal vesicle, joining from the lateral side. */}
      <ellipse className="sperm-vesicle" cx="166" cy="99" rx="19" ry="6" transform="rotate(-20 166 99)"/>
      <path className="sperm-vesicle-duct" d="M184 98 L168 101 L150 104"/>
      {/* The prostate around the prostatic urethra. */}
      <ellipse className="sperm-prostate" cx="150" cy="116" rx="15" ry="11"/>
      {/* The advancing front along the route. */}
      {frame.route>.01&&<path className="sperm-front" data-front pathLength="1" d={path} strokeDasharray={`${frame.route} 1`}/>}
      {/* The seminal vesicle inflow. */}
      {frame.vesicle>.01&&<path className="sperm-vesicle-front" pathLength="1" d="M184 98 L168 101 L150 104"
        strokeDasharray={`${frame.vesicle} 1`}/>}
      {/* The prostatic secretion inside the gland. */}
      <g opacity={frame.prostatic}>
        {[[144,112],[150,110],[156,114],[148,118],[154,118],[146,108],[152,114],[158,109]].map(([x,y],i)=>
          <circle key={i} className="sperm-gland" cx={x} cy={y} r={1.3+0.8*Math.abs(Math.sin(frame.at*2.8+i))}/>)}
      </g>
      {/* Sperm leaving the testis wall. */}
      <g className="sperm-drops" opacity={frame.produce>0&&frame.produce<1?1:0}>
        {[[88,148],[96,152],[102,144],[92,140]].map(([x,y],i)=>
          <circle key={i} cx={x+(104-x)*frame.produce} cy={y+(124-y)*frame.produce} r="2"/>)}
      </g>
      <text x="150" y="52" textAnchor="middle" className="sperm-bladder-label">膀胱</text>
      <text x="74" y="170" textAnchor="middle">睾丸</text>
      <text x="116" y="170" textAnchor="middle">附睾</text>
      <text x="200" y="34" textAnchor="middle">输精管</text>
      <text x="198" y="82" textAnchor="start">精囊</text>
      <text x="182" y="132" textAnchor="start">前列腺</text>
      <text x="176" y="156" textAnchor="start">尿道</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function SpermHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=spermFrame(props.play.at),started=props.play.started;
  return <MechanismPanel {...props} prefix="sperm" number="二十九" name="精子成熟与输送" region="精子成熟与输送原位演示"
    end={SPERM_END} stages={spermStages} current={frame.ended?null:frame.phase}
    heading={!started?'精子在哪里成熟，又怎样离开身体？':frame.ended?'精液经尿道外口排出体外':frame.stage.title}
    copy={!started?'点睾丸开始。看精子在附睾内成熟，沿输精管上行，精囊和前列腺加入液体，最后经尿道排出。':frame.stage.text}
    note="输送前缘、精囊汇入与腺体点为放大示意；睾丸、附睾、输精管、精囊、前列腺与尿道为原图谱" source={SPERM_SOURCE} sourceLabel="教材 §27.1">
    <SpermInset frame={frame}/>
  </MechanismPanel>;
}
import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {PORTAL_END, PORTAL_SOURCE, portalFrame, portalStages, type PortalFrame} from './portalCirculation';
import './portalCirculation.css';

// Frontal schematic of the hepatic portal system: the coiled ileum at the lower left, the ileal
// vein rising into the superior mesenteric vein, the splenic vein coming in from the spleen on the
// right, the short portal vein at the porta hepatis, the right branch inside the liver, and the
// right hepatic vein leaving for the inferior vena cava.
function PortalInset({frame}:{frame:PortalFrame}) {
  const caption=frame.ended?'处理后的血经肝静脉进入下腔静脉'
    :frame.drain>.01?'肝静脉把血送回下腔静脉'
    :frame.process>.01?'肝窦里的肝细胞处理吸收来的物质'
    :frame.portal>.01?'门静脉在肝门分为左右支'
    :frame.join>.01?'脾静脉汇入，门静脉形成'
    :frame.collect>.01?'回肠静脉汇入肠系膜上静脉'
    :frame.enter>.01?'回肠把吸收的物质送进肠壁静脉'
    :'吸收的营养先走门静脉，而不是直接回心';
  // The route as one polyline: ileal wall → ileal vein → superior mesenteric vein → portal vein →
  // right branch → sinusoids → right hepatic vein → inferior vena cava.
  const path='M76 134 L90 124 L98 112 L110 102 L120 96 L126 84 L140 70 L148 62 L166 54 L182 48 L196 44 L206 40 L218 38 L232 36 L250 34';
  const filled=frame.route;
  return <figure className="mechanism-inset portal-inset" data-phase={frame.phase}
    data-enter={frame.enter.toFixed(3)} data-join={frame.join.toFixed(3)} data-route={frame.route.toFixed(3)}
    data-splenic={frame.splenic.toFixed(3)} data-sinus={frame.sinus.toFixed(3)} data-trace={frame.trace.toFixed(3)}>
    <svg viewBox="0 0 300 176" role="img" aria-label={`肝门静脉循环示意。${caption}。`}>
      {/* Liver, spleen and the inferior vena cava as the fixed landmarks. */}
      <path className="portal-liver" d="M100 64 Q94 32 124 18 Q162 4 204 12 Q238 18 244 42 Q248 62 226 72 Q186 82 146 78 Q112 74 100 64 Z"/>
      <path className="portal-ivc" d="M252 148 L252 20"/>
      {/* The ileum as a coil at the lower left. */}
      <path className="portal-gut" d="M28 138 Q40 120 54 132 Q66 142 76 130 Q86 118 100 128 Q112 138 122 128"/>
      <path className="portal-gut portal-gut-inner" d="M36 152 Q50 138 64 150 Q78 160 92 148 Q104 138 116 146"/>
      <ellipse className="portal-spleen" cx="276" cy="112" rx="20" ry="15"/>
      {/* The veins of the portal system. */}
      <path className="portal-vein" d="M76 132 L90 122 L98 110 L112 100 L120 96"/>
      <path className="portal-vein" d="M120 96 L126 82 L140 68 L148 60"/>
      <path className="portal-vein" d="M148 60 L168 52 L184 46"/>
      <path className="portal-vein" d="M184 46 L200 42 L214 40 L232 38 L250 34"/>
      <path className="portal-vein portal-splenic" d="M268 106 L232 108 L196 108 L160 104 L120 96"/>
      {/* The advancing front along the route. */}
      {filled>.01&&<path className="portal-front" data-front pathLength="1" d={path} strokeDasharray={`${filled} 1`}/>}
      {/* The splenic inflow, running in from the spleen to the confluence. */}
      {frame.splenic>.01&&<path className="portal-splenic-front" pathLength="1" d="M268 106 L232 108 L196 108 L160 104 L120 96"
        strokeDasharray={`${frame.splenic} 1`}/>}
      {/* Sinusoid exchange inside the right lobe. */}
      <g opacity={frame.sinus}>
        {[[190,52],[198,48],[206,52],[196,58],[204,44],[212,48],[188,44],[214,54]].map(([x,y],i)=>
          <circle key={i} className="portal-sinus" cx={x} cy={y} r={1.6+0.9*Math.abs(Math.sin(frame.at*2.6+i))}/>)}
      </g>
      {/* Nutrient droplets leaving the ileal wall. */}
      <g className="portal-drops" opacity={frame.enter>0&&frame.enter<1?1:0}>
        {[[70,140],[74,146],[80,138],[84,144]].map(([x,y],i)=>
          <circle key={i} cx={x+9*frame.enter} cy={y-9*frame.enter} r="2"/>)}
      </g>
      <text x="24" y="170" textAnchor="start">回肠</text>
      <text x="86" y="126" textAnchor="end">肠系膜上静脉</text>
      <text x="176" y="122" textAnchor="middle">脾静脉</text>
      <text x="104" y="94" textAnchor="end">门静脉</text>
      <text x="150" y="10" textAnchor="middle">肝</text>
      <text x="256" y="164" textAnchor="start">下腔静脉</text>
      <text x="272" y="136" textAnchor="middle">脾</text>
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}
export default function PortalHUD(props:PlaybackActions & {exit:()=>void}) {
  const frame=portalFrame(props.play.at),started=props.play.started;
  return <MechanismPanel {...props} prefix="portal" number="二十八" name="门静脉循环" region="门静脉循环原位演示"
    end={PORTAL_END} stages={portalStages} current={frame.ended?null:frame.phase}
    heading={!started?'吸收的营养为什么先到肝？':frame.ended?'处理后的血经肝静脉进入下腔静脉':frame.stage.title}
    copy={!started?'点回肠开始。看吸收的营养进入肠壁静脉，沿肠系膜上静脉上行，与脾静脉汇成门静脉，在肝内被处理，再经肝静脉回到下腔静脉。':frame.stage.text}
    note="血流前缘、脾静脉汇入与肝窦交换点为放大示意；回肠、肠系膜上静脉、脾静脉、门静脉、肝、脾与下腔静脉为原图谱" source={PORTAL_SOURCE} sourceLabel="教材 §20.5">
    <PortalInset frame={frame}/>
  </MechanismPanel>;
}

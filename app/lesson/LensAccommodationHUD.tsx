import MechanismPanel from './MechanismPanel';
import type {PlaybackActions} from './StagePlayback';
import {accommodationFrame, LENS_END, LENS_SOURCE, lensStages, type AccommodationFrame} from './lensAccommodation';
import './lensAccommodation.css';

function OpticalSection({f}: {f: AccommodationFrame}) {
  const lensX = 137, retinaX = 282, frontX = 16, axis = 53, rim = 17;
  const halfHeight = 24 * (1 - .12 * f.shape), halfWidth = 8 * (1 + (1 / (.88 * .88) - 1) * f.shape);
  const crownRadius = 40 - 8.8 * f.shape;
  const captions = ['远物的两条代表光线落在同一点', '近物刚移入，视网膜上的落点分开', '睫状冠内移，悬韧带牵拉减弱', '晶状体变凸，视网膜上的落点靠近', '近物保持原位，两条光线重新会聚'];
  return <figure className="mechanism-inset lens-inset" data-phase={f.phase}>
    <svg viewBox="0 0 310 112" role="img" aria-label={`左眼光学纵剖示意。${captions[f.phase]}。`}>
      <path className="lens-retina" data-retina="plane" d={`M${retinaX} 20V85`}/>
      <path className="lens-capsule" data-lens="capsule" d={`M${lensX} ${axis-halfHeight} Q${lensX-2*halfWidth} ${axis} ${lensX} ${axis+halfHeight} Q${lensX+2*halfWidth} ${axis} ${lensX} ${axis-halfHeight}Z`}/>
      {[-1, 1].map(sign => {
        const h = sign * rim, incomingY = axis + h * (1 - .55 * f.near * (lensX-frontX)/(retinaX-lensX));
        const rimY = axis + h, endY = axis + h * f.spread;
        const outer = axis + sign * crownRadius, inner = axis + sign * halfHeight;
        const arrowX = 68, arrowY = incomingY + (rimY - incomingY) * (arrowX-frontX)/(lensX-frontX);
        return <g key={sign}>
          <path className="lens-crown" data-crown={sign} d={`M${lensX-11} ${outer}h22`}/>
          <path className="lens-zonule" data-zonule={sign} d={[-1,1].map(side => `M${lensX+side*8} ${outer} Q${lensX+side*(5+4*f.shape)} ${(outer+inner)/2} ${lensX+side*.8} ${inner}`).join(' ')}/>
          <polyline className="lens-ray" data-ray={sign} points={`${frontX},${incomingY} ${lensX},${rimY} ${retinaX},${endY}`}/>
          <path className="lens-ray" d={`M${arrowX-4} ${arrowY-2.6}l4 2.6-4 2.6`}/>
          {(sign < 0 || f.spread > .001) && <circle className="lens-spot" data-spot="retina" cx={retinaX} cy={endY} r="3"/>}
          <circle className="lens-pole" data-pole={sign} cx={lensX+sign*halfWidth} cy={axis} r="2.3"/>
        </g>;
      })}
      <text x="9" y="106">{f.near === 0 ? '远物' : f.near === 1 ? '近物' : '物点移近'}</text>
      <text x={lensX} y="106" textAnchor="middle">晶状体</text><text x={retinaX} y="106" textAnchor="middle">视网膜</text>
    </svg><figcaption>{captions[f.phase]}</figcaption>
  </figure>;
}
export default function LensAccommodationHUD(props: PlaybackActions & {exit: () => void}) {
  const f = accommodationFrame(props.play.at);
  return <MechanismPanel {...props} prefix="lens" number="十二" name="近物调节" region="晶状体近物调节原位演示" end={LENS_END} stages={lensStages} current={f.ended ? null : f.phase}
    heading={!props.play.started ? '看近物时，晶状体怎样对焦？' : f.ended ? '近物已在视网膜上重新对焦' : f.stage.title}
    copy={!props.play.started ? '点人体上的左晶状体开始。跟随同一物点从远到近，观察晶状体两极的蓝点和视网膜上的光线落点。' : f.stage.text}
    note="简化眼光路，形变与时间为示意" source={LENS_SOURCE} sourceLabel="教材图 14.8–9"><OpticalSection f={f}/></MechanismPanel>;
}

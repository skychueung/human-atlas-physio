import * as T from 'three';
import type { Atlas } from '../anatomy';
import type { FlowPlay } from './bodyFlow';
import { circulation as a, pulmonaryLandmarks } from './oxygenAnatomy';
import { oxygenFrame, type LungSide } from './oxygenTimeline';

// A continuous teaching lumen through atlas landmarks, not a segmentation of
// capillaries. The muscle fibre is an oxygen destination, NEVER a cell waypoint.
export function oxygenRoute(atlas: Atlas, bounds: T.Box3[], side: LungSide) {
  const byId = new Map(atlas.parts.map((part, i) => [part.id, bounds[i]]));
  const point = (id: string, x = .5, y = .5, z = .5) => {
    const box = byId.get(id);
    if (!box) throw new Error(`Oxygen lesson: missing atlas landmark ${id}`);
    return box.min.clone().add(box.getSize(new T.Vector3()).multiply(new T.Vector3(x, y, z)));
  };
  const p = pulmonaryLandmarks[side], lateral = side === 'right' ? .12 : .88;
  const lungIn = point(p.segmentArtery, lateral, .58), lungOut = point(p.segmentVein, lateral, .48);
  const lung = lungIn.clone().lerp(lungOut, .5);
  lung.x += side === 'right' ? -.009 : .009;
  const air = lung.clone().add(new T.Vector3(side === 'right' ? -.045 : .045, .035, .008));
  const muscleIn = point(a.muscle, .91, .58, .62), muscleOut = point(a.muscle, .96, .52, .57);
  const capillary = muscleIn.clone().lerp(muscleOut, .5);
  const fibre = point(a.muscle, .23, .54, .55);
  const lv = point(a.lv), curve = (...pts: T.Vector3[]) => new T.CatmullRomCurve3(pts, false, 'centripetal');
  const curves = [
    curve(point(a.rv), point(a.trunk), point(p.artery), point(p.segmentArtery), lungIn),
    curve(lungIn, lung, lungOut),
    curve(lungOut, point(p.segmentVein), point(p.vein), point(a.la), lv),
    curve(lv, point(a.ascending), point(a.arch, .6, .88), point(a.descending, .63, .76), point(a.abdominal),
      point(a.iliacA), point(a.externalA), point(a.femoralA, .57, .92), point(a.circumflex), point(a.muscleBranch, .6, .62), muscleIn),
    curve(muscleIn, capillary, muscleOut),
    curve(muscleOut, point(a.deepV, .24, .36), point(a.femoralV, .59, .90), point(a.externalV), point(a.iliacV),
      point(a.lowerCava), point(a.upperCava), point(a.ra)),
  ];
  return { curves, lung, air, capillary, fibre };
}

const ink = (color: number, opacity = 1) => new T.MeshBasicMaterial({ color, opacity, transparent: opacity < 1,
  depthTest: false, depthWrite: false, toneMapped: false });

export function createOxygenFlow(scene: T.Scene, atlas: Atlas, bounds: T.Box3[]) {
  const root = new T.Group(); root.name = 'Oxygen transport'; root.visible = false; scene.add(root);
  const cell = new T.Group(); cell.name = 'R1'; cell.renderOrder = 43; root.add(cell);
  // Biconcave disc + retained bound oxygen: one object for the whole trip, including replay.
  const profile = [[0,-.16],[.38,-.23],[.72,-.35],[.92,-.26],[1,0],[.92,.26],[.72,.35],[.38,.23],[0,.16]];
  const disc = new T.Mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r*.014, y*.014)), 28),
    new T.MeshPhongMaterial({color:0xe34948,specular:0x653225,shininess:22,side:T.DoubleSide,depthTest:false,depthWrite:false,toneMapped:false}));
  disc.rotation.x = Math.PI*.35; disc.renderOrder=43; cell.add(disc);
  const gasGeometry = new T.SphereGeometry(.0032,10,8), gasMaterial = ink(0x2a78d6);
  const pair = (parent: T.Object3D, size: number) => { const group=new T.Group(); parent.add(group); group.scale.setScalar(size);
    for (const dx of [-.0028,.0028]) { const bead=new T.Mesh(gasGeometry,gasMaterial); bead.position.x=dx; bead.renderOrder=45; group.add(bead); } return group; };
  const retained = pair(cell,.84); retained.position.set(-.003,-.002,.012);
  const cargo = pair(cell,1); cargo.position.set(.004,.004,.012);
  const free = pair(root,1.45);
  const paths = new Map<LungSide, ReturnType<typeof build>>();
  function build(side: LungSide) {
    const route=oxygenRoute(atlas,bounds,side), group=new T.Group(); group.visible=false; root.add(group);
    const guide=ink(0x436e77,.42), wall=ink(0x61909c,.25);
    const sleeves=route.curves.map((curve,i)=>{const n=i===3||i===5?88:32;
      const line=new T.Mesh(new T.TubeGeometry(curve,n,.00155,6,false),guide);line.renderOrder=34;group.add(line);
      // The active segment alone gets a transparent, deliberately enlarged lumen.
      const sleeve=new T.Mesh(new T.TubeGeometry(curve,n,.018,12,false),wall);sleeve.renderOrder=33;group.add(sleeve);return sleeve;});
    return { ...route, group, sleeves };
  }
  let previous: ReturnType<typeof build> | undefined;
  const hide=()=>{root.visible=false;};
  function update(play: FlowPlay, side: LungSide, camera: T.Camera) {
    let route=paths.get(side);if(!route){route=build(side);paths.set(side,route);}
    if(previous!==route){if(previous)previous.group.visible=false;previous=route;}
    root.visible=play.started;route.group.visible=true;
    const f=oxygenFrame(play.at), segment=route.curves[f.stage];
    segment.getPointAt(f.fraction,cell.position);cell.quaternion.copy(camera.quaternion);
    route.sleeves.forEach((s,i)=>s.visible=i===f.stage);
    cargo.visible=f.stage===2||f.stage===3;
    free.visible=f.stage===1||f.stage>=4;
    if(f.stage===1) free.position.lerpVectors(route.air, cell.position, f.uptake);
    else if(f.stage>=4) free.position.lerpVectors(cell.position, route.fibre, f.release);
    free.quaternion.copy(camera.quaternion);
    return { cell:cell.position, anchor:f.stage>=4?route.capillary:route.lung };
  }
  return { update, hide };
}

// Place the DOM magnifier in the same coordinate system as the actual orbiting
// camera. The connector terminates on the card edge, even when it is clamped.
export function positionOxygenOverlay(main: HTMLElement, host: HTMLElement, camera: T.Camera,
  world: {cell:T.Vector3;anchor:T.Vector3}, scratch:T.Vector3) {
  const w=host.clientWidth, h=host.clientHeight;
  const screen=(point:T.Vector3)=>{scratch.copy(point).project(camera);return {x:(scratch.x+1)*w/2, y:(1-scratch.y)*h/2};};
  const cell=screen(world.cell), a=screen(world.anchor);
  const set=(key:string,n:number,unit='px')=>main.style.setProperty('--o2-'+key,n.toFixed(2)+unit);
  set('cell-x',cell.x);set('cell-y',cell.y);set('anchor-x',a.x);set('anchor-y',a.y);
  const lens=main.querySelector<HTMLElement>('.oxygen-lens');if(!lens)return;
  const narrow = w < 700;
  const pad = 8, gap = narrow ? 17 : 44;
  const lw = lens.offsetWidth, lh = lens.offsetHeight;
  const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));
  const panel = narrow ? main.querySelector<HTMLElement>('.oxygen-panel') : null;
  const bottom = panel?.offsetTop ?? h;
  const rightEdge = w - lw - pad;
  const preferredLeft = narrow ? rightEdge : Math.max(a.x + gap, w * .605);
  const fitsOnLeft = a.x - gap - lw >= pad;
  const left = clamp(a.x + gap > rightEdge && fitsOnLeft ? a.x - gap - lw : preferredLeft, pad, rightEdge);
  let preferredTop = a.y - lh * .38;
  if (narrow && a.x >= left - 35 && a.x <= left + lw + 12) {
    const below = a.y + 32;
    preferredTop = below + lh + pad <= bottom ? below : a.y - lh - 32;
  }
  const top = clamp(preferredTop, pad, bottom - lh - pad);
  set('lens-x',left);set('lens-y',top);
  const dx=clamp(a.x,left,left+lw)-a.x, dy=clamp(a.y,top,top+lh)-a.y;
  set('lead',Math.hypot(dx,dy));set('angle',Math.atan2(dy,dx),'rad');
}

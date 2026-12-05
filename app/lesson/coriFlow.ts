import * as T from 'three';
import type { Atlas } from '../anatomy';
import { carbonPositions, coriFrame, coriRoutes } from './cori';
import type { FlowPlay } from './bodyFlow';

export function createCoriFlow(scene: T.Scene, atlas: Atlas, bounds: T.Box3[]) {
  const boxes = new Map(atlas.parts.map((p,i) => [p.id,bounds[i]]));
  const curve = (ids: string[]) => new T.CatmullRomCurve3(ids.map(id => {
    const b = boxes.get(id);
    if (!b) throw new Error(`Missing Cori cycle atlas landmark: ${id}`);
    return b.getCenter(new T.Vector3());
  }), false, 'centripetal');
  const outward = curve(coriRoutes.toLiver), inward = curve(coriRoutes.toMuscle);
  const root = new T.Group(); root.visible = false; scene.add(root);
  const vesselInk = new T.MeshBasicMaterial({color:0x426c68,transparent:true,opacity:.65,depthTest:false,depthWrite:false});
  const paths = [outward,inward].map(path => {
    const tube = new T.Mesh(new T.TubeGeometry(path,150,.002,6,false),vesselInk);
    root.add(tube); tube.renderOrder=34; return tube;
  });
  const packet = new T.Group(); root.add(packet);
  const geometry = new T.SphereGeometry(.0036,12,8);
  const ink = new T.MeshBasicMaterial({color:0x0b5149,depthTest:false,depthWrite:false,toneMapped:false});
  const atoms = Array.from({length:6},()=>{
    const mesh = new T.Mesh(geometry,ink); mesh.renderOrder=43; packet.add(mesh); return mesh;
  });
  const proj = new T.Vector3();
  function update(play: FlowPlay, camera: T.Camera, main: HTMLElement, host: HTMLElement) {
    root.visible=play.started;
    if (!play.started) return;
    const f = coriFrame(play.at);
    paths[0].visible=f.i===1; paths[1].visible=f.i===4;
    if (f.i===0) packet.position.copy(outward.points[0]);
    else if (f.i===1) outward.getPointAt(f.fraction,packet.position);
    else if (f.i<=3) packet.position.copy(inward.points[0]);
    else if (f.i===4) inward.getPointAt(f.fraction,packet.position);
    else packet.position.copy(outward.points[0]);
    packet.quaternion.copy(camera.quaternion);
    carbonPositions(f.fold).forEach(([x,y],i)=>atoms[i].position.set(x*.00073,-y*.00073,0));
    proj.copy(packet.position).project(camera);
    main.style.setProperty('--cori-x',`${(proj.x+1)*host.clientWidth/2}px`);
    main.style.setProperty('--cori-y',`${(1-proj.y)*host.clientHeight/2}px`);
  }
  return {update, hide:()=>{root.visible=false;}};
}

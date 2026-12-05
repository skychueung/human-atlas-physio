import * as T from 'three';
import { bileRoute, pancreaticRoute, type BileFrame } from './bile';

export function createBileFlow(scene:T.Scene) {
  const group = new T.Group();
  group.visible = false;
  scene.add(group);
  const route = (points: typeof bileRoute) => new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  const bile = route(bileRoute), pancreas = route(pancreaticRoute);
  // Draw the flow after the translucent skin so the markers keep their legend colors.
  const overlay = {transparent:true, depthTest:false, depthWrite:false, toneMapped:false};
  const bileInk = new T.MeshBasicMaterial({color:0x67500f, ...overlay});
  const pancreaticInk = new T.MeshBasicMaterial({color:0x544578, ...overlay});
  const path = new T.Line(new T.BufferGeometry().setFromPoints(bile.getPoints(80)),
    new T.LineDashedMaterial({color:0x67500f, dashSize:.003, gapSize:.002, ...overlay}));
  path.computeLineDistances();
  const duct = new T.Mesh(new T.TubeGeometry(pancreas,70,.00065,6,false),pancreaticInk);
  const bileDrop = new T.Mesh(new T.SphereGeometry(.0033,16,12),bileInk);
  const juiceDrop = new T.Mesh(new T.OctahedronGeometry(.0046),pancreaticInk);
  const delivery = new T.Group();
  delivery.add(path,duct,bileDrop,juiceDrop);
  path.renderOrder=40; duct.renderOrder=40; bileDrop.renderOrder=42; juiceDrop.renderOrder=42;
  const focusInk = new T.MeshBasicMaterial({color:0x19574a, side:T.DoubleSide, ...overlay});
  const focus = new T.Mesh(new T.RingGeometry(.0056,.0069,36),focusInk);
  focus.position.copy(bile.points[bile.points.length-1]);
  focus.renderOrder=41;
  group.add(delivery,focus);
  return {
    update(frame:BileFrame, camera:T.Camera) {
      group.visible=true;
      delivery.visible=frame.i===1;
      if (delivery.visible) {
        bile.getPointAt(frame.delivery,bileDrop.position);
        pancreas.getPointAt(frame.delivery,juiceDrop.position);
        juiceDrop.quaternion.copy(camera.quaternion);
      }
      focus.quaternion.copy(camera.quaternion);
    },
    hide() { group.visible=false; },
    // The shared scene disposes meshes on teardown. The dashed route is a Line.
    dispose() { path.geometry.dispose(); path.material.dispose(); },
  };
}

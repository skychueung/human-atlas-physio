import * as T from 'three';
import {lensCenter, nearEyePoint, poles, retinalZ, type AccommodationFrame, type EyePart} from './lensAccommodation';

type EyeGeometry = Record<EyePart, T.BufferGeometry>;

function morphableSurface(source: T.BufferGeometry) {
  const geometry = source.clone();
  const original = source.getAttribute('position');
  const nearPositions = new T.Float32BufferAttribute(new Float32Array(original.count * 3), 3);
  for (let i = 0; i < original.count; i++) {
    nearPositions.setXYZ(i, ...nearEyePoint(original.getX(i), original.getY(i), original.getZ(i)));
  }
  const near = new T.BufferGeometry();
  near.setAttribute('position', nearPositions);
  near.setIndex(source.getIndex());
  near.computeVertexNormals();
  geometry.morphAttributes.position = [nearPositions];
  geometry.morphAttributes.normal = [near.getAttribute('normal')];
  geometry.computeBoundingSphere();
  near.dispose();
  return geometry;
}

export function createAccommodationFlow(scene: T.Scene, sources: EyeGeometry) {
  const root = new T.Group(), optics = new T.Group();
  root.visible = false;
  root.name = 'left-eye-accommodation';
  scene.add(root);
  root.add(optics);
  const tissue = (color: number, opacity = 1) => new T.MeshStandardMaterial({color, opacity, transparent: true, depthWrite: false, depthTest: false, roughness: .48, side: T.DoubleSide});
  const solid = (color: number) => new T.MeshBasicMaterial({color, toneMapped: false, transparent: true, depthTest: false, depthWrite: false});
  function surface(part: EyePart, color: number, order: number, opacity = 1) {
    const mesh = new T.Mesh(part === 'retina' ? sources.retina : morphableSurface(sources[part]), tissue(color, opacity));
    mesh.name = 'accommodation-' + part;
    mesh.renderOrder = order;
    root.add(mesh);
    return mesh;
  }
  const retina = surface('retina', 0xd49c77, 20, .32);
  const moving = [surface('corona', 0x809d88, 21), surface('zonule', 0xc6bfa1, 22, .85), surface('lens', 0x82b9cf, 23)];
  const lightInk = solid(0xb0783f), spotInk = solid(0xa34812), poleInk = solid(0x006293);
  const lineGeometry = new T.CylinderGeometry(.000105, .000105, 1, 8), dotGeometry = new T.SphereGeometry(1, 16, 12);
  function segment() {
    const mesh = new T.Mesh(lineGeometry, lightInk);
    mesh.renderOrder = 29; optics.add(mesh); return mesh;
  }
  function dot(material: T.Material, radius: number) {
    const mesh = new T.Mesh(dotGeometry, material);
    mesh.renderOrder = 32; mesh.scale.setScalar(radius); optics.add(mesh); return mesh;
  }
  const paths = [-1, 1].map(sign => ({sign, incoming: segment(), outgoing: segment(), spot: dot(spotInk, .00039)}));
  const poleDots = poles.map(z => ({z, nearZ: nearEyePoint(lensCenter[0], lensCenter[1], z)[2], mesh: dot(poleInk, .00032)}));
  const [cx, cy, cz] = lensCenter;
  const up = new T.Vector3(0, 1, 0), delta = new T.Vector3();
  const start = new T.Vector3(), bend = new T.Vector3(), aim = new T.Vector3(), ray = new T.Raycaster();
  function connect(mesh: T.Mesh, a: T.Vector3, b: T.Vector3) {
    delta.subVectors(b, a);
    mesh.position.copy(a).lerp(b, .5);
    mesh.scale.y = delta.length();
    mesh.quaternion.setFromUnitVectors(up, delta.normalize());
  }
  return {
    hide() { root.visible = false; },
    update(f: AccommodationFrame, started: boolean) {
      root.visible = true; optics.visible = started;
      for (const mesh of moving) mesh.morphTargetInfluences![0] = f.shape;
      if (!started) return;
      for (const {z, nearZ, mesh} of poleDots) mesh.position.set(cx, cy, T.MathUtils.lerp(z, nearZ, f.shape));
      // Reduced-eye rays bend at one principal plane and terminate on the actual inner retinal surface.
      const planeDistance = cz - retinalZ, front = .071, height = .00315;
      for (const {sign, incoming, outgoing, spot} of paths) {
        const rim = sign * height;
        start.set(cx, cy + rim * (1 - .55 * f.near * (front - cz) / planeDistance), front);
        bend.set(cx, cy + rim, cz);
        aim.set(cx, cy + rim * f.spread, retinalZ);
        connect(incoming, start, bend);
        ray.set(bend, delta.subVectors(aim, bend).normalize());
        const hit = ray.intersectObject(retina, false)[0];
        outgoing.visible = !!hit;
        spot.visible = !!hit && (sign < 0 || f.spread > .001);
        if (hit) { connect(outgoing, bend, hit.point); spot.position.copy(hit.point); }
      }
    },
    dispose() {
      root.removeFromParent();
      for (const mesh of moving) { mesh.geometry.dispose(); mesh.material.dispose(); }
      retina.material.dispose(); lineGeometry.dispose(); dotGeometry.dispose();
      lightInk.dispose(); spotInk.dispose(); poleInk.dispose();
    },
  };
}

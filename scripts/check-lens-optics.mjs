// Independent checks on the original atlas envelopes and the two representative paraxial rays.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {accommodationFrame, EYE_PARTS, lensCenter, lensView, LENS_END, nearEyePoint, poles, retinalZ} from '../app/lesson/lensAccommodation.ts';

const root = new URL('../public/', import.meta.url);
const atlas = JSON.parse(readFileSync(new URL('models/atlas.json', root)));
function mesh(id) {
  const part = atlas.parts.find(p => p.id === id);
  const bytes = readFileSync(new URL(atlas.chunks[part.chunk].url.slice(1), root));
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(bytes.buffer, bytes.byteOffset + part.positions, 3 * part.vertexCount), 3));
  geometry.setIndex(new T.BufferAttribute(new Uint32Array(bytes.buffer, bytes.byteOffset + part.indices, part.indexCount), 1));
  const result = new T.Mesh(geometry, new T.MeshBasicMaterial({side: T.DoubleSide}));
  result.name = id;
  return result;
}
const parts = Object.fromEntries(Object.entries(EYE_PARTS).map(([part, id]) => [part, mesh(id)]));
const [cx, cy, cz] = lensCenter, ray = new T.Raycaster();
ray.set(new T.Vector3(cx, cy, .072), new T.Vector3(0, 0, -1));
const surfaces = ray.intersectObject(parts.lens);
assert.equal(surfaces.length, 2);
assert.ok(surfaces.every((hit, i) => Math.abs(hit.point.z - poles[i]) < 1e-8));
assert.ok(Math.abs(ray.intersectObject(parts.retina)[0].point.z - retinalZ) < 1e-8);
for (const [width, height] of [[1280, 720], [375, 812]]) {
  const focus = lensView.focus, center = new T.Vector3(...focus.center);
  const reserve = width < 700 ? Math.min(focus.portraitReserve, height * .48) : 0;
  const side = reserve ? 0 : Math.min(394, width * .43) + 16;
  const distance = Math.max(focus.distance * height / (height - reserve), focus.width * height / Math.max(140, width - side - 32));
  const cam = new T.PerspectiveCamera(34, width / height, .005, 100);
  cam.setViewOffset(width, height, -side / 2, reserve / 2, width, height);
  cam.position.copy(center).addScaledVector(new T.Vector3(...focus.direction).normalize(), distance);
  cam.lookAt(center); cam.updateMatrixWorld();
  const p = new T.Vector3(...lensView.labels[0].anchor).project(cam);
  const x = Math.round((p.x + 1) * width / 2), y = Math.round((1 - p.y) * height / 2);
  ray.setFromCamera(new T.Vector2(2 * x / width - 1, 1 - 2 * y / height), cam);
  assert.equal(ray.intersectObjects(Object.values(parts))[0]?.object.name, EYE_PARTS.lens);
  console.log(`${width}x${height} lens surface hit at ${x},${y}`);
}
const sizes = {};
for (const [name, part] of Object.entries(parts).filter(([name]) => name !== 'retina')) {
  const positions = part.geometry.getAttribute('position'), far = new T.Box3(), near = new T.Box3();
  for (let i = 0; i < positions.count; i++) {
    const v = new T.Vector3().fromBufferAttribute(positions, i);
    far.expandByPoint(v); near.expandByPoint(new T.Vector3(...nearEyePoint(v.x, v.y, v.z)));
  }
  sizes[name] = [far.getSize(new T.Vector3()), near.getSize(new T.Vector3())];
}
const [farLens, nearLens] = sizes.lens, [farCorona, nearCorona] = sizes.corona;
assert.ok(nearLens.z > 1.25 * farLens.z && nearLens.y < .92 * farLens.y);
assert.ok(nearCorona.y - nearLens.y > 0 && nearCorona.y - nearLens.y < farCorona.y - farLens.y);
let maxSeparation = 0, previousSeparation = 0;
for (let tick = 0; tick <= LENS_END * 10; tick++) {
  const f = accommodationFrame(tick / 10);
  const hits = [-1, 1].map(sign => {
    const entry = new T.Vector3(cx, cy + sign * .00315, cz);
    const aim = new T.Vector3(cx, cy + sign * .00315 * f.spread, retinalZ);
    ray.set(entry, aim.sub(entry).normalize());
    const hit = ray.intersectObject(parts.retina)[0]; assert.ok(hit && hit.point.z < cz, `No retinal hit at ${f.at}`); return hit.point;
  });
  const distance = hits[0].distanceTo(hits[1]); maxSeparation = Math.max(maxSeparation, distance);
  if (f.at <= 5 || f.at >= 22) assert.ok(distance < 1e-7);
  if (f.at >= 8 && f.at <= 10) assert.ok(distance > .003);
  if (f.at >= 10) assert.ok(distance <= previousSeparation + 1e-9, 'Retinal separation increased during accommodation');
  previousSeparation = distance;
}
console.log(`All ${LENS_END * 10 + 1} ticks hit the inner retina; maximum two-ray separation ${maxSeparation.toFixed(6)} atlas units, final separation ${previousSeparation.toFixed(9)}. Lens and crown shapes verified.`);

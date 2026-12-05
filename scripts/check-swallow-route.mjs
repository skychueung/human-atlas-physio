// Offline check against the original surfaces. The browser check measures what the learner actually sees.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {ESOPHAGUS, STOMACH, SWALLOW_END, BOLUS_RADII, bolusAxis, GATE_Y, swallowFrame, lumen, gateX} from '../app/lesson/esophagealWave.ts';

const root = new URL('../public/', import.meta.url);
const atlas = JSON.parse(readFileSync(new URL('models/atlas.json', root), 'utf8'));
function atlasMesh(id) {
  const part = atlas.parts.find(p => p.id === id);
  assert.ok(part, `Missing mesh ${id}`);
  const bytes = readFileSync(new URL(atlas.chunks[part.chunk].url.slice(1), root));
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(bytes.buffer, bytes.byteOffset + part.positions, 3 * part.vertexCount), 3));
  geometry.setIndex(new T.BufferAttribute(new Uint32Array(bytes.buffer, bytes.byteOffset + part.indices, part.indexCount), 1));
  return new T.Mesh(geometry, new T.MeshBasicMaterial({side: T.DoubleSide}));
}
const esophagus = atlasMesh(ESOPHAGUS), stomach = atlasMesh(STOMACH);
const ray = new T.Raycaster(), direction = new T.Vector3(.94, .103, .253).normalize();
function inside(point, mesh) {
  ray.set(point, direction);
  let previous = -1, crossings = 0;
  for (const hit of ray.intersectObject(mesh)) {
    // A ray through a shared edge can intersect two triangles at the same distance.
    if (Math.abs(hit.distance - previous) > 1e-7) {
      previous = hit.distance;
      crossings++;
    }
  }
  return crossings % 2 === 1;
}
function ellipsoidOffsets(count) {
  const offsets = [new T.Vector3()];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - 2 * (i + .5) / count, r = Math.sqrt(1 - y * y), angle = i * goldenAngle;
    offsets.push(new T.Vector3(BOLUS_RADII[0] * r * Math.cos(angle), BOLUS_RADII[1] * y, BOLUS_RADII[2] * r * Math.sin(angle)));
  }
  for (let axis = 0; axis < 3; axis++) {
    for (const sign of [-1, 1]) offsets.push(new T.Vector3().setComponent(axis, sign * BOLUS_RADII[axis]));
  }
  return offsets;
}
const up = new T.Vector3(0, 1, 0), axis = new T.Vector3(), rotation = new T.Quaternion();
const center = new T.Vector3(), point = new T.Vector3();
function checkEnvelope(frame, offsets) {
  center.set(...frame.food);
  rotation.setFromUnitVectors(up, axis.set(...bolusAxis(frame.foodY)));
  for (const offset of offsets) {
    point.copy(offset).applyQuaternion(rotation).add(center);
    if (frame.at === 0) assert.ok(inside(point, esophagus), 'Starting bolus outside esophagus');
    else if (frame.at >= 27) assert.ok(inside(point, stomach) && !inside(point, esophagus), `Not wholly gastric at ${frame.at}`);
    else assert.ok(inside(point, esophagus) || inside(point, stomach), `Outside both organ envelopes at ${frame.at}: ${point.toArray()}`);
  }
}

const ticks = SWALLOW_END * 10 + 1, offsets = ellipsoidOffsets(72);
let previousY = Infinity, crossed = false;
for (let tick = 0; tick < ticks; tick++) {
  const frame = swallowFrame(tick / 10);
  assert.ok(frame.foodY <= previousY, 'Bolus reversed');
  previousY = frame.foodY;
  if (frame.wave) assert.ok(frame.waveY > frame.foodY && frame.waveY > GATE_Y, 'Wall wave overtook the bolus or entered the stomach');
  if (Math.abs(frame.foodY - GATE_Y) <= BOLUS_RADII[1]) {
    assert.equal(frame.open, 1, 'LES not relaxed during passage');
    assert.ok(lumen(gateX, frame) > 4.6, 'Cutaway narrower than the food during passage');
    crossed = true;
  }
  checkEnvelope(frame, offsets);
}
const end = swallowFrame(SWALLOW_END);
assert.ok(crossed && end.ended && end.open === 0 && !end.wave);

// Recheck the oblique junction, including the former 22.9-second failure, between the ordinary teaching ticks.
const junctionOffsets = ellipsoidOffsets(288);
let junctionSamples = 0;
for (let tick = 21 * 40; tick <= 24.5 * 40; tick++) {
  checkEnvelope(swallowFrame(tick / 40), junctionOffsets);
  junctionSamples += junctionOffsets.length;
}
console.log(`${ticks * offsets.length} sampled points at ${ticks} teaching ticks; ${junctionSamples} additional junction samples at 0.025-second intervals. Relaxed transit, gastric endpoint and restoration of LES tone verified.`);

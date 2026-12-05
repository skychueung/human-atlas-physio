import type { Atlas } from '../anatomy';
import type { LessonView } from './model';
import { OXYGEN_KEY, type LungSide } from './oxygenTimeline';

// BodyParts3D represents the lungs here by their bronchial trees and vessels,
// not two opaque lung shells. Do not turn every vessel in a lung concept into
// a lung hit target in the regular atlas.
export const lungConcepts = { right: 'FMA7309', left: 'FMA7310' } as const;
export const pulmonaryLandmarks = {
  right: { artery: 'FJ3019', segmentArtery: 'FJ2974', segmentVein: 'FJ3028', vein: 'FJ3020' },
  left:  { artery: 'FJ2924', segmentArtery: 'FJ2902', segmentVein: 'FJ2930', vein: 'FJ2925' },
} as const;
export const circulation = {
  rv: 'FJ2423', trunk: 'FJ2966', la: 'FJ2425', lv: 'FJ2422', ra: 'FJ2424',
  ascending: 'FJ3413', arch: 'FJ3411', descending: 'FJ3427', abdominal: 'FJ1932',
  iliacA: 'FJ3565', externalA: 'FJ3567', femoralA: 'FJ2143', circumflex: 'FJ2158', muscleBranch: 'FJ2057',
  muscle: 'FJ1442', deepV: 'FJ2135', femoralV: 'FJ2144', externalV: 'FJ3568', iliacV: 'FJ3566',
  lowerCava: 'FJ3659', upperCava: 'FJ3441',
} as const;

export function oxygenLungs(atlas: Atlas) {
  const parts = new Map(atlas.parts.map(p => [p.id, p]));
  const ids = (side: LungSide) => (atlas.concepts.find(c => c.id === lungConcepts[side])?.elements ?? [])
    .filter(id => parts.get(id)?.system === 'respiratory');
  const left = ids('left'), right = ids('right');
  const sideByPart = new Map<string, LungSide>();
  for (const id of left) sideByPart.set(id, 'left');
  for (const id of right) sideByPart.set(id, 'right');
  return { left, right, sideByPart };
}

export function oxygenView(lungs: ReturnType<typeof oxygenLungs>, side: LungSide): LessonView {
  const a = circulation;
  const labels = [
    { name: '左肺', ids: lungs.left }, { name: '右肺', ids: lungs.right },
    { name: '心脏', ids: [a.rv, a.la, a.lv, a.ra] }, { name: '右股外侧肌', ids: [a.muscle] },
  ];
  return { key: OXYGEN_KEY, close: false, lungSide: side, labels,
    state: { explode: 0, rotate: false, reset: 0, view: 'front', isolate: false, visible: ['integumentary'],
      selected: [...new Set([...lungs.left, ...lungs.right, ...Object.values(a), ...Object.values(pulmonaryLandmarks[side])])],
    },
  };
}

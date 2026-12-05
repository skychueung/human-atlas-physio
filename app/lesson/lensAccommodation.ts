import type {LessonView} from './model';

export const LENS_KEY = 426;
export const LENS_END = 28;
export const LENS_TITLE = '第十二课｜近物调节：晶状体怎样把近物重新对焦';
export const LENS_SOURCE = 'https://nba.uth.tmc.edu/neuroscience/m/s2/chapter14.html';
export const LEFT_LENS = 'FJ1305';
export const EYE_PARTS = {lens: LEFT_LENS, zonule: 'FJ1320', corona: 'FJ1287', retina: 'FJ1316'} as const;
export type EyePart = keyof typeof EYE_PARTS;
export type EyePoint = [number, number, number];
export const lensCenter: EyePoint = [.02964, 1.596, .059206254];
// Intersections of the central optical axis with the original lens and the inner retinal surface.
export const poles = [.061579025, .056833483] as const;
export const retinalZ = .041818968;
export const lensView: LessonView = {
  key: LENS_KEY, close: true,
  focus: {center: [.02964, 1.596, .0543], direction: [.93, .22, .55], distance: .107, width: .049, portraitReserve: 350, pinClass: 'lens-pin'},
  labels: [
    {name: '左晶状体', ids: [LEFT_LENS], startPart: LEFT_LENS, anchor: [.031984938, 1.592983301, .060640382], side: 'left'},
    {name: '睫状冠', ids: [EYE_PARTS.corona], anchor: [.03126578, 1.60388459, .06017148], side: 'left'},
    {name: '视网膜', ids: [EYE_PARTS.retina], anchor: [.02964, 1.591, .043261793], side: 'right'},
  ],
  state: {visible: ['integumentary'], selected: Object.values(EYE_PARTS), isolate: false, explode: 0, rotate: false, reset: 0, view: 'front'},
};
export const lensStages = [
  {at: 0, inspectAt: 2, short: '望远', title: '远处的一点清晰成像', text: '远处物点的光近似平行。睫状肌舒张，悬韧带张力较高，晶状体较扁。两条代表光线会聚在视网膜上。'},
  {at: 5, inspectAt: 9, short: '移近', title: '物点移近，入射光更发散', text: '保持光照，把物点移近。晶状体暂时保留望远时的形状，两条光线落在视网膜的不同位置，点像变模糊。'},
  {at: 10, inspectAt: 13, short: '收缩', title: '睫状肌收缩，悬韧带张力下降', text: '睫状肌收缩使睫状突向晶状体靠近。悬韧带两端仍相连，施加在晶状体囊上的牵拉减弱。'},
  {at: 15, inspectAt: 18, short: '变凸', title: '晶状体变厚，光线更快会聚', text: '外牵拉减弱后，晶状体在弹性作用下变凸，屈光力增加。对比两个蓝点间的厚度，再看视网膜上的落点间距。'},
  {at: 22, inspectAt: 25, short: '对焦', title: '近处的一点重新清晰', text: '近物的位置和入射光的发散程度保持稳定。较凸的晶状体使光线重新会聚到同一视网膜位置。'},
] as const;
function smooth(start: number, end: number, t: number) {
  const u = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return u * u * (3 - 2 * u);
}
export function accommodationFrame(time: number) {
  const at = Math.max(0, Math.min(LENS_END, time));
  const near = smooth(5, 8, at), shape = smooth(10, 22, at);
  const phase = lensStages.reduce((last, stage, i) => at >= stage.at ? i : last, 0);
  // Reduced eye: object vergence demand and the accommodative increase in power use the same scale.
  // With the retina one image distance away, this is the fractional ray height still left at it.
  return {at, phase, stage: lensStages[phase], near, shape, spread: .55 * (near - shape), ended: at === LENS_END};
}
export type AccommodationFrame = ReturnType<typeof accommodationFrame>;

// One continuous deformation at the lens equator, zonules and ciliary crown keeps their attachments together.
// The near shape is exaggerated for inspection. Dimensions and teaching time are illustrative.
export function nearEyePoint(x: number, y: number, z: number): EyePoint {
  const [cx, cy, cz] = lensCenter;
  const outer = smooth(.0053, .008, Math.hypot(x - cx, y - cy));
  const radiusScale = .88 - .1 * outer;
  const axialScale = 1 + (1 / (.88 * .88) - 1) * (1 - outer);
  return [cx + (x - cx) * radiusScale, cy + (y - cy) * radiusScale, cz + (z - cz) * axialScale];
}

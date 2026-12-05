import type { LessonView } from './model';
import { circulation as v, pulmonaryLandmarks } from './oxygenAnatomy';

export const CORI_KEY = 419;
export const CORI_END = 32;
export const CORI_TITLE = '第五课｜乳酸循环：从工作肌到肝';
export const CORI_SOURCE = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/24-2-carbohydrate-metabolism';

// Parenchyma only; touching a hepatic duct or a blood vessel isn't a liver hit.
export const CORI_LIVER = ['FJ2816','FJ2818','FJ2819','FJ2820','FJ2821','FJ2822','FJ2409','FJ2823','FJ2824'];
export const isCoriOrgan = (id: string) => id === v.muscle || CORI_LIVER.includes(id);
const lung = pulmonaryLandmarks.right;
const central = [v.ra, v.rv, v.trunk, lung.artery, lung.segmentArtery, lung.segmentVein, lung.vein,
  v.la, v.lv, v.ascending, v.arch, v.descending];
// One representative trip via the hepatic artery. Muscle venous blood does not
// drain into the hepatic portal vein. Both legs of this example pass through the heart and lungs.
export const coriRoutes = {
  toLiver: [v.muscle, v.deepV, v.femoralV, v.externalV, v.iliacV, v.lowerCava, v.upperCava, ...central,
    'FJ3421','FJ3078','FJ3081','FJ3075','FJ2821'],
  toMuscle: ['FJ2821','FJ2416',v.upperCava, ...central, v.abdominal,v.iliacA,v.externalA,v.femoralA,
    v.circumflex,v.muscleBranch,v.muscle],
};
export const coriView: LessonView = {
  key: CORI_KEY, close: false,
  labels: [{name:'右股外侧肌',ids:[v.muscle],startPart:v.muscle}, {name:'肝脏',ids:CORI_LIVER,startPart:'FJ2821'}],
  state: {selected:[...new Set([...CORI_LIVER,...coriRoutes.toLiver,...coriRoutes.toMuscle])],
    visible:['integumentary'], isolate:false, explode:0, rotate:false, reset:0, view:'front'},
};

export const coriStages = [
  {at:0, short:'肌内生成', site:'工作肌', title:'工作肌把丙酮酸还原为乳酸',
    text:'肌糖酵解产生丙酮酸。乳酸脱氢酶将部分丙酮酸还原为乳酸，同时使 NADH 再生为 NAD⁺，供糖酵解继续使用。'},
  {at:5, short:'乳酸入血', site:'肌肉 → 肝', title:'跟着两份三碳乳酸去肝',
    text:'部分乳酸由工作肌进入静脉血。图中这一支经心肺循环，再随动脉血到肝；并非从大腿直接汇入肝门静脉。'},
  {at:13, short:'肝内氧化', site:'肝细胞', title:'同一种酶，在肝内把乳酸氧化为丙酮酸',
    text:'肝细胞摄取乳酸。乳酸脱氢酶在这里催化相反方向：乳酸变回丙酮酸，NAD⁺ 被还原为 NADH。每份仍是三个碳。'},
  {at:17, short:'糖异生', site:'肝细胞', title:'肝消耗能量，重新合成葡萄糖',
    text:'两份三碳丙酮酸经多步糖异生，净生成一份六碳葡萄糖。肝需要消耗 ATP 和 GTP；这不是乳酸直接拼在一起。'},
  {at:23, short:'葡萄糖回供', site:'肝 → 肌肉', title:'回程运送的是葡萄糖，不是乳酸',
    text:'肝将新生葡萄糖释放入血，经肝静脉和心肺循环，再由体循环动脉送向工作肌。实心点仍表示这批碳。'},
  {at:30, short:'肌肉摄取', site:'工作肌', title:'肌肉从血液摄取葡萄糖',
    text:'回到肌肉的是可再利用的葡萄糖。这里只跟踪部分乳酸；乳酸也可被肌肉、心脏等组织氧化利用，并非都必须回肝。'},
] as const;

export function coriFrame(time: number) {
  const at = Math.min(CORI_END, Math.max(0, time));
  let i = 0;
  while (i + 1 < coriStages.length && at >= coriStages[i+1].at) i++;
  const stage = coriStages[i];
  const fraction = (at-stage.at) / ((coriStages[i+1]?.at ?? CORI_END)-stage.at);
  const fold = i < 3 ? 0 : i > 3 ? 1 : Math.min(1, fraction / .84);
  const kind = (i === 0 && fraction < .45) || (i === 2 && fraction >= .4) || (i === 3 && fraction < .12)
    ? 'pyruvate' : i < 3 ? 'lactate' : fold < 1 ? 'synthesis' : 'glucose';
  const species = {pyruvate:'丙酮酸 · 2 × 3C', lactate:'乳酸 · 2 × 3C', synthesis:'糖异生 · 碳重排', glucose:'葡萄糖 · 1 × 6C'}[kind];
  return {at,i,stage,fraction,fold,kind,species,ended:at===CORI_END};
}

// Positions for six carbon counters, not a ball-and-stick molecular structure.
// Each counter has the same index from muscle to liver and back again.
const ringSlots = [0,4,5,1,2,3]; // Keep all six counters distinct throughout the rearrangement.
export function carbonPositions(fold: number) {
  return Array.from({length:6}, (_,i) => {
    const a = (i%3)*2*Math.PI/3 - Math.PI/2;
    const b = ringSlots[i]*Math.PI/3 - Math.PI/2;
    const x = (i<3 ? -20 : 20) + 9*Math.cos(a), y = 9*Math.sin(a);
    return [x+(15*Math.cos(b)-x)*fold, y+(15*Math.sin(b)-y)*fold] as const;
  });
}

// One teaching clock drives the body, the close-up of the same cell, and the controls.
// Seconds describe this animation, never physiological transit time or saturation.
export const OXYGEN_KEY = 418;
export const OXYGEN_END = 32;
export type LungSide = 'left' | 'right';

export const OXYGEN_STAGES = [
  { at: 0, short: '右心出发', title: '从右心室出发', detail: '跟住标记 R1。它带着部分氧，随血液从右心室经肺动脉到达肺泡旁的毛细血管。' },
  { at: 4, short: '肺泡摄氧', title: '氧进入血液，红细胞没有进入肺泡', detail: '肺泡气中的氧分压较高。氧跨过肺泡与毛细血管屏障，进入红细胞，与血红蛋白可逆结合。' },
  { at: 10, short: '经过左心', title: '肺静脉把 R1 送到左心', detail: '还是同一个 R1：随含氧较多的血从肺静脉进入左心房，再通过二尖瓣进入左心室。' },
  { at: 14, short: '到达大腿', title: '左心室把血送往右大腿', detail: 'R1 随血流经主动脉、髂动脉和股动脉分支，来到右股外侧肌的毛细血管。此段是血液整体流动。' },
  { at: 20, short: '肌肉卸氧', title: '氧进肌纤维，R1 留在管腔', detail: '组织消耗氧，局部氧分压较低。部分氧从血红蛋白解离，经血浆、毛细血管壁和组织间液扩散进肌纤维。' },
  { at: 26, short: '静脉回流', title: '两条去路：氧在肌肉，R1 回右心', detail: '卸下的氧留在肌纤维；R1 仍携带部分氧，随股静脉、髂静脉与下腔静脉的血流回到右心房。' },
] as const;

const unit = (n: number) => Math.max(0, Math.min(1, n));
export function oxygenFrame(time: number) {
  const at = Math.min(OXYGEN_END, Math.max(0, time));
  let stage = 0;
  while (stage + 1 < OXYGEN_STAGES.length && at >= OXYGEN_STAGES[stage + 1].at) stage++;
  const start = OXYGEN_STAGES[stage].at;
  const end = OXYGEN_STAGES[stage + 1]?.at ?? OXYGEN_END;
  return { at, stage, fraction: unit((at - start) / (end - start)),
    uptake: unit((at - OXYGEN_STAGES[1].at) / (OXYGEN_STAGES[2].at - OXYGEN_STAGES[1].at)),
    release: unit((at - OXYGEN_STAGES[4].at) / (OXYGEN_STAGES[5].at - OXYGEN_STAGES[4].at)),
  };
}

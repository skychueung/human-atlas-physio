import type { LessonView } from './model';

export const BILE_KEY = 420;
export const BILE_END = 32;
export const BILE_TITLE = '第六课｜胆汁乳化与胰脂肪酶水解';
export const BILE_SOURCE = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/23-7-chemical-digestion-and-absorption-a-closer-look';
export const GALLBLADDER = 'FJ2817';
export const GALLBLADDER_CONCEPT = 'FMA7202';

type Point = [number, number, number];
// Sampled in BodyParts3D coordinates. Both simplified routes end inside the descending duodenum.
// The atlas has no separate common bile duct mesh. The last biliary segment bridges that gap.
const duodenalLumen: Point = [-.0533, 1.1172, .0218];
export const bileRoute: Point[] = [
  [-.0528,1.142,.0694], [-.0492,1.1499,.0546], [-.0427,1.159,.036],
  [-.0284,1.1681,.0366], [-.0257,1.1645,.0323], [-.0217,1.1579,.0293],
  [-.035,1.139,.022], [-.0464,1.1224,.0202], duodenalLumen,
];
export const pancreaticRoute: Point[] = [
  [.0518,1.1409,.0039], [.0353,1.1328,.0126], [.0141,1.1289,.0333], [-.0018,1.1261,.0378],
  [-.0197,1.1177,.0351], [-.0305,1.113,.0317], [-.0402,1.1205,.0209], [-.0464,1.1224,.0202], duodenalLumen,
];
export const bileView: LessonView = {
  key: BILE_KEY, close: true,
  labels: [
    {name:'胆囊', ids:[GALLBLADDER], startPart:GALLBLADDER, anchor:bileRoute[0]},
    {name:'胰腺', ids:['FJ2629'], anchor:pancreaticRoute[1]},
    {name:'十二指肠', ids:['FJ2573'], anchor:duodenalLumen},
  ],
  state: {selected:[GALLBLADDER,'FJ3080','FJ2629','FJ1896','FJ2573'], visible:['integumentary'],
    isolate:false, explode:0, rotate:false, reset:0, view:'front'},
};

export const bileStages = [
  {at:0, inspectAt:2.5, short:'食糜入肠', title:'含脂食糜进入十二指肠', text:'食糜中的脂肪刺激小肠释放胆囊收缩素（CCK）。胆囊收缩，胰腺腺泡也分泌富含消化酶的胰液。'},
  {at:5, inspectAt:8, short:'两液入肠', title:'胆汁和胰液各有来路', text:'肝产生胆汁。胆囊将储存、浓缩的胆汁经胆囊管和胆总管排入十二指肠。胰腺经胰管送来含胰脂肪酶的胰液。'},
  {at:11, inspectAt:17, short:'脂滴乳化', title:'大脂滴分散，分子仍完整', text:'肠道搅动使脂滴分散，胆盐帮助稳定小滴。同量脂肪与水的接触面积增大，追踪的甘油三酯仍连着三条脂肪酸链。'},
  {at:18, inspectAt:21.5, short:'酶到界面', title:'胰脂肪酶在脂滴表面起作用', text:'在辅脂酶帮助下，胰脂肪酶结合到油水界面。观察右图中同一个甘油三酯的两条外侧链。'},
  {at:22, inspectAt:25, short:'酯键水解', title:'两次水解，外侧链先后释放', text:'每水解一条外侧酯键，就释放一份游离脂肪酸。中间那条链仍连在甘油骨架上。'},
  {at:29, inspectAt:31, short:'腔内产物', title:'肠腔中留下三份产物', text:'追踪的一个甘油三酯已生成一个 2-单酰甘油和两份游离脂肪酸。三者此时都在十二指肠腔内。'},
] as const;

const ramp = (at:number, start:number, end:number) => Math.min(1, Math.max(0, (at-start)/(end-start)));
export function bileFrame(time:number) {
  const at = Math.min(BILE_END, Math.max(0,time));
  let i = 0;
  while (i+1 < bileStages.length && at >= bileStages[i+1].at) i++;
  const firstRelease = ramp(at,23,24.5), secondRelease = ramp(at,26.2,27.7);
  const freeAcids = Number(firstRelease>0) + Number(secondRelease>0);
  return {at, i, stage:bileStages[i], delivery:ramp(at,5,11), dispersion:ramp(at,11.3,16.8),
    binding:ramp(at,18.3,21.2), firstRelease, secondRelease, freeAcids, ended:at===BILE_END};
}
export type BileFrame = ReturnType<typeof bileFrame>;

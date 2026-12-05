import type {LessonView} from './model';
export type CalfPoint=[number,number,number];
// Area centroids of closed axial sections of the actual FJ2118 triangles, at y=.196 + i*.008.
// Follow only this unbranched portion. The full tibial vein is not approximated by a straight line.
const centers=[
  [.04315938,-.03795982],[.04343011,-.03688458],[.04386338,-.03616910],
  [.04427041,-.03564912],[.04460745,-.03535120],[.04490984,-.03523849],
  [.04519993,-.03528401],[.04553308,-.03548619],[.04594073,-.03580428],
  [.04647341,-.03624187],[.04714486,-.03677747],[.04802684,-.03738876],
  [.04914535,-.03804118],
] as const;
export function calfRoute(u:number):CalfPoint {
  const v=Math.max(0,Math.min(1,u)), p=v*(centers.length-1), i=Math.min(Math.floor(p),centers.length-2), f=p-i;
  const [x,z]=centers[i],[nx,nz]=centers[i+1];return [x+(nx-x)*f,.196+.096*v,z+(nz-z)*f];
}
export const calfFocus:NonNullable<LessonView['focus']>={center:[.058,.246,-.041],direction:[-.32,.045,-1],distance:.43,width:.17,portraitReserve:350,pinClass:'calf-pin'};
export const soleusAnchor:CalfPoint=[.069131147,.245199440,-.064101423];
export const veinAnchor:CalfPoint=[.0458,.255,-.038008938];

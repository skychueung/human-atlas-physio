import type {LessonView} from './model';

export const SALTATORY_KEY=429, SALTATORY_END=28;
export const SALTATORY_TITLE='第十五课｜有髓感觉纤维的跳跃式传导';
export const SALTATORY_SOURCE='https://openstax.org/books/anatomy-and-physiology-2e/pages/12-4-the-action-potential';
export const FRONTAL_NERVE='FJ1290';
export const nerveContext=['FJ1325','FJ1326','FJ1312','FJ1317']; // Supra-orbital, supratrochlear, ophthalmic nerves and sclera.
export type NervePoint=[number,number,number];
// Centers of the x/y extents of nine original nerve sections, in forehead-to-orbit order.
const centers:NervePoint[]=[
  [.023183673,1.616709913,.0395],[.022420724,1.615537879,.037375],[.021855940,1.614435062,.03525],
  [.021400034,1.613333758,.033125],[.021056030,1.612199315,.031],[.020741566,1.611052721,.028875],
  [.020451004,1.609908588,.02675],[.020183214,1.608835681,.024625],[.020045867,1.607888504,.0225],
];
export function nervePoint(u:number):NervePoint {
  const t=Math.min(1,Math.max(0,u))*(centers.length-1),i=Math.min(centers.length-2,Math.floor(t));
  const a=centers[i],b=centers[i+1],w=t-i;
  return [a[0]+w*(b[0]-a[0]),a[1]+w*(b[1]-a[1]),a[2]+w*(b[2]-a[2])];
}
export const nerveEntry:NervePoint=[.021775007,1.612449595,.031010125];
export const nodes=[{name:'A',u:.10,fires:4},{name:'B',u:.50,fires:11},{name:'C',u:.90,fires:18}] as const;
export const saltatoryView:LessonView={
  key:SALTATORY_KEY,close:true,
  focus:{center:[.02155,1.6125,.031],direction:[1,.38,.045],distance:.075,width:.035,portraitReserve:345,pinClass:'saltatory-pin'},
  labels:[{name:'左额神经',ids:[FRONTAL_NERVE],anchor:nerveEntry,startPart:FRONTAL_NERVE,side:'left'},
    {name:'额部侧',ids:[FRONTAL_NERVE],anchor:nervePoint(nodes[0].u),side:'left'},
    {name:'眶深侧',ids:[FRONTAL_NERVE],anchor:nervePoint(nodes[2].u),side:'right'}],
  state:{visible:['integumentary'],selected:[FRONTAL_NERVE,...nerveContext],isolate:false,explode:0,rotate:false,reset:0,view:'front'},
};
export const saltatoryStages=[
  {at:0,inspectAt:2,short:'定位',title:'在一条感觉轴突上找出三个郎飞结',text:'额部触觉产生的传入信号正从额侧接近。沿左额神经看向眶深侧，A、B、C 是同一条纤维上依次遇到的三个结点。'},
  {at:4,inspectAt:8.2,short:'A 兴奋',title:'A 结兴奋，去极化沿结间段扩展',text:'A 结达到阈值，电压门控钠通道开放，钠离子从结点外流入轴突。蓝线显示局部电流向前方传播的部分。髓鞘减少跨膜漏流。'},
  {at:11,inspectAt:12,short:'B 再生',title:'B 结达到阈值，在原地再生动作电位',text:'传来的去极化使 B 结自己的钠通道开放，附近的钠离子在 B 结流入。此时 A 正在恢复，新的局部电流向 C 扩展。'},
  {at:18,inspectAt:19,short:'C 再生',title:'信号传到眶深侧的 C 结',text:'C 结达到阈值，再生一次动作电位。比较三个固定位置，先后兴奋的是相邻结点，各结点的钠离子都在当地跨膜。'},
  {at:22,inspectAt:24,short:'恢复',title:'本段各结点依次恢复',text:'钠通道失活和钾外流促使膜复极，钠通道随后恢复可用。一次信号已传过所示三处，结点和髓鞘始终留在原处。'},
] as const;
export type NodeState='rest'|'active'|'recovering';
export const stateText:Record<NodeState,string>={rest:'静息',active:'兴奋',recovering:'恢复中'};
function nodeState(age:number):NodeState {
  if(age<0||age>=8.5)return 'rest';
  return age<2.3?'active':'recovering';
}
const clamp=(u:number)=>Math.max(0,Math.min(1,u));
// Length represents the forward extent of depolarization, not travel of an individual ion.
function interval(t:number,from:number,to:number){
  const start=from+.8;
  return {reach:clamp((t-start)/(to-start)),intensity:clamp((to+1.3-t)/1.3)};
}
export function saltatoryFrame(time:number){
  const at=Math.max(0,Math.min(SALTATORY_END,time));
  const phase=saltatoryStages.reduce((n,s,i)=>at>=s.at?i:n,0);
  return {at,phase,stage:saltatoryStages[phase],states:nodes.map(n=>nodeState(at-n.fires)),
    forward:[interval(at,nodes[0].fires,nodes[1].fires),interval(at,nodes[1].fires,nodes[2].fires)],ended:at===SALTATORY_END};
}
export type SaltatoryFrame=ReturnType<typeof saltatoryFrame>;

export const CALF_KEY = 427;
export const CALF_END = 30;
export const CALF_TITLE = '第十三课｜小腿肌泵：深静脉血怎样向心回流';
export const CALF_SOURCE = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/20-2-blood-flow-blood-pressure-and-resistance#fig-ch21_02_06';
export const SOLEUS = 'FJ1437M', CALF_VEIN = 'FJ2118';
export const valves = {foot: .23, heart: .73} as const; // Illustrative sites along one real venous segment, not segmented valves.
export const calfStages = [
  {at:0, inspectAt:2, short:'充盈', title:'先认出两侧的血', text:'选取已充盈的左胫后静脉一段。圆点是段内的血，菱形是足侧待补入的血。两枚标记的中心表示位置，不代表血细胞大小。'},
  {at:5, inspectAt:9, short:'挤压', title:'肌肉收缩，管内压升高', text:'小腿肌肉从外面挤压深静脉。段内压高于足侧，足侧瓣合拢；高于近心侧时，近心瓣被血推开。瓣叶随压差被动运动。'},
  {at:10, inspectAt:15, short:'排血', title:'血只从近心侧排出', text:'静脉段变窄。跟着圆点穿过近心瓣，向膝部移动；足侧瓣保持关闭，血不会被挤回足部。'},
  {at:17, inspectAt:20.8, short:'舒张', title:'肌肉舒张，压差反转', text:'外部挤压减轻，段内压下降。近心瓣闭合，阻止持续倒流；足侧来血推开足侧瓣。关闭瓣叶时可有短暂逆向流，本图只跟踪血的净推进。'},
  {at:22, inspectAt:26, short:'补入', title:'足侧来血补进原段', text:'菱形随血从足侧越过已开的瓣，静脉段重新充盈。圆点仍在近心瓣之外。一次肌泵只推进一段，不是一次收缩就把血送到心脏。'},
] as const;
export function ramp(a:number,b:number,t:number) {
  const v=Math.max(0,Math.min(1,(t-a)/(b-a))); return v*v*(3-2*v);
}
export function calfFrame(time:number) {
  const at=Math.max(0,Math.min(CALF_END,time));
  const phase=calfStages.reduce((i,s,j)=>at>=s.at?j:i,0);
  // The chosen initial condition is the end of filling: inlet open, outlet closed.
  // No tracked blood crosses a valve while it is closed or changing direction.
  const muscle=ramp(5,8.5,at)*(1-ramp(17,21,at));
  const footOpen=1-ramp(5,6.7,at)+ramp(18.6,21,at);
  const heartOpen=ramp(6.7,8.5,at)-ramp(17,18.6,at);
  const ejected=ramp(8.5,17,at), replenished=ramp(21,28.5,at);
  return {at,phase,stage:calfStages[phase],muscle,footOpen,heartOpen,empty:ejected-replenished,
    a:.46+.46*ejected,b:.07+.42*replenished,ended:at===CALF_END};
}
export type CalfFrame=ReturnType<typeof calfFrame>;
// Keep both valve sites fixed; most of the caliber change occurs between them.
export function inward(u:number) { return .57*ramp(valves.foot,.39,u)*(1-ramp(.58,valves.heart,u)); }
// Cross-sectional deformation target. Only the selected channel and only the segment between its two stations shrink.
export function squeezedVein(x:number,y:number,z:number,u:number,center:readonly number[]):[number,number,number] {
  const dx=x-center[0],dz=z-center[2];
  const scale=1-inward(u)*(1-ramp(.008,.012,Math.hypot(dx,dz)));
  return [center[0]+dx*scale,y,center[2]+dz*scale];
}
export function aperture(open:number) { return open<.05?'闭':open>.95?'开':'过渡'; }

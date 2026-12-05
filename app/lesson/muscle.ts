import * as T from 'three';
import type {FlowPlay} from './bodyFlow';
export const strength=(t:number)=>T.MathUtils.smoothstep(t,15,21)*(1-T.MathUtils.smoothstep(t,23,31));
export const stages=[
 ['运动神经传入兴奋','金色光点代表动作电位，沿股神经的运动支传向右股外侧肌。它是电信号，不是沿神经运送的物质。'],
 ['神经肌接头传递','神经末梢去极化引起 Ca²⁺ 内流，促使乙酰胆碱释放。乙酰胆碱跨过突触间隙，结合终板受体。'],
 ['肌膜兴奋，肌质网释钙','终板去极化达到阈值后，肌动作电位沿肌膜传播并进入 T 管，触发肌质网向肌浆释放 Ca²⁺。'],
 ['肌丝滑行，张力形成','Ca²⁺ 结合肌钙蛋白 C，原肌球蛋白移位。肌球蛋白借助 ATP 循环牵拉细肌丝，两条 Z 线靠近，肌丝本身不缩短。'],
 ['回收 Ca²⁺，肌肉舒张','神经刺激结束，乙酰胆碱被水解。SERCA 泵消耗 ATP 将 Ca²⁺ 收回肌质网，结合位点重新被遮挡，主动张力逐步下降。'],
 ['回到静息','胞质游离 Ca²⁺ 和主动张力回到低水平，右股外侧肌恢复静息外形。']
];
export const stageAt=(t:number)=>t<5?0:t<9?1:t<15?2:t<23?3:t<31?4:5;
export function muscleTrace(scene:T.Scene,box:T.Box3){
 const c=box.getCenter(new T.Vector3()),p=(x:number,y:number,z:number)=>c.clone().add(new T.Vector3(x,y,z));
 const root=new T.Group();root.visible=false;scene.add(root);
 const nerve=new T.CatmullRomCurve3([p(.073,.34,-.025),p(.055,.24,.026),p(.034,.13,.045),p(.001,.045,.032)]);
 const tube=new T.Mesh(new T.TubeGeometry(nerve,36,.003,6,false),new T.MeshBasicMaterial({color:0xc79840,depthTest:false,transparent:true,opacity:.65}));root.add(tube);tube.renderOrder=34;
 const dot=(color:number,r:number)=>{const m=new T.Mesh(new T.SphereGeometry(r,12,8),new T.MeshBasicMaterial({color,depthTest:false,toneMapped:false}));m.renderOrder=36;root.add(m);return m};
 const spark=dot(0xffbd17,.008),wave=[dot(0x009fbd,.006),dot(0x009fbd,.006)];
 const end=nerve.getPoint(1);
 return (play:FlowPlay|null)=>{root.visible=!!play;if(!play)return;const t=play.at;spark.visible=play.started&&t<9;spark.position.copy(nerve.getPointAt(Math.min(1,t/5)));spark.scale.setScalar(t<5?1:1+.35*Math.sin(t*5));
 wave.forEach((m,i)=>{m.visible=play.started&&t>=9&&t<15;m.position.copy(end);m.position.y+=(i?1:-1)*(.15*(t-9)/6);});}
}

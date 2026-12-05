import * as T from 'three';
import {FRONTAL_NERVE, nerveContext, nervePoint, nodes, type SaltatoryFrame} from './saltatoryConduction';

export function createSaltatoryFlow(scene:T.Scene,source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group(), fiber=new T.Group();root.name='frontal-nerve-conduction';root.visible=false;
  scene.add(root);root.add(fiber);
  function tissue(color:number,opacity:number){return new T.MeshStandardMaterial({color,opacity,transparent:true,depthWrite:false,roughness:.74,side:T.DoubleSide});}
  const trunk=tissue(0xb9986d,.94),branch=tissue(0xb0a589,.60),sclera=tissue(0xc2cfcb,.22);
  for(const id of [FRONTAL_NERVE,...nerveContext]){
    const material=id===FRONTAL_NERVE?trunk:id==='FJ1317'?sclera:branch;
    const m=new T.Mesh(source(id),material);m.name=id;m.renderOrder=id===FRONTAL_NERVE?18:16;root.add(m);
  }
  const ink=(color:number)=>new T.MeshBasicMaterial({color,toneMapped:false,transparent:true,depthTest:false,depthWrite:false});
  const outline=ink(0x304e48),paper=ink(0xfffdf5),active=ink(0x9e4013),sheath=ink(0xb2c8ba),currents=[ink(0x006293),ink(0x006293)];
  const rod=new T.CylinderGeometry(1,1,1,12),disc=new T.CircleGeometry(1,28),bar=new T.PlaneGeometry(1.12,.40);
  const up=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3(),delta=new T.Vector3();
  function addRod(material:T.Material,order:number){const line=new T.Mesh(rod,material);line.renderOrder=order;fiber.add(line);return line;}
  function connect(line:T.Mesh,lo:number,hi:number,radius:number){
    a.set(...nervePoint(lo));b.set(...nervePoint(hi));delta.subVectors(b,a);
    line.position.copy(a).lerp(b,.5);line.scale.set(radius,delta.length(),radius);line.quaternion.setFromUnitVectors(up,delta.normalize());
  }
  const intervals=currents.map((material,i)=>{
    const from=nodes[i].u,to=nodes[i+1].u;
    // Break at the route's actual vertices. Every rod follows the recovered nerve segment.
    const cuts=[from,...Array.from({length:7},(_,j)=>(j+1)/8).filter(u=>u>from&&u<to),to];
    return cuts.slice(1).map((hi,j)=>{
      const lo=cuts[j];connect(addRod(outline,21),lo,hi,.00015);
      const start=Math.max(lo,from+.035),end=Math.min(hi,to-.035);
      if(end>start)connect(addRod(sheath,22),start,end,.00044);
      return {lo,hi,line:addRod(material,24)};
    });
  });
  const badges=nodes.map(n=>{
    const group=new T.Group(),rim=new T.Mesh(disc,outline),face=new T.Mesh(disc,paper),stripe=new T.Mesh(bar,outline);
    rim.renderOrder=29;face.renderOrder=30;stripe.renderOrder=31;face.scale.setScalar(.68);
    group.add(rim,face,stripe);group.position.set(...nervePoint(n.u));fiber.add(group);return {group,face,stripe};
  });
  return {
    hide(){root.visible=false;},
    update(f:SaltatoryFrame,started:boolean,camera:T.PerspectiveCamera,height:number){
      root.visible=true;fiber.visible=started;trunk.opacity=started ? .54 : .94;
      if(!started)return;
      for(const [i,segments] of intervals.entries()){
        const {reach,intensity}=f.forward[i],tip=nodes[i].u+reach*(nodes[i+1].u-nodes[i].u);currents[i].opacity=intensity;
        for(const {lo,hi,line} of segments){
          line.visible=tip>lo&&intensity>0;
          if(line.visible)connect(line,lo,Math.min(hi,tip),.00017);
        }
      }
      const scale=2*Math.tan(T.MathUtils.degToRad(camera.fov/2))/Math.max(1,height);
      badges.forEach(({group,face,stripe},i)=>{
        const depth=-a.copy(group.position).applyMatrix4(camera.matrixWorldInverse).z;
        group.quaternion.copy(camera.quaternion);group.scale.setScalar(6.6*scale*depth);
        face.material=f.states[i]==='active'?active:paper;stripe.visible=f.states[i]==='recovering';
      });
    },
    dispose(){root.removeFromParent();for(const g of [rod,disc,bar])g.dispose();for(const m of [trunk,branch,sclera,outline,paper,active,sheath,...currents])m.dispose();},
  };
}

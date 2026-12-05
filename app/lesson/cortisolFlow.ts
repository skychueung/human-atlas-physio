import * as T from 'three';
import { hpaSites,type HpaFrame } from './cortisolFeedback';

// Only local events at real organs are drawn. The omitted systemic segment is NOT a fictitious direct conduit.
export function createCortisolFlow(scene:T.Scene){
  const root=new T.Group();root.visible=false;scene.add(root);
  const ink=(color:number)=>new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
  const signal=ink(0x006293),inhibition=ink(0xa34812);
  function mark(geometry:T.BufferGeometry,material:T.MeshBasicMaterial=signal){
    const m=new T.Mesh(geometry,material);m.renderOrder=45;root.add(m);return m;
  }
  const disc=mark(new T.CircleGeometry(.0043,24));
  const diamonds=[0,1].map(()=>mark(new T.CircleGeometry(.0072,4)));
  const hexagons=[0,1].map(()=>mark(new T.CircleGeometry(.0068,6)));
  // T-bar end faces the gland, with the stem approaching it from the side (a regulatory sign, not a vessel).
  const tee=new T.Shape();tee.moveTo(-.014,-.0016);tee.lineTo(-.003,-.0016);tee.lineTo(-.003,-.0065);tee.lineTo(.0005,-.0065);tee.lineTo(.0005,.0065);tee.lineTo(-.003,.0065);tee.lineTo(-.003,.0016);tee.lineTo(-.014,.0016);tee.closePath();
  const brakes=[0,1].map(()=>mark(new T.ShapeGeometry(tee),inhibition));
  const symbols=[disc,...diamonds,...hexagons,...brakes];
  const vec=(p:[number,number,number])=>new T.Vector3(...p);
  const h=vec(hpaSites.hypothalamus),p=vec(hpaSites.pituitary),glands=[vec(hpaSites.right),vec(hpaSites.left)];
  const portal=new T.QuadraticBezierCurve3(h,new T.Vector3(-.0065,1.613,.0112),p);
  const v=new T.Vector3(),offset=new T.Vector3();
  const place=(m:T.Mesh,site:T.Vector3,camera:T.Camera,dx=0,dy=0,scale=1)=>{
    m.visible=true;m.quaternion.copy(camera.quaternion);m.scale.setScalar(scale);
    // The glyph faces the reader; its trajectory stays fixed to the body even during an orbit.
    m.position.copy(site).add(offset.set(dx,dy,0));
  };
  return {hide:()=>{root.visible=false;},update:(f:HpaFrame,camera:T.Camera)=>{
    root.visible=true;for(const m of symbols)m.visible=false;
    if(f.i===0){place(disc,h,camera,0,0,.6+.45*f.crhDrive);}
    else if(f.i===1){portal.getPoint(f.u,v);place(disc,v,camera);}
    else if(f.i===2){
      if(f.u<.33){const u=f.u/.33;place(diamonds[0],p,camera,.018*u,-.031*u);}
      else if(f.u>=.38){const u=(f.u-.38)/.62;glands.forEach((g,j)=>place(diamonds[j],g,camera,(j===0?1:-1)*.018*(1-u),.045*(1-u)));}
    }else if(f.i===3){glands.forEach((g,j)=>place(hexagons[j],g,camera,(j===0?-1:1)*.026*f.u,.028*f.u));}
    else{
      const u=Math.min(1,(f.at-23)/3);
      if(f.feedback<.05){[h,p].forEach((g,j)=>place(hexagons[j],g,camera,(j===0?-1:1)*.029*(1-u),(j===0?.026:-.023)*(1-u),.70));}
      else{[h,p].forEach((g,j)=>{
        const brake=brakes[j];place(brake,g,camera,0,0,.68+.32*f.feedback);
        // T ends are facing annotations, not hormone tracks: keep the crossbar next to its site from either side.
        brake.position.add(offset.set((j===0?-1:1)*.0036,0,0).applyQuaternion(camera.quaternion));
        if(j===1)brake.rotateZ(Math.PI);
      });}
    }
  }};
}

import * as T from 'three';
import {CANALICULUS, CONCHA, CORNEA, DUCT, GLAND, SAC, filmPoint, sacAt, sacPoint, tearPath, tearDuctDrops, type TearFrame} from './lacrimalDrainage';

// Translucent copies of the left lacrimal gland, cornea, canaliculus, sac, nasolacrimal duct and
// inferior nasal concha, with a resting tear film on the eye surface and droplets that descend the
// duct. The route is drawn just in front of the tissue so its direction stays readable.
export function createLacrimalFlow(scene:T.Scene,source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group();root.name='lacrimal-drainage';root.visible=false;scene.add(root);
  const eye=new T.MeshStandardMaterial({color:0xb0c8ce,opacity:.9,transparent:true,depthWrite:false,roughness:.7,side:T.DoubleSide});
  const nose=new T.MeshStandardMaterial({color:0xb98991,opacity:.55,transparent:true,depthWrite:false,roughness:.8,side:T.DoubleSide});
  const glandMat=new T.MeshStandardMaterial({color:0xc2a48f,opacity:.9,transparent:true,depthWrite:false,roughness:.75,side:T.DoubleSide});
  for(const [id,mat] of [[GLAND,glandMat],[CORNEA,eye],[CANALICULUS,eye],[SAC,eye],[DUCT,eye],[CONCHA,nose]] as const){
    const m=new T.Mesh(source(id),mat);m.name=id;m.renderOrder=18;root.add(m);
  }
  const ink=(color:number,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const routeMat=new T.LineBasicMaterial({color:0x8fa3ad,transparent:true,opacity:.4,depthTest:false,depthWrite:false});
  const filmMat=ink(0xcfe4ee,.85), waveMat=ink(0x3f7fa6), ductMat=ink(0x1f4f6b), dustMat=ink(0x8a5a2b), sacMat=ink(0x6d8fa6);
  const sphere=new T.SphereGeometry(1,10,8);
  // The film and duct run on the eye surface and in bone; lift them toward the camera a little.
  const atFilm=(s:number)=>{const p=filmPoint(s);return [p[0],p[1],p[2]+.0010] as const;};
  const atSac=(s:number)=>{const p=sacPoint(s);return [p[0],p[1],p[2]+.0016] as const;};
  const route=new T.Line(new T.BufferGeometry().setFromPoints(tearPath.map(p=>new T.Vector3(p[0],p[1],p[2]+.0018))),routeMat);
  route.renderOrder=37;root.add(route);
  // The resting film: fixed beads along the exposed eye surface. The wave rides over them.
  const FILM=36;
  const film=new T.InstancedMesh(sphere,filmMat,FILM);film.renderOrder=38;film.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(film);
  const wave=new T.InstancedMesh(sphere,waveMat,FILM);wave.renderOrder=39;wave.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(wave);
  const drops=tearDuctDrops.map(()=>{const m=new T.Mesh(sphere,ductMat);m.renderOrder=41;root.add(m);return m;});
  const dust=new T.Mesh(sphere,dustMat);dust.renderOrder=42;root.add(dust);
  const sacBulge=new T.Mesh(sphere,sacMat);sacBulge.renderOrder=40;root.add(sacBulge);
  const base=new T.Matrix4(),sc=new T.Matrix4();
  return {
    hide(){root.visible=false;},
    update(f:TearFrame,started:boolean){
      root.visible=true;eye.opacity=started?.45:.9;glandMat.opacity=started?.75:.9;nose.opacity=started?.3:.55;
      route.visible=film.visible=wave.visible=started;
      routeMat.opacity=.4*(started?f.wave:1);
      sacBulge.visible=started&&f.sac>.01;
      for(const m of drops)m.visible=false;dust.visible=false;
      if(!started)return;
      for(let i=0;i<FILM;i++){
        const s=i/(FILM-1),p=atFilm(s);
        film.setMatrixAt(i,base.makeTranslation(p[0],p[1],p[2]).multiply(sc.makeScale(.0005,.00036,.0005)));
        // The wave is drawn only behind the advancing front, and it is larger than the film beads.
        const k=(f.flow>0&&s<=f.flow?1:0)*f.wave;
        wave.setMatrixAt(i,base.makeTranslation(p[0],p[1],p[2]).multiply(sc.makeScale(.00062*k,.00046*k,.00062*k)));
      }
      film.instanceMatrix.needsUpdate=true;wave.instanceMatrix.needsUpdate=true;
      // The sac swells as tears collect, then empties down the duct.
      const p=atSac(sacAt);
      sacBulge.position.set(p[0],p[1],p[2]);
      sacBulge.scale.setScalar(.0007+.0006*f.sac);
      // Duct droplets ride the descending front and vanish at the nasal opening.
      for(let i=0;i<drops.length;i++){
        if(f.duct<=.01)continue;
        const here=tearDuctDrops[i]+(1-tearDuctDrops[i])*f.duct;
        if(here>=.995)continue;
        const q=atSac(here);
        drops[i].position.set(q[0],q[1],q[2]);drops[i].scale.setScalar(.0008);drops[i].visible=true;
      }
      if(f.dust!==null){const q=atFilm(f.dust);dust.position.set(q[0],q[1],q[2]+.0003);dust.scale.setScalar(.0005);dust.visible=f.dustVisible;}
    },
    dispose(){
      root.removeFromParent();
      for(const m of [eye,nose,glandMat,filmMat,waveMat,ductMat,dustMat,sacMat,routeMat])m.dispose();
      sphere.dispose();route.geometry.dispose();
      film.dispose();wave.dispose();
    },
  };
}

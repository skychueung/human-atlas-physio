import * as T from 'three';
import {THYMUS_LEFT, THYMUS_RIGHT, thymusDiscRadius, thymusExit, thymusNormal, thymusPoint, thymusRight, thymusUp, type ThymusFrame} from './thymusSelection';

// A translucent copy of both thymus lobes plus one schematic lobule section drawn on the left lobe:
// cortex ring, medulla disc, a medullary venule, and the cohort of thymocytes being selected.
export function createThymusFlow(scene:T.Scene,source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group();root.name='thymus-selection';root.visible=false;scene.add(root);
  const tissue=new T.MeshStandardMaterial({color:0x879f7c,opacity:.9,transparent:true,depthWrite:false,roughness:.72,side:T.DoubleSide});
  const lobe=new T.Mesh(source(THYMUS_LEFT),tissue);lobe.name=THYMUS_LEFT;lobe.renderOrder=18;root.add(lobe);
  const other=new T.Mesh(source(THYMUS_RIGHT),tissue);other.name=THYMUS_RIGHT;other.renderOrder=17;root.add(other);
  const ink=(color:number,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const cortexMat=ink(0xb08a9a), medullaMat=ink(0xd8c3b0), rimMat=ink(0x2f5d4f);
  const vesselMat=ink(0x6f86a8), aliveMat=ink(0x6b4a86), matureMat=ink(0x237a5c), failedMat=ink(0x8a6a1f);
  const right=new T.Vector3(...thymusRight), up=new T.Vector3(...thymusUp), normal=new T.Vector3(...thymusNormal);
  const basis=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,normal));
  const circle=new T.CircleGeometry(1,48), ring=new T.RingGeometry(.93,1,48), medullaRing=new T.RingGeometry(.9,1,48), box=new T.BoxGeometry(1,1,1), sphere=new T.SphereGeometry(1,16,12);
  const section=new T.Group();root.add(section);
  const R=thymusDiscRadius;
  function flat(mesh:T.Mesh,u:number,v:number,scale:number,order:number,offset=0){
    mesh.position.set(...thymusPoint(u,v,offset));mesh.quaternion.copy(basis);mesh.scale.setScalar(scale);mesh.renderOrder=order;section.add(mesh);return mesh;
  }
  // Cortex is the whole disc; the medulla is a smaller disc laid just in front of it.
  const cortex=new T.Mesh(circle,cortexMat);flat(cortex,0,0,R,38,.00012);
  const cortexRim=new T.Mesh(ring,rimMat);flat(cortexRim,0,0,R,39,.00016);
  const medulla=new T.Mesh(circle,medullaMat);flat(medulla,0,0,R*.52,40,.0002);
  const medullaRim=new T.Mesh(medullaRing,rimMat);flat(medullaRim,0,0,R*.52,41,.00024);
  // Medullary venule: a thin bar from the medulla edge out through the cortex.
  const venule=new T.Mesh(box,vesselMat);
  venule.position.set(...thymusPoint((thymusExit.u+0.2)/2,(thymusExit.v+0.1)/2,.0002));
  venule.quaternion.copy(basis);
  venule.scale.set(R*(thymusExit.u-0.2),.0010,.00035);venule.renderOrder=42;section.add(venule);
  const cells: T.Mesh[]=[];
  for(let i=0;i<9;i++){const m=new T.Mesh(sphere,aliveMat);m.renderOrder=44;section.add(m);cells.push(m);}
  return {
    hide(){root.visible=false;},
    update(f:ThymusFrame,started:boolean){
      root.visible=true;tissue.opacity=started?.45:.9;section.visible=started;
      if(!started)return;
      for(let i=0;i<cells.length;i++){
        const cell=f.cells[i],mesh=cells[i];
        // A cell appears only once it has entered the lobule; eliminated cells fade out and vanish.
        mesh.visible=!!cell&&cell.entered&&cell.alive>.02;
        if(!mesh.visible)continue;
        mesh.position.set(...thymusPoint(cell.u,cell.v,.00034));
        mesh.scale.setScalar(.00062*(0.55+0.45*cell.alive));
        mesh.material=cell.mature?matureMat:aliveMat;
      }
    },
    dispose(){
      root.removeFromParent();
      for(const m of [tissue,cortexMat,medullaMat,rimMat,vesselMat,aliveMat,matureMat,failedMat])m.dispose();
      for(const g of [circle,ring,medullaRing,box,sphere])g.dispose();
    },
  };
}

import * as T from 'three';
import {LARYNX, TRACHEA, mucoHalfHeight, mucoHalfWidth, mucoNormal, mucoPanelOffset, mucoPiece, mucoPoint, mucoRight, mucoUp, type MucoFrame} from './mucociliaryClearance';

// A translucent copy of the trachea with the larynx as context, plus a flat epithelium panel laid
// on the front of the trachea. The cilia are fixed to the wall and beat in a travelling wave; a
// piece of the mucus layer rides above them and carries the inhaled particles up to the larynx.
export function createMucociliaryFlow(scene:T.Scene,source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group();root.name='mucociliary-clearance';root.visible=false;scene.add(root);
  const tissue=new T.MeshStandardMaterial({color:0xb98991,opacity:.9,transparent:true,depthWrite:false,roughness:.72,side:T.DoubleSide});
  const trachea=new T.Mesh(source(TRACHEA),tissue);trachea.name=TRACHEA;trachea.renderOrder=18;root.add(trachea);
  const larynx=new T.Mesh(source(LARYNX),tissue);larynx.name=LARYNX;larynx.renderOrder=17;root.add(larynx);
  const ink=(color:number,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const panelMat=ink(0xcfd8c2),layerMat=ink(0xdde8ec,.5),pieceMat=ink(0x4f7396),ciliaMat=ink(0x2f5d4f),dustMat=ink(0x8a5a2b);
  const right=new T.Vector3(...mucoRight),up=new T.Vector3(...mucoUp),normal=new T.Vector3(...mucoNormal);
  const basis=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,normal));
  const basisMatrix=new T.Matrix4().makeRotationFromQuaternion(basis);
  const plane=new T.PlaneGeometry(1,1),sphere=new T.SphereGeometry(1,10,8),tick=new T.BoxGeometry(1,1,1);
  const put=(mesh:T.Mesh,u:number,offset:number)=>{mesh.position.set(...mucoPoint(0,u,offset));mesh.quaternion.copy(basis);};
  const panel=new T.Mesh(plane,panelMat);put(panel,0,mucoPanelOffset);panel.scale.set(mucoHalfWidth*2,mucoHalfHeight*2,1);panel.renderOrder=37;root.add(panel);
  // The mucus layer covers the whole panel; the moving piece is drawn darker over it.
  const layer=new T.Mesh(plane,layerMat);put(layer,0,mucoPanelOffset+.0002);layer.scale.set(mucoHalfWidth*2,mucoHalfHeight*2,1);layer.renderOrder=39;root.add(layer);
  const piece=new T.Mesh(plane,pieceMat);piece.quaternion.copy(basis);piece.renderOrder=40;root.add(piece);
  // A fixed carpet of cilia across the panel; each tick leans with a phase that travels upward.
  const COLS=9,ROWS=13,N=COLS*ROWS,cilia=new T.InstancedMesh(tick,ciliaMat,N);
  cilia.renderOrder=38;cilia.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(cilia);
  const dust:T.Mesh[]=[0,1,2,3,4,5].map(()=>{const m=new T.Mesh(sphere,dustMat);m.renderOrder=41;root.add(m);return m;});
  const base=new T.Matrix4(),lean=new T.Matrix4(),local=new T.Matrix4(),pos=new T.Vector3();
  return {
    hide(){root.visible=false;},
    update(f:MucoFrame,started:boolean){
      root.visible=true;tissue.opacity=started?.5:.9;
      panel.visible=started;layer.visible=started;piece.visible=started&&f.layer;cilia.visible=started;
      for(const m of dust)m.visible=false;
      if(!started)return;
      // The moving piece runs from s-piece to s, clipped at the larynx end.
      const lo=Math.max(0,f.s-mucoPiece),hi=Math.min(1,f.s);
      const mid=((lo+hi)/2)*mucoHalfHeight*2-mucoHalfHeight;
      put(piece,mid,mucoPanelOffset+.0004);
      piece.scale.set(mucoHalfWidth*2,Math.max(.0001,(hi-lo)*mucoHalfHeight*2),1);
      // Cilia: rows from the bottom of the panel to the top; the beat wave moves up with the piece.
      for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
        const i=r*COLS+c;
        const u=(-1+2*(r/(ROWS-1)))*mucoHalfHeight*0.94;
        const w=(-1+2*(c/(COLS-1)))*mucoHalfWidth*0.88;
        const phase=f.beat*Math.sin(r*0.85-c*0.22-f.at*2.4);
        pos.set(...mucoPoint(w,u,mucoPanelOffset+.0003));
        lean.makeRotationZ(phase*0.55);
        base.makeTranslation(pos.x,pos.y,pos.z).multiply(basisMatrix).multiply(lean).multiply(local.makeScale(.00036,.0015,.00032));
        cilia.setMatrixAt(i,base);
      }
      cilia.instanceMatrix.needsUpdate=true;
      for(let i=0;i<dust.length;i++){
        if(i>=f.landed||!f.layer)continue;
        const u=f.dust[i]*mucoHalfHeight*2-mucoHalfHeight;
        if(u>mucoHalfHeight-.0012)continue;
        const m=dust[i],r=Math.sin(i*2.1)*mucoHalfWidth*0.66;
        m.visible=true;m.position.set(...mucoPoint(r,u,mucoPanelOffset+.0006));m.quaternion.copy(basis);m.scale.setScalar(.0004);
      }
    },
    dispose(){
      root.removeFromParent();
      for(const m of [tissue,panelMat,layerMat,pieceMat,ciliaMat,dustMat])m.dispose();
      for(const g of [plane,sphere,tick])g.dispose();
      cilia.dispose();
    },
  };
}

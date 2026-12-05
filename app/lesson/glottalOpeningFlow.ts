import * as T from 'three';
import {
  airwayPoint, jointPose, marks, moved, parts, sides, tissuePoint, tissueWeight,
  type GlottalFrame, type Point, type Tissue,
} from './glottalOpening';

export function createGlottalOpeningFlow(scene:T.Scene, source:(id:string)=>T.BufferGeometry) {
  const root=new T.Group(), symbols=new T.Group();
  root.name='inspiratory-glottal-opening';
  root.visible=false;
  root.add(symbols);
  scene.add(root);

  const cartilage=new T.MeshStandardMaterial({color:0xa7c1bd, roughness:.75, transparent:true, opacity:.24, depthWrite:false});
  for (const id of [parts.cricoid, parts.thyroid]) root.add(new T.Mesh(source(id), cartilage));
  const muscleRest=new T.Color(0xb27a69), muscleActive=new T.Color(0x923d29);
  const tissueMaterials={
    muscle:new T.MeshStandardMaterial({color:muscleRest, roughness:.74, side:T.DoubleSide}),
    arytenoid:new T.MeshStandardMaterial({color:0x739994, roughness:.67, side:T.DoubleSide}),
    ligament:new T.MeshStandardMaterial({color:0xffe8bd, roughness:.62, side:T.DoubleSide}),
  };
  const tissues:Tissue[]=['muscle', 'arytenoid', 'ligament'];
  const surfaces=sides.flatMap(side => tissues.map(tissue => {
    const original=source(parts[side][tissue]), rest=original.getAttribute('position');
    const geometry=original.clone(), current=geometry.getAttribute('position') as T.BufferAttribute;
    current.setUsage(T.DynamicDrawUsage);
    // Dynamic normals need float precision; the atlas stores resting normals in signed shorts.
    geometry.deleteAttribute('normal');
    geometry.computeVertexNormals();
    const weight=Float32Array.from({length:rest.count}, (_,i) => tissueWeight(tissue,rest.getY(i),rest.getZ(i)));
    const mesh=new T.Mesh(geometry,tissueMaterials[tissue]);
    mesh.name=parts[side][tissue];
    mesh.frustumCulled=false;
    root.add(mesh);
    return {side, rest, geometry, current, weight};
  }));

  const ink=(color:number)=>new T.MeshBasicMaterial({color, toneMapped:false, depthTest:false, depthWrite:false, transparent:true});
  const frontInk=ink(0x263d38), backInk=ink(0x006293), airInk=ink(0xa34812), edge=ink(0xfffdf5);
  const square=new T.PlaneGeometry(2,2), disk=new T.CircleGeometry(1,24), diamond=new T.CircleGeometry(1,4);
  function badge(shape:T.BufferGeometry, face:T.Material) {
    const group=new T.Group(), outline=new T.Mesh(shape,edge), fill=new T.Mesh(shape,face);
    outline.renderOrder=32;
    fill.renderOrder=33;
    fill.scale.setScalar(.77);
    group.add(outline,fill);
    symbols.add(group);
    return group;
  }
  const ends=sides.map(side=>({side, front:badge(square,frontInk), back:badge(disk,backInk)}));
  const air=badge(diamond,airInk), viewPoint=new T.Vector3();
  let lastOpening=-1;
  return {
    hide(){root.visible=false;},
    update(frame:GlottalFrame, started:boolean, camera:T.PerspectiveCamera, height:number) {
      root.visible=true;
      symbols.visible=started;
      tissueMaterials.muscle.color.copy(muscleRest).lerp(muscleActive,frame.drive);
      if (frame.open!==lastOpening) {
        const poses={left:jointPose('left',frame.open), right:jointPose('right',frame.open)};
        for (const {side,rest,geometry,current,weight} of surfaces) {
          for (let i=0;i<rest.count;i++) {
            current.setXYZ(i,...moved(rest.getX(i),rest.getY(i),rest.getZ(i),weight[i],poses[side]));
          }
          current.needsUpdate=true;
          geometry.computeVertexNormals();
        }
        lastOpening=frame.open;
      }
      if (!started) return;
      const perPixel=2*Math.tan(T.MathUtils.degToRad(camera.fov/2))/Math.max(1,height);
      function place(b:T.Group, point:Point, pixels:number) {
        b.position.set(...point);
        const depth=-viewPoint.copy(b.position).applyMatrix4(camera.matrixWorldInverse).z;
        b.scale.setScalar(depth*perPixel*pixels);
        b.quaternion.copy(camera.quaternion);
      }
      for (const {side,front,back} of ends) {
        place(front,marks[side].front,3.6);
        place(back,tissuePoint(side,'ligament',marks[side].back,frame.open),5.4);
      }
      air.visible=frame.air!==null;
      if (frame.air!==null) place(air,airwayPoint(frame.air),6.4);
    },
    dispose(){
      root.removeFromParent();
      for (const {geometry} of surfaces) geometry.dispose();
      for (const geometry of [square,disk,diamond]) geometry.dispose();
      for (const material of [cartilage,...Object.values(tissueMaterials),frontInk,backInk,airInk,edge]) material.dispose();
    },
  };
}

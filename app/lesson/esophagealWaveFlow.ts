import * as T from 'three';
import {BOLUS_RADII,bolusAxis,gateSite,type SwallowFrame} from './esophagealWave';

export function createSwallowFlow(scene:T.Scene,esophagus:T.BufferGeometry){
  const root=new T.Group();root.visible=false;scene.add(root);
  const ink=(c:number)=>new T.MeshBasicMaterial({color:c,toneMapped:false,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const bolus=new T.Mesh(new T.SphereGeometry(1,24,16),ink(0x006293));bolus.name='swallow-bolus-B1';bolus.renderOrder=48;bolus.scale.set(...BOLUS_RADII);root.add(bolus);
  // Highlight only a thin band of the *original wall's triangles*. It is a site of contraction, not a moving anatomical muscle.
  const waveY={value:0},wallInk=ink(0xa34812);
  wallInk.onBeforeCompile=shader=>{shader.uniforms.waveY=waveY;
    shader.vertexShader='varying float swallowHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nswallowHeight=position.y;');
    shader.fragmentShader='varying float swallowHeight; uniform float waveY;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(abs(swallowHeight-waveY)>.0026) discard;');};
  wallInk.customProgramCacheKey=()=>'swallow-wall-band-1';
  const band=new T.Mesh(esophagus.clone(),wallInk);band.renderOrder=44;root.add(band);
  // Two local strokes denote an opening in a functional high-pressure zone, not a separate atlas mesh or anatomical valve.
  const gates=[-1,1].map(side=>{const mark=new T.Group(),m=ink(0x384749);
    const post=new T.Mesh(new T.BoxGeometry(.0019,.008,.0023),m);post.renderOrder=46;mark.add(post);
    for(const s of [-1,1]){const cap=new T.Mesh(new T.BoxGeometry(.0038,.0016,.0023),m);cap.position.set(side*.0012,s*.0034,0);cap.renderOrder=46;mark.add(cap);}
    root.add(mark);return {side,mark};});
  const up=new T.Vector3(0,1,0),axis=new T.Vector3();
  return {hide:()=>{root.visible=false;},update:(f:SwallowFrame)=>{
    root.visible=true;bolus.position.set(...f.food);bolus.quaternion.setFromUnitVectors(up,axis.set(...bolusAxis(f.foodY)));
    band.visible=f.wave;waveY.value=f.waveY;
    for(const {side,mark} of gates)mark.position.set(gateSite[0]+side*(.0022+.0066*f.open),gateSite[1],gateSite[2]+.003);
  }};
}

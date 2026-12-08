import {createMicturitionFlow} from './lesson/micturitionFlow';
import {MICTURITION_KEY, micturitionFrame} from './lesson/micturition';
import {createSpleenFlow} from './lesson/spleenFlow';
import {SPLEEN_KEY, spleenFrame} from './lesson/spleenFilter';
import {createHemostasisFlow} from './lesson/hemostasisFlow';
import {HEMOSTASIS_KEY, hemostasisFrame} from './lesson/hemostasis';
import {createUreterFlow} from './lesson/ureteralPeristalsisFlow';
import {URETER_KEY, ureterFrame} from './lesson/ureteralPeristalsis';
import {createThymusFlow} from './lesson/thymusSelectionFlow';
import {THYMUS_KEY, thymusFrame} from './lesson/thymusSelection';
import {createMucociliaryFlow} from './lesson/mucociliaryClearanceFlow';
import {MUCO_KEY, mucoFrame} from './lesson/mucociliaryClearance';
import {createLacrimalFlow} from './lesson/lacrimalDrainageFlow';
import {TEAR_KEY, tearFrame} from './lesson/lacrimalDrainage';
import {createCsfFlow} from './lesson/csfCirculationFlow';
import {CSF_KEY, csfFrame} from './lesson/csfCirculation';
import {createCoronaryFlow} from './lesson/coronaryCirculationFlow';
import {CORONARY_KEY, coronaryFrame} from './lesson/coronaryCirculation';
import {createColonFlow} from './lesson/largeIntestineFlow';
import {COLON_KEY, colonFrame} from './lesson/largeIntestine';
import {createPortalFlow} from './lesson/portalCirculationFlow';
import {PORTAL_KEY, portalFrame} from './lesson/portalCirculation';
import {createSpermFlow} from './lesson/spermTransportFlow';
import {SPERM_KEY, spermFrame} from './lesson/spermTransport';
import {createSalivaFlow} from './lesson/salivaFlow';
import {SALIVA_KEY, salivaFrame} from './lesson/salivaSecretion';
import {createRetinaFlow} from './lesson/retinaSignalFlow';
import {RETINA_KEY, retinaFrame} from './lesson/retinaSignal';
import {createRaasFlow} from './lesson/raasFlow';
import {RAAS_KEY, raasFrame, raasPinLabels} from './lesson/raas';
import {createVitaminDFlow} from './lesson/vitaminDFlow';
import {VITD_KEY, vitdFrame, vitdPinLabels} from './lesson/vitaminD';
import {createGastricFlow} from './lesson/gastricAcidFlow';
import {GASTRIC_KEY, gastricFrame} from './lesson/gastricAcid';
import {createJejunalFlow} from './lesson/jejunalGlucoseFlow';
import {JEJUNAL_KEY, jejunalFrame} from './lesson/jejunalGlucose';
import {createSaltatoryFlow} from './lesson/saltatoryFlow';
import {SALTATORY_KEY, nervePoint, nodes as nerveNodes, saltatoryFrame} from './lesson/saltatoryConduction';
import {createGlottalOpeningFlow} from './lesson/glottalOpeningFlow';
import {GLOTTAL_KEY, glottalFrame, glottalIds, glottalPins, tissuePoint} from './lesson/glottalOpening';
import {createCalfPumpFlow} from './lesson/calfPumpFlow';
import {aperture, CALF_KEY, CALF_VEIN, calfFrame, SOLEUS} from './lesson/calfPump';
import {createAccommodationFlow} from './lesson/accommodationFlow';
import {accommodationFrame, EYE_PARTS, LENS_KEY, lensView, nearEyePoint} from './lesson/lensAccommodation';
import {createSwallowFlow} from './lesson/esophagealWaveFlow';
import {ESOPHAGUS,SWALLOW_KEY,swallowFrame} from './lesson/esophagealWave';
import {createCortisolFlow} from './lesson/cortisolFlow';
import {HPA_KEY,hpaFrame,hpaPinLabel} from './lesson/cortisolFeedback';
import {createTidalBreathFlow,diaphragmShader} from './lesson/tidalBreathFlow';
import {BREATH_KEY,DIAPHRAGM,breathFrame,diaphragmEntry,diaphragmY} from './lesson/tidalBreath';
import {createPupilReflexFlow} from './lesson/pupilReflexFlow';
import {PUPIL_KEY, pupilFrame} from './lesson/pupillaryReflex';
import {createCardiacCycleFlow} from './lesson/cardiacCycleFlow';
import {CYCLE_KEY, cycleFrame} from './lesson/cardiacCycle';
import {createBileFlow} from './lesson/bileFlow';
import {BILE_KEY, bileFrame} from './lesson/bile';
import {createCoriFlow} from './lesson/coriFlow';
import {CORI_KEY, coriFrame} from './lesson/cori';
import {createOxygenFlow, positionOxygenOverlay} from './lesson/oxygenFlow';
import {OXYGEN_KEY} from './lesson/oxygenTimeline';
import {renalFlow} from './lesson/renal';
import {muscleTrace,strength} from './lesson/muscle';
import {bodyFlow,type FlowPlay} from './lesson/bodyFlow';
import type {LessonView} from './lesson/model';
import {useEffect,useRef} from 'react';
import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {createExplosionLayout} from './explosion-layout';
import {decodeModelResponse} from './model-download';
import {PointerTap} from './pointer-tap';
import {SYSTEMS,type Atlas,type SceneState} from './anatomy';
interface Props {flow?:FlowPlay|null;lesson:LessonView|null;atlas:Atlas;state:SceneState;onSelect:(id:string)=>void;onProgress:(n:number)=>void;onError:(s:string)=>void}
export default function AnatomyScene({atlas,lesson,flow,state,onSelect,onProgress,onError}:Props){
 const host=useRef<HTMLDivElement>(null),latest=useRef(state),select=useRef(onSelect);
 const flowRef=useRef(flow);flowRef.current=flow;
 const teaching=useRef(lesson);teaching.current=lesson;
 latest.current=state;select.current=onSelect;
 useEffect(()=>{
  const el=host.current!;let disposed=false,frame=0,dirty=true,ready=false,lastView='',lastReset=-1,lastIsolate='',layoutKey='',amount=0;
  let lastState:SceneState|null=null;
  const abort=new AbortController();
  let renderer:T.WebGLRenderer;
  try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}catch{onError('This browser could not start the 3D viewer. Please try a browser with WebGL enabled.');return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<768?1.5:2));renderer.setClearColor('#f2f3f3');renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;el.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('aria-label','Interactive human anatomy. Drag to orbit, pinch or scroll to zoom, and tap a structure to inspect it.');
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.005,100),controls=new OrbitControls(camera,renderer.domElement);
  camera.position.set(1.4,1.05,3.6);controls.target.set(0,.85,0);controls.enableDamping=true;controls.dampingFactor=.085;controls.minDistance=.07;controls.maxDistance=40;controls.maxPolarAngle=Math.PI*.96;controls.addEventListener('change',()=>{dirty=true;});
  const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.04);scene.environment=env.texture;room.dispose();pmrem.dispose();
  scene.add(new T.HemisphereLight(0xffffff,0xa7acb2,1.05));
  const key=new T.DirectionalLight(0xfffaf4,2.3);key.position.set(-2,4,3);scene.add(key);
  const rim=new T.DirectionalLight(0xe9f0ff,1.8);rim.position.set(2,2,-3);scene.add(rim);
  const ground=new T.Mesh(new T.CircleGeometry(30,96),new T.MeshStandardMaterial({color:0xd5d9dc,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.019;scene.add(ground);
  const platform=new T.Mesh(new T.CylinderGeometry(.68,.7,.028,100),new T.MeshStandardMaterial({color:0xeeeeec,metalness:.12,roughness:.67}));platform.position.y=-.016;scene.add(platform);
  const ring=new T.Mesh(new T.RingGeometry(.63,.632,128),new T.MeshBasicMaterial({color:0x8c969f,transparent:true,opacity:.4,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.001;scene.add(ring);
  const innerRing=new T.Mesh(new T.RingGeometry(.55,.551,128),new T.MeshBasicMaterial({color:0xa4aeb8,transparent:true,opacity:.16,side:T.DoubleSide}));innerRing.rotation.x=-Math.PI/2;innerRing.position.y=.001;scene.add(innerRing);
  const width=T.MathUtils.ceilPowerOfTwo(atlas.parts.length),data=new Float32Array(width*4),partTexture=new T.DataTexture(data,width,1,T.RGBAFormat,T.FloatType);partTexture.needsUpdate=true;
  const selectedData=new Uint8Array(width*4),selectionTexture=new T.DataTexture(selectedData,width,1);selectionTexture.needsUpdate=true;
  const materials:T.Material[]=[],geometries:T.BufferGeometry[]=[],pickers:(T.Mesh|undefined)[]=[],centers=atlas.parts.map(p=>new T.Vector3().fromArray(p.bounds[0]).add(new T.Vector3().fromArray(p.bounds[1])).multiplyScalar(.5));
  const offsets:T.Vector3[]=[],bounds=atlas.parts.map(p=>new T.Box3(new T.Vector3().fromArray(p.bounds[0]),new T.Vector3().fromArray(p.bounds[1])));
  let oxygenFlow: ReturnType<typeof createOxygenFlow> | undefined;
  let coriFlow: ReturnType<typeof createCoriFlow> | undefined;
  let lastCoriPlay: FlowPlay | null = null;
  let bileFlow: ReturnType<typeof createBileFlow> | undefined;
  let lastBilePlay: FlowPlay | null = null;
  let saltatoryFlow: ReturnType<typeof createSaltatoryFlow> | undefined;
  let lastSaltatoryPlay: FlowPlay | null = null;
  let jejunalFlow: ReturnType<typeof createJejunalFlow> | undefined;
  let lastJejunalPlay: FlowPlay | null = null;
  let gastricFlow: ReturnType<typeof createGastricFlow> | undefined;
  let lastGastricPlay: FlowPlay | null = null;
  let micturitionFlow: ReturnType<typeof createMicturitionFlow> | undefined;
  let lastMicturitionPlay: FlowPlay | null = null;
  let spleenFlow: ReturnType<typeof createSpleenFlow> | undefined;
  let lastSpleenPlay: FlowPlay | null = null;
  let hemostasisFlow: ReturnType<typeof createHemostasisFlow> | undefined;
  let lastHemostasisPlay: FlowPlay | null = null;
  let ureterFlow: ReturnType<typeof createUreterFlow> | undefined;
  let lastUreterPlay: FlowPlay | null = null;
  let thymusFlow: ReturnType<typeof createThymusFlow> | undefined;
  let lastThymusPlay: FlowPlay | null = null;
  let mucoFlow: ReturnType<typeof createMucociliaryFlow> | undefined;
  let lastMucoPlay: FlowPlay | null = null;
  let tearFlow: ReturnType<typeof createLacrimalFlow> | undefined;
  let lastTearPlay: FlowPlay | null = null;
  let csfFlow: ReturnType<typeof createCsfFlow> | undefined;
  let lastCsfPlay: FlowPlay | null = null;
  let coronaryFlow: ReturnType<typeof createCoronaryFlow> | undefined;
  let lastCoronaryPlay: FlowPlay | null = null;
  let colonFlow: ReturnType<typeof createColonFlow> | undefined;
  let lastColonPlay: FlowPlay | null = null;
  let portalFlow: ReturnType<typeof createPortalFlow> | undefined;
  let lastPortalPlay: FlowPlay | null = null;
  let spermFlow: ReturnType<typeof createSpermFlow> | undefined;
  let lastSpermPlay: FlowPlay | null = null;
  let salivaFlow: ReturnType<typeof createSalivaFlow> | undefined;
  let lastSalivaPlay: FlowPlay | null = null;
  let retinaFlow: ReturnType<typeof createRetinaFlow> | undefined;
  let lastRetinaPlay: FlowPlay | null = null;
  let raasFlow: ReturnType<typeof createRaasFlow> | undefined;
  let lastRaasPlay: FlowPlay | null = null;
  let vitdFlow: ReturnType<typeof createVitaminDFlow> | undefined;
  let lastVitdPlay: FlowPlay | null = null;
  let glottalFlow: ReturnType<typeof createGlottalOpeningFlow> | undefined;
  let lastGlottalPlay: FlowPlay | null = null;
  const larynxIndices=new Map<string,number>(glottalIds.map(id=>[id,atlas.parts.findIndex(p=>p.id===id)] as const));
  let calfFlow: ReturnType<typeof createCalfPumpFlow> | undefined;
  let lastCalfPlay: FlowPlay | null = null;
  const soleusIndex=atlas.parts.findIndex(p=>p.id===SOLEUS), calfVeinIndex=atlas.parts.findIndex(p=>p.id===CALF_VEIN);
  let lensFlow: ReturnType<typeof createAccommodationFlow> | undefined;
  let lastLensPlay: FlowPlay | null = null;
  const eyeIndex = (id:string) => atlas.parts.findIndex(p => p.id === id);
  const eyeIndices = {lens:eyeIndex(EYE_PARTS.lens), corona:eyeIndex(EYE_PARTS.corona), zonule:eyeIndex(EYE_PARTS.zonule), retina:eyeIndex(EYE_PARTS.retina)};
  let swallowFlow: ReturnType<typeof createSwallowFlow> | undefined;
  let lastSwallowPlay: FlowPlay | null = null;
  const esophagusIndex=atlas.parts.findIndex(p=>p.id===ESOPHAGUS);
  let hpaFlow: ReturnType<typeof createCortisolFlow> | undefined;
  let lastHpaPlay: FlowPlay | null = null;
  let breathFlow: ReturnType<typeof createTidalBreathFlow> | undefined;
  let lastBreathPlay: FlowPlay | null = null;
  const diaphragmIndex=atlas.parts.findIndex(p=>p.id===DIAPHRAGM),tidalExcursion={value:0};
  let pupilFlow: ReturnType<typeof createPupilReflexFlow> | undefined;
  let lastPupilPlay: FlowPlay | null = null;
  let cycleFlow: ReturnType<typeof createCardiacCycleFlow> | undefined;
  let lastCyclePlay: FlowPlay | null = null;
  const studio=el.closest('main')!;
  const kidneyUpdate=renalFlow(scene,atlas,bounds);const tracks=bodyFlow(scene,atlas,bounds);const mi=atlas.parts.findIndex(p=>p.id==="FJ1442"),mc=centers[mi],twitch={value:0},muscleUpdate=muscleTrace(scene,bounds[mi]);
  let packingWidth=1,packingHeight=1;
  const markerPositions=new Float32Array(atlas.parts.length*3),markerGeometry=new T.BufferGeometry();markerGeometry.setAttribute('position',new T.BufferAttribute(markerPositions,3));
  const markerMaterial=new T.PointsMaterial({color:0x64748b,size:5,sizeAttenuation:false,transparent:true,opacity:.72,depthTest:false});
  markerMaterial.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif (distance(gl_PointCoord, vec2(0.5)) > 0.5) discard;');};
  const markers=new T.Points(markerGeometry,markerMaterial);markers.frustumCulled=false;markers.renderOrder=10;markers.visible=false;scene.add(markers);
  const hover=document.createElement('div');hover.className='part-hover';hover.setAttribute('role','tooltip');hover.hidden=true;el.appendChild(hover);
  type Target={index:number;x:number;y:number;left:number;right:number;top:number;bottom:number};let targets:Target[]=[];
  const projected=new T.Vector3();
  const findTarget=(x:number,y:number,radius:number)=>{
   let best=-1,score=Infinity;
   for(const t of targets){const dx=Math.max(t.left-x,0,x-t.right),dy=Math.max(t.top-y,0,y-t.bottom),distance=Math.hypot(dx,dy);if(distance>radius)continue;const candidate=distance+Math.hypot(t.x-x,t.y-y)*.025;if(candidate<score){score=candidate;best=t.index;}}
   return best;
  };
  const materialFor=(system:string)=>{
   const m=new T.MeshStandardMaterial({color:SYSTEMS.find(s=>s.id===system)?.color??'#aebbb8',metalness:.08,roughness:.53,side:T.DoubleSide,transparent:system==='integumentary',opacity:system==='integumentary'?.1:1,depthWrite:system!=='integumentary'});
   m.onBeforeCompile=shader=>{
    shader.uniforms.twitch=twitch;shader.uniforms.partState={value:partTexture};shader.uniforms.selectionState={value:selectionTexture};shader.uniforms.stateWidth={value:width};
    shader.vertexShader='uniform float twitch; attribute float partIndex; uniform sampler2D partState; uniform sampler2D selectionState; uniform float stateWidth; varying float partVisible; varying float partSelected;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec2 stateUv = vec2((partIndex + 0.5) / stateWidth, 0.5); vec4 state = texture2D(partState, stateUv); transformed += state.xyz; vec2 selection = texture2D(selectionState, stateUv).rg; partVisible = state.w * (1.0 - selection.g); partSelected = selection.r;');
    shader.fragmentShader='varying float partVisible; varying float partSelected;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif (partVisible < 0.5) discard;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.85, 0.78), partSelected * 0.75);');
   shader.vertexShader=shader.vertexShader.replace('transformed += state.xyz;',`if(abs(partIndex-${mi.toFixed(1)})<0.1){vec3 c=vec3(${mc.x},${mc.y},${mc.z});float h=clamp((position.y-c.y)/0.235,-1.0,1.0);float w=1.0-h*h;transformed.xz=c.xz+(position.xz-c.xz)*(1.0+0.40*twitch*w);transformed.y-=0.046*h*w*twitch;} transformed += state.xyz;`);
    if(system==='muscular'){shader.uniforms.tidalExcursion=tidalExcursion;shader.vertexShader=diaphragmShader(shader.vertexShader,diaphragmIndex);}
   };if(system==='muscular')m.customProgramCacheKey=()=>`atlas-muscle-dome-${diaphragmIndex}`;materials.push(m);return m;
  };
  const mats=new Map(SYSTEMS.map(s=>[s.id,materialFor(s.id)]));
  const batches:{mesh:T.Mesh;members:number[]}[]=[];
  let loaded=0;
  const loadChunk=async(ci:number)=>{
   const chunk=atlas.chunks[ci],compressed=!['127.0.0.1','localhost'].includes(location.hostname)&&!!chunk.gzip&&typeof DecompressionStream!=='undefined';const response=await fetch((compressed?chunk.gzip!:chunk.url)+"?atlas=bodyflow-v1",{signal:abort.signal});const buffer=await decodeModelResponse(response,chunk.bytes,compressed);if(disposed)return;
   const groups=new Map<string,T.BufferGeometry[]>();
   atlas.parts.forEach((p,i)=>{
    if(p.chunk!==ci)return;
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(buffer,p.positions,p.vertexCount*3),3));
    // GPU normalized signed-short normals keep the complete atlas compact in memory.
    g.setAttribute('normal',new T.BufferAttribute(new Int16Array(buffer,p.normals,p.vertexCount*3),3,true));g.setIndex(new T.BufferAttribute(new Uint32Array(buffer,p.indices,p.indexCount),1));
    g.boundingBox=bounds[i].clone();g.computeBoundingSphere();const pick=new T.Mesh(g);pick.matrixAutoUpdate=false;pickers[i]=pick;geometries.push(g);
    g.setAttribute('partIndex',new T.BufferAttribute(new Float32Array(p.vertexCount).fill(i),1));
    const list=groups.get(p.system)??[];list.push(g);groups.set(p.system,list);
   });
   groups.forEach((gs,system)=>{const geometry=mergeGeometries(gs,false);if(!geometry)throw new Error('Could not assemble anatomy geometry.');geometries.push(geometry);const mesh=new T.Mesh(geometry,mats.get(system as never));mesh.frustumCulled=false;scene.add(mesh);batches.push({mesh,members:atlas.parts.flatMap((p,i)=>p.chunk===ci&&p.system===system?[i]:[])});});
   lastState=null;loaded++;onProgress(Math.round(loaded/atlas.chunks.length*100));dirty=true;
  };
  (async()=>{try{let cursor=0;await Promise.all(Array.from({length:3},async()=>{while(cursor<atlas.chunks.length){const i=cursor++;await loadChunk(i);}}));if(!disposed){ready=true;dirty=true;}}catch(e){if(!disposed)onError(e instanceof Error?e.message:'Could not load the anatomy.');}})();
  const fit=(view:string,extent=0)=>{
   const aspect=camera.aspect,mobile=el.clientWidth<768,normalDistance=mobile?Math.max(4.5,1.8*el.clientHeight/Math.max(160,el.clientHeight-350)/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2)))):4;
   const reservedHeight=mobile?350:270;const availableAspect=Math.max(.35,(el.clientWidth-(mobile?40:340))/Math.max(160,el.clientHeight-reservedHeight));const atlasDistance=Math.max(packingHeight,packingWidth/availableAspect)/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2)))*(el.clientHeight/Math.max(160,el.clientHeight-reservedHeight))*1.08;
   const distance=T.MathUtils.lerp(normalDistance,Math.max(.2,atlasDistance),extent);if(extent>.8)view='front';
   const direction=view==='front'?new T.Vector3(0,.02,1):view==='back'?new T.Vector3(0,.02,-1):view==='side'?new T.Vector3(1,.02,0):new T.Vector3(.35,.06,1).normalize();
   controls.target.set(extent>.1&&el.clientWidth>767?-packingWidth*.12:0,extent>.1||mobile?.85:.68,0);camera.position.copy(controls.target).addScaledVector(direction,distance);controls.update();dirty=true;
  };
  const usesFixedFocus=(key?:number)=>key===CORI_KEY||key===BILE_KEY||key===CYCLE_KEY||key===PUPIL_KEY||key===BREATH_KEY||key===HPA_KEY;
  const hasResponsiveCamera=(key?:number)=>!!teaching.current?.focus||key===OXYGEN_KEY||usesFixedFocus(key);
  let reframeCourse=false;
  const resize=()=>{layoutKey='';lastState=null;renderer.setPixelRatio(Math.min(devicePixelRatio,el.clientWidth<768||el.clientHeight<600?1.5:2));camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();renderer.setSize(el.clientWidth,el.clientHeight);if(hasResponsiveCamera(teaching.current?.key)){reframeCourse=true;dirty=true;}else fit(latest.current.view,amount);};const observer=new ResizeObserver(resize);observer.observe(el);
  const raycaster=new T.Raycaster(),pointer=new T.Vector2(),tap=new PointerTap(),worldBox=new T.Box3(),hitPoint=new T.Vector3();
  const down=(e:PointerEvent)=>{hover.hidden=true;tap.down(e.pointerId,e.clientX,e.clientY,e.pointerType==='touch'?12:5);};
  const move=(e:PointerEvent)=>{tap.move(e.pointerId,e.clientX,e.clientY);if(e.buttons||amount<.5||e.pointerType==='touch'){hover.hidden=true;return;}const rect=el.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top,index=findTarget(x,y,12);hover.hidden=index<0;renderer.domElement.style.cursor=index<0?'grab':'pointer';if(index>=0){hover.textContent=atlas.parts[index].name;hover.style.left=`${Math.max(8,Math.min(x+14,el.clientWidth-260))}px`;hover.style.top=`${Math.max(8,Math.min(y+18,el.clientHeight-55))}px`;}};
  const cancel=(e:PointerEvent)=>tap.cancel(e.pointerId);
  const up=(e:PointerEvent)=>{
   const validTap=tap.up(e.pointerId,e.clientX,e.clientY);if(!validTap||!ready)return;const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);
   let nearest=Infinity,found=-1;const hasSolid=atlas.parts.some((p,i)=>p.system!=='integumentary'&&data[i*4+3]>.5);
   pickers.forEach((mesh,i)=>{if(!mesh||data[i*4+3]<.5||(hasSolid&&atlas.parts[i].system==='integumentary'))return;worldBox.copy(bounds[i]).translate(mesh.position);if(!raycaster.ray.intersectBox(worldBox,hitPoint))return;const hits=raycaster.intersectObject(mesh,false);if(hits[0]&&hits[0].distance<nearest){nearest=hits[0].distance;found=i;}});
   if(found<0&&amount>.45)found=findTarget(e.clientX-rect.left,e.clientY-rect.top,e.pointerType==='touch'?24:16);if(found>=0){hover.hidden=true;select.current(atlas.parts[found].id);}
  };
  renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',cancel);
  // One renderer and one RAF throughout the lesson. Bookmark the actual orbit, not the view preset.
  let bookmark:{pos:T.Vector3;target:T.Vector3;view:typeof camera.view;amount:number}|null=null;
  let lessonKey='',pins:{el:HTMLSpanElement;at:T.Vector3;side?:'left'|'right'}[]=[];
  const clearPins=()=>{for(const p of pins)p.el.remove();pins=[]};
  // Discard residual drag velocity before changing coordinate frames. Otherwise
  // OrbitControls applies the lesson's damped drag to the restored atlas camera.
  const clearOrbitMotion=()=>{const damping=controls.enableDamping,auto=controls.autoRotate;
   controls.enableDamping=false;controls.autoRotate=false;controls.update();controls.enableDamping=damping;controls.autoRotate=auto;};
  const clock=new T.Clock();let lastExtent=-1,lastOxygenPlay:FlowPlay|null=null;
  const animate=()=>{
   if(disposed)return;frame=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05),s=latest.current;
   const lv=teaching.current;
   if(lv&&!bookmark){bookmark={pos:camera.position.clone(),target:controls.target.clone(),view:camera.view?{...camera.view}:null,amount};if(lv.focus||usesFixedFocus(lv.key))clearOrbitMotion();amount=0;lastState=null;}
   if(!lv&&bookmark){if(lastCoriPlay||lastBilePlay||lastCyclePlay||lastPupilPlay||lastBreathPlay||lastHpaPlay||lastSwallowPlay||lastLensPlay||lastCalfPlay||lastGlottalPlay||lastSaltatoryPlay||lastJejunalPlay||lastGastricPlay||lastMicturitionPlay||lastSpleenPlay||lastHemostasisPlay||lastUreterPlay||lastThymusPlay||lastMucoPlay||lastTearPlay||lastCsfPlay||lastCoronaryPlay||lastColonPlay||lastPortalPlay||lastSpermPlay||lastSalivaPlay||lastRetinaPlay||lastRaasPlay||lastVitdPlay)clearOrbitMotion();amount=bookmark.amount;lastState=null;}
   const changed=lastState?.visible!==s.visible||lastState?.selected!==s.selected||lastState?.isolate!==s.isolate;
   const moving=Math.abs(amount-s.explode)>.0001;
   if(moving){amount=T.MathUtils.damp(amount,s.explode,8,dt);dirty=true;}
   if(changed||moving||lastExtent<0){
    const visible=new Set(s.visible),selection=new Set(s.selected);
    const visibleParts=atlas.parts.filter(p=>s.isolate?selection.has(p.id):visible.has(p.system)||selection.has(p.id));
    const nextLayoutKey=visibleParts.map(p=>p.id).join(',')+':'+camera.aspect.toFixed(3);
    if(nextLayoutKey!==layoutKey){const layout=createExplosionLayout(visibleParts,camera.aspect);packingWidth=layout.width;packingHeight=layout.height;atlas.parts.forEach((p,i)=>{const cell=layout.cells.get(p.id);offsets[i]=cell?new T.Vector3(cell.x,cell.y+.85,0):centers[i].clone();});layoutKey=nextLayoutKey;if(amount>.05&&!s.isolate)fit(s.view,Math.max(0,(amount-.3)/.7));}

    atlas.parts.forEach((p,i)=>{
     const c=centers[i],destination=offsets[i];let dx=0,dy=0,dz=0;
     if(amount<=.45){const t=amount/.45;const group=SYSTEMS.findIndex(sys=>sys.id===p.system);const angle=group/SYSTEMS.length*Math.PI*2;dx=Math.sin(angle)*t*.48;dy=(c.y-.85)*t*.28;dz=Math.cos(angle)*t*.48;}
     else {const t=(amount-.45)/.55,group=SYSTEMS.findIndex(sys=>sys.id===p.system),angle=group/SYSTEMS.length*Math.PI*2;dx=T.MathUtils.lerp(Math.sin(angle)*.48,destination.x-c.x,t);dy=T.MathUtils.lerp((c.y-.85)*.28,destination.y-c.y,t);dz=T.MathUtils.lerp(Math.cos(angle)*.48,-c.z,t);}
     const selected=selection.has(p.id);data.set([dx,dy,dz,(s.isolate?selected:visible.has(p.system)||selected)?1:0],i*4);selectedData[i*4]=selected?255:0;
     // Per-lesson morphing surfaces replace only their own batch drawing; original triangles remain pickable.
     selectedData[i*4+1]=(lv?.key===LENS_KEY||lv?.key===CALF_KEY||lv?.key===GLOTTAL_KEY||lv?.key===SALTATORY_KEY||lv?.key===JEJUNAL_KEY||lv?.key===GASTRIC_KEY||lv?.key===MICTURITION_KEY||lv?.key===SPLEEN_KEY||lv?.key===HEMOSTASIS_KEY||lv?.key===URETER_KEY||lv?.key===THYMUS_KEY||lv?.key===MUCO_KEY||lv?.key===TEAR_KEY||lv?.key===CSF_KEY||lv?.key===CORONARY_KEY||lv?.key===COLON_KEY||lv?.key===PORTAL_KEY||lv?.key===SPERM_KEY||lv?.key===SALIVA_KEY||lv?.key===RETINA_KEY)&&selected?255:0;
     markerPositions.set(data[i*4+3]>.5?[c.x+dx,c.y+dy,c.z+dz]:[10000,10000,10000],i*3);const mesh=pickers[i];if(mesh){mesh.position.set(dx,dy,dz);mesh.updateMatrix();mesh.updateMatrixWorld(true);}
    });for(const b of batches)b.mesh.visible=b.members.some(i=>data[i*4+3]>.5);partTexture.needsUpdate=true;selectionTexture.needsUpdate=true;markerGeometry.attributes.position.needsUpdate=true;lastState=s;lastExtent=amount;dirty=true;
   }
   if(s.view!==lastView||s.reset!==lastReset){fit(s.view,amount);lastView=s.view;lastReset=s.reset;}
   if(moving&&!s.isolate)fit(amount>.5?'front':s.view,Math.max(0,(amount-.3)/.7));
   const isolateKey=s.isolate?s.selected.join(',')+':'+s.reset+':'+s.inspectorOpen+':'+camera.aspect:'';
   if(isolateKey!==lastIsolate||(s.isolate&&moving)){
    if(s.isolate){const box=new T.Box3();atlas.parts.forEach((p,i)=>{if(s.selected.includes(p.id))box.union(bounds[i].clone().translate(new T.Vector3(data[i*4],data[i*4+1],data[i*4+2])));});
     if(!box.isEmpty()){const center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());const w=el.clientWidth,h=el.clientHeight,mobile=w<768,landscape=w>h&&h<=600;let left=20,right=w-20,top=mobile?175:110,bottom=h-170;if(s.inspectorOpen){if(landscape){right=w-335;top=100;bottom=h-125;}else if(mobile){const sheet=document.querySelector('.detail-sheet')?.getBoundingClientRect(),header=document.querySelector('.identity')?.getBoundingClientRect();top=(header?.bottom??94)+16;bottom=(sheet?.top??h*.58-139)-16;}else{right=w-370;left=w>1100?285:25;}}const availableWidth=Math.max(150,right-left),availableHeight=Math.max(40,bottom-top);camera.setViewOffset(w,h,w/2-(left+right)/2,h/2-(top+bottom)/2,w,h);const distance=Math.max(.07,Math.max(size.y*h/availableHeight,size.x*w/availableWidth/camera.aspect,size.z)/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2)))*1.35);controls.maxDistance=Math.max(40,distance*2);controls.target.copy(center);camera.position.copy(center).add(new T.Vector3(.2,.1,1).normalize().multiplyScalar(distance));controls.update();dirty=true;}
    }else if(lastIsolate){camera.clearViewOffset();fit(s.view,amount);}
    lastIsolate=isolateKey;
   }
   const nextKey=lv?[lv.key,el.clientWidth,el.clientHeight].join(':'):'';
   if(lv&&(lessonKey!==nextKey||(hasResponsiveCamera(lv.key)&&reframeCourse))){
    reframeCourse=false; clearPins();const w=el.clientWidth,h=el.clientHeight,box=new T.Box3();
    for(const group of lv.labels){const b=new T.Box3();for(const id of group.ids){const i=atlas.parts.findIndex(p=>p.id===id);if(i>=0)b.union(bounds[i])}box.union(b);
     const tag=document.createElement('span');tag.className='organ-pin';tag.textContent=group.name;
     const triggerId=group.startPart??(lv.key===OXYGEN_KEY&&group.name.endsWith('肺')?group.ids[0]:lv.key===417&&group.name.endsWith('肾')?group.ids[0]:lv.key===416?'FJ1442':lv.key===415&&group.name==='胰腺'?'FJ1895':null);
     const pinClass=lv.focus?.pinClass??(lv.key===HPA_KEY?'hpa-pin':lv.key===BREATH_KEY?'breath-pin':lv.key===PUPIL_KEY?'pupil-pin':lv.key===CYCLE_KEY?'cycle-pin':lv.key===BILE_KEY?'bile-pin':lv.key===CORI_KEY?'cori-pin':null);
     if(pinClass){tag.classList.add(pinClass);tag.dataset.organ=group.name;}
     if(triggerId){tag.style.pointerEvents='auto';tag.style.cursor='pointer';tag.tabIndex=0;tag.setAttribute('role','button');tag.setAttribute('aria-label','点击'+group.name+'开始播放');tag.onclick=()=>select.current(triggerId);tag.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tag.click()}}}
     if(lv.key===OXYGEN_KEY){tag.classList.add('oxygen-pin');tag.dataset.organ=group.name;if(triggerId)tag.textContent=group.name+(w<700?' · 开始':' · 点此开始');}
     el.appendChild(tag);pins.push({el:tag,at:group.anchor?new T.Vector3(...group.anchor):b.getCenter(new T.Vector3()),side:group.side});}
    const narrow=w<780,availW=narrow?w:w-Math.min(490,w*.44)-32,availH=narrow?h*.34:h*.73;
    const c=lv.close?box.getCenter(new T.Vector3()):new T.Vector3(0,.86,0),size=box.getSize(new T.Vector3());
    const dist=lv.close?Math.max(size.y*h/availH,size.x*h/availW,size.z)*2.6:1.85*h/availH*1.65;
    camera.setViewOffset(w,h,(w-availW)/2,narrow?h*.27:0,w,h);
    let distance=dist;
    if(lv.key===OXYGEN_KEY){c.set(0,.91,0);const reserve=w<700?Math.min(h*.50,Math.max(238,Math.min(h*.33,273))):0;
      if(reserve)camera.setViewOffset(w,h,w*.19,reserve/2,w,h);else camera.clearViewOffset();distance=Math.max(3.12*h/(h-reserve),1.2/camera.aspect);}
    else if(lv.key===CORI_KEY){
     const portrait=w<700&&h>w, reserve=portrait?Math.min(h*.44,320):0;
     c.set(-.035,1.01,0);distance=Math.max(2.45*h/(h-reserve),1.05/camera.aspect);
     camera.setViewOffset(w,h,portrait?0:-w*.095,reserve/2,w,h);
    }
    else if(lv.focus){
     const {center,distance:base,width,portraitReserve}=lv.focus;
     const portrait=w<700&&h>w,panel=portrait?0:Math.min(394,w*.43)+16;
     const reserve=portrait?Math.min(portraitReserve,h*.48):0;
     c.set(...center);distance=Math.max(base*h/(h-reserve),width*h/Math.max(140,w-panel-32));
     camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
    }
    else if(lv.key===HPA_KEY){
     const portrait=w<700&&h>w,panel=portrait?0:Math.min(394,w*.43)+16,reserve=portrait?Math.min(360,h*.48):0;
     c.set(0,1.385,.001);distance=Math.max(1.02,1.03*h/(h-reserve),.42*h/Math.max(140,w-panel-28));
     camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
    }
    else if(lv.key===BREATH_KEY){
     const portrait=w<700&&h>w, panel=portrait?0:Math.min(394,w*.43)+16, reserve=portrait?Math.min(330,h*.45):0;
     c.set(0,1.285,.012);distance=Math.max(.81,.53*h/Math.max(150,w-panel-36),.88*h/(h-reserve));
     camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
    }
    else if(lv.key===PUPIL_KEY){
     const portrait=w<700&&h>w, panel=portrait?0:Math.min(394,w*.43)+16, reserve=portrait?Math.min(310,h*.42):0;
     c.set(-.00065,1.602,.025);distance=Math.max(.31,(portrait?.194:.148)*h/Math.max(130,w-panel-36),.17*h/(h-reserve));
     camera.setViewOffset(w,h,-panel/2,reserve/2,w,h);
    }
    else if(lv.key===BILE_KEY||lv.key===CYCLE_KEY){
     const portrait=w<700&&h>w, sidePanel=portrait?0:Math.min(394,w*.43)+16;
     const bottomPanel=portrait?Math.min(350,h*.48):0;
     if(lv.key===CYCLE_KEY)c.set(.027,1.312,.024);else c.set(-.007,1.134,.035);
     distance=Math.max(.60,.31*h/Math.max(130,w-sidePanel-50),.35*h/(h-bottomPanel));
     camera.setViewOffset(w,h,-sidePanel/2,bottomPanel/2,w,h);
    }
    else if(lv.key===417){camera.clearViewOffset();c.set(0,1.32,0);distance=Math.max(1.55,1.03/camera.aspect);}
    else if(lv.key===416){camera.clearViewOffset();c.set(-.10,.77,0);distance=Math.max(1.4,.9/camera.aspect);}
    else if(lv.key===415){camera.clearViewOffset();c.set(0,1.01,0);distance=Math.max(1.95,1.05/camera.aspect);}
    const direction=lv.focus?.direction?new T.Vector3(...lv.focus.direction):lv.key===PUPIL_KEY?new T.Vector3(.04,.38,1):new T.Vector3(.12,.03,1);
    controls.target.copy(c);camera.position.copy(c).add(direction.normalize().multiplyScalar(distance));controls.update();dirty=true;
   }else if(!lv&&bookmark){clearPins();camera.view=bookmark.view;camera.updateProjectionMatrix();camera.position.copy(bookmark.pos);controls.target.copy(bookmark.target);controls.update();bookmark=null;dirty=true;}
   lessonKey=nextKey;
   controls.enableRotate=amount<.8;controls.mouseButtons.LEFT=amount<.8?T.MOUSE.ROTATE:T.MOUSE.PAN;controls.touches.ONE=amount<.8?T.TOUCH.ROTATE:T.TOUCH.PAN;ground.visible=platform.visible=ring.visible=innerRing.visible=amount<.5&&!s.isolate;markers.visible=amount>.75;controls.autoRotate=s.rotate&&!s.isolate&&amount<.4;controls.autoRotateSpeed=.65;controls.update();if(controls.autoRotate)dirty=true;
   const f=flowRef.current;const mplay=lv?.key===416?f:null;muscleUpdate(mplay??null);twitch.value=mplay?.started?strength(mplay.at):0;const kp=lv?.key===417?f:null;kidneyUpdate(kp??null);const op=lv?.key===OXYGEN_KEY?f:null;
   tracks.update(lv?.key===415?f??null:null,camera);
   const saltatoryPlay=lv?.key===SALTATORY_KEY?f:null;
   if(saltatoryPlay&&lv){
    if(saltatoryPlay!==lastSaltatoryPlay)dirty=true;
    if(dirty&&ready){
     saltatoryFlow??=createSaltatoryFlow(scene,id=>pickers[atlas.parts.findIndex(p=>p.id===id)]!.geometry);
     camera.updateMatrixWorld();
     saltatoryFlow.update(saltatoryFrame(saltatoryPlay.at),saltatoryPlay.started,camera,el.clientHeight);
     const [entry,forehead,orbit]=pins;
     entry.at.set(...(saltatoryPlay.started?nervePoint(nerveNodes[1].u):lv.labels[0].anchor!));
     const labels=saltatoryPlay.started?['B · 中间结','A · 额部侧','C · 眶深侧']:['左额神经 · 开始','额部侧','眶深侧'];
     [entry,forehead,orbit].forEach((pin,i)=>{if(pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else saltatoryFlow?.hide();
   lastSaltatoryPlay=saltatoryPlay??null;
   const jejunalPlay=lv?.key===JEJUNAL_KEY?f:null;
   if(jejunalPlay){
    if(jejunalPlay!==lastJejunalPlay)dirty=true;
    if(dirty&&ready){
     jejunalFlow??=createJejunalFlow(scene,id=>pickers[atlas.parts.findIndex(p=>p.id===id)]!.geometry);
     jejunalFlow.update(jejunalFrame(jejunalPlay.at),jejunalPlay.started);
     const labels=jejunalPlay.started?['近段空肠','肠腔侧','组织液侧']:['近段空肠 · 开始','肠腔侧','组织液侧'];
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else jejunalFlow?.hide();
   lastJejunalPlay=jejunalPlay??null;
   const gastricPlay=lv?.key===GASTRIC_KEY?f:null;
   if(gastricPlay){
    if(gastricPlay!==lastGastricPlay)dirty=true;
    if(dirty&&ready){
     gastricFlow??=createGastricFlow(scene,id=>pickers[atlas.parts.findIndex(p=>p.id===id)]!.geometry);
     gastricFlow.update(gastricFrame(gastricPlay.at),gastricPlay.started);
     const labels=gastricPlay.started?['胃','胃腔侧','血液侧']:['胃 · 开始','胃腔侧','血液侧'];
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else gastricFlow?.hide();
   lastGastricPlay=gastricPlay??null;
   const micturitionPlay=lv?.key===MICTURITION_KEY?f:null;
   if(micturitionPlay){
    if(micturitionPlay!==lastMicturitionPlay)dirty=true;
    if(dirty&&ready){
     micturitionFlow??=createMicturitionFlow(scene,id=>pickers[atlas.parts.findIndex(p=>p.id===id)]!.geometry);
     micturitionFlow.update(micturitionFrame(micturitionPlay.at),micturitionPlay.started);
     const labels=micturitionPlay.started?['膀胱','膀胱颈','尿道外口']:['膀胱 · 开始','膀胱颈','尿道外口'];
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else micturitionFlow?.hide();
   lastMicturitionPlay=micturitionPlay??null;
   const spleenPlay=lv?.key===SPLEEN_KEY?f:null;
   if(spleenPlay){
    if(spleenPlay!==lastSpleenPlay)dirty=true;
    if(dirty&&ready){
     spleenFlow??=createSpleenFlow(scene,id=>pickers[atlas.parts.findIndex(p=>p.id===id)]!.geometry);
     spleenFlow.update(spleenFrame(spleenPlay.at),spleenPlay.started);
     const labels=spleenPlay.started?['脾','红髓','静脉窦']:['脾 · 开始','红髓','静脉窦'];
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else spleenFlow?.hide();
   lastSpleenPlay=spleenPlay??null;
   const hemostasisPlay=lv?.key===HEMOSTASIS_KEY?f:null;
   if(hemostasisPlay){
    if(hemostasisPlay!==lastHemostasisPlay)dirty=true;
    if(dirty&&ready){
     hemostasisFlow??=createHemostasisFlow(scene,id=>pickers[atlas.parts.findIndex(p=>p.id===id)]!.geometry);
     hemostasisFlow.update(hemostasisFrame(hemostasisPlay.at),hemostasisPlay.started);
     const labels=hemostasisPlay.started?['左肱动脉','损伤处','远心段']:['左肱动脉 · 开始','损伤处','远心段'];
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else hemostasisFlow?.hide();
   lastHemostasisPlay=hemostasisPlay??null;
   const ureterPlay=lv?.key===URETER_KEY?f:null;
   if(ureterPlay){
    if(ureterPlay!==lastUreterPlay)dirty=true;
    if(dirty&&ready){
     ureterFlow??=createUreterFlow(scene,id=>pickers[atlas.parts.findIndex(p=>p.id===id)]!.geometry);
     ureterFlow.update(ureterFrame(ureterPlay.at),ureterPlay.started);
     const labels=ureterPlay.started?['肾盂','输尿管','膀胱']:['肾盂','输尿管 · 开始','膀胱'];
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else ureterFlow?.hide();
   lastUreterPlay=ureterPlay??null;
   const thymusPlay=lv?.key===THYMUS_KEY?f:null;
   if(thymusPlay){
    if(thymusPlay!==lastThymusPlay)dirty=true;
    if(dirty&&ready){
     thymusFlow??=createThymusFlow(scene,id=>pickers[atlas.parts.findIndex(p=>p.id===id)]!.geometry);
     thymusFlow.update(thymusFrame(thymusPlay.at),thymusPlay.started);
     const labels=thymusPlay.started?['胸腺','皮质','髓质']:['胸腺 · 开始','皮质','髓质'];
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else thymusFlow?.hide();
   lastThymusPlay=thymusPlay??null;
   const mucoPlay=lv?.key===MUCO_KEY?f:null;
   if(mucoPlay){
    if(mucoPlay!==lastMucoPlay)dirty=true;
    if(dirty&&ready){
     mucoFlow??=createMucociliaryFlow(scene,id=>pickers[atlas.parts.findIndex(p=>p.id===id)]!.geometry);
     mucoFlow.update(mucoFrame(mucoPlay.at),mucoPlay.started);
     const labels=mucoPlay.started?['气管','纤毛上皮','喉']:['气管 · 开始','纤毛上皮','喉'];
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else mucoFlow?.hide();
   lastMucoPlay=mucoPlay??null;
   const tearPlay=lv?.key===TEAR_KEY?f:null;
   if(tearPlay){
    if(tearPlay!==lastTearPlay)dirty=true;
    if(dirty&&ready){
     tearFlow??=createLacrimalFlow(scene,id=>pickers[atlas.parts.findIndex(p=>p.id===id)]!.geometry);
     tearFlow.update(tearFrame(tearPlay.at),tearPlay.started);
     const labels=tearPlay.started?['泪腺','角膜','鼻泪管']:['泪腺 · 开始','角膜','鼻泪管'];
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else tearFlow?.hide();
   lastTearPlay=tearPlay??null;
   const csfPlay=lv?.key===CSF_KEY?f:null;
   if(csfPlay){
    if(csfPlay!==lastCsfPlay)dirty=true;
    if(dirty&&ready){
     csfFlow??=createCsfFlow(scene,id=>pickers[atlas.parts.findIndex(p=>p.id===id)]!.geometry);
     csfFlow.update(csfFrame(csfPlay.at),csfPlay.started);
     const labels=csfPlay.started?['脉络丛','侧脑室','第四脑室']:['脉络丛 · 开始','侧脑室','第四脑室'];
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else csfFlow?.hide();
   lastCsfPlay=csfPlay??null;
   const coronaryPlay=lv?.key===CORONARY_KEY?f:null;
   if(coronaryPlay){
    if(coronaryPlay!==lastCoronaryPlay)dirty=true;
    if(dirty&&ready){
     coronaryFlow??=createCoronaryFlow(scene,id=>pickers[atlas.parts.findIndex(p=>p.id===id)]!.geometry);
     coronaryFlow.update(coronaryFrame(coronaryPlay.at),coronaryPlay.started);
     const labels=coronaryPlay.started?['左冠状动脉','心中静脉','冠状窦']:['左冠状动脉 · 开始','心中静脉','冠状窦'];
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else coronaryFlow?.hide();
   lastCoronaryPlay=coronaryPlay??null;
   const colonPlay=lv?.key===COLON_KEY?f:null;
   if(colonPlay){
    if(colonPlay!==lastColonPlay)dirty=true;
    if(dirty&&ready){
     colonFlow??=createColonFlow(scene,id=>pickers[atlas.parts.findIndex(p=>p.id===id)]!.geometry);
     colonFlow.update(colonFrame(colonPlay.at),colonPlay.started);
     const labels=colonPlay.started?['升结肠','横结肠','降结肠','直肠']:['升结肠 · 开始','横结肠','降结肠','直肠'];
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else colonFlow?.hide();
   lastColonPlay=colonPlay??null;
   const portalPlay=lv?.key===PORTAL_KEY?f:null;
   if(portalPlay){
    if(portalPlay!==lastPortalPlay)dirty=true;
    if(dirty&&ready){
     portalFlow??=createPortalFlow(scene,id=>pickers[atlas.parts.findIndex(p=>p.id===id)]!.geometry);
     portalFlow.update(portalFrame(portalPlay.at),portalPlay.started);
     const labels=portalPlay.started?['回肠','脾','门静脉','肝脏']:['回肠 · 开始','脾','门静脉','肝脏'];
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else portalFlow?.hide();
   lastPortalPlay=portalPlay??null;
   const spermPlay=lv?.key===SPERM_KEY?f:null;
   if(spermPlay){
    if(spermPlay!==lastSpermPlay)dirty=true;
    if(dirty&&ready){
     spermFlow??=createSpermFlow(scene,id=>pickers[atlas.parts.findIndex(p=>p.id===id)]!.geometry);
     spermFlow.update(spermFrame(spermPlay.at),spermPlay.started);
     const labels=spermPlay.started?['睾丸','输精管','精囊','前列腺','尿道']:['睾丸 · 开始','输精管','精囊','前列腺','尿道'];
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else spermFlow?.hide();
   lastSpermPlay=spermPlay??null;
   const salivaPlay=lv?.key===SALIVA_KEY?f:null;
   if(salivaPlay){
    if(salivaPlay!==lastSalivaPlay)dirty=true;
    if(dirty&&ready){
     salivaFlow??=createSalivaFlow(scene,id=>pickers[atlas.parts.findIndex(p=>p.id===id)]!.geometry);
     salivaFlow.update(salivaFrame(salivaPlay.at),salivaPlay.started);
     const labels=salivaPlay.started?['下颌下腺','舌下腺','舌','延髓']:['下颌下腺 · 开始','舌下腺','舌','延髓'];
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else salivaFlow?.hide();
   lastSalivaPlay=salivaPlay??null;
   const retinaPlay=lv?.key===RETINA_KEY?f:null;
   if(retinaPlay){
    if(retinaPlay!==lastRetinaPlay)dirty=true;
    if(dirty&&ready){
     retinaFlow??=createRetinaFlow(scene,id=>pickers[atlas.parts.findIndex(p=>p.id===id)]!.geometry);
     retinaFlow.update(retinaFrame(retinaPlay.at),retinaPlay.started);
     const labels=retinaPlay.started?['视网膜','角膜','晶状体','视神经']:['视网膜 · 开始','角膜','晶状体','视神经'];
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else retinaFlow?.hide();
   lastRetinaPlay=retinaPlay??null;
   const raasPlay=lv?.key===RAAS_KEY?f:null;
   if(raasPlay){
    if(raasPlay!==lastRaasPlay)dirty=true;
    if(dirty&&ready){
     raasFlow??=createRaasFlow(scene);
     const current=raasFrame(raasPlay.at);
     raasFlow.update(current,raasPlay.started);
     const labels=raasPinLabels(current,raasPlay.started);
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else raasFlow?.hide();
   lastRaasPlay=raasPlay??null;
   const vitdPlay=lv?.key===VITD_KEY?f:null;
   if(vitdPlay){
    if(vitdPlay!==lastVitdPlay)dirty=true;
    if(dirty&&ready){
     vitdFlow??=createVitaminDFlow(scene);
     const current=vitdFrame(vitdPlay.at);
     vitdFlow.update(current,vitdPlay.started);
     const labels=vitdPinLabels(current,vitdPlay.started);
     pins.forEach((pin,i)=>{if(i<labels.length&&pin.el.textContent!==labels[i])pin.el.textContent=labels[i];});
    }
   }else vitdFlow?.hide();
   lastVitdPlay=vitdPlay??null;
   const glottalPlay=lv?.key===GLOTTAL_KEY?f:null;
   if(glottalPlay){
    if(glottalPlay!==lastGlottalPlay)dirty=true;
    if(dirty&&ready){
     glottalFlow??=createGlottalOpeningFlow(scene,id=>pickers[larynxIndices.get(id)!]!.geometry);
     const current=glottalFrame(glottalPlay.at);
     camera.updateMatrixWorld();
     glottalFlow.update(current,glottalPlay.started,camera,el.clientHeight);
     for(const [i,pin] of pins.entries()){
      const {name,anchor,startPart,anatomicalSide,tissue}=glottalPins[i];
      pin.at.set(...tissuePoint(anatomicalSide,tissue,anchor,current.open));
      const label=startPart&&!glottalPlay.started?name+' · 开始':name;
      if(pin.el.textContent!==label)pin.el.textContent=label;
     }
    }
   }else glottalFlow?.hide();
   lastGlottalPlay=glottalPlay??null;
   const calfPlay=lv?.key===CALF_KEY?f:null;
   if(calfPlay&&lv){
    if(calfPlay!==lastCalfPlay)dirty=true;
    if(dirty){
     const muscle=pickers[soleusIndex]?.geometry,vein=pickers[calfVeinIndex]?.geometry;
     if(muscle&&vein)calfFlow??=createCalfPumpFlow(scene,muscle,vein);
     const current=calfFrame(calfPlay.at);camera.updateMatrixWorld();
     calfFlow?.update(current,calfPlay.started,camera,el.clientHeight);
     for(const [i,pin] of pins.entries()){
      const {name,anchor,startPart}=lv.labels[i];
      if(startPart&&anchor)calfFlow?.soleusPosition(pin.at,anchor,current.muscle);
      const label=startPart?(calfPlay.started?name:name+' · 开始'):name+' · '+(calfPlay.started?aperture(name==='近心瓣'?current.heartOpen:current.footOpen):'示意');
      if(pin.el.textContent!==label)pin.el.textContent=label;
     }
    }
   }else calfFlow?.hide();
   lastCalfPlay=calfPlay??null;
   const lensPlay=lv?.key===LENS_KEY?f:null;
   if(lensPlay){
    if(lensPlay!==lastLensPlay)dirty=true;
    if(dirty){
     if(!lensFlow){
      const lens=pickers[eyeIndices.lens]?.geometry, zonule=pickers[eyeIndices.zonule]?.geometry;
      const corona=pickers[eyeIndices.corona]?.geometry, retina=pickers[eyeIndices.retina]?.geometry;
      if(lens&&zonule&&corona&&retina)lensFlow=createAccommodationFlow(scene,{lens,zonule,corona,retina});
     }
     const current=accommodationFrame(lensPlay.at);
     lensFlow?.update(current,lensPlay.started);
     for(const [i,pin] of pins.entries()){
      const {name,anchor}=lensView.labels[i];
      if(anchor&&name!=='视网膜')pin.at.set(...anchor).lerp(projected.set(...nearEyePoint(...anchor)),current.shape);
      const label=name==='左晶状体'&&!lensPlay.started?'左晶状体 · 开始':name;
      if(pin.el.textContent!==label)pin.el.textContent=label;
     }
    }
   }else lensFlow?.hide();
   lastLensPlay=lensPlay??null;
   const swallow=lv?.key===SWALLOW_KEY?f:null;
   if(swallow){
    if(swallow!==lastSwallowPlay)dirty=true;
    if(dirty){
     const current=swallowFrame(swallow.at),wall=pickers[esophagusIndex]?.geometry;
     if(swallow.started&&wall){swallowFlow??=createSwallowFlow(scene,wall);swallowFlow.update(current);}else swallowFlow?.hide();
     for(const {el:tag} of pins){
      const organ=tag.dataset.organ!,entry=organ==='食管';
      const label=entry&&!swallow.started?'食管 · 开始':organ==='下括约区'&&swallow.started?`${organ} · ${current.gate}`:organ;
      if(tag.textContent!==label)tag.textContent=label;
     }
    }
   }else swallowFlow?.hide();
   lastSwallowPlay=swallow??null;
   if(lv?.focus&&f?.started&&dirty){
    for(const {el:tag} of pins){
     if(!tag.hasAttribute('role'))continue;
     tag.onclick=null;tag.onkeydown=null;tag.removeAttribute('role');tag.removeAttribute('aria-label');
     tag.removeAttribute('tabindex');tag.style.pointerEvents='none';tag.style.removeProperty('cursor');
    }
   }
   const hpa=lv?.key===HPA_KEY?f:null;
   if(hpa){
    if(hpa!==lastHpaPlay)dirty=true;
    if(dirty){const current=hpaFrame(hpa.at);
     if(hpa.started){hpaFlow??=createCortisolFlow(scene);hpaFlow.update(current,camera);}else hpaFlow?.hide();
     for(const {el:tag} of pins){const name=tag.dataset.organ!,label=hpaPinLabel(name,current,hpa.started);
      if(tag.textContent!==label)tag.textContent=label;
      if(hpa.started&&tag.hasAttribute('role')){tag.removeAttribute('role');tag.removeAttribute('aria-label');tag.tabIndex=-1;tag.style.pointerEvents='none';}
     }
    }
   }else hpaFlow?.hide();
   lastHpaPlay=hpa??null;
   const bp9=lv?.key===BREATH_KEY?f:null;
   if(bp9){
    if(bp9!==lastBreathPlay)dirty=true;
    if(dirty){const current=breathFrame(bp9.at);tidalExcursion.value=bp9.started?current.fill:0;
     if(bp9.started){breathFlow??=createTidalBreathFlow(scene);breathFlow.update(current);}else breathFlow?.hide();
     for(const {el:tag,at:anchor} of pins){const entry=tag.dataset.organ==='膈肌';
      if(entry)anchor.y=diaphragmY(diaphragmEntry[1],tidalExcursion.value);
      const label=entry?(bp9.started?'膈肌':'膈肌 · 开始'):bp9.started?`气管 · ${current.direction}`:'气管';
      if(tag.textContent!==label)tag.textContent=label;
      if(entry&&bp9.started&&tag.hasAttribute('role')){tag.removeAttribute('role');tag.removeAttribute('aria-label');tag.tabIndex=-1;tag.style.pointerEvents='none';}
     }
    }
   }else{tidalExcursion.value=0;breathFlow?.hide();}
   lastBreathPlay=bp9??null;
   const pp=lv?.key===PUPIL_KEY?f:null;
   if(pp){
    if(pp!==lastPupilPlay)dirty=true;
    if(dirty){const current=pupilFrame(pp.at);
     if(pp.started){pupilFlow??=createPupilReflexFlow(scene);pupilFlow.update(current);}else pupilFlow?.hide();
     for(const {el:tag} of pins){const name=tag.dataset.organ!,entry=name==='右虹膜';
      const label=name==='中脑'?'中脑 · 定位':!pp.started?(entry?'右虹膜 · 开始':name):current.i===4?(entry?'右眼 · 直接':'左眼 · 间接'):entry?'右眼 · 受光':'左眼 · 未照光';
      if(tag.textContent!==label)tag.textContent=label;
      if(entry&&pp.started&&tag.hasAttribute('role')){tag.removeAttribute('role');tag.removeAttribute('aria-label');tag.tabIndex=-1;tag.style.pointerEvents='none';}
     }
    }
   }else pupilFlow?.hide();
   lastPupilPlay=pp??null;
   const beat=lv?.key===CYCLE_KEY?f:null;
   if(beat){
    if(beat!==lastCyclePlay)dirty=true;
    if(dirty){
     const current=cycleFrame(beat.at);
     if(beat.started){cycleFlow??=createCardiacCycleFlow(scene);cycleFlow.update(current,camera);}else cycleFlow?.hide();
     for(const {el:tag} of pins){
      const organ=tag.dataset.organ!, entry=organ==='左心室腔';
      const opened=organ==='二尖瓣'?current.mitral:current.aortic;
      const label=entry?(beat.started?organ:'左心室腔 · 开始'):beat.started?`${organ} · ${opened?'开':'闭'}`:organ;
      if(tag.textContent!==label)tag.textContent=label;
      tag.dataset.open=String(!entry&&beat.started&&opened);
      if(entry&&beat.started&&tag.hasAttribute('role')){tag.removeAttribute('role');tag.removeAttribute('aria-label');tag.tabIndex=-1;tag.style.pointerEvents='none';}
     }
    }
   }else cycleFlow?.hide();
   lastCyclePlay=beat??null;
   const bp = lv?.key===BILE_KEY ? f : null;
   if(bp){
    if(bp!==lastBilePlay)dirty=true;
    if(dirty){
     const current=bileFrame(bp.at);
     if(bp.started){bileFlow??=createBileFlow(scene);bileFlow.update(current,camera);}else bileFlow?.hide();
     for(const {el:tag} of pins){
      const name=tag.dataset.organ, entry=name==='胆囊';
      tag.textContent=entry&&!bp.started?'胆囊 · 开始':name??'';
      tag.dataset.active=String(bp.started&&(current.i===1?name!=='十二指肠':name==='十二指肠'));
      if(entry&&bp.started){tag.removeAttribute('role');tag.removeAttribute('aria-label');tag.tabIndex=-1;tag.style.pointerEvents='none';}
     }
    }
   }else bileFlow?.hide();
   lastBilePlay=bp??null;
   const cp = lv?.key===CORI_KEY ? f : null;
   if (cp) {
    if (cp!==lastCoriPlay) dirty=true;
    if (dirty) {
     coriFlow??=createCoriFlow(scene,atlas,bounds);camera.updateMatrixWorld();coriFlow.update(cp,camera,studio,el);
     const stage=coriFrame(cp.at).i;
     for(const pin of pins){const tag=pin.el, name=tag.dataset.organ!;
      tag.textContent=cp.started?name:`${name} · 开始`;
      tag.dataset.active=String(cp.started&&(name==='肝脏'?(stage===2||stage===3):(stage===0||stage===5)));
      if(cp.started){tag.removeAttribute('role');tag.removeAttribute('aria-label');tag.tabIndex=-1;tag.style.pointerEvents='none';}
     }
    }
   } else coriFlow?.hide();
   lastCoriPlay=cp??null;
   if(op){
    if(op!==lastOxygenPlay)dirty=true;
    if(dirty){oxygenFlow??=createOxygenFlow(scene,atlas,bounds);const world=oxygenFlow.update(op,lv?.lungSide??'right',camera);camera.updateMatrixWorld();positionOxygenOverlay(studio,el,camera,world,projected);
      for(const pin of pins)pin.el.hidden=op.started===pin.el.dataset.organ?.endsWith('肺');}
   }else{oxygenFlow?.hide();}lastOxygenPlay=op??null;
   if(kp){dirty=true;for(const pin of pins){const base=pin.el.textContent?.slice(0,2);if(base==='左肾'||base==='右肾')pin.el.textContent=base+(kp.started?(kp.at>=20?' · 水重吸收 ↑':''):' · 点击播放');}}else if(mplay){dirty=true;for(const pin of pins)pin.el.textContent=!mplay.started?"右股外侧肌 · 点击播放":mplay.at>=31?"右股外侧肌 · 静息":mplay.at>=23?"右股外侧肌 · 舒张":mplay.at>=15?"右股外侧肌 · 收缩":"右股外侧肌 · 兴奋传递";}else if(f&&lv?.key===415){dirty=true;for(const pin of pins){const name=pin.el.textContent||'';if(name.startsWith('胰腺'))pin.el.textContent=f.started?'胰腺':'胰腺 · 点击播放';if(name.startsWith('肝脏'))pin.el.textContent=f.at>=16?'肝脏 · 减少供糖，增加储存':'肝脏';if(name.startsWith('右股'))pin.el.textContent=f.at>=16?'右股外侧肌 · 摄糖增加':'右股外侧肌';}}
   if(dirty){const used:number[]=[];for(const [i,p] of pins.entries()){const v=p.at.clone().project(camera),x=(v.x+1)*el.clientWidth/2,y=(1-v.y)*el.clientHeight/2;let yy=y;while(lv?.key!==OXYGEN_KEY&&used.some(a=>Math.abs(a-yy)<18))yy+=18;used.push(yy);p.el.style.left=x+'px';p.el.style.top=y+'px';p.el.style.setProperty('--pin-offset',(yy-y)+'px');p.el.classList.toggle('pin-left',p.side?p.side==='left':lv?.key===HPA_KEY?(p.el.dataset.organ==='下丘脑'||p.el.dataset.organ==='右肾上腺'):lv?.key===BREATH_KEY?p.el.dataset.organ==='膈肌':lv?.key===PUPIL_KEY?p.el.dataset.organ==='右虹膜':lv?.key===BILE_KEY?p.el.dataset.organ!=='胰腺':i%2===1);}
    renderer.render(scene,camera);targets=[];if(amount>.45){const hasSolid=atlas.parts.some((p,i)=>p.system!=='integumentary'&&data[i*4+3]>.5);atlas.parts.forEach((p,i)=>{if(data[i*4+3]<.5||(hasSolid&&p.system==='integumentary'))return;let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;for(let corner=0;corner<8;corner++){projected.set(p.bounds[(corner&1)?1:0][0]+data[i*4],p.bounds[(corner&2)?1:0][1]+data[i*4+1],p.bounds[(corner&4)?1:0][2]+data[i*4+2]).project(camera);const x=(projected.x+1)*el.clientWidth/2,y=(1-projected.y)*el.clientHeight/2;left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}projected.copy(centers[i]).add(new T.Vector3(data[i*4],data[i*4+1],data[i*4+2])).project(camera);if(projected.z< -1||projected.z>1)return;targets.push({index:i,x:(projected.x+1)*el.clientWidth/2,y:(1-projected.y)*el.clientHeight/2,left,right,top,bottom});});}dirty=false;}

  };animate();
  const contextLost=(e:Event)=>{e.preventDefault();onError('The 3D session was paused by your device. Reload to continue.');};renderer.domElement.addEventListener('webglcontextlost',contextLost);
  return()=>{clearPins();bileFlow?.dispose();lensFlow?.dispose();calfFlow?.dispose();glottalFlow?.dispose();saltatoryFlow?.dispose();jejunalFlow?.dispose();gastricFlow?.dispose();micturitionFlow?.dispose();spleenFlow?.dispose();hemostasisFlow?.dispose();ureterFlow?.dispose();thymusFlow?.dispose();mucoFlow?.dispose();tearFlow?.dispose();csfFlow?.dispose();coronaryFlow?.dispose();colonFlow?.dispose();portalFlow?.dispose();spermFlow?.dispose();salivaFlow?.dispose();retinaFlow?.dispose();raasFlow?.dispose();vitdFlow?.dispose();disposed=true;abort.abort();cancelAnimationFrame(frame);observer.disconnect();controls.dispose();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());scene.traverse(o=>{if(o instanceof T.Mesh&&!geometries.includes(o.geometry)){o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m.dispose());}});env.dispose();partTexture.dispose();selectionTexture.dispose();markerGeometry.dispose();markerMaterial.dispose();hover.remove();renderer.dispose();renderer.domElement.remove();};
 },[atlas]);
 return <div className="scene" ref={host}/>;
}



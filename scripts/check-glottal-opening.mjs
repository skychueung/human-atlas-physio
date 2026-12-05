// Local check against the original indexed atlas and the vertex transform used by the lesson.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {
  GLOTTAL_END, airwayPoint, glottalFrame, glottalIds, glottalView, jointPose,
  marks, moved, parts, sides, startsGlottal, tissuePoint, tissueWeight,
} from '../app/lesson/glottalOpening.ts';

const pub=new URL('../public/',import.meta.url);
const atlas=JSON.parse(readFileSync(new URL('models/atlas.json',pub)));
const chunks=new Map(), originals=new Map();
const frontSide=new T.MeshBasicMaterial(), doubleSide=new T.MeshBasicMaterial({side:T.DoubleSide});
const asVector=p=>new T.Vector3(...p);
const position=(mesh,i)=>new T.Vector3().fromBufferAttribute(mesh.geometry.getAttribute('position'),i);
function mesh(id,geometry,material){const m=new T.Mesh(geometry,material);m.name=id;return m;}
for(const id of glottalIds){
  const p=atlas.parts.find(p=>p.id===id);assert.ok(p,id);
  const url=atlas.chunks[p.chunk].url;
  if(!chunks.has(url))chunks.set(url,readFileSync(new URL(url.slice(1),pub)));
  const b=chunks.get(url),g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(b.buffer,b.byteOffset+p.positions,p.vertexCount*3),3));
  g.setIndex(new T.BufferAttribute(new Uint32Array(b.buffer,b.byteOffset+p.indices,p.indexCount),1));
  originals.set(id,mesh(id,g,frontSide));
}
assert.equal(originals.size,8);
assert.deepEqual(glottalIds.filter(startsGlottal).sort(),[parts.left.muscle,parts.right.muscle].sort());

function poseAt(open){
  const pose=new Map();
  for(const id of [parts.cricoid,parts.thyroid])pose.set(id,mesh(id,originals.get(id).geometry,doubleSide));
  for(const side of sides){
    const joint=jointPose(side,open);
    for(const [tissue,id] of Object.entries(parts[side])){
      const g=originals.get(id).geometry.clone(),p=g.getAttribute('position');
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        p.setXYZ(i,...moved(x,y,z,Math.fround(tissueWeight(tissue,y,z)),joint));
      }
      g.computeBoundingSphere();pose.set(id,mesh(id,g,doubleSide));
    }
  }
  return pose;
}
const rest=poseAt(glottalFrame(0).open), peak=poseAt(glottalFrame(18).open), end=poseAt(glottalFrame(GLOTTAL_END).open);
for(const id of glottalIds){
  const raw=originals.get(id).geometry.attributes.position.array;
  for(const state of [rest,end])assert.deepEqual(state.get(id).geometry.attributes.position.array,raw,`${id} at rest/end`);
}

// The viewer's pickers use front faces of the original surfaces. Project each same fixed entry
// in both viewports, round to actual device-independent pixels, and cast the same ray back.
const entryPixels={};
for(const [width,height] of [[1280,720],[375,812]]){
  const f=glottalView.focus,portrait=width<700&&height>width;
  const panel=portrait?0:Math.min(394,width*.43)+16,reserve=portrait?Math.min(f.portraitReserve,height*.48):0;
  const distance=Math.max(f.distance*height/(height-reserve),f.width*height/Math.max(140,width-panel-32));
  const camera=new T.PerspectiveCamera(34,width/height,.005,100),target=asVector(f.center);
  camera.setViewOffset(width,height,-panel/2,reserve/2,width,height);
  camera.position.copy(target).addScaledVector(asVector(f.direction).normalize(),distance);camera.lookAt(target);camera.updateMatrixWorld();
  const sites=entryPixels[`${width}x${height}`]={};
  for(const side of sides){
    const anchor=asVector(marks[side].entry),ndc=anchor.clone().project(camera);
    const x=Math.round((1+ndc.x)*width/2),y=Math.round((1-ndc.y)*height/2);
    for(const [dx,dy] of [[0,0],[-2,0],[2,0],[0,-2],[0,2]]){
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(x+dx)/width-1,1-2*(y+dy)/height),camera);
      const hit=ray.intersectObjects([...originals.values()],false)[0];
      assert.equal(hit?.object.name,parts[side].muscle,`${width}x${height} ${side} at ${x+dx},${y+dy}`);
      if(dx===0&&dy===0){assert.ok(hit.point.distanceTo(anchor)<.0003,'Entry is not on the facing muscle surface');sites[side]={x,y,hit:hit.object.name};}
    }
  }
}

function nearestVertex(mesh,point){
  const p=asVector(point),v=new T.Vector3(),a=mesh.geometry.attributes.position;let distance=Infinity,index=-1;
  for(let i=0;i<a.count;i++){const d=v.fromBufferAttribute(a,i).distanceTo(p);if(d<distance){distance=d;index=i;}}
  return {index,distance,point:position(mesh,index)};
}
const joints={},posteriorAt=open=>sides.map(s=>asVector(tissuePoint(s,'ligament',marks[s].back,open)));
const [leftRest,rightRest]=posteriorAt(0),[leftOpen,rightOpen]=posteriorAt(1);
assert.ok(leftOpen.x>leftRest.x && rightOpen.x<rightRest.x);
assert.ok(leftOpen.distanceTo(rightOpen)>1.5*leftRest.distanceTo(rightRest));
for(const side of sides){
  const ids=parts[side],m=marks[side],ligament=originals.get(ids.ligament),cartilage=originals.get(ids.arytenoid);
  for(const name of ['front','back'])assert.ok(nearestVertex(ligament,m[name]).distance<1e-7,`${side} ligament ${name} is not an original vertex`);
  for(const name of ['base','insertion'])assert.ok(nearestVertex(originals.get(ids.muscle),m[name]).distance<1e-7,`${side} muscle ${name} is not an original vertex`);
  const vocal=nearestVertex(cartilage,m.back),muscular=nearestVertex(cartilage,m.insertion);
  assert.ok(vocal.distance<.0006 && muscular.distance<.0015,`${side} attachments remote from cartilage: ${vocal.distance}, ${muscular.distance}`);
  const attached=[[vocal,'ligament',m.back],[muscular,'muscle',m.insertion]];
  for(let i=0;i<=100;i++){
    const open=i/100;
    assert.ok(asVector(tissuePoint(side,'ligament',m.front,open)).distanceTo(asVector(m.front))<1e-9);
    assert.ok(asVector(tissuePoint(side,'muscle',m.base,open)).distanceTo(asVector(m.base))<1e-9);
    for(const [near,tissue,p] of attached){
      const a=asVector(tissuePoint(side,'arytenoid',near.point.toArray(),open)),b=asVector(tissuePoint(side,tissue,p,open));
      assert.ok(Math.abs(a.distanceTo(b)-near.distance)<1e-7,`${side} ${tissue} detached during motion`);
    }
  }
  // Recover rotation from the two process landmarks. Verify this one rigid transform explains
  // every cartilage vertex, independently of the animation's chosen angle and pivot.
  const rotated=peak.get(ids.arytenoid),start=vocal.point,finish=position(rotated,vocal.index);
  const a=muscular.point.clone().sub(start),b=position(rotated,muscular.index).sub(finish);
  const angle=Math.atan2(a.z*b.x-a.x*b.z,a.x*b.x+a.z*b.z),axis=new T.Vector3(0,1,0);
  assert.ok((side==='left'?1:-1)*angle>.05,'Wrong direction of rotation');
  let maxRigidError=0;
  for(let i=0;i<cartilage.geometry.attributes.position.count;i++){
    const expected=position(cartilage,i).sub(start).applyAxisAngle(axis,angle).add(finish);
    maxRigidError=Math.max(maxRigidError,expected.distanceTo(position(rotated,i)));
  }
  assert.ok(maxRigidError<1e-7,'Arytenoid surface did not turn rigidly');
  const span=open=>asVector(tissuePoint(side,'muscle',m.insertion,open)).distanceTo(asVector(m.base));
  assert.ok(span(1)<.99*span(0),`${side} muscle landmark span failed to shorten`);
  joints[side]={angle,vocalProcessOffset:vocal.distance,muscularProcessOffset:muscular.distance,maxRigidError,muscleSpan:[span(0),span(1)]};
}

// Find a common horizontal line through BOTH ligament surfaces, in all three poses, at the
// tracer's actual z. Determine its height from the intersections of indexed triangles with z.
const airStart=asVector(airwayPoint(0)),airEnd=asVector(airwayPoint(1));
assert.ok(airStart.x===airEnd.x && airStart.z===airEnd.z && airStart.y>airEnd.y);
function sectionRange(surface,z){
  const g=surface.geometry,index=g.index.array,p=g.attributes.position;let low=Infinity,high=-Infinity;
  for(let i=0;i<index.length;i+=3)for(let j=0;j<3;j++){
    const a=index[i+j],b=index[i+(j+1)%3],za=p.getZ(a),zb=p.getZ(b);
    if((za>z)===(zb>z))continue;
    const y=p.getY(a)+(z-za)/(zb-za)*(p.getY(b)-p.getY(a));low=Math.min(low,y);high=Math.max(high,y);
  }
  assert.ok(Number.isFinite(low)&&Number.isFinite(high));return [low,high];
}
const ranges=[rest,peak].flatMap(pose=>sides.map(s=>sectionRange(pose.get(parts[s].ligament),airStart.z)));
const low=Math.max(...ranges.map(r=>r[0])),high=Math.min(...ranges.map(r=>r[1]));
assert.ok(high>low,'No shared section through both ligaments');
const station=airStart.clone();station.y=(low+high)/2;
assert.ok(airStart.y>station.y && station.y>airEnd.y,'Air does not cross the ligament section');
function gap(pose){
  const walls=sides.map(side=>{
    const ray=new T.Raycaster(station,new T.Vector3(side==='left'?1:-1,0,0));
    const hit=ray.intersectObjects([...pose.values()],false)[0];assert.equal(hit?.object.name,parts[side].ligament,'Air center not flanked by the original ligament surfaces');
    return hit.distance;
  });return walls[0]+walls[1];
}
const gaps=[gap(rest),gap(peak),gap(end)];assert.ok(gaps[0]>0 && gaps[1]>1.5*gaps[0]);assert.equal(gaps[0],gaps[2]);
// Cast from a known exterior point above every mesh. Test the entire segment and also rule out
// a path hidden inside a solid with no boundary crossings between its endpoints.
const exterior=airStart.clone();
for(const m of peak.values())exterior.y=Math.max(exterior.y,new T.Box3().setFromObject(m).max.y+.01);
const ray=new T.Raycaster(exterior,new T.Vector3(0,-1,0),0,exterior.y-airEnd.y+1e-7);
const exteriorHits={};
for(const [id,m] of peak){
  const hits=ray.intersectObject(m,false),heights=[];
  for(const h of hits)if(!heights.length||Math.abs(heights.at(-1)-h.point.y)>1e-7)heights.push(h.point.y);
  assert.ok(heights.every(y=>y>airStart.y+1e-7),`${id} intersects the air segment`);
  assert.equal(heights.length%2,0,`Air starts inside ${id}`);exteriorHits[id]=heights.length;
}
const phases=new Set();let previous=0,returning=false,lastAir=-1,airFrames=0;
for(let i=0;i<=GLOTTAL_END*100;i++){
  const frame=glottalFrame(i/100);phases.add(frame.phase);
  assert.ok(frame.open>=0 && frame.open<=1 && frame.drive>=0 && frame.drive<=1);
  if(returning)assert.ok(frame.open<=previous,'Opening increases again during return');
  if(frame.open<previous)returning=true;previous=frame.open;
  if(frame.air!==null){
    assert.equal(frame.open,1);assert.ok(frame.air>lastAir);lastAir=frame.air;airFrames++;
    assert.ok(asVector(airwayPoint(frame.air)).distanceTo(airStart.clone().lerp(airEnd,frame.air))<1e-9);
  }
}
assert.deepEqual([...phases],[0,1,2,3,4]);assert.ok(returning && airFrames>0);
assert.equal(glottalFrame(0).air,null);assert.equal(glottalFrame(GLOTTAL_END).air,null);assert.equal(glottalFrame(GLOTTAL_END).ended,true);
console.log(JSON.stringify({entryPixels,joints,posteriorSpacing:[leftRest.distanceTo(rightRest),leftOpen.distanceTo(rightOpen)],
  section:station.toArray(),ligamentGaps:gaps,airSegment:[airStart.toArray(),airEnd.toArray()],exteriorHits,airFrames,clockSamples:GLOTTAL_END*100+1},null,2));

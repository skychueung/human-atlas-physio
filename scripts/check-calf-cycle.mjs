import assert from 'node:assert/strict';
import {CALF_END, calfFrame, inward, valves} from '../app/lesson/calfPump.ts';

const start=calfFrame(0), finish=calfFrame(CALF_END);
assert.ok(start.b<valves.foot && valves.foot<start.a && start.a<valves.heart);
assert.ok(finish.a>valves.heart && valves.foot<finish.b && finish.b<valves.heart);
assert.equal(start.empty,0); assert.equal(finish.empty,0); assert.equal(finish.muscle,0);
assert.equal(finish.heartOpen,0); assert.equal(finish.footOpen,1);
assert.equal(inward(valves.foot),0); assert.equal(inward(valves.heart),0); assert.ok(inward(.5)>.5);
let prev=start, outletCross=null, inletCross=null;
for(let n=1;n<=CALF_END*100;n++) {
  const f=calfFrame(n/100);
  for(const v of [f.empty,f.muscle,f.footOpen,f.heartOpen]) assert.ok(v>=0 && v<=1);
  assert.ok(f.a>=prev.a && f.b>=prev.b,`Backflow at ${f.at}`);
  if(f.a>prev.a){assert.equal(f.heartOpen,1);assert.equal(f.footOpen,0);assert.ok(f.empty>=prev.empty);}
  if(f.b>prev.b){assert.equal(f.footOpen,1);assert.equal(f.heartOpen,0);assert.ok(f.empty<=prev.empty);}
  if(prev.a<valves.heart && f.a>=valves.heart)outletCross=f.at;
  if(prev.b<valves.foot && f.b>=valves.foot)inletCross=f.at;
  assert.ok(!(f.heartOpen>0 && f.footOpen>0),'Two gates open in this selected pump cycle'); prev=f;
}
assert.ok(outletCross>10 && outletCross<17 && inletCross>22 && inletCross<28.5);
assert.deepEqual(calfFrame(-1),start); assert.deepEqual(calfFrame(CALF_END+1),finish);
console.log(`3,001 clock samples: A passed the open outlet at ${outletCross}s, B entered the open inlet at ${inletCross}s. No reverse motion; segment refilled.`);

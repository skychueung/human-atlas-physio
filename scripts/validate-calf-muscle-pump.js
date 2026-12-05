// Local Playwright CLI run-code. Pipe --raw output to record-lesson-run.mjs calf-muscle-pump-lesson13.
async page => {
  const origin=await page.evaluate(()=>location.origin);
  if(!['http://127.0.0.1:4174','http://localhost:4174'].includes(origin))throw Error('Use only the isolated preview');
  const touch=await page.evaluate(()=>navigator.maxTouchPoints>0 && /Mobile|Android|iPhone/i.test(navigator.userAgent));
  const mode=touch?'touch':'desktop', dir=`output/playwright/calf-muscle-pump-lesson13/${mode}-${Date.now()}`;
  const r={dir,mode,errors:[],samples:{},regressions:[],previousCanvas:{}};
  const check=(v,m)=>{if(!v)throw Error(m);}, same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const hud=page.getByRole('region',{name:'小腿肌泵原位演示'}),slider=hud.getByRole('slider');
  const button=name=>hud.getByRole('button',{name,exact:true});
  const press=name=>touch?button(name).tap():button(name).click();
  const tap=({x,y})=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const waitAt=t=>page.waitForFunction(t=>+(document.querySelector('.calf-controls input')?.value??-1)>=t,t,{timeout:18000});
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const error=e=>r.errors.push(String(e)),log=m=>{if(m.type()==='error')error(m.text());};
  const visit=async(view='calf-muscle-pump')=>{await page.goto(origin+'/?view='+view);await page.locator('canvas').waitFor();await page.locator('.loading').waitFor({state:'hidden',timeout:45000});};
  const pins=()=>page.locator('.calf-pin').evaluateAll(ns=>Object.fromEntries(ns.map(n=>{
    const x=Math.round(parseFloat(n.style.left)),y=Math.round(parseFloat(n.style.top));return[n.dataset.organ,{x,y,target:document.elementFromPoint(x,y)?.tagName}];
  })));
  const layout=()=>hud.evaluate(h=>{const box=n=>{const {left,right,top,bottom}=n.getBoundingClientRect();return{left,right,top,bottom};}; const c=h.querySelector('.stage-controls');return{viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,panel:box(h),controls:c&&box(c),pins:[...document.querySelectorAll('.calf-pin')].map(box)};});
  const cut=()=>hud.evaluate(h=>{const fig=h.querySelector('figure'), wall=[...fig.querySelectorAll('[data-wall]')].map(n=>n.points.getItem(32).y); const gates=Object.fromEntries([...fig.querySelectorAll('[data-valve]')].map(n=>[n.dataset.valve,{open:+n.dataset.open,path:n.querySelector('path').getAttribute('d')}]));
    return{at:+h.querySelector('input').value,phase:+fig.dataset.phase,title:h.querySelector('h2').textContent,a:fig.querySelector('[data-trace=A]').cx.baseVal.value,b:fig.querySelector('[data-trace=B]').transform.baseVal.getItem(0).matrix.e,gates,caliber:Math.abs(wall[0]-wall[1])};});
  // Pixel proof on the 3D anatomy only: find the filled disc and hollow diamond, and test
  // whether the drawn valve leaflets meet at the center of each *fixed* anatomical station.
  const measure=(png,foot,heart,crop)=>page.evaluate(async({bytes,foot,heart,crop})=>{
    const im=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'})); const {width:w,height:h}=crop,ctx=new OffscreenCanvas(w,h).getContext('2d');ctx.drawImage(im,-crop.x,-crop.y);im.close();const px=ctx.getImageData(0,0,w,h).data;
    const dx=heart.x-foot.x,dy=heart.y-foot.y,d2=dx*dx+dy*dy;
    const colors=[[0,98,147],[163,72,18]],marks=colors.map(()=>({n:0,sx:0,sy:0})), tips={foot:0,heart:0};
    // Identical transverse scan line in all five images; away from either valve and the resting/terminal tracers.
    const axisX=Math.round(foot.x+.66*dx),axisY=Math.round(foot.y+.66*dy),chord=[];
    const panel=document.querySelector('.calf-panel').getBoundingClientRect();
    for(let i=0;i<w*h;i++){
      const x=crop.x+i%w,y=crop.y+Math.floor(i/w);if(x>=panel.left&&x<panel.right&&y>=panel.top&&y<panel.bottom)continue;
      if(y===axisY&&Math.abs(x-axisX)<=20){const R=px[4*i],G=px[4*i+1],B=px[4*i+2];if(B-R>12&&G-R>7&&B>=G)chord.push(x);}
      const match=rgb=>rgb.every((v,k)=>Math.abs(px[i*4+k]-v)<=6);
      for(let j=0;j<2;j++)if(match(colors[j])){const m=marks[j];m.n++;m.sx+=x;m.sy+=y;}
      if(match([48,79,73]))for(const [name,p] of [['foot',foot],['heart',heart]])if((x-p.x)**2+(y-p.y)**2<=16)tips[name]++;
    }
    const [a,b]=marks.map(m=>{if(!m.n)return null;const x=m.sx/m.n,y=m.sy/m.n;return{pixels:m.n,x,y,along:((x-foot.x)*dx+(y-foot.y)*dy)/d2};});return{a,b,tips,chord:{y:axisY,left:chord[0],right:chord.at(-1),width:chord.length}};
  },{bytes:Array.from(png),foot,heart,crop});
  const original=page.viewportSize();page.on('pageerror',error);page.on('console',log);
  try{
    await page.setViewportSize(touch?{width:375,height:812}:{width:1280,height:720});await visit();await page.locator('.calf-pin[role=button]').waitFor();
    const canvas=await page.locator('canvas').elementHandle(),p=r.sites=await pins(),soleus=p['左比目鱼肌'],foot=p['足侧瓣'],heart=p['近心瓣'];r.idle=await layout();
    check(soleus?.target==='CANVAS'&&heart.y<foot.y-20,'Covered entry or unresolved valve stations: '+JSON.stringify(p));
    await shot('01-entry'); // Capture the real screen before any lesson interaction.
    const {width,height}=page.viewportSize(), dx=heart.x-foot.x, dy=heart.y-foot.y;
    const x0=Math.max(0,Math.floor(Math.min(foot.x-dx*.5,heart.x+dx*.6)-40)),x1=Math.min(width,Math.ceil(Math.max(foot.x-dx*.5,heart.x+dx*.6)+40));
    const y0=Math.max(0,Math.floor(heart.y+dy*.6-14)),y1=Math.min(height,Math.ceil(foot.y-dy*.5+14));const crop=r.crop={x:x0,y:y0,width:x1-x0,height:y1-y0};
    await page.evaluate(()=>{const l=window.calfEvidence={times:[],phases:[],seeks:0,pointer:null};document.querySelector('canvas').addEventListener('pointerdown',e=>{l.pointer={type:e.pointerType,trusted:e.isTrusted,target:e.target.tagName,x:e.clientX,y:e.clientY};},{once:true});document.addEventListener('input',e=>{if(e.target.matches('.calf-controls input'))l.seeks++;});const id=setInterval(()=>{const range=document.querySelector('.calf-controls input'),fig=document.querySelector('.calf-inset');if(!range||!fig||+range.value===l.times.at(-1))return;l.times.push(+range.value);if(+fig.dataset.phase!==l.phases.at(-1))l.phases.push(+fig.dataset.phase);if(+range.value===30)clearInterval(id);},20);});
    const began=Date.now();await tap(soleus);await slider.waitFor({timeout:5000});
    async function sample(key,t,phase,file){await waitAt(t);const s=r.samples[key]={cut:await cut(),body:await measure(await shot(file),foot,heart,crop)};check(s.cut.phase===phase,'Missed '+key);return s;}
    const rest=await sample('full',2,0,'02-filled'),pressing=await sample('pressure',9,1,'03-valve-switch'),eject=await sample('eject',15.6,2,'04-ejection'),relax=await sample('relax',20.8,3,'05-relaxation'),end=await sample('terminal',30,4,'06-refilled');await page.waitForTimeout(200);
    const natural=r.natural=await page.evaluate(()=>window.calfEvidence);r.elapsed=(Date.now()-began)/1000;r.pointer=natural.pointer;
    check(r.pointer?.type===(touch?'touch':'mouse') && r.pointer.trusted && r.pointer.target==='CANVAS','Not a trusted original-canvas tap');
    check(natural.times[0]<=.2 && natural.times.at(-1)===30 && natural.times.length>150 && natural.times.every((v,i)=>!i||v>natural.times[i-1]) && !natural.seeks && natural.phases.join()==='0,1,2,3,4' && r.elapsed>=29.8,'Not a natural five-phase run');
    check(await canvas.evaluate(n=>n===document.querySelector('canvas')) && !await button('暂停').count() && await button('重播').isVisible() && end.cut.title==='静脉段已重新充盈，净回流向心','Not stopped in original scene');
    const ordered=[rest,pressing,eject,relax,end];for(const s of ordered)check(s.body.a?.pixels>=12 && s.body.b?.pixels>=12,'Missing original-canvas markers: '+JSON.stringify(s.body));
    const a=ordered.map(s=>s.body.a.along),b=ordered.map(s=>s.body.b.along);check(a[0]>0 && a[0]<1 && a[2]>1 && a[4]>1 && Math.abs(a[4]-a[3])<.04 && b[0]<0 && Math.abs(b[0]-b[3])<.06 && b[4]>0 && b[4]<1,'Markers did not pass their respective valves: '+JSON.stringify({a,b}));
    check(rest.body.tips.heart>=2 && rest.body.tips.foot===0 && eject.body.tips.foot>=2 && eject.body.tips.heart===0 && end.body.tips.heart>=2 && end.body.tips.foot===0,'Original valve glyphs did not seal/open in turn: '+JSON.stringify(ordered.map(s=>s.body.tips)));
    const chords=[rest,eject,relax,end].map(s=>s.body.chord);check(chords.every(c=>c.width>=3&&c.width===c.right-c.left+1)&&eject.body.chord.width<rest.body.chord.width-1&&end.body.chord.left===rest.body.chord.left&&end.body.chord.right===rest.body.chord.right,'Original vein did not narrow and refill at the same station: '+JSON.stringify(chords));
    check(rest.cut.gates.foot.open===1 && pressing.cut.gates.foot.open===0 && pressing.cut.gates.heart.open===1 && relax.cut.gates.heart.open===0 && end.cut.gates.foot.open===1 && end.cut.gates.heart.path===rest.cut.gates.heart.path && end.cut.gates.foot.path===rest.cut.gates.foot.path,'Two-valve section mismatch');
    check(eject.cut.caliber<rest.cut.caliber*.65 && end.cut.caliber===rest.cut.caliber && end.cut.a>rest.cut.a && end.cut.b>rest.cut.b,'Section did not empty and refill');
    r.active=await layout();if(touch)for(const v of [r.idle,r.active])check(!v.overflow && v.pins.every(b=>b.left>=0&&b.right<=375&&b.top>=0&&b.bottom<v.panel.top)&&(!v.controls||v.controls.bottom<=v.panel.bottom)&&v.panel.bottom<=812,'Clipped portrait: '+JSON.stringify(v));
    await press('重播');await waitAt(.3);r.replayAt=+await slider.inputValue();check(r.replayAt<2,'Replay did not reset');
    await press('阶段 3：排血');await press('继续');await waitAt(15.4);await press('暂停');const paused=await cut(),frozen=await page.screenshot({clip:crop,scale:'css'});await page.waitForTimeout(1100);
    check(JSON.stringify(paused)===JSON.stringify(await cut())&&same(frozen,await page.screenshot({clip:crop,scale:'css'})),'Drift while paused');r.pause={at:paused.at,ms:1100};
    const orbit=async()=>{await page.mouse.move(1020,347);await page.mouse.down();await page.mouse.move(1130,411,{steps:12});await page.mouse.up();};
    if(!touch){await orbit();await page.waitForTimeout(650);const h=(await pins())['近心瓣'];check(Math.hypot(h.x-heart.x,h.y-heart.y)>3 && (await cut()).at===paused.at,'Paused orbit failed');r.orbit=h;}
    else {await page.setViewportSize({width:812,height:375});await page.waitForTimeout(250);r.landscape=await layout();check((await cut()).at===paused.at&&!r.landscape.overflow&&await button('继续').isVisible(),'Landscape broke paused lesson');await page.setViewportSize({width:375,height:812});await page.waitForTimeout(250);}
    await press('继续');await waitAt(paused.at+.4);await press('阶段 1：充盈');check((await cut()).a===rest.cut.a,'Backward seek failed');await press('阶段 5：补入');check((await cut()).b>rest.cut.b,'Forward seek failed');await press('退出演示');await hud.waitFor({state:'hidden'});
    if(!touch){
      await page.getByRole('button',{name:'side view',exact:true}).click();await page.mouse.move(1160,88);await page.waitForTimeout(850);const side={x:410,y:10,width:510,height:550},before=await page.screenshot({clip:side,path:`${dir}/side-before.png`});
      await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:/^第十三课/}).click();await page.getByRole('button',{name:'点击左比目鱼肌开始播放'}).press('Enter');await slider.press('End');await slider.press('Home');await slider.press('ArrowRight');check((await cut()).at===.1&&await button('继续').isVisible(),'Keyboard seek failed');await orbit();await press('退出演示');await hud.waitFor({state:'hidden'});await page.mouse.move(1160,88);await page.waitForTimeout(850);check(same(before,await page.screenshot({clip:side,path:`${dir}/side-after.png`})),'Same-page side view not restored');r.sideRestored=true;
      const search=async(q,option)=>{await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill(q);await page.getByRole('option',{name:option}).click();};
      await search('左胫后静脉',/^left posterior tibial vein\s+1 piece$/i);await page.getByRole('button',{name:'学习生理过程：小腿肌泵'}).click();await button('暂停').waitFor();await press('退出演示');await hud.waitFor({state:'hidden'});r.veinDetail=true;
      await search('左比目鱼肌',/^left soleus\s+1 piece$/i);await page.getByRole('button',{name:'Isolate structure'}).click();await page.getByRole('button',{name:'Show surrounding anatomy'}).waitFor();await page.waitForTimeout(550);const point={x:595,y:325};check(await page.evaluate(p=>document.elementFromPoint(p.x,p.y)?.tagName,point)==='CANVAS','Isolated muscle covered');await tap(point);await button('暂停').waitFor({timeout:4000});await press('退出演示');await hud.waitFor({state:'hidden'});r.atlasHit=point;
      const courses=[['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联'],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示'],['cori','右股外侧肌','乳酸循环原位演示'],['bile','胆囊','脂肪消化原位演示'],['cardiac-cycle','左心室腔','左心室心动周期原位演示'],['pupillary-reflex','右虹膜','瞳孔对光反射原位演示'],['tidal-breath','膈肌','平静呼吸原位演示'],['cortisol-feedback','右肾上腺','皮质醇负反馈原位演示'],['esophageal-wave','食管','食管蠕动原位演示'],['lens-accommodation','左晶状体','晶状体近物调节原位演示']];
      for(const [id,organ,region] of courses){await visit(id);const pin=page.getByRole('button',{name:`点击${organ}开始播放`});await pin.waitFor();
        if(['muscle','cori','oxygen','pupillary-reflex','tidal-breath','cortisol-feedback','esophageal-wave','lens-accommodation'].includes(id)){
          const offset=id==='muscle'?[-3,20]:id==='cori'?[-3,6]:id==='oxygen'?[2.5,10]:[0,0];
          const at=await pin.evaluate((el,[dx,dy])=>{const x=Math.round(parseFloat(el.style.left)+dx),y=Math.round(parseFloat(el.style.top)+dy);return{x,y,target:document.elementFromPoint(x,y)?.tagName};},offset);check(at.target==='CANVAS',id+' anchor covered');await tap(at);r.previousCanvas[id]=at;
        }else await pin.click(); const old=page.getByRole('region',{name:region});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();check(!await hud.count(),'Calf panel leaked');await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});r.regressions.push(id);
      }
    }
    check(!r.errors.length,r.errors.join('\n'));return{...r,status:'passed'};
  }catch(e){await shot('failure');return{...r,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',error);page.off('console',log);if(original)await page.setViewportSize(original);await page.goto(origin+'/?view=calf-muscle-pump');}
}

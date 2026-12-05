// Playwright CLI run-code --filename. Run on the local 4174 atlas in desktop and --mobile sessions.
async page => {
  const origin=await page.evaluate(()=>location.origin);
  if(!['http://127.0.0.1:4174','http://localhost:4174'].includes(origin))throw Error('Use the independent local atlas.');
  const touch=await page.evaluate(()=>navigator.maxTouchPoints>0 && /Android|iPhone|Mobile/i.test(navigator.userAgent));
  const mode=touch?'touch':'desktop';
  const original=page.viewportSize(), dir=`output/playwright/cardiac-cycle-lesson07/${mode}-${Date.now()}`;
  const report={dir,mode,samples:{},regressions:[],errors:[]};
  const onError=e=>report.errors.push(String(e));page.on('pageerror',onError);
  const check=(ok,message)=>{if(!ok)throw Error(message);};
  const hud=page.getByRole('region',{name:'左心室心动周期原位演示'});
  const button=name=>hud.getByRole('button',{name,exact:true});
  const clock=hud.getByRole('slider',{name:'心动周期演示进度'});
  const pin=name=>page.locator(`.cycle-pin[data-organ="${name}"]`);
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const ready=async()=>{await page.locator('canvas').waitFor();await page.locator('.loading').waitFor({state:'hidden',timeout:45000});};
  const visit=async(view='')=>{await page.goto(origin+(view?'/?view='+view:'/'));await ready();};
  const time=t=>page.waitForFunction(t=>Number(document.querySelector('.cycle-controls input')?.value)>=t,t,{timeout:18000});
  const hit=name=>pin(name).evaluate(p=>{
    const x=Math.round(parseFloat(p.style.left)),y=Math.round(parseFloat(p.style.top));return {x,y,target:document.elementFromPoint(x,y)?.tagName};
  });
  const read=()=>hud.evaluate(h=>{
    const d=h.querySelector('.cycle-inset'), vent=d.querySelector('[data-cavity]'), arrow=d.querySelector('[data-stream]'), dot=arrow?.querySelector('circle');
    const valve=name=>{const p=d.querySelector(`[data-valve="${name}"]`);return {open:p.dataset.open==='true',shape:p.getAttribute('d')};};
    return {t:Number(h.querySelector('input').value),phase:d.dataset.phase,title:h.querySelector('h2').textContent,
      mitral:valve('mitral'),aortic:valve('aortic'),flow:arrow?.dataset.stream??'closed',direction:arrow?.querySelector('polyline').getAttribute('points')??null,
      dot:dot?[dot.cx.baseVal.value,dot.cy.baseVal.value]:null,volumePath:vent.getAttribute('d'),height:vent.getBBox().height,
      pressureY:+d.querySelector('[data-pressure-mark]').getAttribute('cy'),legend:h.querySelector('.cycle-state').innerText,
      bodyLabels:[...document.querySelectorAll('.cycle-pin')].map(p=>p.textContent)};
  });
  const take=async(name,t,phase,flow,file)=>{await time(t);const f=await read();report.samples[name]=f;
    check(f.phase===phase&&f.flow===flow&&f.mitral.open===(flow==='in')&&f.aortic.open===(flow==='out'),`${name}: ${JSON.stringify(f)}`);
    check(f.bodyLabels.includes('主动脉瓣 · '+(f.aortic.open?'开':'闭'))&&f.bodyLabels.includes('二尖瓣 · '+(f.mitral.open?'开':'闭')),name+' diverged from the body labels');
    if(file)await shot(file);return f;
  };
  const same=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);
  const rects=()=>hud.evaluate(h=>{
    const rect=n=>{const {left,right,top,bottom}=n.getBoundingClientRect();return {left,right,top,bottom};};
    const controls=h.querySelector('.cycle-controls');return {width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth>innerWidth,
      panel:rect(h),controls:controls?rect(controls):null,pins:[...document.querySelectorAll('.cycle-pin')].map(rect)};
  });
  try {
    await page.setViewportSize(touch?{width:375,height:812}:{width:1280,height:720});await visit('cardiac-cycle');
    const canvas=await page.locator('canvas').elementHandle();await pin('左心室腔').waitFor();const mesh=await hit('左心室腔');check(mesh.target==='CANVAS','The mesh is covered');report.hit=mesh;
    const idle=await rects();await shot('01-entry');
    await page.evaluate(()=>document.querySelector('canvas').addEventListener('pointerdown',e=>window.cyclePointer=e.pointerType,{once:true}));
    if(touch)await page.touchscreen.tap(mesh.x,mesh.y);else await page.mouse.click(mesh.x,mesh.y);
    await clock.waitFor({timeout:3500});report.pointer=await page.evaluate(()=>window.cyclePointer);
    if(touch){
      check(report.pointer==='touch','Touch did not reach the canvas');await button('阶段 3：等容舒张').tap();await button('继续').waitFor();
      const paused=await read();check(paused.t===18&&paused.flow==='closed','Touch phase selection failed');const active=await rects();
      for(const l of [idle,active])check(!l.overflow&&l.pins.every(r=>r.left>=0&&r.right<=l.width&&r.top>=0&&r.bottom<l.panel.top),'Phone labels clipped or hidden');
      check(active.controls.bottom<=active.panel.bottom&&active.panel.bottom<=812,'Phone controls clipped');await shot('02-phone-relaxation');
      await button('阶段 4：被动充盈').tap();check((await read()).mitral.open,'Touch did not reopen the inlet');await button('继续').tap();await time(25);await button('暂停').tap();
      await button('退出演示').tap();await hud.waitFor({state:'hidden'});report.mobile={idle,active,paused,exit:true};
      check(!report.errors.length,report.errors.join('\n'));return {...report,status:'passed'};
    }
    check(report.pointer==='mouse','Mouse did not reach the canvas');const started=Date.now();
    const ventricle=await hud.locator('[data-cavity]').elementHandle();
    await page.evaluate(()=>{
      const input=document.querySelector('.cycle-controls input');const log={times:[],seeks:0,bothOpen:0,leaks:0,highShapes:[],lowShapes:[]};window.cycleLog=log;
      input.addEventListener('input',()=>log.seeks++);
      const observe=()=>{
        const t=Number(input.value);if(t===log.times.at(-1))return;log.times.push(t);
        const d=document.querySelector('.cycle-inset'), m=d.querySelector('[data-valve="mitral"]').dataset.open==='true', a=d.querySelector('[data-valve="aortic"]').dataset.open==='true';
        if(m&&a)log.bothOpen++;
        if(d.dataset.phase==='0'||d.dataset.phase==='2'){
          if(m||a||d.querySelector('[data-stream]'))log.leaks++;
          const shapes=d.dataset.phase==='0'?log.highShapes:log.lowShapes;const shape=d.querySelector('[data-cavity]').getAttribute('d');if(!shapes.includes(shape))shapes.push(shape);
        }
        if(t>=32)clearInterval(timer);
      };const timer=setInterval(observe,65);observe();
    });
    // No stage changes, pauses or timeline input until the next mitral closure.
    const bodyRegion={x:775,y:258,width:205,height:217};const captureBody=()=>page.screenshot({clip:bodyRegion,scale:'css'});
    const guard=async organ=>{const p=await hit(organ);return page.screenshot({clip:{x:p.x-13,y:p.y-13,width:26,height:26},scale:'css'});};
    const high1=await take('contractEarly',.8,'0','closed');const highA=await captureBody();
    const mitralShut=await guard('二尖瓣'), aorticShut=await guard('主动脉瓣');
    const high2=await take('contractLate',4.7,'0','closed','02-isovolumic-contraction');const highB=await captureBody();
    const out1=await take('ejectEarly',7.2,'1','out');const outA=await captureBody();
    const out2=await take('ejectLate',11.5,'1','out','03-ejection');const outB=await captureBody();
    const clearMitral=same(mitralShut,await guard('二尖瓣'));
    const low1=await take('relaxEarly',16,'2','closed');const lowA=await captureBody();
    const low2=await take('relaxLate',19.8,'2','closed','04-isovolumic-relaxation');const lowB=await captureBody();
    const in1=await take('fillEarly',22.3,'3','in');const inA=await captureBody();
    const in2=await take('fillLate',26,'3','in','05-filling');const inB=await captureBody();
    const clearAortic=same(aorticShut,await guard('主动脉瓣'));
    const atrial=await take('atrialSystole',30,'4','in');const end=await take('nextClosure',32,'end','closed','06-next-closure');
    await button('重播').waitFor();await page.waitForTimeout(240);report.wallSeconds=(Date.now()-started)/1000;
    report.playback=await page.evaluate(()=>window.cycleLog);const log=report.playback;
    check(log.seeks===0&&log.times.at(-1)===32&&log.times.length>100&&log.times.every((t,i,a)=>!i||t>a[i-1])&&report.wallSeconds>30,'Not a natural complete beat');
    check(log.bothOpen===0&&log.leaks===0&&log.highShapes.length===1&&log.lowShapes.length===1,'A closed phase leaked blood or changed size');
    check(high1.volumePath===high2.volumePath&&high2.pressureY<high1.pressureY-15,'Pressure did not rise at constant end-diastolic volume');
    check(low1.volumePath===low2.volumePath&&low2.pressureY>low1.pressureY+15&&high1.height>low1.height+15&&low1.height>0,'Pressure did not fall at the smaller residual volume');
    check(out2.height<out1.height&&in2.height>in1.height&&atrial.height>in2.height&&end.volumePath===high1.volumePath,'Ventricle did not empty and refill');
    check(out1.aortic.shape!==high1.aortic.shape&&in1.mitral.shape!==low1.mitral.shape&&out1.direction!==in1.direction,'Valve leaflets or flow arrows unchanged');
    report.bodyPixels={stableDuringContraction:same(highA,highB),stableDuringRelaxation:same(lowA,lowB),movingDuringEjection:!same(outA,outB),movingDuringFilling:!same(inA,inB),ejectionClearOfMitral:clearMitral,fillingClearOfAortic:clearAortic};
    check(Object.values(report.bodyPixels).every(Boolean),'Body flow not synchronized with valve states: '+JSON.stringify(report.bodyPixels));
    check(end.title==='二尖瓣再闭，一搏完成'&&!await button('暂停').count()&&(await read()).t===32,'Wrong terminal state');
    check(await canvas.evaluate(n=>n===document.querySelector('canvas'))&&await ventricle.evaluate(n=>n===document.querySelector('[data-cavity]')),'Canvas or chamber replaced');report.naturalEnd=32;

    await button('重播').click();await time(.2);check((await read()).t<2,'Replay did not restart');await time(8);
    await button('暂停').click();await button('继续').waitFor();const frozen=await read();const still=await captureBody();
    await page.waitForTimeout(1250);check(JSON.stringify(frozen)===JSON.stringify(await read())&&same(still,await captureBody()),'Paused pressure, volume or blood moved');
    const pinBefore=await hit('左心室腔');await page.mouse.move(1030,408);await page.mouse.down();await page.mouse.move(1140,426,{steps:10});await page.mouse.up();await page.waitForTimeout(850);
    const pinAfter=await hit('左心室腔');check(Math.hypot(pinAfter.x-pinBefore.x,pinAfter.y-pinBefore.y)>2&&JSON.stringify(frozen)===JSON.stringify(await read()),'Orbit did not follow the frozen ventricle');
    await button('继续').click();await time(frozen.t+.35);report.pause={time:frozen.t,heldMs:1250,pinBefore,pinAfter};
    await button('退出演示').click();await hud.waitFor({state:'hidden'});

    await page.getByRole('button',{name:'side view',exact:true}).click();await page.mouse.move(1150,94);await page.waitForTimeout(900);
    const sideCrop={x:410,y:10,width:510,height:550};const before=await page.screenshot({clip:sideCrop,path:`${dir}/side-before.png`});
    await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:'第七课｜左心室一搏中的瓣膜与血流',exact:true}).click();
    await page.getByRole('button',{name:'点击左心室腔开始播放'}).press('Enter');await button('阶段 4：被动充盈').click();check((await read()).flow==='in','Forward stage failed');
    await button('阶段 1：等容收缩').click();check((await read()).flow==='closed','Backward stage failed');
    await clock.focus();await clock.press('End');check((await read()).t===32,'Timeline end failed');await clock.press('Home');await clock.press('ArrowRight');check((await read()).t===.1&&await button('继续').isVisible(),'Keyboard timeline back failed');
    await page.mouse.move(990,385);await page.mouse.down();await page.mouse.move(1050,416,{steps:6});await page.mouse.up();await button('退出演示').click();await hud.waitFor({state:'hidden'});
    await page.mouse.move(1150,94);await page.waitForTimeout(900);const after=await page.screenshot({clip:sideCrop,path:`${dir}/side-after.png`});
    check(same(before,after),'Exit did not restore the original camera');report.sideRestored=true;

    const search=async(query,option)=>{await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill(query);await page.getByRole('option',{name:option}).click();};
    await search('心脏',/^heart\s+83 pieces$/i);await page.getByRole('button',{name:'学习生理过程：左心室心动周期'}).click();await button('暂停').waitFor();await button('退出演示').click();await hud.waitFor({state:'hidden'});report.heartSearch=true;
    await search('左心室腔',/^cavity of left ventricle\s+1 piece$/i);await page.getByRole('button',{name:'Isolate structure'}).click();await page.getByRole('button',{name:'Show surrounding anatomy'}).waitFor();await page.waitForTimeout(450);
    const baseHit=await page.evaluate(()=>({x:598,y:330,target:document.elementFromPoint(598,330)?.tagName}));check(baseHit.target==='CANVAS','Isolated mesh covered');await page.mouse.click(baseHit.x,baseHit.y);await button('暂停').waitFor({timeout:3500});report.atlasHit=baseHit;
    await button('退出演示').click();await hud.waitFor({state:'hidden'});
    for(const [view,organ,title] of [['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联'],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示'],['cori','肝脏','乳酸循环原位演示'],['bile','胆囊','脂肪消化原位演示']]){
      await visit(view);await page.getByRole('button',{name:`点击${organ}开始播放`}).click();const old=page.getByRole('region',{name:title});
      await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();check(!await hud.count(),'Cycle overlaid '+view);
      if(view==='bile'){
        await old.getByRole('button',{name:'阶段 3：脂滴乳化'}).click();check(await old.locator('[data-bond]').count()===3,'Previous emulsification changed');
        await old.getByRole('button',{name:'阶段 6：腔内产物'}).click();check(await old.locator('.acid-end').count()===2,'Previous digestion endpoint changed');
        await old.getByRole('slider').press('End');await old.getByRole('button',{name:'重播',exact:true}).click();await old.getByRole('button',{name:'暂停',exact:true}).waitFor();check(Number(await old.getByRole('slider').inputValue())<2,'Previous replay failed');
      }
      await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});report.regressions.push(view);
    }
    check(!report.errors.length,report.errors.join('\n'));return {...report,status:'passed'};
  } catch(e){await shot('failure');return {...report,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',onError);if(original)await page.setViewportSize(original);await page.goto(origin+'/?view=cardiac-cycle');}
}

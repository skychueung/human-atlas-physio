// Playwright CLI run-code --filename. Start in a local /?view=cori tab and run from the project root.
async page => {
  const base = await page.evaluate(() => ['127.0.0.1','localhost','[::1]'].includes(location.hostname) ? location.origin : null);
  if (!base) throw Error('This check only runs on a local atlas.');
  const viewport=page.viewportSize(), report={dir:`output/playwright/cori-lesson05/run-${Date.now()}`, errors:[], stages:{}, regressions:[]};
  const error=e=>report.errors.push(String(e));page.on('pageerror',error);
  const shot=name=>page.screenshot({path:`${report.dir}/${name}.png`,scale:'css'});
  const check=(ok,msg)=>{if(!ok)throw Error(msg)};
  const hud=page.getByRole('region',{name:'乳酸循环原位演示'}), btn=name=>hud.getByRole('button',{name,exact:true});
  const clock=hud.getByRole('slider',{name:'乳酸循环演示进度'});
  const time=v=>page.waitForFunction(v=>Number(document.querySelector('.cori-controls input')?.value)>=v,v,{timeout:18000});
  const noLoader=()=>page.getByRole('status').filter({hasText:'Preparing the anatomy'}).waitFor({state:'hidden',timeout:45000});
  const read=()=>hud.evaluate(h=>{
    const main=h.closest('main'), ledger=h.querySelector('.cori-ledger');
    return {t:+h.querySelector('input').value,species:ledger.dataset.species,site:ledger.dataset.location,title:h.querySelector('h2').textContent,
      atoms:[...ledger.querySelectorAll('circle')].map(p=>[+p.dataset.carbon,+p.getAttribute('cx'),+p.getAttribute('cy')]),
      xy:['--cori-x','--cori-y'].map(k=>parseFloat(main.style.getPropertyValue(k))),carrier:main.querySelector('[data-cori-carrier]').dataset.coriCarrier};
  });
  const take=async(key,t,species)=>{await time(t);const s=await read();check(s.species===species && s.carrier===species && s.atoms.length===6,`${key}: ${JSON.stringify(s)}`);report.stages[key]=s;return s;};
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  try {
    await page.setViewportSize({width:1280,height:720});await page.goto(base+'/?view=cori');
    const muscle=page.getByRole('button',{name:'点击右股外侧肌开始播放'});await muscle.waitFor();await noLoader();
    const canvas=await page.locator('canvas').elementHandle();const hit=await muscle.evaluate(p=>{
      const x=Math.round(parseFloat(p.style.left))-3,y=Math.round(parseFloat(p.style.top))+6;return {x,y,target:document.elementFromPoint(x,y)?.tagName};});
    check(hit.target==='CANVAS','The muscle mesh is covered');report.hit=hit;await shot('01-entry');
    await page.mouse.click(hit.x,hit.y);await clock.waitFor({timeout:3000});
    // No pauses, seeks or stage changes before observing the natural end.
    const atoms=await hud.locator('[data-carbon]').elementHandles();
    await page.evaluate(()=>{const observed={minSeparation:Infinity,frames:0};window.coriObserved=observed;
      const tick=setInterval(()=>{const h=document.querySelector('.cori-ledger');if(!h||+document.querySelector('.cori-controls input').value>=32){clearInterval(tick);return;}
        if(h.dataset.species!=='synthesis')return;observed.frames++;const dots=[...h.querySelectorAll('circle')];
        for(let i=0;i<dots.length;i++)for(const q of dots.slice(i+1))observed.minSeparation=Math.min(observed.minSeparation,Math.hypot(dots[i].cx.baseVal.value-q.cx.baseVal.value,dots[i].cy.baseVal.value-q.cy.baseVal.value));
      },80);});
    const initial=await take('musclePyruvate',.8,'pyruvate');await take('muscleLactate',3.4,'lactate');await shot('02-muscle-lactate');
    const travelling=await take('outward',9,'lactate');const liver=await take('liverPyruvate',15.5,'pyruvate');
    await take('gluconeogenesis',19.5,'synthesis');await take('liverGlucose',22.4,'glucose');await shot('03-liver-glucose');
    const returning=await take('return',27,'glucose');const end=await take('muscleGlucose',32,'glucose');
    await btn('重播').waitFor();check(!await btn('暂停').count()&&end.title==='葡萄糖已回到工作肌','Wrong natural end');await shot('04-muscle-return');
    check(dist(initial.xy,liver.xy)>130 && dist(travelling.xy,initial.xy)>70 && dist(returning.xy,initial.xy)>55 && dist(end.xy,initial.xy)<2,'Body tracer did not travel from the muscle to the liver and back');
    check(initial.atoms.some(([,x,y])=>Math.hypot(x,y)>23) && end.atoms.every(([,x,y])=>Math.abs(Math.hypot(x,y)-15)<.01),'The two three-carbon groups did not become one six-carbon group');
    report.carbonReadability=await page.evaluate(()=>window.coriObserved);check(report.carbonReadability.frames>0&&report.carbonReadability.minSeparation>8.2,'Carbon counters overlap during gluconeogenesis');
    for(let i=0;i<atoms.length;i++)check(await atoms[i].evaluate((n,i)=>n===document.querySelectorAll('.cori-ledger circle')[i],i),'A carbon counter was replaced');
    check(await canvas.evaluate(n=>n===document.querySelector('canvas')),'Canvas was replaced');report.naturalEnd=32;

    await btn('重播').click();await time(.15);check(Number(await clock.inputValue())<2,'Replay did not restart');await time(7);
    await btn('暂停').click();await btn('继续').waitFor();const held=await read();await page.waitForTimeout(1300);
    check(JSON.stringify(held)===JSON.stringify(await read()),'Transport advanced while paused');
    await page.mouse.move(1030,440);await page.mouse.down();await page.mouse.move(1120,455,{steps:9});await page.mouse.up();await page.waitForTimeout(900);
    const rotated=await read();check(held.t===rotated.t&&held.species===rotated.species&&dist(held.xy,rotated.xy)>1,'Orbit did not track the paused tracer');
    await btn('继续').click();await time(held.t+.3);await btn('退出演示').click();await hud.waitFor({state:'hidden'});
    report.pause={time:held.t,heldMs:1300,orbitMovedPixels:dist(held.xy,rotated.xy)};report.replay=true;

    const side=page.getByRole('button',{name:'side view',exact:true});await side.click();await page.mouse.move(1130,95);await page.waitForTimeout(800);
    const crop={x:410,y:10,width:510,height:550};const before=await page.screenshot({clip:crop,path:`${report.dir}/side-before.png`});
    await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:'第五课｜乳酸循环：从工作肌到肝',exact:true}).click();
    await page.getByRole('button',{name:'点击肝脏开始播放'}).click();await btn('阶段 4：糖异生').click();await btn('继续').waitFor();
    check((await read()).site==='肝细胞','Liver entrance or stage selection failed');await btn('阶段 1：肌内生成').click();check(Number(await clock.inputValue())<5,'Cannot step backward');
    await btn('退出演示').click();await hud.waitFor({state:'hidden'});await page.mouse.move(1130,95);await page.waitForTimeout(900);const after=await page.screenshot({clip:crop,path:`${report.dir}/side-after.png`});
    check(before.length===after.length&&before.every((n,i)=>n===after[i]),'Same-page side view changed');report.restoredSideView=true;

    for(const [view,pin,title] of [['muscle','右股外侧肌','骨骼肌兴奋收缩耦联'],['oxygen','右肺','氧运输原位演示'],['kidney','右肾','ADH 与集合管'],['body-glucose','胰腺','人体血流演示']]){
      await page.goto(base+'/?view='+view);const p=page.getByRole('button',{name:`点击${pin}开始播放`});await p.waitFor();await noLoader();await p.click();
      const old=page.getByRole('region',{name:title});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();check(!await hud.count(),'Cori overlay leaked into '+view);
      await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});report.regressions.push(view);
    }
    await page.setViewportSize({width:375,height:812});await page.goto(base+'/?view=cori');await muscle.waitFor();await noLoader();await muscle.click();await btn('阶段 5：葡萄糖回供').click();await btn('继续').waitFor();
    await page.waitForTimeout(300);const dims=await hud.evaluate(h=>{const p=h.getBoundingClientRect(),c=h.querySelector('.cori-controls').getBoundingClientRect(),tag=document.querySelector('.cori-tag').getBoundingClientRect();return {width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,panelTop:p.top,panelBottom:p.bottom,controlsBottom:c.bottom,carrierBottom:tag.bottom};});
    check(!dims.overflow&&dims.panelBottom<=813&&dims.controlsBottom<=dims.panelBottom&&dims.carrierBottom<dims.panelTop,'Mobile controls or carrier clipped');report.mobile=dims;await shot('05-phone');
    check(!report.errors.length,report.errors.join('\n'));return {status:'passed',...report};
  } finally {page.off('pageerror',error);if(viewport)await page.setViewportSize(viewport);await page.goto(base+'/?view=cori');}
}

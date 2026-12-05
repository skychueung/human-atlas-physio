// Playwright CLI run-code --filename, from the project root in the local 4174 test tab.
async page => {
  const origin=await page.evaluate(()=>location.origin);
  if (origin!=='http://127.0.0.1:4174' && origin!=='http://localhost:4174') throw Error('Open the independent local atlas first.');
  const original=page.viewportSize(), dir=`output/playwright/bile-lesson06/run-${Date.now()}`;
  const report={dir, natural:{}, entrances:[], regressions:[], errors:[]};
  const error=e=>report.errors.push(String(e)); page.on('pageerror',error);
  const check=(condition,message)=>{if(!condition)throw Error(message);};
  const hud=page.getByRole('region',{name:'脂肪消化原位演示'});
  const button=name=>hud.getByRole('button',{name,exact:true});
  const clock=hud.getByRole('slider',{name:'脂肪消化演示进度'});
  const ready=()=>page.locator('main.studio canvas').waitFor().then(()=>page.locator('.loading').waitFor({state:'hidden',timeout:45000}));
  const visit=async view=>{await page.goto(origin+'/?view='+view);await ready();};
  const time=t=>page.waitForFunction(t=>Number(document.querySelector('.bile-controls input')?.value)>=t,t,{timeout:18000});
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const pin=organ=>page.locator(`.bile-pin[data-organ="${organ}"]`);
  const hit=organ=>pin(organ).evaluate(p=>{const x=Math.round(parseFloat(p.style.left)),y=Math.round(parseFloat(p.style.top));
    return {x,y,target:document.elementFromPoint(x,y)?.tagName};});
  const read=()=>hud.evaluate(h=>{
    const inset=h.querySelector('.bile-inset'), lipid=inset.querySelector('[data-tracked]'), fat=inset.querySelector('[data-dispersion]');
    const matrix=node=>{const m=node.transform.baseVal.getItem(0).matrix;return [m.e,m.f];};
    return {t:Number(h.querySelector('input').value),stage:Number(inset.dataset.stage),site:inset.dataset.site,
      title:h.querySelector('h2').textContent,caption:lipid.nextElementSibling.textContent,lipid:lipid.dataset.tracked,
      bonds:[...lipid.querySelectorAll('[data-bond]')].map(e=>+e.dataset.bond),free:[...lipid.querySelectorAll('.acid-end')].map(e=>+e.parentElement.dataset.chain),
      chains:[...lipid.querySelectorAll('[data-chain]')].map(matrix),binding:Number(fat.dataset.binding),enzyme:!!fat.querySelector('[data-mark="lipase"]'),
      spread:Number(fat.dataset.dispersion),bigOpacity:+fat.querySelector('circle').getAttribute('opacity'),smallOpacity:+fat.querySelector('g').getAttribute('opacity'),
      drops:[...fat.querySelectorAll('g > g')].map(matrix),radius:+fat.querySelector('g circle').getAttribute('r')};
  });
  const sample=async(name,t,stage,bonds,acids)=>{
    await time(t); const state=await read(); report.natural[name]=state;
    check(state.stage===stage && state.bonds.length===bonds && state.free.length===acids,`${name}: ${JSON.stringify(state)}`);
    return state;
  };
  const startFromSearch=async()=>{
    await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill('胆囊');
    await page.getByRole('option',{name:/^Gallbladder\s+1 piece$/i}).click();
    await page.getByRole('heading',{name:/^gallbladder$/i}).waitFor();
  };
  try {
    await page.setViewportSize({width:1280,height:720});await visit('bile');
    const canvas=await page.locator('canvas').elementHandle();const gb=await hit('胆囊');
    check(gb.target==='CANVAS','Gallbladder mesh is covered');report.hit=gb;
    const pancreatic=await hit('胰腺');await page.mouse.click(pancreatic.x,pancreatic.y);await page.waitForTimeout(300);
    check(!await clock.count() && await hud.isVisible(),'Pancreas replaced the gallbladder entrance');
    report.anchors={gallbladder:gb,pancreas:pancreatic,duodenum:await hit('十二指肠')};
    await shot('01-entry');
    // Only screenshot and read the running page between the mesh tap and the natural end.
    await page.mouse.click(gb.x,gb.y);await clock.waitFor({timeout:3500});report.entrances.push('gallbladder mesh');
    const chains=await hud.locator('[data-chain]').elementHandles();
    await page.evaluate(()=>{
      const log={times:[],seeks:0};window.bilePlaybackLog=log;
      const input=document.querySelector('.bile-controls input');input.addEventListener('input',()=>log.seeks++);
      const sample=()=>{const at=Number(input.value);if(log.times.at(-1)!==at)log.times.push(at);if(at>=32)clearInterval(timer);};
      const timer=setInterval(sample,80);sample();
    });
    const large=await sample('largeDrop',1,0,3,0);check(large.bigOpacity===1 && large.smallOpacity===0,'Initial large droplet missing');
    await sample('twoOrigins',5.45,1,3,0);
    check((await hud.locator('.secretion-key').innerText()).includes('胆总管段用虚线示意'),'Missing explanation for the unsegmented duct');
    await shot('02-separate-sources');
    await sample('twoRoutes',8,1,3,0);await shot('03-two-routes');
    await sample('duodenalArrival',10.65,1,3,0);await shot('04-arrival');
    const dispersing=await sample('dispersing',13.5,2,3,0);
    const emulsified=await sample('smallDroplets',17.1,2,3,0);await shot('05-emulsified-intact');
    check(dispersing.spread>0 && dispersing.spread<1 && emulsified.bigOpacity===0 && emulsified.smallOpacity===1,'Droplets did not disperse');
    check(emulsified.drops.length===4 && emulsified.drops.every(([x,y],i)=>emulsified.drops.slice(i+1).every(([a,b])=>Math.hypot(a-x,b-y)>2*emulsified.radius)),'Small droplets overlap');
    check(JSON.stringify(large.chains)===JSON.stringify(emulsified.chains) && !emulsified.enzyme,'Tracked triglyceride changed during emulsification');
    const bound=await sample('boundLipase',21.4,3,3,0);check(bound.binding===1&&bound.enzyme,'Lipase did not reach the interface');
    const first=await sample('firstHydrolysis',24.8,4,2,1);await shot('06-first-cleavage');
    const second=await sample('secondHydrolysis',28.1,4,1,2);
    const end=await sample('lumenProducts',32,5,1,2);await shot('07-products');await page.waitForTimeout(400);
    check(first.free.join()==='1' && second.free.join()==='1,3' && end.bonds.join()==='2','Wrong ester bond hydrolyzed');
    check(end.chains[0][0]>large.chains[0][0]+20 && end.chains[2][0]>large.chains[2][0]+20 && end.chains[1].join()===large.chains[1].join(),'Observed chains did not separate from the glycerol backbone');
    check(end.site==='十二指肠腔' && end.caption.includes('2-单酰甘油') && end.caption.includes('2 份游离脂肪酸') && !await button('暂停').count() && await button('重播').isVisible(),'Wrong natural endpoint');
    for(let i=0;i<chains.length;i++)check(await chains[i].evaluate((c,i)=>c===document.querySelectorAll('[data-chain]')[i],i),'A tracked chain was replaced');
    check(await canvas.evaluate(c=>c===document.querySelector('canvas')),'Canvas changed');
    report.playback=await page.evaluate(()=>window.bilePlaybackLog);
    check(report.playback.seeks===0 && report.playback.times.at(-1)===32 && report.playback.times.every((t,i,a)=>!i || t>a[i-1]),'Natural playback interrupted');
    report.naturalEnd=32;

    await button('重播').click();await time(.2);check((await read()).t<2,'Replay did not restart at the beginning');
    await time(12.8);await button('暂停').click();await button('继续').waitFor();const frozen=await read();
    await page.waitForTimeout(1300);check(JSON.stringify(frozen)===JSON.stringify(await read()),'Paused clock, droplets or molecule moved');
    const before=await hit('十二指肠');await page.mouse.move(980,400);await page.mouse.down();await page.mouse.move(1100,435,{steps:10});await page.mouse.up();await page.waitForTimeout(850);
    const after=await hit('十二指肠');check(JSON.stringify(frozen)===JSON.stringify(await read()) && Math.hypot(after.x-before.x,after.y-before.y)>2,'Orbit did not track the frozen mechanism');
    await button('继续').click();await time(frozen.t+.4);report.pause={at:frozen.t,heldMs:1300,before,after};report.replay=true;
    await button('退出演示').click();await hud.waitFor({state:'hidden'});

    const side=page.getByRole('button',{name:'side view',exact:true});await side.click();await page.mouse.move(1150,94);await page.waitForTimeout(900);
    const crop={x:410,y:10,width:510,height:550};const sideBefore=await page.screenshot({clip:crop,path:`${dir}/side-before.png`});
    await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:'第六课｜胆汁乳化与胰脂肪酶水解',exact:true}).click();
    await page.getByRole('button',{name:'点击胆囊开始播放'}).press('Enter');await clock.waitFor();
    await button('阶段 6：腔内产物').click();check((await read()).free.length===2 && await button('继续').isVisible(),'Forward stage selection failed');
    await button('阶段 3：脂滴乳化').click();check((await read()).bonds.length===3,'Rewinding did not restore the intact lipid');
    await page.mouse.move(970,380);await page.mouse.down();await page.mouse.move(1020,404,{steps:6});await page.mouse.up();
    await button('退出演示').click();await hud.waitFor({state:'hidden'});await page.mouse.move(1150,94);await page.waitForTimeout(900);
    const sideAfter=await page.screenshot({clip:crop,path:`${dir}/side-after.png`});
    check(sideBefore.length===sideAfter.length && sideBefore.every((b,i)=>b===sideAfter[i]),'Original side view changed on exit');
    report.restoredSideView=true;report.entrances.push('catalog / keyboard label');

    await startFromSearch();await page.getByRole('button',{name:'学习生理过程：胆汁乳化与胰脂肪酶水解'}).click();await button('暂停').waitFor();await button('退出演示').click();await hud.waitFor({state:'hidden'});
    report.entrances.push('Chinese gallbladder search / details');
    await startFromSearch();await page.getByRole('button',{name:'Isolate structure'}).click();await page.getByRole('button',{name:'Show surrounding anatomy'}).waitFor();await page.waitForTimeout(500);
    const atlasHit=await page.evaluate(()=>({x:598,y:330,target:document.elementFromPoint(598,330)?.tagName}));check(atlasHit.target==='CANVAS','Isolated atlas organ covered');
    await page.mouse.click(atlasHit.x,atlasHit.y);await button('暂停').waitFor({timeout:3500});report.defaultAtlasHit=atlasHit;report.entrances.push('isolated atlas mesh outside course');
    await button('退出演示').click();await hud.waitFor({state:'hidden'});

    for(const [view,organ,title] of [['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联'],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示'],['cori','肝脏','乳酸循环原位演示']]){
      await visit(view);await page.getByRole('button',{name:`点击${organ}开始播放`}).click();const old=page.getByRole('region',{name:title});
      await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();
      check(!await hud.count(),'Bile panel leaked into '+view);await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});report.regressions.push(view);
    }
    await page.setViewportSize({width:375,height:812});await visit('bile');await pin('胆囊').waitFor();
    const getLayout=()=>hud.evaluate(h=>{
      const box=n=>{const r=n.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};};
      return {width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth>innerWidth,panel:box(h),
        pins:[...document.querySelectorAll('.bile-pin')].map(box),controls:h.querySelector('.bile-controls')?box(h.querySelector('.bile-controls')):null};
    });
    const idle=await getLayout();await pin('胆囊').click();await button('阶段 5：酯键水解').click();await button('继续').waitFor();const playing=await getLayout();
    for(const layout of [idle,playing])check(!layout.overflow && layout.pins.every(r=>r.left>=0 && r.right<=layout.width && r.top>=0 && r.bottom<layout.panel.top),'Mobile label clipped or covered');
    check(playing.controls.bottom<=playing.panel.bottom && playing.panel.bottom<=playing.height,'Mobile controls clipped');
    report.mobile={idle,playing};await shot('08-mobile');check(report.errors.length===0,report.errors.join('\n'));
    return {...report,status:'passed'};
  } catch(e) {
    await shot('failure');return {...report,status:'failed',failure:String(e)};
  } finally {
    page.off('pageerror',error);if(original)await page.setViewportSize(original);await page.goto(origin+'/?view=bile');
  }
}

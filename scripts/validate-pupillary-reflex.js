// Playwright CLI run-code --filename on the independent 4174 atlas, once with --mobile and once without.
async page=>{
  const origin=await page.evaluate(()=>location.origin);
  if(!['http://127.0.0.1:4174','http://localhost:4174'].includes(origin))throw Error('Independent preview only');
  const mobile=await page.evaluate(()=>navigator.maxTouchPoints>0&&/Android|iPhone|Mobile/i.test(navigator.userAgent));
  const mode=mobile?'touch':'desktop',dir=`output/playwright/pupillary-reflex-lesson08/${mode}-${Date.now()}`;
  const result={dir,mode,samples:{},errors:[],regressions:[]};const onError=e=>result.errors.push(String(e));page.on('pageerror',onError);
  const check=(ok,msg)=>{if(!ok)throw Error(msg);};const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
  const hud=page.getByRole('region',{name:'瞳孔对光反射原位演示'}),btn=name=>hud.getByRole('button',{name,exact:true});
  const slider=hud.getByRole('slider',{name:'对光反射演示进度'}),pin=name=>page.locator(`.pupil-pin[data-organ="${name}"]`);
  const visit=async(v='')=>{await page.goto(origin+(v?'/?view='+v:'/'));await page.locator('canvas').waitFor();await page.locator('.loading').waitFor({state:'hidden',timeout:45000});};
  const hit=name=>pin(name).evaluate(p=>{const x=Math.round(parseFloat(p.style.left)),y=Math.round(parseFloat(p.style.top));return{x,y,target:document.elementFromPoint(x,y)?.tagName};});
  const tapAt=p=>mobile?page.touchscreen.tap(p.x,p.y):page.mouse.click(p.x,p.y);
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const time=t=>page.waitForFunction(t=>Number(document.querySelector('.pupil-controls input')?.value)>=t,t,{timeout:18000});
  const read=()=>hud.evaluate(h=>{const radii=type=>[...h.querySelectorAll(`[data-${type}]`)].map(c=>c.r.baseVal.value);return {time:Number(h.querySelector('input').value),phase:Number(h.querySelector('figure').dataset.phase),title:h.querySelector('h2').textContent,
    apertures:radii('aperture'),irises:radii('iris'),light:[...h.querySelectorAll('[data-incident-at]')].map(n=>n.dataset.incidentAt),relay:[...h.querySelectorAll('[data-relay]')].map(n=>n.dataset.relay),route:h.querySelector('figcaption').textContent,pins:[...document.querySelectorAll('.pupil-pin')].map(n=>n.textContent)};});
  const layout=()=>hud.evaluate(h=>{const rect=n=>{const {top,left,right,bottom}=n.getBoundingClientRect();return{top,left,right,bottom};};return{viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,panel:rect(h),controls:h.querySelector('.pupil-controls')?rect(h.querySelector('.pupil-controls')):null,pins:[...document.querySelectorAll('.pupil-pin')].map(rect)};});
  const sample=async(name,t,phase,file)=>{await time(t);const r=await read();check(r.phase===phase&&r.light.join()==='right'&&r.apertures[0]===r.apertures[1],name+' has wrong phase, stimulus or pupil synchrony');result.samples[name]=r;if(file)await shot(file);return r;};
  // Read screenshot ink, not a scene variable. Count beam pixels next to the actual dark aperture, not just close to the eye.
  const inkPixels=async clip=>{const png=await page.screenshot({clip,scale:'css'});return page.evaluate(async bytes=>{
    const image=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'})),cv=new OffscreenCanvas(image.width,image.height),ctx=cv.getContext('2d');ctx.drawImage(image,0,0);
    const {width:w,height:h}=cv,data=ctx.getImageData(0,0,w,h).data;image.close();let pupil=0,beam=0,contact=0,beamLeft=w;
    const near=(i,r,g,b)=>Math.max(Math.abs(data[i]-r),Math.abs(data[i+1]-g),Math.abs(data[i+2]-b))<=6;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=4*(y*w+x);if(near(i,22,38,39))pupil++;if(!near(i,171,99,26))continue;beam++;beamLeft=Math.min(beamLeft,x);
      let touches=false;for(let j=Math.max(0,y-2);j<=Math.min(h-1,y+2)&&!touches;j++)for(let k=Math.max(0,x-2);k<=Math.min(w-1,x+2);k++)if(near(4*(j*w+k),22,38,39)){touches=true;break;}if(touches)contact++;}
    return{pupil,beam,contact,beamLeft:beam?beamLeft:null};},Array.from(png));};
  const original=page.viewportSize();
  try{
    await page.setViewportSize(mobile?{width:375,height:812}:{width:1280,height:720});await visit('pupillary-reflex');await pin('右虹膜').waitFor();
    const cv=await page.locator('canvas').elementHandle(),idle=await layout(),right=await hit('右虹膜'),left=await hit('左虹膜');
    check(right.target==='CANVAS'&&left.target==='CANVAS','Iris mesh covered '+JSON.stringify([right,left]));await shot('01-entry');
    await tapAt(left);check(!await slider.count(),'Left eye incorrectly started a right-eye stimulus');result.untargetedEyeIgnored=true;
    await page.evaluate(()=>{const log={times:[],seeks:0,phases:[],unequal:0,wrongLight:0,pointer:null};window.pupilLog=log;
      document.querySelector('canvas').addEventListener('pointerdown',e=>{log.pointer={type:e.pointerType,target:e.target.tagName,x:e.clientX,y:e.clientY};},{once:true});
      document.addEventListener('input',e=>{if(e.target.matches('.pupil-controls input'))log.seeks++;});
      const timer=setInterval(()=>{const h=document.querySelector('.pupil-inset'),input=document.querySelector('.pupil-controls input');if(!h||!input)return;
        const t=Number(input.value);if(log.times.at(-1)===t)return;log.times.push(t);const i=Number(h.dataset.phase);if(log.phases.at(-1)!==i)log.phases.push(i);
        const [a,b]=h.querySelectorAll('[data-aperture]');if(a.getAttribute('r')!==b.getAttribute('r'))log.unequal++;
        if(h.querySelectorAll('[data-incident-at]').length!==1||h.querySelector('[data-incident-at]').dataset.incidentAt!=='right')log.wrongLight++;if(t>=28)clearInterval(timer);
      },30);
    });
    const wall=Date.now();await tapAt(right);await slider.waitFor({timeout:4500});result.hit=right;result.pointer=await page.evaluate(()=>window.pupilLog.pointer);
    check(result.pointer?.type===(mobile?'touch':'mouse')&&result.pointer.target==='CANVAS','No real canvas input');
    if(mobile){
      await btn('阶段 3：中脑分送').tap();const relay=await read();check(relay.time===14&&relay.relay.includes('bilateral'),'Bilateral relay missing');
      await btn('阶段 5：双瞳缩小').tap();const closing=await read(),active=await layout();check(closing.apertures[0]<relay.apertures[0]&&closing.apertures[0]===closing.apertures[1],'Phone did not constrict both pupils');
      for(const l of [idle,active])check(!l.overflow&&l.pins.every(p=>p.left>=0&&p.right<=375&&p.top>=0&&p.bottom<l.panel.top),'Clipped or covered touch labels: '+JSON.stringify(l));
      check(active.controls.top>=active.panel.top&&active.controls.bottom<=active.panel.bottom&&active.panel.bottom<=812,'Clipped touch controls');
      const height=Math.floor(active.panel.top),rightFace=await inkPixels({x:0,y:0,width:187,height}),leftFace=await inkPixels({x:187,y:0,width:188,height});result.touchInk={rightFace,leftFace};
      check(rightFace.beamLeft>4&&rightFace.contact>3&&leftFace.beam===0,'Touch light clipped or not reaching only the right aperture: '+JSON.stringify(result.touchInk));
      await shot('02-touch-constriction');await btn('继续').tap();await time(26);await btn('暂停').tap();await btn('退出演示').tap();await hud.waitFor({state:'hidden'});
      result.mobile={idle,active,relay,closing,exit:true};check(!result.errors.length,result.errors.join('\n'));return{...result,status:'passed'};
    }
    const span=left.x-right.x;
    const eyeCenter=(side)=>side==='right'?{x:right.x+span*.064,y:right.y}:{x:left.x-span*.057,y:left.y};
    // Count dark pupil and amber beam pixels in actual screenshots of the original WebGL view, outside the SVG.
    const eyes=async()=>{const out={};for(const side of ['right','left']){const c=eyeCenter(side),half=Math.ceil(span*.18);
      out[side]=await inkPixels({x:Math.round(c.x)-half,y:Math.round(c.y)-half,width:2*half,height:2*half});}return out;};
    const bodyClip={x:right.x-12,y:Math.round((await hit('中脑')).y)-8,width:Math.ceil(span)+24,height:Math.ceil(right.y-(await hit('中脑')).y)+38};
    const body=()=>page.screenshot({clip:bodyClip,scale:'css'});
    const early=await sample('incident',2.7,0,'02-right-light');result.earlyPixels=await eyes();
    await sample('afferentEarly',6.2,1);const a1=await body();await sample('afferentLate',9.2,1,'03-afferent');const a2=await body();
    const central=await sample('central',13.5,2,'04-central');check(central.relay.includes('bilateral')&&!central.relay.includes('efferent'),'Central or efferent ordering wrong');
    await sample('efferentEarly',17.3,3);const b1=await body();await sample('efferentLate',20.4,3,'05-efferent');const b2=await body();
    await sample('closingEarly',23,4);const late=await sample('closingLate',25.1,4,'06-both-closing');const end=await sample('terminal',28,4,'07-terminal');await btn('重播').waitFor();await page.waitForTimeout(250);
    result.finalPixels=await eyes();result.bodyMotion={afferent:!equal(a1,a2),efferent:!equal(b1,b2)};result.wallSeconds=(Date.now()-wall)/1000;
    const log=await page.evaluate(()=>window.pupilLog);result.natural=log;
    check(!log.seeks&&!log.unequal&&!log.wrongLight&&log.times.at(-1)===28&&log.times[0]<=.2&&log.times.length>100&&log.times.every((t,i,a)=>!i||t>a[i-1])&&log.phases.join()==='0,1,2,3,4'&&result.wallSeconds>=27.7,'Incomplete natural run');
    check(early.apertures[0]>late.apertures[0]&&late.apertures[0]>end.apertures[0]&&equal(early.irises,end.irises)&&end.title==='右眼仍受光，双眼瞳孔均已缩小'&&!await btn('暂停').count(),'Wrong endpoint or iris scaled');
    for(const pixels of [result.earlyPixels,result.finalPixels])check(pixels.right.beam>12&&pixels.right.contact>3&&pixels.left.beam===0,'Unilateral beam not reaching just the right pupil: '+JSON.stringify(pixels));
    for(const side of ['right','left']){const a=result.earlyPixels[side].pupil,b=result.finalPixels[side].pupil;check(a>35&&b>5&&b/a<.5,'No visible aperture reduction '+side+': '+a+' -> '+b);}
    check(result.bodyMotion.afferent&&result.bodyMotion.efferent&&await cv.evaluate(n=>n===document.querySelector('canvas')),'Static or replaced atlas');
    await btn('重播').click();await time(.15);check((await read()).time<1.8,'Replay did not rewind');await time(7);await btn('暂停').click();const frozen=await read(),still=await body();await page.waitForTimeout(1150);
    check(JSON.stringify(frozen)===JSON.stringify(await read())&&equal(still,await body()),'Paused impulse moved');const was=await hit('右虹膜');
    await page.mouse.move(1020,390);await page.mouse.down();await page.mouse.move(1135,414,{steps:10});await page.mouse.up();await page.waitForTimeout(620);const now=await hit('右虹膜');
    check(Math.hypot(was.x-now.x,was.y-now.y)>3&&JSON.stringify(frozen)===JSON.stringify(await read()),'Orbit did not follow frozen eye');
    await btn('继续').click();await time(frozen.time+.35);result.pause={at:frozen.time,heldMs:1150,was,now};await btn('退出演示').click();await hud.waitFor({state:'hidden'});
    await page.getByRole('button',{name:'side view',exact:true}).click();await page.mouse.move(1140,90);await page.waitForTimeout(800);const crop={x:410,y:10,width:510,height:550};const before=await page.screenshot({clip:crop,path:`${dir}/side-before.png`});
    await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:'第八课｜单眼受光与双眼缩瞳',exact:true}).click();await page.getByRole('button',{name:'点击右虹膜开始播放'}).press('Enter');
    await btn('阶段 5：双瞳缩小').click();check((await read()).time===25.5,'Forward stage');await btn('阶段 2：视神经传入').click();check((await read()).time===9,'Back stage');
    await slider.press('End');check((await read()).time===28,'End key');await slider.press('Home');await slider.press('ArrowRight');check((await read()).time===.1&&await btn('继续').isVisible(),'Keyboard seek');
    await page.mouse.move(990,387);await page.mouse.down();await page.mouse.move(1090,415,{steps:8});await page.mouse.up();await btn('退出演示').click();await hud.waitFor({state:'hidden'});await page.mouse.move(1140,90);await page.waitForTimeout(800);
    const after=await page.screenshot({clip:crop,path:`${dir}/side-after.png`});check(equal(before,after),'Side camera did not restore');result.sideRestored=true;
    const search=async()=>{await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill('右虹膜');await page.getByRole('option',{name:/^right iris\s+1 piece$/i}).click();};
    await search();await page.getByRole('button',{name:'学习生理过程：右眼对光反射'}).click();await btn('暂停').waitFor();await btn('退出演示').click();await hud.waitFor({state:'hidden'});result.detail=true;
    await search();await page.getByRole('button',{name:'Isolate structure'}).click();await page.getByRole('button',{name:'Show surrounding anatomy'}).waitFor();await page.waitForTimeout(450);
    const base={x:536,y:330};const target=await page.evaluate(p=>document.elementFromPoint(p.x,p.y)?.tagName,base);check(target==='CANVAS','Isolated iris covered');await page.mouse.click(base.x,base.y);await btn('暂停').waitFor({timeout:3500});result.atlasHit={...base,target};await btn('退出演示').click();
    for(const [view,organ,title] of [['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联'],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示'],['cori','肝脏','乳酸循环原位演示'],['bile','胆囊','脂肪消化原位演示'],['cardiac-cycle','左心室腔','左心室心动周期原位演示']]){
      await visit(view);await page.getByRole('button',{name:`点击${organ}开始播放`}).click();const old=page.getByRole('region',{name:title});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();check(!await hud.count(),'Eighth lesson overlaid '+view);await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});result.regressions.push(view);
    }
    check(!result.errors.length,result.errors.join('\n'));return{...result,status:'passed'};
  }catch(e){await shot('failure');return{...result,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',onError);if(original)await page.setViewportSize(original);await page.goto(origin+'/?view=pupillary-reflex');}
}

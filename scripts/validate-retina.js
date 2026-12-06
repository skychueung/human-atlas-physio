// Local Playwright CLI run-code for the isolated preview. Save its raw result with record-lesson-run.mjs retina-lesson31.
async page => {
  const origin=await page.evaluate(()=>location.origin);
  if(!['http://127.0.0.1:4174','http://localhost:4174'].includes(origin))throw Error('Use the isolated preview');
  const touch=await page.evaluate(()=>navigator.maxTouchPoints>0 && /Android|Mobile|iPhone/i.test(navigator.userAgent));
  const mode=touch?'touch':'desktop',dir=`output/playwright/retina-lesson31/${mode}-${Date.now()}`;
  const r={mode,dir,errors:[],samples:{},regressions:[]};
  const check=(v,message)=>{if(!v)throw Error(message);},equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const panel=page.getByRole('region',{name:'视觉信号原位演示'}),slider=panel.getByRole('slider');
  const button=name=>panel.getByRole('button',{name,exact:true}),press=name=>touch?button(name).tap():button(name).click();
  const tap=({x,y})=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const err=e=>r.errors.push(String(e)),log=m=>{if(m.type()==='error')err(m.text());};
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const waitAt=t=>page.waitForFunction(t=>+(document.querySelector('.retina-controls input')?.value??-1)>=t,t,{timeout:25000});
  const visit=async(view='retina-signal')=>{await page.goto(origin+'/?view='+view);await page.locator('canvas').waitFor();await page.locator('.loading').waitFor({state:'hidden',timeout:45000});};
  const pins=()=>page.locator('.retina-pin').evaluateAll(ns=>Object.fromEntries(ns.map(n=>{const x=Math.round(parseFloat(n.style.left)),y=Math.round(parseFloat(n.style.top));return[n.dataset.organ,{x,y,target:document.elementFromPoint(x,y)?.tagName}];})));
  const layout=()=>panel.evaluate(h=>{const box=n=>{const {left,right,top,bottom}=n.getBoundingClientRect();return{left,right,top,bottom};},c=h.querySelector('.stage-controls');return{viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,panel:box(h),controls:c&&box(c),pins:[...document.querySelectorAll('.retina-pin')].map(box)};});
  const cut=()=>panel.evaluate(h=>{const f=h.querySelector('figure.retina-inset'),num=s=>+(f.dataset[s]??NaN),fronts=f.querySelectorAll('[data-front]');
    return{t:+h.querySelector('input').value,phase:+f.dataset.phase,light:num('light'),absorb:num('absorb'),transduce:num('transduce'),signal:num('signal'),trace:num('trace'),
      fronts:fronts.length,lightFront:!!f.querySelector('.retina-light[data-front]'),signalFront:!!f.querySelector('.retina-signal[data-front]'),
      absorbDots:f.querySelectorAll('.retina-absorb circle').length,
      title:h.querySelector('h2').textContent,caption:f.querySelector('figcaption').textContent};});
  // Read the drawn overlay at fixed colours, in CSS-pixel counts, boxes and clusters.
  const overlay=(png)=>page.evaluate(async({data,vw,touch})=>{
    const im=await createImageBitmap(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/png'}));
    const w=im.width,h=im.height,dpr=w/vw,ctx=new OffscreenCanvas(w,h).getContext('2d');ctx.drawImage(im,0,0);
    const px=ctx.getImageData(0,0,w,h).data;im.close();
    const near=(o,rgb)=>Math.abs(px[o]-rgb[0])<=10&&Math.abs(px[o+1]-rgb[1])<=10&&Math.abs(px[o+2]-rgb[2])<=10;
    const X0=touch?0:Math.round(420*dpr),X1=w,Y1=touch?Math.round(455*dpr):h;
    const box=(rgb)=>{let n=0,x0=1e9,y0=1e9,x1=-1,y1=-1,sx=0,sy=0;
      for(let y=0;y<Y1;y++)for(let x=X0;x<X1;x++){const o=(y*w+x)*4;if(!near(o,rgb))continue;n++;sx+=x;sy+=y;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
      return n?{n:Math.round(n/(dpr*dpr)),x0:+(x0/dpr).toFixed(1),y0:+(y0/dpr).toFixed(1),x1:+(x1/dpr).toFixed(1),y1:+(y1/dpr).toFixed(1),cx:+(sx/n/dpr).toFixed(1),cy:+(sy/n/dpr).toFixed(1)}:null;};
    return{light:box([240,194,74]),signal:box([74,159,208])};
  },{data:png.toString('base64'),vw:touch?375:1280,touch});
  async function sample(key,t,expect,file){
    await waitAt(t);const section=await cut(),body=await overlay(await shot(file));
    r.samples[key]={section,body};
    check(section.phase===expect.phase,`${key}: phase ${section.phase}`);
    check(section.title===expect.title,`${key}: heading ${section.title}`);
    check(section.caption===expect.caption,`${key}: caption ${section.caption}`);
    for(const k of ['light','absorb','transduce','signal','trace'])check(Math.abs(section[k]-expect[k])<.01,`${key}: ${k} ${section[k]}`);
    check(section.absorbDots===8,`${key}: ${section.absorbDots} absorb dots`);
    // The drawn 3D overlay: the gold light front and absorb dots while light or absorption is
    // active, and the blue electrical signal while it travels. The moving ink fades at the natural
    // end; both fronts are gone there.
    const has=k=>!!body[k]&&body[k].n>0,live=expect.trace>.01;
    check(has('light')===(live&&(expect.light>.01||expect.absorb>.01)),`${key}: 3D light ${JSON.stringify(body.light)}`);
    check(has('signal')===(live&&expect.signal>.01),`${key}: 3D signal ${JSON.stringify(body.signal)}`);
    check(section.lightFront===(expect.light>.01),`${key}: light front path ${section.lightFront}`);
    check(section.signalFront===(expect.signal>.01),`${key}: signal front path ${section.signalFront}`);
    return r.samples[key];
  }
  async function orbit(){await page.mouse.move(1000,300);await page.mouse.down();await page.mouse.move(1110,360,{steps:12});await page.mouse.up();}
  page.on('pageerror',err);page.on('console',log);const original=page.viewportSize();
  try{
    await page.setViewportSize(touch?{width:375,height:812}:{width:1280,height:720});await visit();await page.locator('.retina-pin[data-organ="视网膜"]').waitFor();
    const canvas=await page.locator('canvas').elementHandle(),entry=(await pins())['视网膜'];r.idle=await layout();
    check(entry.target==='CANVAS','Entry covered by HTML');
    check(await page.locator('.retina-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['视网膜 · 开始','角膜','晶状体','视神经'].join(),'Entry labels');
    await shot('01-entry');
    await page.evaluate(()=>{
      const o=window.retinaEvidence={times:[],phases:[],light:[],absorb:[],transduce:[],signal:[],trace:[],seeks:0,pointer:null};
      document.querySelector('canvas').addEventListener('pointerdown',e=>{o.pointer={type:e.pointerType,trusted:e.isTrusted,target:e.target.tagName,x:e.clientX,y:e.clientY};},{once:true});
      document.addEventListener('input',e=>{if(e.target.matches('.retina-controls input'))o.seeks++;});
      const id=setInterval(()=>{const range=document.querySelector('.retina-controls input'),f=document.querySelector('.retina-inset');
        if(!range||!f||+range.value===o.times.at(-1))return;o.times.push(+range.value);
        if(+f.dataset.phase!==o.phases.at(-1))o.phases.push(+f.dataset.phase);
        const v=s=>Math.round(+(f.dataset[s]??0)*100)/100;
        for(const k of ['light','absorb','transduce','signal','trace'])if(v(k)!==o[k].at(-1))o[k].push(v(k));
        if(+range.value===32)clearInterval(id);
      },20);
    });
    const start=Date.now();await tap(entry);await slider.waitFor({timeout:5000});
    await waitAt(.4);
    check(await page.locator('.retina-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['视网膜','角膜','晶状体','视神经'].join(),'Labels after start');
    await sample('rest',1.5,{phase:0,light:0,absorb:0,transduce:0,signal:0,trace:1,title:'视网膜、角膜、晶状体与视神经在同一条通路上',caption:'角膜、晶状体、视网膜与视神经随时就位'},'02-rest');
    const light=await sample('light',6,{phase:1,light:.333,absorb:0,transduce:0,signal:0,trace:1,title:'光线经角膜与晶状体聚焦到视网膜',caption:'光线经角膜与晶状体聚焦到视网膜'},'03-light');
    const absorb=await sample('absorb',12,{phase:2,light:1,absorb:.5,transduce:0,signal:0,trace:1,title:'视网膜感光细胞吸收光子',caption:'视网膜感光细胞吸收光子'},'04-absorb');
    const transduce=await sample('transduce',17,{phase:3,light:1,absorb:1,transduce:.5,signal:0,trace:1,title:'感光细胞把光信号转化为电信号',caption:'感光细胞把光信号转化为电信号'},'05-transduce');
    const signal=await sample('signal',23,{phase:4,light:1,absorb:1,transduce:1,signal:.375,trace:1,title:'电信号沿视神经向后传导',caption:'电信号沿视神经向后传导'},'06-signal');
    const end=await sample('end',32,{phase:5,light:1,absorb:1,transduce:1,signal:1,trace:0,title:'光信号已转化为神经信号并传向脑',caption:'光信号已转化为神经信号并传向脑'},'07-ended');
    await page.waitForTimeout(180);const n=r.natural=await page.evaluate(()=>window.retinaEvidence);r.elapsed=(Date.now()-start)/1000;r.pointer=n.pointer;
    check(n.pointer?.trusted&&n.pointer.target==='CANVAS'&&n.pointer.type===(touch?'touch':'mouse'),'No trusted canvas pointer');
    check(n.times[0]<=.2&&n.times.at(-1)===32&&n.times.length>150&&n.times.every((v,i)=>!i||v>n.times[i-1])&&!n.seeks,'Natural timeline incomplete');
    check(n.phases.join()==='0,1,2,3,4,5','Natural phases incomplete: '+n.phases.join());
    for(const k of ['light','absorb','transduce','signal'])check(n[k].every((v,i)=>!i||v>=n[k][i-1])&&n[k].at(-1)===1,`${k} sequence: ${n[k].join()}`);
    check(n.trace.every((v,i)=>!i||v<=n.trace[i-1])&&n.trace.at(-1)===0,'The moving ink does not fade at the end');
    check(n.times.at(-2)<32,'Timeline jumped to the end');
    // Direction: the gold light front leaves the cornea and reaches the retina; the blue signal only
    // appears after transduction and travels along the nerve; the moving ink fades at the end.
    check(light.body.light&&absorb.body.light&&Math.hypot(light.body.light.cx-absorb.body.light.cx,light.body.light.cy-absorb.body.light.cy)>(touch?10:20),'The light front does not move to the retina');
    check(!absorb.body.signal,'The signal appears before transduction');
    check(signal.body.signal,'The signal does not travel along the nerve');
    check(end.body.light===null&&end.body.signal===null,'Moving ink lingers at the natural end');
    check(await canvas.evaluate(el=>el===document.querySelector('canvas'))&&!await button('暂停').count()&&await button('重播').isVisible(),'Terminal stop failed');
    r.active=await layout();if(touch)for(const q of [r.idle,r.active])check(!q.overflow&&q.pins.every(bb=>bb.left>=0&&bb.right<=375&&bb.top>=0&&bb.bottom<q.panel.top),'Portrait clip: '+JSON.stringify(q));
    await press('重播');await waitAt(.3);r.replayAt=+await slider.inputValue();check(r.replayAt<2,'Replay did not restart');
    await press('阶段 3：感光');check((await cut()).phase===2,'Stage 3 seek failed');await press('继续');await waitAt(17);await press('暂停');
    const paused=await cut(),clip=touch?{x:20,y:150,width:340,height:320}:{x:620,y:120,width:460,height:520};
    const frozen=await page.screenshot({clip,scale:'css'});await page.waitForTimeout(1100);
    check(JSON.stringify(paused)===JSON.stringify(await cut())&&equal(frozen,await page.screenshot({clip,scale:'css'})),'Passive drift while paused');r.pause={time:paused.t,ms:1100};
    if(touch){await page.setViewportSize({width:812,height:375});await page.waitForTimeout(300);const q=r.landscape=await layout();
      check(!q.overflow&&q.controls.bottom<=q.panel.bottom&&q.panel.bottom<=375&&(await cut()).t===paused.t,'Paused landscape clip');
      await page.setViewportSize({width:375,height:812});await page.waitForTimeout(300);}
    else{await orbit();await page.waitForTimeout(720);const q=(await pins())['视网膜'];check(Math.hypot(q.x-entry.x,q.y-entry.y)>3&&(await cut()).t===paused.t,'Paused orbit failed');}
    await press('继续');await waitAt(paused.t+.4);await press('阶段 1：定位');check((await cut()).phase===0,'Backward stage failed');await press('阶段 6：传向脑');const last=(await cut());check(last.phase===5&&last.signal>.6,'Forward stage failed');await press('退出演示');await panel.waitFor({state:'hidden'});
    if(!touch){
      await page.getByRole('button',{name:'side view',exact:true}).click();await page.mouse.move(1150,88);await page.waitForTimeout(850);
      const side={x:410,y:10,width:510,height:550},before=await page.screenshot({clip:side,path:`${dir}/side-before.png`});
      await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:/^第三十一课/}).click();
      await page.getByRole('button',{name:'点击视网膜开始播放'}).press('Enter');await slider.waitFor();await slider.press('End');await slider.press('Home');await slider.press('ArrowRight');
      check((await cut()).t===.1&&await button('继续').isVisible(),'Keyboard seek failed');await orbit();await press('退出演示');await panel.waitFor({state:'hidden'});await page.mouse.move(1150,88);await page.waitForTimeout(850);
      check(equal(before,await page.screenshot({clip:side,path:`${dir}/side-after.png`})),'Same-page view restoration failed');r.sideRestored=true;
      async function search(q,option){await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill(q);await page.getByRole('option',{name:option}).click();}
      await search('left optic nerve',/^left optic nerve 2 pieces?$/i);await page.getByRole('button',{name:'学习生理过程：视网膜感光与视神经传导'}).click();await button('暂停').waitFor();await press('退出演示');await panel.waitFor({state:'hidden'});r.searchDetail=true;
      const courses=[['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联',-3,20],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示',2.5,10],['cori','右股外侧肌','乳酸循环原位演示',-3,6],['bile','胆囊','脂肪消化原位演示'],['cardiac-cycle','左心室腔','左心室心动周期原位演示'],['pupillary-reflex','右虹膜','瞳孔对光反射原位演示'],['tidal-breath','膈肌','平静呼吸原位演示'],['cortisol-feedback','右肾上腺','皮质醇负反馈原位演示'],['esophageal-wave','食管','食管蠕动原位演示'],['lens-accommodation','左晶状体','晶状体近物调节原位演示'],['calf-muscle-pump','左比目鱼肌','小腿肌泵原位演示'],['glottal-opening','左环杓后肌','声门外展原位演示'],['saltatory-conduction','左额神经','跳跃式传导原位演示'],['jejunal-glucose','近段空肠','空肠葡萄糖吸收原位演示'],['gastric-acid','胃','胃酸分泌原位演示'],['micturition','膀胱','排尿反射原位演示'],['spleen-filter','脾','脾脏滤血原位演示'],['hemostasis','左肱动脉','止血三联反应原位演示'],['ureteral-peristalsis','输尿管','输尿管蠕动原位演示'],['thymus-selection','胸腺','胸腺筛选原位演示'],['mucociliary-clearance','气管','气管黏液纤毛清除原位演示'],['lacrimal-drainage','泪腺','泪液引流原位演示'],['csf-circulation','脉络丛','脑脊液循环原位演示'],['coronary-circulation','左冠状动脉','冠状动脉循环原位演示'],['colon-segmentation','升结肠','结肠分节与成形原位演示'],['portal-circulation','回肠','门静脉循环原位演示'],['sperm-transport','睾丸','精子成熟与输送原位演示'],['saliva-secretion','下颌下腺','唾液分泌原位演示']];
      for(const [id,organ,region,dx,dy] of courses){await visit(id);const pin=page.getByRole('button',{name:`点击${organ}开始播放`});await pin.waitFor();let point=null;
        if(dx===undefined)await pin.click();else{point=await pin.evaluate((n,[dx,dy])=>{const x=Math.round(parseFloat(n.style.left)+dx),y=Math.round(parseFloat(n.style.top)+dy);return{x,y,target:document.elementFromPoint(x,y)?.tagName};},[dx,dy]);check(point.target==='CANVAS',id+' entry covered');await tap(point);}
        const old=page.getByRole('region',{name:region});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();check(!await panel.count(),'Panel leaked into '+id);await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});r.regressions.push({id,organ,point});}
    }
    check(!r.errors.length,r.errors.join('\n'));return{...r,status:'passed'};
  }catch(e){await shot('failure');return{...r,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',err);page.off('console',log);if(original)await page.setViewportSize(original);}
}

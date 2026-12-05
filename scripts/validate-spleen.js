// Local Playwright CLI run-code for the isolated preview. Save its raw result with record-lesson-run.mjs spleen-lesson19.
async page => {
  const origin=await page.evaluate(()=>location.origin);
  if(!['http://127.0.0.1:4174','http://localhost:4174'].includes(origin))throw Error('Use the isolated preview');
  const touch=await page.evaluate(()=>navigator.maxTouchPoints>0 && /Android|Mobile|iPhone/i.test(navigator.userAgent));
  const mode=touch?'touch':'desktop',dir=`output/playwright/spleen-lesson19/${mode}-${Date.now()}`;
  const r={mode,dir,errors:[],samples:{},regressions:[]};let roi,a,b;
  const check=(v,message)=>{if(!v)throw Error(message);},equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const panel=page.getByRole('region',{name:'脾脏滤血原位演示'}),slider=panel.getByRole('slider');
  const button=name=>panel.getByRole('button',{name,exact:true}),press=name=>touch?button(name).tap():button(name).click();
  const tap=({x,y})=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const err=e=>r.errors.push(String(e)),log=m=>{if(m.type()==='error')err(m.text());};
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const waitAt=t=>page.waitForFunction(t=>+(document.querySelector('.spleen-controls input')?.value??-1)>=t,t,{timeout:20000});
  const visit=async(view='spleen-filter')=>{await page.goto(origin+'/?view='+view);await page.locator('canvas').waitFor();await page.locator('.loading').waitFor({state:'hidden',timeout:45000});};
  const pins=()=>page.locator('.spleen-pin').evaluateAll(ns=>Object.fromEntries(ns.map(n=>{const x=Math.round(parseFloat(n.style.left)),y=Math.round(parseFloat(n.style.top));return[n.dataset.organ,{x,y,target:document.elementFromPoint(x,y)?.tagName}];})));
  const layout=()=>panel.evaluate(h=>{const box=n=>{const {left,right,top,bottom}=n.getBoundingClientRect();return{left,right,top,bottom};},c=h.querySelector('.stage-controls');return{viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,panel:box(h),controls:c&&box(c),pins:[...document.querySelectorAll('.spleen-pin')].map(box)};});
  const cut=()=>panel.evaluate(h=>{const f=h.querySelector('figure.spleen-inset');
    return{t:+h.querySelector('input').value,phase:+f.dataset.phase,hold:f.dataset.hold,
      aged:!!f.querySelector('[data-aged]'),healthy:!!f.querySelector('[data-healthy]'),iron:!!f.querySelector('[data-iron]'),
      macro:f.querySelector('[data-macrophage]')?.dataset.macrophage,
      title:h.querySelector('h2').textContent};});
  // Read the original WebGL anatomy at fixed colours, in CSS-pixel-equivalent counts.
  const anatomy=(png,roi,vw)=>page.evaluate(async({data,roi,vw})=>{
    const im=await createImageBitmap(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/png'}));
    const dpr=im.width/vw,w=Math.round(roi.width*dpr),h=Math.round(roi.height*dpr),ctx=new OffscreenCanvas(w,h).getContext('2d');
    ctx.drawImage(im,Math.round(roi.x*dpr),Math.round(roi.y*dpr),w,h,0,0,w,h);im.close();
    const px=ctx.getImageData(0,0,w,h).data,palette={aged:[106,47,82],healthy:[180,67,60],macro:[107,74,134],iron:[138,106,31],capsule:[47,93,79]},out={};
    for(const [k,rgb] of Object.entries(palette)){let n=0,cx=0,cy=0;
      for(let i=0;i<w*h;i++){const o=i*4;if(rgb.every((v,j)=>Math.abs(px[o+j]-v)<=6)){n++;cx+=i%w;cy+=Math.floor(i/w);}}
      out[k]={pixels:Math.round(n/(dpr*dpr)),centroid:n?[roi.x+cx/n/dpr,roi.y+cy/n/dpr]:null};}
    return out;
  },{data:png.toString('base64'),roi,vw});
  const fraction=g=>g?((g[0]-a.x)*(b.x-a.x)+(g[1]-a.y)*(b.y-a.y))/((b.x-a.x)**2+(b.y-a.y)**2):null;
  async function sample(key,t,expect,file){
    await waitAt(t);const section=await cut(),body=await anatomy(await shot(file),roi,touch?375:1280);
    const f={aged:fraction(body.aged.centroid),healthy:fraction(body.healthy.centroid)};
    r.samples[key]={section,body,fraction:f};
    check(section.phase===expect.phase,`${key}: phase ${section.phase}`);
    check(section.title===expect.title,`${key}: heading ${section.title}`);
    check(section.hold===expect.hold,`${key}: hold ${section.hold}`);
    check(section.aged===expect.aged,`${key}: inset aged cell ${section.aged}`);
    check(section.healthy===expect.healthy,`${key}: inset healthy cell ${section.healthy}`);
    check(section.iron===expect.iron,`${key}: inset iron ${section.iron}`);
    check(body.capsule.pixels>=expect.capsuleMin,`${key}: capsule marker ${body.capsule.pixels}`);
    if(expect.aged){check(body.aged.pixels>=3,`${key}: aged cell missing (${body.aged.pixels})`);}
    else check(body.aged.pixels<=4,`${key}: aged cell present while it should not be`);
    if(expect.bodyHealthy){check(body.healthy.pixels>=6,`${key}: healthy cell missing (${body.healthy.pixels})`);}
    else check(body.healthy.pixels<=4,`${key}: healthy cell present while it should not be`);
    if(expect.iron){check(body.iron.pixels>=4,`${key}: iron marker missing (${body.iron.pixels})`);}
    else check(body.iron.pixels<=2,`${key}: iron marker present while it should not be`);

    return r.samples[key];
  }
  async function orbit(){await page.mouse.move(1000,300);await page.mouse.down();await page.mouse.move(1110,360,{steps:12});await page.mouse.up();}
  page.on('pageerror',err);page.on('console',log);const original=page.viewportSize();
  try{
    await page.setViewportSize(touch?{width:375,height:812}:{width:1280,height:720});await visit();await page.locator('.spleen-pin[role=button]').waitFor();
    const canvas=await page.locator('canvas').elementHandle(),entry=(await pins())['脾'];r.idle=await layout();
    check(entry.target==='CANVAS','Entry covered by HTML');
    check(await page.locator('.spleen-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['脾 · 开始','红髓','静脉窦'].join(),'Entry labels');
    await shot('01-entry');
    await page.evaluate(()=>{
      const o=window.spleenEvidence={times:[],phases:[],hold:[],aged:[],healthy:[],iron:[],seeks:0,pointer:null};
      document.querySelector('canvas').addEventListener('pointerdown',e=>{o.pointer={type:e.pointerType,trusted:e.isTrusted,target:e.target.tagName,x:e.clientX,y:e.clientY};},{once:true});
      document.addEventListener('input',e=>{if(e.target.matches('.spleen-controls input'))o.seeks++;});
      const id=setInterval(()=>{const range=document.querySelector('.spleen-controls input'),f=document.querySelector('.spleen-inset');
        if(!range||!f||+range.value===o.times.at(-1))return;o.times.push(+range.value);
        if(+f.dataset.phase!==o.phases.at(-1))o.phases.push(+f.dataset.phase);
        if(f.dataset.hold!==o.hold.at(-1))o.hold.push(f.dataset.hold);
        const a=String(!!f.querySelector('[data-aged]')),h=String(!!f.querySelector('[data-healthy]')),i=String(!!f.querySelector('[data-iron]'));
        if(a!==o.aged.at(-1))o.aged.push(a);if(h!==o.healthy.at(-1))o.healthy.push(h);if(i!==o.iron.at(-1))o.iron.push(i);
        if(+range.value===30)clearInterval(id);
      },20);
    });
    const start=Date.now();await tap(entry);await slider.waitFor({timeout:5000});
    const p=await pins();a=r.anchorCord=p['红髓'];b=r.anchorSinus=p['静脉窦'];
    const x0=Math.max(0,Math.min(a.x,b.x)-70),y0=Math.max(0,Math.min(a.y,b.y)-60),x1=Math.min(touch?375:1280,Math.max(a.x,b.x)+70),y1=Math.min(touch?812:720,Math.max(a.y,b.y)+60);
    roi=r.crop={x:Math.round(x0),y:Math.round(y0),width:Math.round(x1-x0),height:Math.round(y1-y0)};
    check(roi.width>80&&roi.height>80,'Section crop too small');
    await sample('rest',2,{phase:0,hold:'0',aged:false,healthy:false,bodyHealthy:false,iron:false,capsuleMin:20,title:'血液进入红髓，穿过滤网'},'02-rest');
    const hold=await sample('hold',9,{phase:1,hold:'1',aged:true,healthy:true,bodyHealthy:true,iron:false,capsuleMin:20,title:'衰老的红细胞被巨噬细胞扣留'},'03-hold');
    const breakDown=await sample('breakdown',14,{phase:2,hold:'1',aged:true,healthy:true,bodyHealthy:true,iron:true,capsuleMin:20,title:'血红蛋白被拆解，铁被回收'},'04-breakdown');
    const efflux=await sample('efflux',21,{phase:3,hold:'0',aged:false,healthy:false,bodyHealthy:true,iron:true,capsuleMin:20,title:'未被扣留的血液进入静脉窦'},'05-efflux');
    const end=await sample('end',30,{phase:4,hold:'0',aged:false,healthy:false,bodyHealthy:false,iron:true,capsuleMin:20,title:'衰老的留在红髓，正常的经静脉窦离开'},'06-ended');
    await page.waitForTimeout(180);const n=r.natural=await page.evaluate(()=>window.spleenEvidence);r.elapsed=(Date.now()-start)/1000;r.pointer=n.pointer;
    check(n.pointer?.trusted&&n.pointer.target==='CANVAS'&&n.pointer.type===(touch?'touch':'mouse'),'No trusted canvas pointer');
    check(n.times[0]<=.2&&n.times.at(-1)===30&&n.times.length>150&&n.times.every((v,i)=>!i||v>n.times[i-1])&&!n.seeks,'Natural timeline incomplete');
    check(n.phases.join()==='0,1,2,3,4'&&n.hold.join()==='0,1,0'&&n.aged.join()==='false,true,false'&&n.healthy.join()==='false,true,false'&&n.iron.join()==='false,true','Natural sequence incomplete');
    check(n.times.at(-2)<30,'Timeline jumped to the end');
    check(hold.fraction.aged!==null&&Math.abs(hold.fraction.aged)<.3,'Aged cell is not at the cord when held');
    check(hold.fraction.healthy!==null&&breakDown.fraction.healthy!==null&&hold.fraction.healthy<breakDown.fraction.healthy&&breakDown.fraction.healthy<1.1,'Healthy cell did not move toward the venous sinus');
    check(Math.abs(hold.fraction.aged-breakDown.fraction.aged)<.06,'Aged cell drifted while it should be held');
    check(await canvas.evaluate(el=>el===document.querySelector('canvas'))&&!await button('暂停').count()&&await button('重播').isVisible(),'Terminal stop failed');
    r.active=await layout();if(touch)for(const q of [r.idle,r.active])check(!q.overflow&&q.pins.every(bb=>bb.left>=0&&bb.right<=375&&bb.top>=0&&bb.bottom<q.panel.top),'Portrait clip: '+JSON.stringify(q));
    await press('重播');await waitAt(.3);r.replayAt=+await slider.inputValue();check(r.replayAt<2,'Replay did not restart');
    await press('阶段 4：回流入血');check((await cut()).phase===3,'Stage 4 seek failed');await press('继续');await waitAt(19.5);await press('暂停');
    const paused=await cut(),frozen=await page.screenshot({clip:roi,scale:'css'});await page.waitForTimeout(1100);
    check(JSON.stringify(paused)===JSON.stringify(await cut())&&equal(frozen,await page.screenshot({clip:roi,scale:'css'})),'Passive drift while paused');r.pause={time:paused.t,ms:1100};
    if(touch){await page.setViewportSize({width:812,height:375});await page.waitForTimeout(300);const q=r.landscape=await layout();
      check(!q.overflow&&q.controls.bottom<=q.panel.bottom&&q.panel.bottom<=375&&(await cut()).t===paused.t,'Paused landscape clip');
      await page.setViewportSize({width:375,height:812});await page.waitForTimeout(300);}
    else{await orbit();await page.waitForTimeout(720);const q=(await pins())['红髓'];check(Math.hypot(q.x-a.x,q.y-a.y)>3&&(await cut()).t===paused.t,'Paused orbit failed');}
    await press('继续');await waitAt(paused.t+.4);await press('阶段 1：定位');check((await cut()).phase===0,'Backward stage failed');await press('阶段 5：终态');const last=(await cut());check(last.phase===4&&last.hold==='0','Forward stage failed');await press('退出演示');await panel.waitFor({state:'hidden'});
    if(!touch){
      await page.getByRole('button',{name:'side view',exact:true}).click();await page.mouse.move(1150,88);await page.waitForTimeout(850);
      const side={x:410,y:10,width:510,height:550},before=await page.screenshot({clip:side,path:`${dir}/side-before.png`});
      await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:/^第十九课/}).click();
      await page.getByRole('button',{name:'点击脾开始播放'}).press('Enter');await slider.waitFor();await slider.press('End');await slider.press('Home');await slider.press('ArrowRight');
      check((await cut()).t===.1&&await button('继续').isVisible(),'Keyboard seek failed');await orbit();await press('退出演示');await panel.waitFor({state:'hidden'});await page.mouse.move(1150,88);await page.waitForTimeout(850);
      check(equal(before,await page.screenshot({clip:side,path:`${dir}/side-after.png`})),'Same-page view restoration failed');r.sideRestored=true;
      async function search(q,option){await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill(q);await page.getByRole('option',{name:option}).click();}
      await search('spleen',/^spleen\s*1\s*piece$/i);await page.getByRole('button',{name:'学习生理过程：脾脏滤血与衰老红细胞清除'}).click();await button('暂停').waitFor();await press('退出演示');await panel.waitFor({state:'hidden'});r.searchDetail=true;
      const courses=[['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联',-3,20],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示',2.5,10],['cori','右股外侧肌','乳酸循环原位演示',-3,6],['bile','胆囊','脂肪消化原位演示'],['cardiac-cycle','左心室腔','左心室心动周期原位演示'],['pupillary-reflex','右虹膜','瞳孔对光反射原位演示'],['tidal-breath','膈肌','平静呼吸原位演示'],['cortisol-feedback','右肾上腺','皮质醇负反馈原位演示'],['esophageal-wave','食管','食管蠕动原位演示'],['lens-accommodation','左晶状体','晶状体近物调节原位演示'],['calf-muscle-pump','左比目鱼肌','小腿肌泵原位演示'],['glottal-opening','左环杓后肌','声门外展原位演示'],['saltatory-conduction','左额神经','跳跃式传导原位演示'],['jejunal-glucose','近段空肠','空肠葡萄糖吸收原位演示'],['gastric-acid','胃','胃酸分泌原位演示'],['micturition','膀胱','排尿反射原位演示']];
      for(const [id,organ,region,dx,dy] of courses){await visit(id);const pin=page.getByRole('button',{name:`点击${organ}开始播放`});await pin.waitFor();let point=null;
        if(dx===undefined)await pin.click();else{point=await pin.evaluate((n,[dx,dy])=>{const x=Math.round(parseFloat(n.style.left)+dx),y=Math.round(parseFloat(n.style.top)+dy);return{x,y,target:document.elementFromPoint(x,y)?.tagName};},[dx,dy]);check(point.target==='CANVAS',id+' entry covered');await tap(point);}
        const old=page.getByRole('region',{name:region});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();check(!await panel.count(),'Panel leaked into '+id);await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});r.regressions.push({id,organ,point});}
    }
    check(!r.errors.length,r.errors.join('\n'));return{...r,status:'passed'};
  }catch(e){await shot('failure');return{...r,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',err);page.off('console',log);if(original)await page.setViewportSize(original);}
}

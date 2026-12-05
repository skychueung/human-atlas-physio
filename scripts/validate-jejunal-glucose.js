// Local Playwright CLI run-code for the isolated preview. Save its raw result with record-lesson-run.mjs jejunal-glucose-lesson16.
async page => {
  const origin=await page.evaluate(()=>location.origin);
  if(!['http://127.0.0.1:4174','http://localhost:4174'].includes(origin))throw Error('Use the isolated preview');
  const touch=await page.evaluate(()=>navigator.maxTouchPoints>0 && /Android|Mobile|iPhone/i.test(navigator.userAgent));
  const mode=touch?'touch':'desktop',dir=`output/playwright/jejunal-glucose-lesson16/${mode}-${Date.now()}`;
  const r={mode,dir,errors:[],samples:{},regressions:[]};let roi,a,b;
  const check=(v,message)=>{if(!v)throw Error(message);},equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const panel=page.getByRole('region',{name:'空肠葡萄糖吸收原位演示'}),slider=panel.getByRole('slider');
  const button=name=>panel.getByRole('button',{name,exact:true}),press=name=>touch?button(name).tap():button(name).click();
  const tap=({x,y})=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const err=e=>r.errors.push(String(e)),log=m=>{if(m.type()==='error')err(m.text());};
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const waitAt=t=>page.waitForFunction(t=>+(document.querySelector('.jejunal-controls input')?.value??-1)>=t,t,{timeout:20000});
  const visit=async(view='jejunal-glucose')=>{await page.goto(origin+'/?view='+view);await page.locator('canvas').waitFor();await page.locator('.loading').waitFor({state:'hidden',timeout:45000});};
  const pins=()=>page.locator('.jejunal-pin').evaluateAll(ns=>Object.fromEntries(ns.map(n=>{const x=Math.round(parseFloat(n.style.left)),y=Math.round(parseFloat(n.style.top));return[n.dataset.organ,{x,y,target:document.elementFromPoint(x,y)?.tagName}];})));
  const layout=()=>panel.evaluate(h=>{const box=n=>{const {left,right,top,bottom}=n.getBoundingClientRect();return{left,right,top,bottom};},c=h.querySelector('.stage-controls');return{viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,panel:box(h),controls:c&&box(c),pins:[...document.querySelectorAll('.jejunal-pin')].map(box)};});
  const cut=()=>panel.evaluate(h=>{const f=h.querySelector('figure.jejunal-inset'),g=f.querySelector('[data-glucose]');
    return{t:+h.querySelector('input').value,phase:+f.dataset.phase,place:f.dataset.place,gx:+g.getAttribute('cx'),title:h.querySelector('h2').textContent,
      sglt:f.querySelector('[data-sglt]').dataset.on,glut:f.querySelector('[data-glut]').dataset.on,pump:f.querySelector('[data-pump]').dataset.on,
      sodium:f.querySelector('[data-sodium]')?.dataset.sodium??null};});
  // Read the original WebGL anatomy at fixed colours, in CSS-pixel-equivalent counts.
  const anatomy=(png,roi,vw)=>page.evaluate(async({data,roi,vw})=>{
    const im=await createImageBitmap(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/png'}));
    const dpr=im.width/vw,w=Math.round(roi.width*dpr),h=Math.round(roi.height*dpr),ctx=new OffscreenCanvas(w,h).getContext('2d');
    ctx.drawImage(im,Math.round(roi.x*dpr),Math.round(roi.y*dpr),w,h,0,0,w,h);im.close();
    const px=ctx.getImageData(0,0,w,h).data,palette={glucose:[160,90,16],membrane:[47,93,79],sglt:[35,122,92],glut:[154,90,28],pump:[107,74,134],sodium:[31,111,139]},out={};
    for(const [k,rgb] of Object.entries(palette)){let n=0,cx=0,cy=0;
      for(let i=0;i<w*h;i++){const o=i*4;if(rgb.every((v,j)=>Math.abs(px[o+j]-v)<=6)){n++;cx+=i%w;cy+=Math.floor(i/w);}}
      out[k]={pixels:Math.round(n/(dpr*dpr)),centroid:n?[roi.x+cx/n/dpr,roi.y+cy/n/dpr]:null};}
    return out;
  },{data:png.toString('base64'),roi,vw});
  async function sample(key,t,expect,file){
    await waitAt(t);const section=await cut(),body=await anatomy(await shot(file),roi,touch?375:1280);
    const g=body.glucose.centroid,fraction=g?((g[0]-a.x)*(b.x-a.x)+(g[1]-a.y)*(b.y-a.y))/((b.x-a.x)**2+(b.y-a.y)**2):null;
    r.samples[key]={section,body,fraction};
    check(section.phase===expect.phase,`${key}: phase ${section.phase}`);check(section.place===expect.place,`${key}: place ${section.place}`);
    check(section.gx>=expect.gxFrom&&section.gx<=expect.gxTo,`${key}: inset x ${section.gx}`);check(section.title===expect.title,`${key}: heading ${section.title}`);
    check(section.sglt===expect.sglt&&section.glut===expect.glut&&section.pump===expect.pump,`${key}: transporter ${JSON.stringify(section)}`);
    check(section.sodium===expect.sodium,`${key}: sodium ${section.sodium}`);
    check(body.membrane.pixels>50,`${key}: no membrane in the original anatomy`);
    check(body.glucose.pixels>40,`${key}: glucose glyph missing`);
    check(fraction!==null&&fraction>=expect.from&&fraction<=expect.to,`${key}: glucose at fraction ${fraction}`);
    check(body.sodium.pixels>=expect.naMin&&body.sodium.pixels<expect.naMax,`${key}: Na glyph ${body.sodium.pixels}`);
    check(body.pump.pixels>=expect.pumpMin,`${key}: pump glyph ${body.pump.pixels}`);
    return r.samples[key];
  }
  async function orbit(){await page.mouse.move(1000,348);await page.mouse.down();await page.mouse.move(1110,412,{steps:12});await page.mouse.up();}
  page.on('pageerror',err);page.on('console',log);const original=page.viewportSize();
  try{
    await page.setViewportSize(touch?{width:375,height:812}:{width:1280,height:720});await visit();await page.locator('.jejunal-pin[role=button]').waitFor();
    const canvas=await page.locator('canvas').elementHandle(),entry=(await pins())['近段空肠'];r.idle=await layout();
    check(entry.target==='CANVAS','Entry covered by HTML');
    check(await page.locator('.jejunal-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['近段空肠 · 开始','肠腔侧','组织液侧'].join(),'Entry labels');
    await shot('01-entry');
    await page.evaluate(()=>{
      const o=window.jejunalEvidence={times:[],phases:[],places:[],sodium:[],seeks:0,pointer:null};
      document.querySelector('canvas').addEventListener('pointerdown',e=>{o.pointer={type:e.pointerType,trusted:e.isTrusted,target:e.target.tagName,x:e.clientX,y:e.clientY};},{once:true});
      document.addEventListener('input',e=>{if(e.target.matches('.jejunal-controls input'))o.seeks++;});
      const id=setInterval(()=>{const range=document.querySelector('.jejunal-controls input'),f=document.querySelector('.jejunal-inset');
        if(!range||!f||+range.value===o.times.at(-1))return;o.times.push(+range.value);
        if(+f.dataset.phase!==o.phases.at(-1))o.phases.push(+f.dataset.phase);
        if(f.dataset.place!==o.places.at(-1))o.places.push(f.dataset.place);
        const na=f.querySelector('[data-sodium]')?.dataset.sodium;if(na&&na!==o.sodium.at(-1))o.sodium.push(na);
        if(+range.value===30)clearInterval(id);
      },20);
    });
    const start=Date.now();await tap(entry);await slider.waitFor({timeout:5000});
    const p=await pins();a=r.anchorLumen=p['肠腔侧'];b=r.anchorInter=p['组织液侧'];
    const x0=Math.max(0,Math.min(a.x,b.x)-45),y0=Math.max(0,Math.min(a.y,b.y)-45),x1=Math.min(touch?375:1280,Math.max(a.x,b.x)+45),y1=Math.min(touch?812:720,Math.max(a.y,b.y)+45);
    roi=r.crop={x:Math.round(x0),y:Math.round(y0),width:Math.round(x1-x0),height:Math.round(y1-y0)};
    check(roi.width>100&&roi.height>40,'Section crop too small');
    const R='0',E='1',P='2',G='3',I='4';
    const rest=await sample('rest',2,{phase:0,place:'lumen',gxFrom:30,gxTo:30,sglt:'0',glut:'0',pump:'0',sodium:null,from:-.1,to:.2,title:'一个肠腔葡萄糖，面对一层上皮',naMin:0,naMax:4,pumpMin:0},'02-rest');
    const enter=await sample('enter',8,{phase:1,place:'lumen',gxFrom:50,gxTo:75,sglt:'1',glut:'0',pump:'0',sodium:'enter',from:.25,to:.65,title:'SGLT1 让葡萄糖与 Na⁺ 同向进入',naMin:20,naMax:999,pumpMin:0},'03-enter');
    await sample('cytosol',10.6,{phase:1,place:'cytosol',gxFrom:137,gxTo:137,sglt:'1',glut:'0',pump:'0',sodium:null,from:.65,to:.9,title:'SGLT1 让葡萄糖与 Na⁺ 同向进入',naMin:0,naMax:4,pumpMin:0},'04-cytosol');
    await sample('pump',14,{phase:2,place:'cytosol',gxFrom:137,gxTo:137,sglt:'0',glut:'0',pump:'1',sodium:'pump',from:.65,to:.9,title:'Na⁺/K⁺ 泵维持低胞内 Na⁺',naMin:20,naMax:999,pumpMin:15},'05-pump');
    const efflux=await sample('efflux',18.5,{phase:3,place:'cytosol',gxFrom:150,gxTo:185,sglt:'0',glut:'1',pump:'0',sodium:null,from:.72,to:.95,title:'GLUT2 让葡萄糖顺浓度离开细胞',naMin:0,naMax:4,pumpMin:0},'06-efflux');
    const arrive=await sample('arrive',23.5,{phase:4,place:'interstitium',gxFrom:262,gxTo:262,sglt:'0',glut:'0',pump:'0',sodium:null,from:.9,to:1.05,title:'组织液中的葡萄糖可进入绒毛毛细血管',naMin:0,naMax:4,pumpMin:0},'07-arrive');
    const end=await sample('end',30,{phase:4,place:'interstitium',gxFrom:262,gxTo:262,sglt:'0',glut:'0',pump:'0',sodium:null,from:.9,to:1.05,title:'葡萄糖已到达组织液，可进入绒毛毛细血管',naMin:0,naMax:4,pumpMin:0},'08-ended');
    await page.waitForTimeout(180);const n=r.natural=await page.evaluate(()=>window.jejunalEvidence);r.elapsed=(Date.now()-start)/1000;r.pointer=n.pointer;
    check(n.pointer?.trusted&&n.pointer.target==='CANVAS'&&n.pointer.type===(touch?'touch':'mouse'),'No trusted canvas pointer');
    check(n.times[0]<=.2&&n.times.at(-1)===30&&n.times.length>150&&n.times.every((v,i)=>!i||v>n.times[i-1])&&!n.seeks,'Natural timeline incomplete');
    check(n.phases.join()==='0,1,2,3,4'&&n.places.join()==='lumen,cytosol,interstitium'&&n.sodium.join()==='enter,pump','Natural sequence incomplete');
    check(n.times.at(-2)<30,'Timeline jumped to the end');
    check(rest.fraction<enter.fraction&&enter.fraction<efflux.fraction&&efflux.fraction<arrive.fraction,'Glucose did not advance across the original anatomy');
    check(await canvas.evaluate(el=>el===document.querySelector('canvas'))&&!await button('暂停').count()&&await button('重播').isVisible(),'Terminal stop failed');
    r.active=await layout();if(touch)for(const q of [r.idle,r.active])check(!q.overflow&&q.pins.every(bb=>bb.left>=0&&bb.right<=375&&bb.top>=0&&bb.bottom<q.panel.top),'Portrait clip: '+JSON.stringify(q));
    await press('重播');await waitAt(.3);r.replayAt=+await slider.inputValue();check(r.replayAt<2,'Replay did not restart');
    await press('阶段 4：易化扩散');check((await cut()).phase===3,'Stage 4 seek failed');await press('继续');await waitAt(21.5);await press('暂停');
    const paused=await cut(),frozen=await page.screenshot({clip:roi,scale:'css'});await page.waitForTimeout(1100);
    check(JSON.stringify(paused)===JSON.stringify(await cut())&&equal(frozen,await page.screenshot({clip:roi,scale:'css'})),'Passive drift while paused');r.pause={time:paused.t,ms:1100};
    if(touch){await page.setViewportSize({width:812,height:375});await page.waitForTimeout(300);const q=r.landscape=await layout();
      check(!q.overflow&&q.controls.bottom<=q.panel.bottom&&q.panel.bottom<=375&&(await cut()).t===paused.t,'Paused landscape clip');
      await page.setViewportSize({width:375,height:812});await page.waitForTimeout(300);}
    else{await orbit();await page.waitForTimeout(720);const q=(await pins())['肠腔侧'];check(Math.hypot(q.x-a.x,q.y-a.y)>3&&(await cut()).t===paused.t,'Paused orbit failed');}
    await press('继续');await waitAt(paused.t+.4);await press('阶段 1：定位');check((await cut()).phase===0,'Backward stage failed');await press('阶段 5：入血');const last=(await cut());check(last.phase===4&&last.place==='interstitium','Forward stage failed');await press('退出演示');await panel.waitFor({state:'hidden'});
    if(!touch){
      await page.getByRole('button',{name:'side view',exact:true}).click();await page.mouse.move(1150,88);await page.waitForTimeout(850);
      const side={x:410,y:10,width:510,height:550},before=await page.screenshot({clip:side,path:`${dir}/side-before.png`});
      await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:/^第十六课/}).click();
      await page.getByRole('button',{name:'点击近段空肠开始播放'}).press('Enter');await slider.waitFor();await slider.press('End');await slider.press('Home');await slider.press('ArrowRight');
      check((await cut()).t===.1&&await button('继续').isVisible(),'Keyboard seek failed');await orbit();await press('退出演示');await panel.waitFor({state:'hidden'});await page.mouse.move(1150,88);await page.waitForTimeout(850);
      check(equal(before,await page.screenshot({clip:side,path:`${dir}/side-after.png`})),'Same-page view restoration failed');r.sideRestored=true;
      async function search(q,option){await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill(q);await page.getByRole('option',{name:option}).click();}
      await search('近段空肠',/^proximal part of jejunum\s+8 pieces$/i);await page.getByRole('button',{name:'学习生理过程：葡萄糖跨上皮吸收'}).click();await button('暂停').waitFor();await press('退出演示');await panel.waitFor({state:'hidden'});r.searchDetail=true;
      const courses=[['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联',-3,20],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示',2.5,10],['cori','右股外侧肌','乳酸循环原位演示',-3,6],['bile','胆囊','脂肪消化原位演示'],['cardiac-cycle','左心室腔','左心室心动周期原位演示'],['pupillary-reflex','右虹膜','瞳孔对光反射原位演示'],['tidal-breath','膈肌','平静呼吸原位演示'],['cortisol-feedback','右肾上腺','皮质醇负反馈原位演示'],['esophageal-wave','食管','食管蠕动原位演示'],['lens-accommodation','左晶状体','晶状体近物调节原位演示'],['calf-muscle-pump','左比目鱼肌','小腿肌泵原位演示'],['glottal-opening','左环杓后肌','声门外展原位演示'],['saltatory-conduction','左额神经','跳跃式传导原位演示']];
      for(const [id,organ,region,dx,dy] of courses){await visit(id);const pin=page.getByRole('button',{name:`点击${organ}开始播放`});await pin.waitFor();let point=null;
        if(dx===undefined)await pin.click();else{point=await pin.evaluate((n,[dx,dy])=>{const x=Math.round(parseFloat(n.style.left)+dx),y=Math.round(parseFloat(n.style.top)+dy);return{x,y,target:document.elementFromPoint(x,y)?.tagName};},[dx,dy]);check(point.target==='CANVAS',id+' entry covered');await tap(point);}
        const old=page.getByRole('region',{name:region});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();check(!await panel.count(),'Panel leaked into '+id);await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});r.regressions.push({id,organ,point});}
    }
    check(!r.errors.length,r.errors.join('\n'));return{...r,status:'passed'};
  }catch(e){await shot('failure');return{...r,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',err);page.off('console',log);if(original)await page.setViewportSize(original);}
}
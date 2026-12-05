// Local Playwright CLI run-code for the isolated preview. Save its raw result with record-lesson-run.mjs hemostasis-lesson20.
async page => {
  const origin=await page.evaluate(()=>location.origin);
  if(!['http://127.0.0.1:4174','http://localhost:4174'].includes(origin))throw Error('Use the isolated preview');
  const touch=await page.evaluate(()=>navigator.maxTouchPoints>0 && /Android|Mobile|iPhone/i.test(navigator.userAgent));
  const mode=touch?'touch':'desktop',dir=`output/playwright/hemostasis-lesson20/${mode}-${Date.now()}`;
  const r={mode,dir,errors:[],samples:{},regressions:[]};let roi;
  const check=(v,message)=>{if(!v)throw Error(message);},equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const panel=page.getByRole('region',{name:'止血三联反应原位演示'}),slider=panel.getByRole('slider');
  const button=name=>panel.getByRole('button',{name,exact:true}),press=name=>touch?button(name).tap():button(name).click();
  const tap=({x,y})=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const err=e=>r.errors.push(String(e)),log=m=>{if(m.type()==='error')err(m.text());};
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const waitAt=t=>page.waitForFunction(t=>+(document.querySelector('.hemostasis-controls input')?.value??-1)>=t,t,{timeout:20000});
  const visit=async(view='hemostasis')=>{await page.goto(origin+'/?view='+view);await page.locator('canvas').waitFor();await page.locator('.loading').waitFor({state:'hidden',timeout:45000});};
  const pins=()=>page.locator('.hemostasis-pin').evaluateAll(ns=>Object.fromEntries(ns.map(n=>{const x=Math.round(parseFloat(n.style.left)),y=Math.round(parseFloat(n.style.top));return[n.dataset.organ,{x,y,target:document.elementFromPoint(x,y)?.tagName}];})));
  const layout=()=>panel.evaluate(h=>{const box=n=>{const {left,right,top,bottom}=n.getBoundingClientRect();return{left,right,top,bottom};},c=h.querySelector('.stage-controls');return{viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,panel:box(h),controls:c&&box(c),pins:[...document.querySelectorAll('.hemostasis-pin')].map(box)};});
  const cut=()=>panel.evaluate(h=>{const f=h.querySelector('figure.hemostasis-inset');
    return{t:+h.querySelector('input').value,phase:+f.dataset.phase,spasm:f.dataset.spasm,gap:f.dataset.gap,fibrin:f.dataset.fibrin,clot:f.dataset.clot,
      platelets:f.querySelectorAll('.hemo-platelet').length,strands:f.querySelectorAll('.hemo-fibrin').length,
      title:h.querySelector('h2').textContent,caption:f.querySelector('figcaption').textContent};});
  // Read the original WebGL anatomy at fixed colours, in CSS-pixel-equivalent counts.
  const anatomy=(png,roi,vw)=>page.evaluate(async({data,roi,vw})=>{
    const im=await createImageBitmap(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/png'}));
    const dpr=im.width/vw,w=Math.round(roi.width*dpr),h=Math.round(roi.height*dpr),ctx=new OffscreenCanvas(w,h).getContext('2d');
    ctx.drawImage(im,Math.round(roi.x*dpr),Math.round(roi.y*dpr),w,h,0,0,w,h);im.close();
    const px=ctx.getImageData(0,0,w,h).data,palette={wall:[154,74,64],lumen:[242,222,212],cell:[194,65,58],collagen:[216,181,106],platelet:[107,74,134],fibrin:[159,182,168],clot:[92,36,48]},out={};
    for(const [k,rgb] of Object.entries(palette)){let n=0;
      for(let i=0;i<w*h;i++){const o=i*4;if(rgb.every((v,j)=>Math.abs(px[o+j]-v)<=6))n++;}
      out[k]=Math.round(n/(dpr*dpr));}
    return out;
  },{data:png.toString('base64'),roi,vw});
  async function sample(key,t,expect,file){
    await waitAt(t);const section=await cut(),body=await anatomy(await shot(file),roi,touch?375:1280);
    r.samples[key]={section,body};
    check(section.phase===expect.phase,`${key}: phase ${section.phase}`);
    check(section.title===expect.title,`${key}: heading ${section.title}`);
    check(section.spasm===expect.spasm,`${key}: spasm ${section.spasm}`);
    check(section.gap===expect.gap,`${key}: gap ${section.gap}`);
    check(section.clot===expect.clot,`${key}: inset clot ${section.clot}`);
    check(section.platelets===expect.platelets,`${key}: inset platelets ${section.platelets}`);
    check(section.strands===expect.strands,`${key}: inset strands ${section.strands}`);
    check(body.wall>=expect.wallMin,`${key}: vessel wall ${body.wall}`);
    check(body.lumen>=expect.lumenMin,`${key}: lumen ${body.lumen}`);
    check(body.cell>=expect.cellMin,`${key}: red cells ${body.cell}`);
    if(expect.collagenMin){check(body.collagen>=expect.collagenMin,`${key}: injury collagen ${body.collagen}`);}
    else check(body.collagen<=2,`${key}: injury collagen present while it should not be`);
    if(expect.plateletMin){check(body.platelet>=expect.plateletMin,`${key}: platelets ${body.platelet}`);}
    else check(body.platelet<=(expect.plateletMax??2),`${key}: platelets present while they should not be`);
    if(expect.fibrinMin){check(body.fibrin>=expect.fibrinMin,`${key}: fibrin ${body.fibrin}`);}
    else check(body.fibrin<=20,`${key}: fibrin present while it should not be`);
    if(expect.clotMin){check(body.clot>=expect.clotMin,`${key}: clot ${body.clot}`);}
    else check(body.clot<=2,`${key}: clot present while it should not be`);
    return r.samples[key];
  }
  async function orbit(){await page.mouse.move(1000,300);await page.mouse.down();await page.mouse.move(1110,360,{steps:12});await page.mouse.up();}
  page.on('pageerror',err);page.on('console',log);const original=page.viewportSize();
  try{
    await page.setViewportSize(touch?{width:375,height:812}:{width:1280,height:720});await visit();await page.locator('.hemostasis-pin[role=button]').waitFor();
    const canvas=await page.locator('canvas').elementHandle(),entry=(await pins())['左肱动脉'];r.idle=await layout();
    check(entry.target==='CANVAS','Entry covered by HTML');
    check(await page.locator('.hemostasis-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['左肱动脉 · 开始','损伤处','远心段'].join(),'Entry labels');
    await shot('01-entry');
    await page.evaluate(()=>{
      const o=window.hemostasisEvidence={times:[],phases:[],spasm:[],gap:[],fibrin:[],clot:[],platelets:[],seeks:0,pointer:null};
      document.querySelector('canvas').addEventListener('pointerdown',e=>{o.pointer={type:e.pointerType,trusted:e.isTrusted,target:e.target.tagName,x:e.clientX,y:e.clientY};},{once:true});
      document.addEventListener('input',e=>{if(e.target.matches('.hemostasis-controls input'))o.seeks++;});
      const id=setInterval(()=>{const range=document.querySelector('.hemostasis-controls input'),f=document.querySelector('.hemostasis-inset');
        if(!range||!f||+range.value===o.times.at(-1))return;o.times.push(+range.value);
        if(+f.dataset.phase!==o.phases.at(-1))o.phases.push(+f.dataset.phase);
        for(const k of ['spasm','gap','fibrin','clot'])if(f.dataset[k]!==o[k].at(-1))o[k].push(f.dataset[k]);
        const n=String(f.querySelectorAll('.hemo-platelet').length);
        if(n!==o.platelets.at(-1))o.platelets.push(n);
        if(+range.value===32)clearInterval(id);
      },20);
    });
    const start=Date.now();await tap(entry);await slider.waitFor({timeout:5000});
    const p=await pins();const a=p['损伤处'],b=p['远心段'];
    const x0=Math.max(0,Math.min(a.x,b.x)-90),y0=Math.max(0,Math.min(a.y,b.y)-70),x1=Math.min(touch?375:1280,Math.max(a.x,b.x)+70),y1=Math.min(touch?812:720,Math.max(a.y,b.y)+70);
    roi=r.crop={x:Math.round(x0),y:Math.round(y0),width:Math.round(x1-x0),height:Math.round(y1-y0)};
    check(roi.width>80&&roi.height>80,'Section crop too small');
    const rest=await sample('rest',2,{phase:0,spasm:'0',gap:'0',clot:'0',platelets:0,strands:0,wallMin:2000,lumenMin:2000,cellMin:40,collagenMin:0,plateletMin:0,fibrinMin:0,title:'一段完整的小动脉，管壁没有破损'},'02-rest');
    const spasm=await sample('spasm',10,{phase:1,spasm:'1',gap:'1',clot:'0',platelets:0,strands:0,wallMin:4000,lumenMin:3000,cellMin:40,collagenMin:180,plateletMin:0,fibrinMin:0,title:'管壁平滑肌收缩，破口变小'},'03-spasm');
    const plug=await sample('plug',16,{phase:2,spasm:'1',gap:'1',clot:'0',platelets:4,strands:0,wallMin:4000,lumenMin:3000,cellMin:40,collagenMin:150,plateletMin:20,fibrinMin:0,title:'血小板黏附在暴露的胶原上，聚成栓'},'04-platelet-plug');
    const coag=await sample('coagulation',23,{phase:3,spasm:'1',gap:'1',clot:'1',platelets:6,strands:5,wallMin:4000,lumenMin:3000,cellMin:40,collagenMin:1,plateletMin:0,plateletMax:200,fibrinMin:3,clotMin:200,title:'纤维蛋白网把血细胞网在栓里'},'05-coagulation');
    const end=await sample('end',32,{phase:4,spasm:'0',gap:'0',clot:'1',platelets:6,strands:5,wallMin:3000,lumenMin:3500,cellMin:40,collagenMin:0,plateletMin:0,plateletMax:200,fibrinMin:3,clotMin:200,title:'血块封住破口，管腔重新通血'},'06-ended');
    await page.waitForTimeout(180);const n=r.natural=await page.evaluate(()=>window.hemostasisEvidence);r.elapsed=(Date.now()-start)/1000;r.pointer=n.pointer;
    check(n.pointer?.trusted&&n.pointer.target==='CANVAS'&&n.pointer.type===(touch?'touch':'mouse'),'No trusted canvas pointer');
    check(n.times[0]<=.2&&n.times.at(-1)===32&&n.times.length>150&&n.times.every((v,i)=>!i||v>n.times[i-1])&&!n.seeks,'Natural timeline incomplete');
    check(n.phases.join()==='0,1,2,3,4','Natural phases incomplete: '+n.phases.join());
    check(n.spasm.join()==='0,1,0','Spasm sequence: '+n.spasm.join());
    check(n.gap.join()==='0,1,0','Injury sequence: '+n.gap.join());
    check(n.fibrin.join()==='0,1'&&n.clot.join()==='0,1','Fibrin/clot sequence: '+n.fibrin.join()+' / '+n.clot.join());
    check(n.platelets.join()==='0,1,2,3,4,5,6','Platelet arrival: '+n.platelets.join());
    check(n.times.at(-2)<32,'Timeline jumped to the end');
    check(spasm.body.wall>rest.body.wall*1.3&&end.body.wall<spasm.body.wall*.95,'Wall does not thicken with the spasm and relax at the end');
    check(coag.body.clot>0&&end.body.clot>=coag.body.clot*.9,'Clot does not persist to the end');
    check(await canvas.evaluate(el=>el===document.querySelector('canvas'))&&!await button('暂停').count()&&await button('重播').isVisible(),'Terminal stop failed');
    r.active=await layout();if(touch)for(const q of [r.idle,r.active])check(!q.overflow&&q.pins.every(bb=>bb.left>=0&&bb.right<=375&&bb.top>=0&&bb.bottom<q.panel.top),'Portrait clip: '+JSON.stringify(q));
    await press('重播');await waitAt(.3);r.replayAt=+await slider.inputValue();check(r.replayAt<2,'Replay did not restart');
    await press('阶段 4：凝血');check((await cut()).phase===3,'Stage 4 seek failed');await press('继续');await waitAt(19.5);await press('暂停');
    const paused=await cut(),frozen=await page.screenshot({clip:roi,scale:'css'});await page.waitForTimeout(1100);
    check(JSON.stringify(paused)===JSON.stringify(await cut())&&equal(frozen,await page.screenshot({clip:roi,scale:'css'})),'Passive drift while paused');r.pause={time:paused.t,ms:1100};
    if(touch){await page.setViewportSize({width:812,height:375});await page.waitForTimeout(300);const q=r.landscape=await layout();
      check(!q.overflow&&q.controls.bottom<=q.panel.bottom&&q.panel.bottom<=375&&(await cut()).t===paused.t,'Paused landscape clip');
      await page.setViewportSize({width:375,height:812});await page.waitForTimeout(300);}
    else{await orbit();await page.waitForTimeout(720);const q=(await pins())['损伤处'];check(Math.hypot(q.x-a.x,q.y-a.y)>3&&(await cut()).t===paused.t,'Paused orbit failed');}
    await press('继续');await waitAt(paused.t+.4);await press('阶段 1：定位');check((await cut()).phase===0,'Backward stage failed');await press('阶段 5：终态');const last=(await cut());check(last.phase===4&&last.clot==='1','Forward stage failed');await press('退出演示');await panel.waitFor({state:'hidden'});
    if(!touch){
      await page.getByRole('button',{name:'side view',exact:true}).click();await page.mouse.move(1150,88);await page.waitForTimeout(850);
      const side={x:410,y:10,width:510,height:550},before=await page.screenshot({clip:side,path:`${dir}/side-before.png`});
      await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:/^第二十课/}).click();
      await page.getByRole('button',{name:'点击左肱动脉开始播放'}).press('Enter');await slider.waitFor();await slider.press('End');await slider.press('Home');await slider.press('ArrowRight');
      check((await cut()).t===.1&&await button('继续').isVisible(),'Keyboard seek failed');await orbit();await press('退出演示');await panel.waitFor({state:'hidden'});await page.mouse.move(1150,88);await page.waitForTimeout(850);
      check(equal(before,await page.screenshot({clip:side,path:`${dir}/side-after.png`})),'Same-page view restoration failed');r.sideRestored=true;
      async function search(q,option){await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill(q);await page.getByRole('option',{name:option}).click();}
      await search('left brachial',/^left brachial artery\s*1\s*piece$/i);await page.getByRole('button',{name:'学习生理过程：止血三联反应'}).click();await button('暂停').waitFor();await press('退出演示');await panel.waitFor({state:'hidden'});r.searchDetail=true;
      const courses=[['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联',-3,20],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示',2.5,10],['cori','右股外侧肌','乳酸循环原位演示',-3,6],['bile','胆囊','脂肪消化原位演示'],['cardiac-cycle','左心室腔','左心室心动周期原位演示'],['pupillary-reflex','右虹膜','瞳孔对光反射原位演示'],['tidal-breath','膈肌','平静呼吸原位演示'],['cortisol-feedback','右肾上腺','皮质醇负反馈原位演示'],['esophageal-wave','食管','食管蠕动原位演示'],['lens-accommodation','左晶状体','晶状体近物调节原位演示'],['calf-muscle-pump','左比目鱼肌','小腿肌泵原位演示'],['glottal-opening','左环杓后肌','声门外展原位演示'],['saltatory-conduction','左额神经','跳跃式传导原位演示'],['jejunal-glucose','近段空肠','空肠葡萄糖吸收原位演示'],['gastric-acid','胃','胃酸分泌原位演示'],['micturition','膀胱','排尿反射原位演示'],['spleen-filter','脾','脾脏滤血原位演示']];
      for(const [id,organ,region,dx,dy] of courses){await visit(id);const pin=page.getByRole('button',{name:`点击${organ}开始播放`});await pin.waitFor();let point=null;
        if(dx===undefined)await pin.click();else{point=await pin.evaluate((n,[dx,dy])=>{const x=Math.round(parseFloat(n.style.left)+dx),y=Math.round(parseFloat(n.style.top)+dy);return{x,y,target:document.elementFromPoint(x,y)?.tagName};},[dx,dy]);check(point.target==='CANVAS',id+' entry covered');await tap(point);}
        const old=page.getByRole('region',{name:region});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();check(!await panel.count(),'Panel leaked into '+id);await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});r.regressions.push({id,organ,point});}
    }
    check(!r.errors.length,r.errors.join('\n'));return{...r,status:'passed'};
  }catch(e){await shot('failure');return{...r,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',err);page.off('console',log);if(original)await page.setViewportSize(original);}
}

// Local Playwright CLI run-code for the isolated preview. Save its raw result with record-lesson-run.mjs thymus-lesson22.
async page => {
  const origin=await page.evaluate(()=>location.origin);
  if(!['http://127.0.0.1:4174','http://localhost:4174'].includes(origin))throw Error('Use the isolated preview');
  const touch=await page.evaluate(()=>navigator.maxTouchPoints>0 && /Android|Mobile|iPhone/i.test(navigator.userAgent));
  const mode=touch?'touch':'desktop',dir=`output/playwright/thymus-lesson22/${mode}-${Date.now()}`;
  const r={mode,dir,errors:[],samples:{},regressions:[]};let roi;
  // One drawn thymocyte measured on this viewport, in CSS pixels; cohorts are checked by area.
  const unit=touch?42:129;
  const check=(v,message)=>{if(!v)throw Error(message);},equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const panel=page.getByRole('region',{name:'胸腺筛选原位演示'}),slider=panel.getByRole('slider');
  const button=name=>panel.getByRole('button',{name,exact:true}),press=name=>touch?button(name).tap():button(name).click();
  const tap=({x,y})=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const err=e=>r.errors.push(String(e)),log=m=>{if(m.type()==='error')err(m.text());};
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const waitAt=t=>page.waitForFunction(t=>+(document.querySelector('.thymus-controls input')?.value??-1)>=t,t,{timeout:20000});
  const visit=async(view='thymus-selection')=>{await page.goto(origin+'/?view='+view);await page.locator('canvas').waitFor();await page.locator('.loading').waitFor({state:'hidden',timeout:45000});};
  const pins=()=>page.locator('.thymus-pin').evaluateAll(ns=>Object.fromEntries(ns.map(n=>{const x=Math.round(parseFloat(n.style.left)),y=Math.round(parseFloat(n.style.top));return[n.dataset.organ,{x,y,target:document.elementFromPoint(x,y)?.tagName}];})));
  const layout=()=>panel.evaluate(h=>{const box=n=>{const {left,right,top,bottom}=n.getBoundingClientRect();return{left,right,top,bottom};},c=h.querySelector('.stage-controls');return{viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,panel:box(h),controls:c&&box(c),pins:[...document.querySelectorAll('.thymus-pin')].map(box)};});
  const cut=()=>panel.evaluate(h=>{const f=h.querySelector('figure.thymus-inset');
    return{t:+h.querySelector('input').value,phase:+f.dataset.phase,entered:f.dataset.entered,eliminated:f.dataset.eliminated,
      cells:f.querySelectorAll('[data-cell]').length,mature:f.querySelectorAll('.is-mature').length,title:h.querySelector('h2').textContent,caption:f.querySelector('figcaption').textContent};});
  // Read the original WebGL anatomy at fixed colours, in CSS-pixel-equivalent counts, centroids and cluster counts.
  const anatomy=(png,roi,vw)=>page.evaluate(async({data,roi,vw})=>{
    const im=await createImageBitmap(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/png'}));
    const dpr=im.width/vw,w=Math.round(roi.width*dpr),h=Math.round(roi.height*dpr),ctx=new OffscreenCanvas(w,h).getContext('2d');
    ctx.drawImage(im,Math.round(roi.x*dpr),Math.round(roi.y*dpr),w,h,0,0,w,h);im.close();
    const px=ctx.getImageData(0,0,w,h).data,palette={cortex:[176,138,154],medulla:[216,195,176],rim:[47,93,79],venule:[111,134,168],cell:[107,74,134],mature:[35,122,92]},out={};
    const mask=(rgb)=>{const m=new Uint8Array(w*h);for(let i=0;i<w*h;i++){const o=i*4;if(rgb.every((v,j)=>Math.abs(px[o+j]-v)<=6))m[i]=1;}return m;};
    const clusters=m=>{const seen=new Uint8Array(w*h),res=[];
      for(let i=0;i<w*h;i++){if(!m[i]||seen[i])continue;const stack=[i];seen[i]=1;let n=0,sx=0,sy=0;
        while(stack.length){const q=stack.pop(),x=q%w,y=(q/w)|0;n++;sx+=x;sy+=y;
          for(const d of [-1,1,-w,w]){const p=q+d;if(p>=0&&p<w*h&&m[p]&&!seen[p]&&(d!==-1||x>0)&&(d!==1||x<w-1)){seen[p]=1;stack.push(p);}}}
        if(n/(dpr*dpr)>=40)res.push({n:Math.round(n/(dpr*dpr)),cx:+(sx/n/dpr).toFixed(1),cy:+(sy/n/dpr).toFixed(1)});}
      return res.sort((a,b)=>a.cx-b.cx);};
    for(const [k,rgb] of Object.entries(palette)){const m=mask(rgb);let n=0,sx=0,sy=0,x0=1e9,y0=1e9,x1=-1,y1=-1;
      for(let i=0;i<w*h;i++)if(m[i]){const x=i%w,y=(i/w)|0;n++;sx+=x;sy+=y;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
      out[k]={n:Math.round(n/(dpr*dpr)),cx:n?+(sx/n/dpr).toFixed(1):0,cy:n?+(sy/n/dpr).toFixed(1):0,
        span:n?+((x1-x0)/dpr).toFixed(1):0,tall:n?+((y1-y0)/dpr).toFixed(1):0};
      if(k==='cell'||k==='mature')out[k].clusters=clusters(m);}
    return out;
  },{data:png.toString('base64'),roi,vw});
  async function sample(key,t,expect,file){
    await waitAt(t);const section=await cut(),body=await anatomy(await shot(file),roi,touch?375:1280);
    r.samples[key]={section,body};
    check(section.phase===expect.phase,`${key}: phase ${section.phase}`);
    check(section.title===expect.title,`${key}: heading ${section.title}`);
    check(section.entered===String(expect.entered),`${key}: entered ${section.entered}`);
    check(section.eliminated===String(expect.eliminated),`${key}: eliminated ${section.eliminated}`);
    check(section.cells===expect.cells,`${key}: inset cells ${section.cells}`);
    check(section.mature===expect.mature,`${key}: inset mature ${section.mature}`);
    check(section.caption===expect.caption,`${key}: caption ${section.caption}`);
    check(body.cortex.n>=1200,`${key}: section cortex missing (${body.cortex.n})`);
    check(body.medulla.n>=400,`${key}: section medulla missing (${body.medulla.n})`);
    check(body.rim.n>=300,`${key}: section rim missing (${body.rim.n})`);
    // On the small portrait crop neighbouring cells project onto the same pixels, so the live and
    // mature cohorts are counted by coloured area against one measured cell, not by clusters.
    const area=(v,count,what)=>{if(!count){check(v.n<=unit*.8,`${key}: ${v.n} stray ${what} pixels`);return;}
      check(v.n>=count*unit*.72&&v.n<=count*unit*1.4,`${key}: ${what} area ${v.n} for ${count} cells (one cell ≈ ${Math.round(unit)})`);};
    area(body.cell,expect.bodyCells,'live-cell');
    area(body.mature,expect.bodyMature,'mature-cell');
    return r.samples[key];
  }
  async function orbit(){await page.mouse.move(1000,300);await page.mouse.down();await page.mouse.move(1110,360,{steps:12});await page.mouse.up();}
  page.on('pageerror',err);page.on('console',log);const original=page.viewportSize();
  try{
    await page.setViewportSize(touch?{width:375,height:812}:{width:1280,height:720});await visit();await page.locator('.thymus-pin[role=button]').waitFor();
    const canvas=await page.locator('canvas').elementHandle(),entry=(await pins())['胸腺'];r.idle=await layout();
    check(entry.target==='CANVAS','Entry covered by HTML');
    check(await page.locator('.thymus-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['胸腺 · 开始','皮质','髓质'].join(),'Entry labels');
    await shot('01-entry');
    await page.evaluate(()=>{
      const o=window.thymusEvidence={times:[],phases:[],entered:[],eliminated:[],mature:[],seeks:0,pointer:null};
      document.querySelector('canvas').addEventListener('pointerdown',e=>{o.pointer={type:e.pointerType,trusted:e.isTrusted,target:e.target.tagName,x:e.clientX,y:e.clientY};},{once:true});
      document.addEventListener('input',e=>{if(e.target.matches('.thymus-controls input'))o.seeks++;});
      const id=setInterval(()=>{const range=document.querySelector('.thymus-controls input'),f=document.querySelector('.thymus-inset');
        if(!range||!f||+range.value===o.times.at(-1))return;o.times.push(+range.value);
        if(+f.dataset.phase!==o.phases.at(-1))o.phases.push(+f.dataset.phase);
        for(const k of ['entered','eliminated'])if(f.dataset[k]!==o[k].at(-1))o[k].push(f.dataset[k]);
        const m=f.querySelectorAll('.is-mature').length;if(m!==o.mature.at(-1))o.mature.push(m);
        if(+range.value===30)clearInterval(id);
      },20);
    });
    const start=Date.now();await tap(entry);await slider.waitFor({timeout:5000});
    // Locate the drawn section from its cortex pixels, then fix the crop around it for every sample.
    await waitAt(2);const probe=await page.screenshot({scale:'css'});
    const box=await page.evaluate(async({data,vw})=>{
      const im=await createImageBitmap(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/png'}));
      const dpr=im.width/vw,ctx=new OffscreenCanvas(im.width,im.height).getContext('2d');ctx.drawImage(im,0,0);
      const px=ctx.getImageData(0,0,im.width,im.height).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;
      for(let i=0;i<im.width*im.height;i++){const o=i*4;if([176,138,154].every((v,j)=>Math.abs(px[o+j]-v)<=6)){const x=(i%im.width)/dpr,y=((i/im.width)|0)/dpr;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}}
      im.close();return{x0,y0,x1,y1};}, {data:probe.toString('base64'),vw:touch?375:1280});
    check(box.x1>box.x0&&box.y1>box.y0,'Section not drawn');
    const pad=touch?46:70,idle=r.idle;
    const x0=Math.max(0,Math.round(box.x0-pad)),y0=Math.max(0,Math.round(box.y0-pad));
    const x1=Math.min(touch?375:1280,Math.round(box.x1+pad)),y1=Math.min(touch?idle.panel.top-4:720,Math.round(box.y1+pad));
    roi=r.crop={x:x0,y:y0,width:x1-x0,height:y1-y0};
    check(roi.width>100&&roi.height>90,'Section crop too small');
    const rest=await sample('rest',2,{phase:0,entered:0,eliminated:0,cells:0,mature:0,bodyCells:0,bodyMature:0,title:'胸腺分皮质与髓质，是 T 细胞成熟的地方',caption:'胸腺分皮质与髓质，T 细胞在这里成熟'},'02-rest');
    const cortex=r.samples.rest.body.cortex,centre={x:cortex.cx,y:cortex.cy};
    const radius=cs=>cs.length?+(cs.reduce((s,c)=>s+Math.hypot(c.cx-centre.x,c.cy-centre.y),0)/cs.length).toFixed(1):0;
    const enter=await sample('enter',8,{phase:1,entered:9,eliminated:0,cells:9,mature:0,bodyCells:9,bodyMature:0,title:'骨髓来的胸腺细胞进入皮质',caption:'骨髓来的胸腺细胞进入皮质'},'03-enter');
    const positive=await sample('positive',13,{phase:2,entered:9,eliminated:0,cells:9,mature:0,bodyCells:9,bodyMature:0,title:'阳性选择：能识别自身 MHC 的细胞留下',caption:'阳性选择：认不出自身 MHC 的细胞凋亡'},'04-positive');
    const negative=await sample('negative',20,{phase:3,entered:9,eliminated:4,cells:5,mature:0,bodyCells:5,bodyMature:0,title:'阴性选择：强烈识别自身抗原的细胞被淘汰',caption:'阴性选择：强烈识别自身抗原的细胞被淘汰'},'05-negative');
    const selected=await sample('selected',26,{phase:4,entered:9,eliminated:7,cells:2,mature:2,bodyCells:0,bodyMature:2,title:'少数成熟 T 细胞经髓质静脉离开胸腺',caption:'约 2% 的胸腺细胞成为成熟 T 细胞离开'},'06-selected');
    const end=await sample('end',30,{phase:4,entered:9,eliminated:7,cells:2,mature:2,bodyCells:0,bodyMature:2,title:'两个成熟的 T 细胞离开胸腺',caption:'两个成熟的 T 细胞离开胸腺'},'07-ended');
    await page.waitForTimeout(180);const n=r.natural=await page.evaluate(()=>window.thymusEvidence);r.elapsed=(Date.now()-start)/1000;r.pointer=n.pointer;
    check(n.pointer?.trusted&&n.pointer.target==='CANVAS'&&n.pointer.type===(touch?'touch':'mouse'),'No trusted canvas pointer');
    check(n.times[0]<=.2&&n.times.at(-1)===30&&n.times.length>150&&n.times.every((v,i)=>!i||v>n.times[i-1])&&!n.seeks,'Natural timeline incomplete');
    check(n.phases.join()==='0,1,2,3,4','Natural phases incomplete: '+n.phases.join());
    check(n.entered[0]==='0'&&n.entered.at(-1)==='9'&&n.entered.every((v,i)=>!i||+v>+n.entered[i-1]),'Entered sequence: '+n.entered.join());
    check(n.eliminated[0]==='0'&&n.eliminated.at(-1)==='7'&&n.eliminated.every((v,i)=>!i||+v>+n.eliminated[i-1]),'Eliminated sequence: '+n.eliminated.join());
    check(n.mature.join()==='0,2','Mature sequence: '+n.mature.join());
    check(n.times.at(-2)<30,'Timeline jumped to the end');
    // Direction: thymocytes move from the capsule rim inward to the medulla, then out along the venule.
    const rEnter=radius(enter.body.cell.clusters),rNeg=radius(negative.body.cell.clusters),rSel=radius(selected.body.mature.clusters),rEnd=radius(end.body.mature.clusters);    check(rEnter>rNeg+(touch?6:10),`Cells do not move inward (${rEnter} → ${rNeg})`);
    check(rSel<rEnd-(touch?6:10),`Mature cells do not move out (${rSel} → ${rEnd})`);
    const [c0,c1]=end.body.mature.clusters;
    check(end.body.mature.clusters.length===2&&Math.hypot(c1.cx-c0.cx,c1.cy-c0.cy)>(touch?6:10),'Mature cells overlap at the end');
    check(selected.body.mature.cx>centre.x&&end.body.mature.cx>centre.x,'Mature cells did not leave toward the venule');
    check(await canvas.evaluate(el=>el===document.querySelector('canvas'))&&!await button('暂停').count()&&await button('重播').isVisible(),'Terminal stop failed');
    r.active=await layout();if(touch)for(const q of [r.idle,r.active])check(!q.overflow&&q.pins.every(bb=>bb.left>=0&&bb.right<=375&&bb.top>=0&&bb.bottom<q.panel.top),'Portrait clip: '+JSON.stringify(q));
    await press('重播');await waitAt(.3);r.replayAt=+await slider.inputValue();check(r.replayAt<2,'Replay did not restart');
    await press('阶段 5：出叶');check((await cut()).phase===4,'Stage 5 seek failed');await press('继续');await waitAt(25.5);await press('暂停');
    const paused=await cut(),frozen=await page.screenshot({clip:roi,scale:'css'});await page.waitForTimeout(1100);
    check(JSON.stringify(paused)===JSON.stringify(await cut())&&equal(frozen,await page.screenshot({clip:roi,scale:'css'})),'Passive drift while paused');r.pause={time:paused.t,ms:1100};
    if(touch){await page.setViewportSize({width:812,height:375});await page.waitForTimeout(300);const q=r.landscape=await layout();
      check(!q.overflow&&q.controls.bottom<=q.panel.bottom&&q.panel.bottom<=375&&(await cut()).t===paused.t,'Paused landscape clip');
      await page.setViewportSize({width:375,height:812});await page.waitForTimeout(300);}
    else{await orbit();await page.waitForTimeout(720);const q=(await pins())['胸腺'];check(Math.hypot(q.x-entry.x,q.y-entry.y)>3&&(await cut()).t===paused.t,'Paused orbit failed');}
    await press('继续');await waitAt(paused.t+.4);await press('阶段 1：定位');check((await cut()).phase===0,'Backward stage failed');await press('阶段 5：出叶');const last=(await cut());check(last.phase===4&&last.mature===2,'Forward stage failed');await press('退出演示');await panel.waitFor({state:'hidden'});
    if(!touch){
      await page.getByRole('button',{name:'side view',exact:true}).click();await page.mouse.move(1150,88);await page.waitForTimeout(850);
      const side={x:410,y:10,width:510,height:550},before=await page.screenshot({clip:side,path:`${dir}/side-before.png`});
      await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:/^第二十二课/}).click();
      await page.getByRole('button',{name:'点击胸腺开始播放'}).press('Enter');await slider.waitFor();await slider.press('End');await slider.press('Home');await slider.press('ArrowRight');
      check((await cut()).t===.1&&await button('继续').isVisible(),'Keyboard seek failed');await orbit();await press('退出演示');await panel.waitFor({state:'hidden'});await page.mouse.move(1150,88);await page.waitForTimeout(850);
      check(equal(before,await page.screenshot({clip:side,path:`${dir}/side-after.png`})),'Same-page view restoration failed');r.sideRestored=true;
      async function search(q,option){await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill(q);await page.getByRole('option',{name:option}).click();}
      await search('left lobe of thymus',/^left lobe of thymus\s*1\s*piece$/i);await page.getByRole('button',{name:'学习生理过程：胸腺内的 T 细胞筛选'}).click();await button('暂停').waitFor();await press('退出演示');await panel.waitFor({state:'hidden'});r.searchDetail=true;
      const courses=[['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联',-3,20],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示',2.5,10],['cori','右股外侧肌','乳酸循环原位演示',-3,6],['bile','胆囊','脂肪消化原位演示'],['cardiac-cycle','左心室腔','左心室心动周期原位演示'],['pupillary-reflex','右虹膜','瞳孔对光反射原位演示'],['tidal-breath','膈肌','平静呼吸原位演示'],['cortisol-feedback','右肾上腺','皮质醇负反馈原位演示'],['esophageal-wave','食管','食管蠕动原位演示'],['lens-accommodation','左晶状体','晶状体近物调节原位演示'],['calf-muscle-pump','左比目鱼肌','小腿肌泵原位演示'],['glottal-opening','左环杓后肌','声门外展原位演示'],['saltatory-conduction','左额神经','跳跃式传导原位演示'],['jejunal-glucose','近段空肠','空肠葡萄糖吸收原位演示'],['gastric-acid','胃','胃酸分泌原位演示'],['micturition','膀胱','排尿反射原位演示'],['spleen-filter','脾','脾脏滤血原位演示'],['hemostasis','左肱动脉','止血三联反应原位演示'],['ureteral-peristalsis','输尿管','输尿管蠕动原位演示']];
      for(const [id,organ,region,dx,dy] of courses){await visit(id);const pin=page.getByRole('button',{name:`点击${organ}开始播放`});await pin.waitFor();let point=null;
        if(dx===undefined)await pin.click();else{point=await pin.evaluate((n,[dx,dy])=>{const x=Math.round(parseFloat(n.style.left)+dx),y=Math.round(parseFloat(n.style.top)+dy);return{x,y,target:document.elementFromPoint(x,y)?.tagName};},[dx,dy]);check(point.target==='CANVAS',id+' entry covered');await tap(point);}
        const old=page.getByRole('region',{name:region});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();check(!await panel.count(),'Panel leaked into '+id);await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});r.regressions.push({id,organ,point});}
    }
    check(!r.errors.length,r.errors.join('\n'));return{...r,status:'passed'};
  }catch(e){await shot('failure');return{...r,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',err);page.off('console',log);if(original)await page.setViewportSize(original);}
}

// Local Playwright CLI run-code for the isolated preview. Save its raw result with record-lesson-run.mjs raas-lesson32.
async page => {
  const origin=await page.evaluate(()=>location.origin);
  if(!['http://127.0.0.1:4174','http://localhost:4174'].includes(origin))throw Error('Use the isolated preview');
  const touch=await page.evaluate(()=>navigator.maxTouchPoints>0 && /Android|Mobile|iPhone/i.test(navigator.userAgent));
  const mode=touch?'touch':'desktop',dir=`output/playwright/raas-lesson32/${mode}-${Date.now()}`;
  const r={mode,dir,errors:[],samples:{},regressions:[]};
  const check=(v,message)=>{if(!v)throw Error(message);},equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const panel=page.getByRole('region',{name:'RAAS 原位演示'}),slider=panel.getByRole('slider');
  const button=name=>panel.getByRole('button',{name,exact:true}),press=name=>touch?button(name).tap():button(name).click();
  const tap=({x,y})=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const err=e=>r.errors.push(String(e)),log=m=>{if(m.type()==='error')err(m.text());};
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const waitAt=t=>page.waitForFunction(t=>+(document.querySelector('.raas-controls input')?.value??-1)>=t,t,{timeout:25000});
  const visit=async(view='raas')=>{await page.goto(origin+'/?view='+view);await page.locator('canvas').waitFor();await page.locator('.loading').waitFor({state:'hidden',timeout:45000});};
  const pins=()=>page.locator('.raas-pin').evaluateAll(ns=>Object.fromEntries(ns.map(n=>{const x=Math.round(parseFloat(n.style.left)),y=Math.round(parseFloat(n.style.top));return[n.dataset.organ,{x,y,target:document.elementFromPoint(x,y)?.tagName}];})));
  const layout=()=>panel.evaluate(h=>{const box=n=>{const {left,right,top,bottom}=n.getBoundingClientRect();return{left,right,top,bottom};},c=h.querySelector('.stage-controls');return{viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,panel:box(h),controls:c&&box(c),pins:[...document.querySelectorAll('.raas-pin')].map(box)};});
  const cut=()=>panel.evaluate(h=>{const f=h.querySelector('figure.raas-inset'),num=s=>+(f.dataset[s]??NaN);
    return{t:+h.querySelector('input').value,phase:+f.dataset.phase,renin:num('renin'),ang1:num('ang1'),ang2:num('ang2'),aldo:num('aldo'),retain:num('retain'),bp:num('bp'),trace:num('trace'),
      links:f.querySelectorAll('.raas-link').length,naDots:f.querySelectorAll('.raas-na circle').length,kDots:f.querySelectorAll('.raas-k circle').length,waterDots:f.querySelectorAll('.raas-water path').length,
      title:h.querySelector('h2').textContent,caption:f.querySelector('figcaption').textContent};});
  // Read the drawn overlay at fixed colours, in CSS-pixel counts, boxes and clusters.
  const overlay=(png,panelBox)=>page.evaluate(async({data,vw,touch,panel})=>{
    const im=await createImageBitmap(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/png'}));
    const w=im.width,h=im.height,dpr=w/vw,ctx=new OffscreenCanvas(w,h).getContext('2d');ctx.drawImage(im,0,0);
    const px=ctx.getImageData(0,0,w,h).data;im.close();
    const near=(o,rgb)=>Math.abs(px[o]-rgb[0])<=10&&Math.abs(px[o+1]-rgb[1])<=10&&Math.abs(px[o+2]-rgb[2])<=10;
    // Scan only the 3D canvas: the panel is on the left at desktop and at the bottom in portrait.
    const X0=touch?0:Math.round((panel.right+2)*dpr),X1=w,Y1=touch?Math.round((panel.top-2)*dpr):h;
    const box=(rgb)=>{let n=0,x0=1e9,y0=1e9,x1=-1,y1=-1,sx=0,sy=0;
      for(let y=0;y<Y1;y++)for(let x=X0;x<X1;x++){const o=(y*w+x)*4;if(!near(o,rgb))continue;n++;sx+=x;sy+=y;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
      return n?{n:Math.round(n/(dpr*dpr)),x0:+(x0/dpr).toFixed(1),y0:+(y0/dpr).toFixed(1),x1:+(x1/dpr).toFixed(1),y1:+(y1/dpr).toFixed(1),cx:+(sx/n/dpr).toFixed(1),cy:+(sy/n/dpr).toFixed(1)}:null;};
    return{renin:box([63,158,110]),ang1:box([201,162,39]),ang2:box([208,106,42]),aldo:box([138,90,176]),na:box([63,127,208]),k:box([217,195,74]),water:box([74,176,201])};
  },{data:png.toString('base64'),vw:touch?375:1280,touch,panel:panelBox});
  const colors=['renin','ang1','ang2','aldo','na','k','water'];
  async function sample(key,t,expect,file){
    await waitAt(t);const section=await cut(),bb=await panel.boundingBox(),panelBox={right:bb.x+bb.width,top:bb.y},body=await overlay(await shot(file),panelBox);
    r.samples[key]={section,body};
    check(section.phase===expect.phase,`${key}: phase ${section.phase}`);
    check(section.title===expect.title,`${key}: heading ${section.title}`);
    check(section.caption===expect.caption,`${key}: caption ${section.caption}`);
    for(const k of ['renin','ang1','ang2','aldo','retain','bp','trace'])check(Math.abs(section[k]-expect[k])<.01,`${key}: ${k} ${section[k]}`);
    check(section.links===4,`${key}: ${section.links} links`);
    check(section.naDots===3&&section.kDots===3&&section.waterDots===2,`${key}: ion dots ${section.naDots}/${section.kDots}/${section.waterDots}`);
    // The drawn 3D overlay: exactly the current station's colour, because each route fades out two
    // seconds after its front arrives. The natural end has no moving ink at all.
    for(const c of colors)check(!!body[c]===expect.colors.includes(c),`${key}: 3D ${c} ${JSON.stringify(body[c])}`);
    return r.samples[key];
  }
  async function orbit(){await page.mouse.move(1000,300);await page.mouse.down();await page.mouse.move(1110,360,{steps:12});await page.mouse.up();}
  page.on('pageerror',err);page.on('console',log);const original=page.viewportSize();
  try{
    await page.setViewportSize(touch?{width:375,height:812}:{width:1280,height:720});await visit();await page.locator('.raas-pin[data-organ="左肾"]').waitFor();
    const canvas=await page.locator('canvas').elementHandle(),entry=(await pins())['左肾'];r.idle=await layout();
    check(entry.target==='CANVAS','Entry covered by HTML');
    check(await page.locator('.raas-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['左肾 · 开始','肝','肺（ACE）','左肾上腺'].join(),'Entry labels');
    await shot('01-entry');
    await page.evaluate(()=>{
      const o=window.raasEvidence={times:[],phases:[],renin:[],ang1:[],ang2:[],aldo:[],retain:[],bp:[],trace:[],seeks:0,pointer:null};
      document.querySelector('canvas').addEventListener('pointerdown',e=>{o.pointer={type:e.pointerType,trusted:e.isTrusted,target:e.target.tagName,x:e.clientX,y:e.clientY};},{once:true});
      document.addEventListener('input',e=>{if(e.target.matches('.raas-controls input'))o.seeks++;});
      const id=setInterval(()=>{const range=document.querySelector('.raas-controls input'),f=document.querySelector('.raas-inset');
        if(!range||!f||+range.value===o.times.at(-1))return;o.times.push(+range.value);
        if(+f.dataset.phase!==o.phases.at(-1))o.phases.push(+f.dataset.phase);
        const v=s=>Math.round(+(f.dataset[s]??0)*100)/100;
        for(const k of ['renin','ang1','ang2','aldo','retain','bp','trace'])if(v(k)!==o[k].at(-1))o[k].push(v(k));
        if(+range.value===32)clearInterval(id);
      },20);
    });
    const start=Date.now();await tap(entry);await slider.waitFor({timeout:5000});
    await waitAt(.4);
    check(await page.locator('.raas-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['左肾','肝','肺（ACE）','左肾上腺'].join(),'Labels after start');
    await sample('rest',1.5,{phase:0,renin:0,ang1:0,ang2:0,aldo:0,retain:0,bp:.25,trace:1,title:'肾、肝、肺与肾上腺在同一条升压通路上',caption:'肾、肝、肺与肾上腺随时就位',colors:[]},'02-rest');
    const renin=await sample('renin',6,{phase:1,renin:.4,ang1:0,ang2:0,aldo:0,retain:0,bp:.25,trace:1,title:'肾小球旁细胞把肾素释放入血',caption:'肾素释放入血',colors:['renin']},'03-renin');
    const ang1=await sample('ang1',12,{phase:2,renin:1,ang1:.6,ang2:0,aldo:0,retain:0,bp:.25,trace:1,title:'肾素把血管紧张素原切成血管紧张素Ⅰ',caption:'血管紧张素Ⅰ生成',colors:['ang1']},'04-ang1');
    const ang2=await sample('ang2',17,{phase:3,renin:1,ang1:1,ang2:.5,aldo:0,retain:0,bp:.25,trace:1,title:'肺内 ACE 把血管紧张素Ⅰ转成血管紧张素Ⅱ',caption:'血管紧张素Ⅱ生成',colors:['ang2']},'05-ang2');
    const aldo=await sample('aldo',23,{phase:4,renin:1,ang1:1,ang2:1,aldo:.5,retain:0,bp:.25,trace:1,title:'血管紧张素Ⅱ刺激肾上腺皮质球状带释放醛固酮',caption:'醛固酮作用于肾小管',colors:['aldo']},'06-aldo');
    const retain=await sample('retain',29,{phase:5,renin:1,ang1:1,ang2:1,aldo:1,retain:.75,bp:.813,trace:1,title:'肾小管重吸收钠、排出钾，水随钠保留',caption:'肾小管保钠保水',colors:['na','k','water']},'07-retain');
    const end=await sample('end',32,{phase:5,renin:1,ang1:1,ang2:1,aldo:1,retain:1,bp:1,trace:0,title:'钠水保留，血压回升：系统完成一次调节',caption:'血压回升：钠水保留完成',colors:[]},'08-ended');
    await page.waitForTimeout(180);const n=r.natural=await page.evaluate(()=>window.raasEvidence);r.elapsed=(Date.now()-start)/1000;r.pointer=n.pointer;
    check(n.pointer?.trusted&&n.pointer.target==='CANVAS'&&n.pointer.type===(touch?'touch':'mouse'),'No trusted canvas pointer');
    check(n.times[0]<=.2&&n.times.at(-1)===32&&n.times.length>150&&n.times.every((v,i)=>!i||v>n.times[i-1])&&!n.seeks,'Natural timeline incomplete');
    check(n.phases.join()==='0,1,2,3,4,5','Natural phases incomplete: '+n.phases.join());
    for(const k of ['renin','ang1','ang2','aldo','retain','bp'])check(n[k].every((v,i)=>!i||v>=n[k][i-1])&&n[k].at(-1)===1,`${k} sequence: ${n[k].join()}`);
    check(n.trace.every((v,i)=>!i||v<=n.trace[i-1])&&n.trace.at(-1)===0,'The moving ink does not fade at the end');
    check(n.times.at(-2)<32,'Timeline jumped to the end');
    // Direction: the renin front starts at the kidney and reaches the liver; the later stations sit
    // elsewhere, so the coloured clusters move between checkpoints; the end has no moving ink.
    check(renin.body.renin&&Math.hypot(renin.body.renin.cx-ang1.body.ang1.cx,renin.body.renin.cy-ang1.body.ang1.cy)>(touch?8:15),'The renin front does not move toward the liver');
    check(aldo.body.aldo&&retain.body.na&&Math.hypot(aldo.body.aldo.cx-retain.body.na.cx,aldo.body.aldo.cy-retain.body.na.cy)>(touch?5:10),'The aldosterone front does not reach the kidney');
    check(end.body.renin===null&&end.body.ang1===null&&end.body.ang2===null&&end.body.aldo===null&&end.body.na===null&&end.body.k===null&&end.body.water===null,'Moving ink lingers at the natural end');
    check(await canvas.evaluate(el=>el===document.querySelector('canvas'))&&!await button('暂停').count()&&await button('重播').isVisible(),'Terminal stop failed');
    r.active=await layout();if(touch)for(const q of [r.idle,r.active])check(!q.overflow&&q.pins.every(bb=>bb.left>=0&&bb.right<=375&&bb.top>=0&&bb.bottom<q.panel.top),'Portrait clip: '+JSON.stringify(q));
    await press('重播');await waitAt(.3);r.replayAt=+await slider.inputValue();check(r.replayAt<2,'Replay did not restart');
    await press('阶段 3：血管紧张素Ⅰ');check((await cut()).phase===2,'Stage 3 seek failed');await press('继续');await waitAt(17);await press('暂停');
    const paused=await cut(),clip=touch?{x:20,y:150,width:340,height:320}:{x:620,y:120,width:460,height:520};
    const frozen=await page.screenshot({clip,scale:'css'});await page.waitForTimeout(1100);
    check(JSON.stringify(paused)===JSON.stringify(await cut())&&equal(frozen,await page.screenshot({clip,scale:'css'})),'Passive drift while paused');r.pause={time:paused.t,ms:1100};
    if(touch){await page.setViewportSize({width:812,height:375});await page.waitForTimeout(300);const q=r.landscape=await layout();
      check(!q.overflow&&q.controls.bottom<=q.panel.bottom&&q.panel.bottom<=375&&(await cut()).t===paused.t,'Paused landscape clip');
      await page.setViewportSize({width:375,height:812});await page.waitForTimeout(300);}
    else{await orbit();await page.waitForTimeout(720);const q=(await pins())['左肾'];check(Math.hypot(q.x-entry.x,q.y-entry.y)>3&&(await cut()).t===paused.t,'Paused orbit failed');}
    await press('继续');await waitAt(paused.t+.4);await press('阶段 1：定位');check((await cut()).phase===0,'Backward stage failed');await press('阶段 6：保钠保水');const last=(await cut());check(last.phase===5&&last.retain>.6,'Forward stage failed');await press('退出演示');await panel.waitFor({state:'hidden'});
    if(!touch){
      await page.getByRole('button',{name:'side view',exact:true}).click();await page.mouse.move(1150,88);await page.waitForTimeout(850);
      const side={x:410,y:10,width:510,height:550},before=await page.screenshot({clip:side,path:`${dir}/side-before.png`});
      await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:/^第三十二课/}).click();
      await page.getByRole('button',{name:'点击左肾开始播放'}).press('Enter');await slider.waitFor();await slider.press('End');await slider.press('Home');await slider.press('ArrowRight');
      check((await cut()).t===.1&&await button('继续').isVisible(),'Keyboard seek failed');await orbit();await press('退出演示');await panel.waitFor({state:'hidden'});await page.mouse.move(1150,88);await page.waitForTimeout(850);
      check(equal(before,await page.screenshot({clip:side,path:`${dir}/side-after.png`})),'Same-page view restoration failed');r.sideRestored=true;
      async function search(q,option){await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill(q);await page.getByRole('option',{name:option}).click();}
      await search('left kidney',/^left kidney( \d+ pieces?)?$/i);await page.getByRole('button',{name:'学习生理过程：肾素-血管紧张素-醛固酮与血压'}).click();await button('暂停').waitFor();await press('退出演示');await panel.waitFor({state:'hidden'});r.searchDetail=true;
      const courses=[['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联',-3,20],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示',2.5,10],['cori','右股外侧肌','乳酸循环原位演示',-3,6],['bile','胆囊','脂肪消化原位演示'],['cardiac-cycle','左心室腔','左心室心动周期原位演示'],['pupillary-reflex','右虹膜','瞳孔对光反射原位演示'],['tidal-breath','膈肌','平静呼吸原位演示'],['cortisol-feedback','右肾上腺','皮质醇负反馈原位演示'],['esophageal-wave','食管','食管蠕动原位演示'],['lens-accommodation','左晶状体','晶状体近物调节原位演示'],['calf-muscle-pump','左比目鱼肌','小腿肌泵原位演示'],['glottal-opening','左环杓后肌','声门外展原位演示'],['saltatory-conduction','左额神经','跳跃式传导原位演示'],['jejunal-glucose','近段空肠','空肠葡萄糖吸收原位演示'],['gastric-acid','胃','胃酸分泌原位演示'],['micturition','膀胱','排尿反射原位演示'],['spleen-filter','脾','脾脏滤血原位演示'],['hemostasis','左肱动脉','止血三联反应原位演示'],['ureteral-peristalsis','输尿管','输尿管蠕动原位演示'],['thymus-selection','胸腺','胸腺筛选原位演示'],['mucociliary-clearance','气管','气管黏液纤毛清除原位演示'],['lacrimal-drainage','泪腺','泪液引流原位演示'],['csf-circulation','脉络丛','脑脊液循环原位演示'],['coronary-circulation','左冠状动脉','冠状动脉循环原位演示'],['colon-segmentation','升结肠','结肠分节与成形原位演示'],['portal-circulation','回肠','门静脉循环原位演示'],['sperm-transport','睾丸','精子成熟与输送原位演示'],['saliva-secretion','下颌下腺','唾液分泌原位演示'],['retina-signal','视网膜','视觉信号原位演示']];
      for(const [id,organ,region,dx,dy] of courses){await visit(id);const pin=page.getByRole('button',{name:`点击${organ}开始播放`});await pin.waitFor();let point=null;
        if(dx===undefined)await pin.click();else{point=await pin.evaluate((n,[dx,dy])=>{const x=Math.round(parseFloat(n.style.left)+dx),y=Math.round(parseFloat(n.style.top)+dy);return{x,y,target:document.elementFromPoint(x,y)?.tagName};},[dx,dy]);check(point.target==='CANVAS',id+' entry covered');await tap(point);}
        const old=page.getByRole('region',{name:region});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();check(!await panel.count(),'Panel leaked into '+id);await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});r.regressions.push({id,organ,point});}
    }
    check(!r.errors.length,r.errors.join('\n'));return{...r,status:'passed'};
  }catch(e){await shot('failure');return{...r,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',err);page.off('console',log);if(original)await page.setViewportSize(original);}
}

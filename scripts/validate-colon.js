// Local Playwright CLI run-code for the isolated preview. Save its raw result with record-lesson-run.mjs colon-lesson27.
async page => {
  const origin=await page.evaluate(()=>location.origin);
  if(!['http://127.0.0.1:4174','http://localhost:4174'].includes(origin))throw Error('Use the isolated preview');
  const touch=await page.evaluate(()=>navigator.maxTouchPoints>0 && /Android|Mobile|iPhone/i.test(navigator.userAgent));
  const mode=touch?'touch':'desktop',dir=`output/playwright/colon-lesson27/${mode}-${Date.now()}`;
  const r={mode,dir,errors:[],samples:{},regressions:[]};
  const check=(v,message)=>{if(!v)throw Error(message);},equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const panel=page.getByRole('region',{name:'结肠分节与成形原位演示'}),slider=panel.getByRole('slider');
  const button=name=>panel.getByRole('button',{name,exact:true}),press=name=>touch?button(name).tap():button(name).click();
  const tap=({x,y})=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const err=e=>r.errors.push(String(e)),log=m=>{if(m.type()==='error')err(m.text());};
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const waitAt=t=>page.waitForFunction(t=>+(document.querySelector('.colon-controls input')?.value??-1)>=t,t,{timeout:25000});
  const visit=async(view='colon-segmentation')=>{await page.goto(origin+'/?view='+view);await page.locator('canvas').waitFor();await page.locator('.loading').waitFor({state:'hidden',timeout:45000});};
  const pins=()=>page.locator('.colon-pin').evaluateAll(ns=>Object.fromEntries(ns.map(n=>{const x=Math.round(parseFloat(n.style.left)),y=Math.round(parseFloat(n.style.top));return[n.dataset.organ,{x,y,target:document.elementFromPoint(x,y)?.tagName}];})));
  const layout=()=>panel.evaluate(h=>{const box=n=>{const {left,right,top,bottom}=n.getBoundingClientRect();return{left,right,top,bottom};},c=h.querySelector('.stage-controls');return{viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,panel:box(h),controls:c&&box(c),pins:[...document.querySelectorAll('.colon-pin')].map(box)};});
  const cut=()=>panel.evaluate(h=>{const f=h.querySelector('figure.colon-inset'),num=s=>+(f.dataset[s]??NaN),front=f.querySelector('[data-front]');
    return{t:+h.querySelector('input').value,phase:+f.dataset.phase,slow:num('slow'),fast:num('fast'),route:num('route'),mix:num('mix'),
      absorb:num('absorb'),form:num('form'),mass:num('mass'),fill:num('fill'),trace:num('trace'),
      front:!!front,dash:front?front.getAttribute('stroke-dasharray'):null,stroke:front?front.style.stroke:null,
      haustra:f.querySelectorAll('.colon-haustra circle').length,water:f.querySelectorAll('.colon-water circle').length,
      title:h.querySelector('h2').textContent,caption:f.querySelector('figcaption').textContent};});
  // Read the drawn overlay at fixed colours, in CSS-pixel counts, boxes and clusters.
  const overlay=(png,form)=>page.evaluate(async({data,vw,touch,form})=>{
    const im=await createImageBitmap(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/png'}));
    const w=im.width,h=im.height,dpr=w/vw,ctx=new OffscreenCanvas(w,h).getContext('2d');ctx.drawImage(im,0,0);
    const px=ctx.getImageData(0,0,w,h).data;im.close();
    const near=(o,rgb,tol=7)=>Math.abs(px[o]-rgb[0])<=tol&&Math.abs(px[o+1]-rgb[1])<=tol&&Math.abs(px[o+2]-rgb[2])<=tol;
    const X0=touch?0:Math.round(420*dpr),X1=w,Y1=touch?Math.round(460*dpr):h;
    const box=(rgb,tol=7)=>{let n=0,x0=1e9,y0=1e9,x1=-1,y1=-1,sx=0,sy=0;
      for(let y=0;y<Y1;y++)for(let x=X0;x<X1;x++){const o=(y*w+x)*4;if(!near(o,rgb,tol))continue;n++;sx+=x;sy+=y;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
      return n?{n:Math.round(n/(dpr*dpr)),x0:+(x0/dpr).toFixed(1),y0:+(y0/dpr).toFixed(1),x1:+(x1/dpr).toFixed(1),y1:+(y1/dpr).toFixed(1),cx:+(sx/n/dpr).toFixed(1),cy:+(sy/n/dpr).toFixed(1)}:null;};
    // The contents are drawn in one colour that shifts from olive chyme (154,138,70) to dark
    // feces (93,63,42). The expected colour follows the frame's own form value.
    const mix=(a,b)=>Math.round(a+(b-a)*form);
    const content=box([mix(154,93),mix(138,63),mix(70,42)],8);
    return{ring:box([123,110,166]),content,water:box([63,143,202]),mass:box([224,162,61]),fill:box([138,92,60])};
  },{data:png.toString('base64'),vw:touch?375:1280,touch,form});
  async function sample(key,t,expect,file){
    await waitAt(t);const section=await cut(),body=await overlay(await shot(file),section.form);
    r.samples[key]={section,body};
    check(section.phase===expect.phase,`${key}: phase ${section.phase}`);
    check(section.title===expect.title,`${key}: heading ${section.title}`);
    check(section.caption===expect.caption,`${key}: caption ${section.caption}`);
    for(const k of ['route','mix','absorb','form','mass','fill'])check(Math.abs(section[k]-expect[k])<.01,`${key}: ${k} ${section[k]}`);
    check(section.haustra===13,`${key}: ${section.haustra} haustra marks`);
    check(section.water===7,`${key}: ${section.water} water dots`);
    check(section.front===(expect.route>0),`${key}: front path ${section.front}`);
    // The drawn 3D overlay: contraction rings only while churning, water only while it crosses the
    // wall, the mass band only while it sweeps, feces in the rectum only once it fills.
    // A single antialiased pixel can match a colour; a drawn overlay covers many pixels.
    const has=k=>!!body[k]&&body[k].n>6;
    check(has('ring')===(expect.mix>.02),`${key}: 3D rings ${JSON.stringify(body.ring)}`);
    check(has('water')===(expect.absorb>0&&expect.absorb<1),`${key}: 3D water ${JSON.stringify(body.water)}`);
    check(has('mass')===(expect.mass>0&&expect.mass<1),`${key}: 3D mass band ${JSON.stringify(body.mass)}`);
    check(has('fill')===(expect.fill>.05),`${key}: 3D rectal fill ${JSON.stringify(body.fill)}`);
    check(has('content'),`${key}: no contents drawn`);
    return r.samples[key];
  }
  async function orbit(){await page.mouse.move(1000,300);await page.mouse.down();await page.mouse.move(1110,360,{steps:12});await page.mouse.up();}
  page.on('pageerror',err);page.on('console',log);const original=page.viewportSize();
  try{
    await page.setViewportSize(touch?{width:375,height:812}:{width:1280,height:720});await visit();await page.locator('.colon-pin[role=button]').waitFor();
    const canvas=await page.locator('canvas').elementHandle(),entry=(await pins())['升结肠'];r.idle=await layout();
    check(entry.target==='CANVAS','Entry covered by HTML');
    check(await page.locator('.colon-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['升结肠 · 开始','横结肠','降结肠','直肠'].join(),'Entry labels');
    await shot('01-entry');
    await page.evaluate(()=>{
      const o=window.colonEvidence={times:[],phases:[],route:[],mix:[],absorb:[],form:[],mass:[],fill:[],seeks:0,pointer:null};
      document.querySelector('canvas').addEventListener('pointerdown',e=>{o.pointer={type:e.pointerType,trusted:e.isTrusted,target:e.target.tagName,x:e.clientX,y:e.clientY};},{once:true});
      document.addEventListener('input',e=>{if(e.target.matches('.colon-controls input'))o.seeks++;});
      const id=setInterval(()=>{const range=document.querySelector('.colon-controls input'),f=document.querySelector('.colon-inset');
        if(!range||!f||+range.value===o.times.at(-1))return;o.times.push(+range.value);
        if(+f.dataset.phase!==o.phases.at(-1))o.phases.push(+f.dataset.phase);
        const v=s=>Math.round(+(f.dataset[s]??0)*100)/100;
        for(const k of ['route','mix','absorb','form','mass','fill'])if(v(k)!==o[k].at(-1))o[k].push(v(k));
        if(+range.value===32)clearInterval(id);
      },20);
    });
    const start=Date.now();await tap(entry);await slider.waitFor({timeout:5000});
    await waitAt(.4);
    check(await page.locator('.colon-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['升结肠','横结肠','降结肠','直肠'].join(),'Labels after start');
    await sample('rest',2,{phase:0,route:.06,mix:0,absorb:0,form:0,mass:0,fill:0,title:'食糜从回盲部进入结肠',caption:'食糜从回盲部进入结肠'},'02-rest');
    const mix=await sample('mix',9,{phase:1,route:.228,mix:.394,absorb:0,form:0,mass:0,fill:0,title:'结肠袋反复收缩，把内容物来回翻动',caption:'结肠袋反复收缩，把内容物来回翻动'},'03-mix');
    const absorb=await sample('absorb',16,{phase:2,route:.497,mix:1,absorb:.316,form:.064,mass:0,fill:0,title:'水分和盐被吸收，内容物逐渐变成粪便',caption:'水分和盐被吸收，内容物变成粪便'},'04-absorb');
    const mass=await sample('mass',24,{phase:3,route:.827,mix:.259,absorb:1,form:.865,mass:.606,fill:0,title:'集团运动从横结肠中段把粪便推向直肠',caption:'集团运动从横结肠中段推向直肠'},'05-mass');
    const rect=await sample('rect',28,{phase:4,route:1,mix:0,absorb:1,form:1,mass:1,fill:.352,title:'粪便进入直肠，等待排便',caption:'直肠肌层发达，粪便在此等待'},'06-rectum');
    const end=await sample('end',32,{phase:4,route:1,mix:0,absorb:1,form:1,mass:1,fill:1,title:'粪便进入直肠，等待排便',caption:'粪便进入直肠，等待排便'},'07-ended');
    await page.waitForTimeout(180);const n=r.natural=await page.evaluate(()=>window.colonEvidence);r.elapsed=(Date.now()-start)/1000;r.pointer=n.pointer;
    check(n.pointer?.trusted&&n.pointer.target==='CANVAS'&&n.pointer.type===(touch?'touch':'mouse'),'No trusted canvas pointer');
    check(n.times[0]<=.2&&n.times.at(-1)===32&&n.times.length>150&&n.times.every((v,i)=>!i||v>n.times[i-1])&&!n.seeks,'Natural timeline incomplete');
    check(n.phases.join()==='0,1,2,3,4','Natural phases incomplete: '+n.phases.join());
    for(const k of ['route','absorb','form','mass','fill'])check(n[k].every((v,i)=>!i||v>=n[k][i-1]),`${k} moved backwards: ${n[k].join()}`);
    // The haustral churn is unimodal: it builds through the mixing stage, then gives way to the mass movement.
    const peak=n.mix.indexOf(Math.max(...n.mix));
    check(n.mix.every((v,i)=>!i||i>peak||v>=n.mix[i-1])&&n.mix.every((v,i)=>i<=peak||v<=n.mix[i-1]),'The haustral churn is not a single rise and fall');
    check(n.mix[0]===0&&n.mix.at(-1)===0&&n.mix[peak]===1,'The haustral churn does not start and end at rest');
    check(n.route.at(-1)===1&&n.absorb.at(-1)===1&&n.form.at(-1)===1&&n.mass.at(-1)===1&&n.fill.at(-1)===1,'A sequence did not finish');
    check(n.times.at(-2)<32,'Timeline jumped to the end');
    // Direction: the contents cross the transverse colon and end in the rectum, the mass band starts
    // in the middle of the transverse colon and travels to the rectum, and the rectal fill sits at the
    // bottom of the frame.
    check(mix.body.content&&absorb.body.content,'The contents are not drawn during the first two stages');
    check(mix.body.content.y1<absorb.body.content.y1+(touch?25:60),'The contents do not move down the ascending colon');
    check(mass.body.mass&&mass.body.mass.cx>(touch?150:600),'The mass band does not start on the transverse colon');
    check(rect.body.fill&&rect.body.fill.cy>mass.body.mass.cy,'The rectal fill is not below the mass band');
    check(rect.body.ring===null,'The contraction rings linger after the churn');
    check(end.body.water===null&&end.body.mass===null,'Overlay lingers at the natural end');
    check(end.body.fill!==null,'The rectal contents are not kept at the end');
    check(await canvas.evaluate(el=>el===document.querySelector('canvas'))&&!await button('暂停').count()&&await button('重播').isVisible(),'Terminal stop failed');
    r.active=await layout();if(touch)for(const q of [r.idle,r.active])check(!q.overflow&&q.pins.every(bb=>bb.left>=0&&bb.right<=375&&bb.top>=0&&bb.bottom<q.panel.top),'Portrait clip: '+JSON.stringify(q));
    await press('重播');await waitAt(.3);r.replayAt=+await slider.inputValue();check(r.replayAt<2,'Replay did not restart');
    await press('阶段 3：吸水成形');check((await cut()).phase===2,'Stage 3 seek failed');await press('继续');await waitAt(18);await press('暂停');
    const paused=await cut(),clip=touch?{x:50,y:90,width:300,height:250}:{x:620,y:180,width:430,height:330};
    const frozen=await page.screenshot({clip,scale:'css'});await page.waitForTimeout(1100);
    check(JSON.stringify(paused)===JSON.stringify(await cut())&&equal(frozen,await page.screenshot({clip,scale:'css'})),'Passive drift while paused');r.pause={time:paused.t,ms:1100};
    if(touch){await page.setViewportSize({width:812,height:375});await page.waitForTimeout(300);const q=r.landscape=await layout();
      check(!q.overflow&&q.controls.bottom<=q.panel.bottom&&q.panel.bottom<=375&&(await cut()).t===paused.t,'Paused landscape clip');
      await page.setViewportSize({width:375,height:812});await page.waitForTimeout(300);}
    else{await orbit();await page.waitForTimeout(720);const q=(await pins())['升结肠'];check(Math.hypot(q.x-entry.x,q.y-entry.y)>3&&(await cut()).t===paused.t,'Paused orbit failed');}
    await press('继续');await waitAt(paused.t+.4);await press('阶段 1：定位');check((await cut()).phase===0,'Backward stage failed');await press('阶段 5：抵达直肠');const last=(await cut());check(last.phase===4&&last.fill>.1,'Forward stage failed');await press('退出演示');await panel.waitFor({state:'hidden'});
    if(!touch){
      await page.getByRole('button',{name:'side view',exact:true}).click();await page.mouse.move(1150,88);await page.waitForTimeout(850);
      const side={x:410,y:10,width:510,height:550},before=await page.screenshot({clip:side,path:`${dir}/side-before.png`});
      await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:/^第二十七课/}).click();
      await page.getByRole('button',{name:'点击升结肠开始播放'}).press('Enter');await slider.waitFor();await slider.press('End');await slider.press('Home');await slider.press('ArrowRight');
      check((await cut()).t===.1&&await button('继续').isVisible(),'Keyboard seek failed');await orbit();await press('退出演示');await panel.waitFor({state:'hidden'});await page.mouse.move(1150,88);await page.waitForTimeout(850);
      check(equal(before,await page.screenshot({clip:side,path:`${dir}/side-after.png`})),'Same-page view restoration failed');r.sideRestored=true;
      async function search(q,option){await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill(q);await page.getByRole('option',{name:option}).click();}
      await search('ascending colon',/^ascending colon 1 piece$/i);await page.getByRole('button',{name:'学习生理过程：结肠的分节与粪便成形'}).click();await button('暂停').waitFor();await press('退出演示');await panel.waitFor({state:'hidden'});r.searchDetail=true;
      const courses=[['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联',-3,20],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示',2.5,10],['cori','右股外侧肌','乳酸循环原位演示',-3,6],['bile','胆囊','脂肪消化原位演示'],['cardiac-cycle','左心室腔','左心室心动周期原位演示'],['pupillary-reflex','右虹膜','瞳孔对光反射原位演示'],['tidal-breath','膈肌','平静呼吸原位演示'],['cortisol-feedback','右肾上腺','皮质醇负反馈原位演示'],['esophageal-wave','食管','食管蠕动原位演示'],['lens-accommodation','左晶状体','晶状体近物调节原位演示'],['calf-muscle-pump','左比目鱼肌','小腿肌泵原位演示'],['glottal-opening','左环杓后肌','声门外展原位演示'],['saltatory-conduction','左额神经','跳跃式传导原位演示'],['jejunal-glucose','近段空肠','空肠葡萄糖吸收原位演示'],['gastric-acid','胃','胃酸分泌原位演示'],['micturition','膀胱','排尿反射原位演示'],['spleen-filter','脾','脾脏滤血原位演示'],['hemostasis','左肱动脉','止血三联反应原位演示'],['ureteral-peristalsis','输尿管','输尿管蠕动原位演示'],['thymus-selection','胸腺','胸腺筛选原位演示'],['mucociliary-clearance','气管','气管黏液纤毛清除原位演示'],['lacrimal-drainage','泪腺','泪液引流原位演示'],['csf-circulation','脉络丛','脑脊液循环原位演示'],['coronary-circulation','左冠状动脉','冠状动脉循环原位演示']];
      for(const [id,organ,region,dx,dy] of courses){await visit(id);const pin=page.getByRole('button',{name:`点击${organ}开始播放`});await pin.waitFor();let point=null;
        if(dx===undefined)await pin.click();else{point=await pin.evaluate((n,[dx,dy])=>{const x=Math.round(parseFloat(n.style.left)+dx),y=Math.round(parseFloat(n.style.top)+dy);return{x,y,target:document.elementFromPoint(x,y)?.tagName};},[dx,dy]);check(point.target==='CANVAS',id+' entry covered');await tap(point);}
        const old=page.getByRole('region',{name:region});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();check(!await panel.count(),'Panel leaked into '+id);await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});r.regressions.push({id,organ,point});}
    }
    check(!r.errors.length,r.errors.join('\n'));return{...r,status:'passed'};
  }catch(e){await shot('failure');return{...r,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',err);page.off('console',log);if(original)await page.setViewportSize(original);}
}

// Local Playwright CLI run-code for the isolated preview. Save its raw result with record-lesson-run.mjs tear-lesson24.
async page => {
  const origin=await page.evaluate(()=>location.origin);
  if(!['http://127.0.0.1:4174','http://localhost:4174'].includes(origin))throw Error('Use the isolated preview');
  const touch=await page.evaluate(()=>navigator.maxTouchPoints>0 && /Android|Mobile|iPhone/i.test(navigator.userAgent));
  const mode=touch?'touch':'desktop',dir=`output/playwright/tear-lesson24/${mode}-${Date.now()}`;
  const r={mode,dir,errors:[],samples:{},regressions:[]};
  const check=(v,message)=>{if(!v)throw Error(message);},equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const panel=page.getByRole('region',{name:'泪液引流原位演示'}),slider=panel.getByRole('slider');
  const button=name=>panel.getByRole('button',{name,exact:true}),press=name=>touch?button(name).tap():button(name).click();
  const tap=({x,y})=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const err=e=>r.errors.push(String(e)),log=m=>{if(m.type()==='error')err(m.text());};
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const waitAt=t=>page.waitForFunction(t=>+(document.querySelector('.tear-controls input')?.value??-1)>=t,t,{timeout:25000});
  const visit=async(view='lacrimal-drainage')=>{await page.goto(origin+'/?view='+view);await page.locator('canvas').waitFor();await page.locator('.loading').waitFor({state:'hidden',timeout:45000});};
  const pins=()=>page.locator('.tear-pin').evaluateAll(ns=>Object.fromEntries(ns.map(n=>{const x=Math.round(parseFloat(n.style.left)),y=Math.round(parseFloat(n.style.top));return[n.dataset.organ,{x,y,target:document.elementFromPoint(x,y)?.tagName}];})));
  const layout=()=>panel.evaluate(h=>{const box=n=>{const {left,right,top,bottom}=n.getBoundingClientRect();return{left,right,top,bottom};},c=h.querySelector('.stage-controls');return{viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,panel:box(h),controls:c&&box(c),pins:[...document.querySelectorAll('.tear-pin')].map(box)};});
  const cut=()=>panel.evaluate(h=>{const f=h.querySelector('figure.tear-inset'),num=s=>+(f.dataset[s]??NaN),sac=f.querySelector('[data-sac-bulge]'),drop=f.querySelector('[data-duct-drop]');
    return{t:+h.querySelector('input').value,phase:+f.dataset.phase,flow:num('flow'),duct:num('duct'),sac:num('sac'),dust:f.dataset.dust==='-'?null:num('dust'),
      beads:f.querySelectorAll('[data-bead]').length,front:!!f.querySelector('[data-front]'),sacR:sac?+sac.getAttribute('r'):null,drop:!!drop,dustGrain:!!f.querySelector('[data-dust-grain]'),
      title:h.querySelector('h2').textContent,caption:f.querySelector('figcaption').textContent};});
  // Read the drawn overlay at fixed colours, in CSS-pixel counts, boxes and clusters.
  const overlay=(png)=>page.evaluate(async({data,vw,touch})=>{
    const im=await createImageBitmap(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/png'}));
    const w=im.width,h=im.height,dpr=w/vw,ctx=new OffscreenCanvas(w,h).getContext('2d');ctx.drawImage(im,0,0);
    const px=ctx.getImageData(0,0,w,h).data;im.close();
    const near=(o,rgb)=>Math.abs(px[o]-rgb[0])<=6&&Math.abs(px[o+1]-rgb[1])<=6&&Math.abs(px[o+2]-rgb[2])<=6;
    const X0=touch?0:Math.round(420*dpr),X1=w,Y1=touch?Math.round(440*dpr):h;
    const box=(rgb)=>{let n=0,x0=1e9,y0=1e9,x1=-1,y1=-1,sx=0,sy=0;
      for(let y=0;y<Y1;y++)for(let x=X0;x<X1;x++){const o=(y*w+x)*4;if(!near(o,rgb))continue;n++;sx+=x;sy+=y;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
      return n?{n:Math.round(n/(dpr*dpr)),x0:+(x0/dpr).toFixed(1),y0:+(y0/dpr).toFixed(1),x1:+(x1/dpr).toFixed(1),y1:+(y1/dpr).toFixed(1),cx:+(sx/n/dpr).toFixed(1),cy:+(sy/n/dpr).toFixed(1)}:null;};
    return{wave:box([63,127,166]),duct:box([31,79,107]),dust:box([138,90,43]),sac:box([109,143,166])};
  },{data:png.toString('base64'),vw:touch?375:1280,touch});
  async function sample(key,t,expect,file){
    await waitAt(t);const section=await cut(),body=await overlay(await shot(file));
    r.samples[key]={section,body};
    check(section.phase===expect.phase,`${key}: phase ${section.phase}`);
    check(section.title===expect.title,`${key}: heading ${section.title}`);
    check(section.caption===expect.caption,`${key}: caption ${section.caption}`);
    check(Math.abs(section.flow-expect.flow)<.01,`${key}: film front ${section.flow}`);
    check(Math.abs(section.duct-expect.duct)<.01,`${key}: duct front ${section.duct}`);
    check(Math.abs(section.sac-expect.sac)<.01,`${key}: sac fill ${section.sac}`);
    check((section.dust===null)===(expect.dust===null)&&(expect.dust===null||Math.abs(section.dust-expect.dust)<.01),`${key}: dust ${section.dust}`);
    check(section.beads===6,`${key}: ${section.beads} film beads`);
    check(section.front===expect.flow>0,`${key}: front path ${section.front}`);
    check(section.drop===(expect.duct>.01),`${key}: duct droplet ${section.drop}`);
    check(section.dustGrain===(expect.dust!==null&&expect.dust<=1&&t<24.5),`${key}: inset dust grain ${section.dustGrain}`);
    check(Math.abs(section.sacR-(3.2+4.2*expect.sac))<.05,`${key}: sac radius ${section.sacR}`);
    // The 3D overlay: the wave and droplets fade out with the end state, so their presence is not
    // simply "front > 0" — the wave is drawn behind the front while it is bright, and droplets stop
    // once they reach the nasal opening.
    const waveOn=expect.flow>0&&expect.wave>0,ductOn=expect.duct>.01&&expect.duct<.995;
    const has=k=>!!body[k]&&body[k].n>0;
    // A few isolated pixels can coincide with the sac ink where the tube is thin; the bulge is a
    // filled disc, so it is counted only above a real area.
    const sacOn=!!body.sac&&body.sac.n>(touch?20:40);
    check(has('wave')===waveOn,`${key}: film wave ${JSON.stringify(body.wave)}`);
    check(has('duct')===ductOn,`${key}: duct droplets ${JSON.stringify(body.duct)}`);
    check(has('dust')===(expect.dust!==null&&t<24.5),`${key}: dust grain ${JSON.stringify(body.dust)}`);
    check(sacOn===(expect.sac>.1),`${key}: sac bulge ${JSON.stringify(body.sac)}`);
    return r.samples[key];
  }
  async function orbit(){await page.mouse.move(1000,300);await page.mouse.down();await page.mouse.move(1110,360,{steps:12});await page.mouse.up();}
  page.on('pageerror',err);page.on('console',log);const original=page.viewportSize();
  try{
    await page.setViewportSize(touch?{width:375,height:812}:{width:1280,height:720});await visit();await page.locator('.tear-pin[role=button]').waitFor();
    const canvas=await page.locator('canvas').elementHandle(),entry=(await pins())['泪腺'];r.idle=await layout();
    check(entry.target==='CANVAS','Entry covered by HTML');
    check(await page.locator('.tear-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['泪腺 · 开始','角膜','鼻泪管'].join(),'Entry labels');
    await shot('01-entry');
    await page.evaluate(()=>{
      const o=window.tearEvidence={times:[],phases:[],flow:[],duct:[],sac:[],dust:[],seeks:0,pointer:null};
      document.querySelector('canvas').addEventListener('pointerdown',e=>{o.pointer={type:e.pointerType,trusted:e.isTrusted,target:e.target.tagName,x:e.clientX,y:e.clientY};},{once:true});
      document.addEventListener('input',e=>{if(e.target.matches('.tear-controls input'))o.seeks++;});
      const id=setInterval(()=>{const range=document.querySelector('.tear-controls input'),f=document.querySelector('.tear-inset');
        if(!range||!f||+range.value===o.times.at(-1))return;o.times.push(+range.value);
        if(+f.dataset.phase!==o.phases.at(-1))o.phases.push(+f.dataset.phase);
        const v=s=>Math.round(+(f.dataset[s]??0)*100)/100;
        if(v('flow')!==o.flow.at(-1))o.flow.push(v('flow'));
        if(v('duct')!==o.duct.at(-1))o.duct.push(v('duct'));
        if(v('sac')!==o.sac.at(-1))o.sac.push(v('sac'));
        const d=f.dataset.dust==='-'?null:v('dust');if(d!==o.dust.at(-1))o.dust.push(d);
        if(+range.value===30)clearInterval(id);
      },20);
    });
    const start=Date.now();await tap(entry);await slider.waitFor({timeout:5000});
    await waitAt(.4);
    check(await page.locator('.tear-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['泪腺','角膜','鼻泪管'].join(),'Labels after start');
    await sample('rest',2,{phase:0,flow:0,duct:0,sac:0,dust:null,wave:1,title:'泪腺在眼球外上方，泪液铺在眼表',caption:'泪腺在外上方，泪液铺在角膜和结膜表面'},'02-rest');
    const secrete=await sample('secrete',9,{phase:1,flow:0,duct:0,sac:0,dust:0,wave:1,title:'泪液从泪腺的小导管流出',caption:'泪腺把泪液排到眼表'},'03-secrete');
    const spread=await sample('spread',15,{phase:2,flow:.33,duct:0,sac:0,dust:.33,wave:1,title:'泪膜带着灰尘向鼻侧流动',caption:'泪膜带着灰尘向内侧眼角汇集'},'04-spread');
    const collect=await sample('collect',21,{phase:3,flow:.936,duct:0,sac:1,dust:.936,wave:1,title:'泪液进入泪点、泪小管和泪囊',caption:'泪液经泪点、泪小管汇入泪囊'},'05-collect');
    const nasal=await sample('nasal',27,{phase:4,flow:1,duct:.606,sac:0,dust:1,wave:1,title:'泪液沿鼻泪管进入鼻腔',caption:'泪液沿鼻泪管下行，在鼻腔开口'},'06-nasal');
    const end=await sample('end',30,{phase:4,flow:1,duct:1,sac:0,dust:1,wave:0,title:'泪液沿鼻泪管进入鼻腔，眼表恢复清亮',caption:'泪液沿鼻泪管进入鼻腔，眼表恢复清亮'},'07-ended');
    await page.waitForTimeout(180);const n=r.natural=await page.evaluate(()=>window.tearEvidence);r.elapsed=(Date.now()-start)/1000;r.pointer=n.pointer;
    check(n.pointer?.trusted&&n.pointer.target==='CANVAS'&&n.pointer.type===(touch?'touch':'mouse'),'No trusted canvas pointer');
    check(n.times[0]<=.2&&n.times.at(-1)===30&&n.times.length>150&&n.times.every((v,i)=>!i||v>n.times[i-1])&&!n.seeks,'Natural timeline incomplete');
    check(n.phases.join()==='0,1,2,3,4','Natural phases incomplete: '+n.phases.join());
    check(n.flow.every((v,i)=>!i||v>=n.flow[i-1])&&n.flow.at(-1)===1,'Film front sequence: '+n.flow.join());
    check(n.duct.every((v,i)=>!i||v>=n.duct[i-1])&&n.duct[0]===0&&n.duct.at(-1)===1,'Duct front sequence: '+n.duct.join());
    check(n.sac[0]===0&&Math.max(...n.sac)>.9&&n.sac.at(-1)===0,'Sac sequence: '+n.sac.join());
    check(n.dust[0]===null&&n.dust.includes(0)&&n.dust.at(-1)===1,'Dust sequence: '+n.dust.join());
    check(n.times.at(-2)<30,'Timeline jumped to the end');
    // Direction: the dust and the film front travel from the gland (right) toward the medial canthus
    // (left); the duct front then descends below the eye to the nasal floor.
    const leftward=(a,b,min)=>a&&b&&a.cx-b.cx>min;
    check(leftward(secrete.body.dust,spread.body.dust,touch?20:40)&&leftward(spread.body.dust,collect.body.dust,touch?40:70),'Dust does not move to the medial canthus');
    check(spread.body.wave.x0-collect.body.wave.x0>(touch?50:90)&&collect.body.wave.x0-nasal.body.wave.x0>(touch?5:10),'Film front does not advance to the medial canthus');
    check(Math.abs(collect.body.wave.x0-collect.body.sac.x0)<(touch?60:110),'Film front does not reach the sac');
    check(nasal.body.duct.y0>collect.body.wave.y1,'Duct front does not descend below the eye');
    check(nasal.body.duct.cy>collect.body.wave.cy+(touch?100:180),'Duct front does not reach the nasal floor');
    check(Math.abs(spread.body.wave.x1-collect.body.wave.x1)<4&&Math.abs(collect.body.wave.x1-nasal.body.wave.x1)<4,'Film front does not start at the gland side');
    check(end.body.dust===null&&end.body.duct===null&&end.body.wave===null&&end.body.sac===null,'Overlay lingers at the natural end');
    check(await canvas.evaluate(el=>el===document.querySelector('canvas'))&&!await button('暂停').count()&&await button('重播').isVisible(),'Terminal stop failed');
    r.active=await layout();if(touch)for(const q of [r.idle,r.active])check(!q.overflow&&q.pins.every(bb=>bb.left>=0&&bb.right<=375&&bb.top>=0&&bb.bottom<q.panel.top),'Portrait clip: '+JSON.stringify(q));
    await press('重播');await waitAt(.3);r.replayAt=+await slider.inputValue();check(r.replayAt<2,'Replay did not restart');
    await press('阶段 3：铺展');check((await cut()).phase===2,'Stage 3 seek failed');await press('继续');await waitAt(19.5);await press('暂停');
    const paused=await cut(),clip=touch?{x:50,y:90,width:300,height:230}:{x:640,y:180,width:400,height:300};
    const frozen=await page.screenshot({clip,scale:'css'});await page.waitForTimeout(1100);
    check(JSON.stringify(paused)===JSON.stringify(await cut())&&equal(frozen,await page.screenshot({clip,scale:'css'})),'Passive drift while paused');r.pause={time:paused.t,ms:1100};
    if(touch){await page.setViewportSize({width:812,height:375});await page.waitForTimeout(300);const q=r.landscape=await layout();
      check(!q.overflow&&q.controls.bottom<=q.panel.bottom&&q.panel.bottom<=375&&(await cut()).t===paused.t,'Paused landscape clip');
      await page.setViewportSize({width:375,height:812});await page.waitForTimeout(300);}
    else{await orbit();await page.waitForTimeout(720);const q=(await pins())['泪腺'];check(Math.hypot(q.x-entry.x,q.y-entry.y)>3&&(await cut()).t===paused.t,'Paused orbit failed');}
    await press('继续');await waitAt(paused.t+.4);await press('阶段 1：定位');check((await cut()).phase===0,'Backward stage failed');await press('阶段 5：入鼻腔');const last=(await cut());check(last.phase===4&&last.duct>.5,'Forward stage failed');await press('退出演示');await panel.waitFor({state:'hidden'});
    if(!touch){
      await page.getByRole('button',{name:'side view',exact:true}).click();await page.mouse.move(1150,88);await page.waitForTimeout(850);
      const side={x:410,y:10,width:510,height:550},before=await page.screenshot({clip:side,path:`${dir}/side-before.png`});
      await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:/^第二十四课/}).click();
      await page.getByRole('button',{name:'点击泪腺开始播放'}).press('Enter');await slider.waitFor();await slider.press('End');await slider.press('Home');await slider.press('ArrowRight');
      check((await cut()).t===.1&&await button('继续').isVisible(),'Keyboard seek failed');await orbit();await press('退出演示');await panel.waitFor({state:'hidden'});await page.mouse.move(1150,88);await page.waitForTimeout(850);
      check(equal(before,await page.screenshot({clip:side,path:`${dir}/side-after.png`})),'Same-page view restoration failed');r.sideRestored=true;
      async function search(q,option){await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill(q);await page.getByRole('option',{name:option}).click();}
      await search('lacrimal gland',/^lacrimal gland/);await page.getByRole('button',{name:'学习生理过程：泪液引流与鼻泪管'}).click();await button('暂停').waitFor();await press('退出演示');await panel.waitFor({state:'hidden'});r.searchDetail=true;
      const courses=[['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联',-3,20],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示',2.5,10],['cori','右股外侧肌','乳酸循环原位演示',-3,6],['bile','胆囊','脂肪消化原位演示'],['cardiac-cycle','左心室腔','左心室心动周期原位演示'],['pupillary-reflex','右虹膜','瞳孔对光反射原位演示'],['tidal-breath','膈肌','平静呼吸原位演示'],['cortisol-feedback','右肾上腺','皮质醇负反馈原位演示'],['esophageal-wave','食管','食管蠕动原位演示'],['lens-accommodation','左晶状体','晶状体近物调节原位演示'],['calf-muscle-pump','左比目鱼肌','小腿肌泵原位演示'],['glottal-opening','左环杓后肌','声门外展原位演示'],['saltatory-conduction','左额神经','跳跃式传导原位演示'],['jejunal-glucose','近段空肠','空肠葡萄糖吸收原位演示'],['gastric-acid','胃','胃酸分泌原位演示'],['micturition','膀胱','排尿反射原位演示'],['spleen-filter','脾','脾脏滤血原位演示'],['hemostasis','左肱动脉','止血三联反应原位演示'],['ureteral-peristalsis','输尿管','输尿管蠕动原位演示'],['thymus-selection','胸腺','胸腺筛选原位演示'],['mucociliary-clearance','气管','气管黏液纤毛清除原位演示']];
      for(const [id,organ,region,dx,dy] of courses){await visit(id);const pin=page.getByRole('button',{name:`点击${organ}开始播放`});await pin.waitFor();let point=null;
        if(dx===undefined)await pin.click();else{point=await pin.evaluate((n,[dx,dy])=>{const x=Math.round(parseFloat(n.style.left)+dx),y=Math.round(parseFloat(n.style.top)+dy);return{x,y,target:document.elementFromPoint(x,y)?.tagName};},[dx,dy]);check(point.target==='CANVAS',id+' entry covered');await tap(point);}
        const old=page.getByRole('region',{name:region});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();check(!await panel.count(),'Panel leaked into '+id);await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});r.regressions.push({id,organ,point});}
    }
    check(!r.errors.length,r.errors.join('\n'));return{...r,status:'passed'};
  }catch(e){await shot('failure');return{...r,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',err);page.off('console',log);if(original)await page.setViewportSize(original);}
}

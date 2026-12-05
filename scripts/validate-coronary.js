// Local Playwright CLI run-code for the isolated preview. Save its raw result with record-lesson-run.mjs coronary-lesson26.
async page => {
  const origin=await page.evaluate(()=>location.origin);
  if(!['http://127.0.0.1:4174','http://localhost:4174'].includes(origin))throw Error('Use the isolated preview');
  const touch=await page.evaluate(()=>navigator.maxTouchPoints>0 && /Android|Mobile|iPhone/i.test(navigator.userAgent));
  const mode=touch?'touch':'desktop',dir=`output/playwright/coronary-lesson26/${mode}-${Date.now()}`;
  const r={mode,dir,errors:[],samples:{},regressions:[]};
  const check=(v,message)=>{if(!v)throw Error(message);},equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const panel=page.getByRole('region',{name:'冠状动脉循环原位演示'}),slider=panel.getByRole('slider');
  const button=name=>panel.getByRole('button',{name,exact:true}),press=name=>touch?button(name).tap():button(name).click();
  const tap=({x,y})=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const err=e=>r.errors.push(String(e)),log=m=>{if(m.type()==='error')err(m.text());};
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const waitAt=t=>page.waitForFunction(t=>+(document.querySelector('.coronary-controls input')?.value??-1)>=t,t,{timeout:25000});
  const visit=async(view='coronary-circulation')=>{await page.goto(origin+'/?view='+view);await page.locator('canvas').waitFor();await page.locator('.loading').waitFor({state:'hidden',timeout:45000});};
  const pins=()=>page.locator('.coronary-pin').evaluateAll(ns=>Object.fromEntries(ns.map(n=>{const x=Math.round(parseFloat(n.style.left)),y=Math.round(parseFloat(n.style.top));return[n.dataset.organ,{x,y,target:document.elementFromPoint(x,y)?.tagName}];})));
  const layout=()=>panel.evaluate(h=>{const box=n=>{const {left,right,top,bottom}=n.getBoundingClientRect();return{left,right,top,bottom};},c=h.querySelector('.stage-controls');return{viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,panel:box(h),controls:c&&box(c),pins:[...document.querySelectorAll('.coronary-pin')].map(box)};});
  const cut=()=>panel.evaluate(h=>{const f=h.querySelector('figure.coronary-inset'),num=s=>+(f.dataset[s]??NaN),front=f.querySelector('[data-front]');
    return{t:+h.querySelector('input').value,phase:+f.dataset.phase,supply:num('supply'),exchange:num('exchange'),glow:num('glow'),drain:num('drain'),sinus:num('sinus'),absorb:num('absorb'),route:num('route'),
      front:!!front,dash:front?front.getAttribute('stroke-dasharray'):null,caps:f.querySelectorAll('.coronary-cap').length,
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
    return{front:box([194,65,58]),glow:box([232,178,74]),drop:box([53,80,143]),sinus:box([127,111,176])};
  },{data:png.toString('base64'),vw:touch?375:1280,touch});
  async function sample(key,t,expect,file){
    await waitAt(t);const section=await cut(),body=await overlay(await shot(file));
    r.samples[key]={section,body};
    check(section.phase===expect.phase,`${key}: phase ${section.phase}`);
    check(section.title===expect.title,`${key}: heading ${section.title}`);
    check(section.caption===expect.caption,`${key}: caption ${section.caption}`);
    for(const k of ['supply','exchange','glow','drain','sinus','absorb','route'])check(Math.abs(section[k]-expect[k])<.01,`${key}: ${k} ${section[k]}`);
    check(section.caps===6,`${key}: ${section.caps} capillary dots`);
    check(section.front===(expect.route>0),`${key}: front path ${section.front}`);
    // The drawn 3D overlay: the arterial/venous front only while it moves, the capillary bed only
    // during exchange, the droplets only while they cross into the right atrium, the sinus ring
    // once the collecting chamber is reached.
    const has=k=>!!body[k]&&body[k].n>0;
    const frontOn=expect.route>.01&&t<31.5;
    check(has('front')===frontOn,`${key}: 3D front ${JSON.stringify(body.front)}`);
    check(has('glow')===(expect.glow>.05),`${key}: 3D capillary glow ${JSON.stringify(body.glow)}`);
    check(has('drop')===(expect.absorb>0&&expect.absorb<1),`${key}: 3D droplets ${JSON.stringify(body.drop)}`);
    check(has('sinus')===(expect.sinus>0),`${key}: 3D sinus ring ${JSON.stringify(body.sinus)}`);
    return r.samples[key];
  }
  async function orbit(){await page.mouse.move(1000,300);await page.mouse.down();await page.mouse.move(1110,360,{steps:12});await page.mouse.up();}
  page.on('pageerror',err);page.on('console',log);const original=page.viewportSize();
  try{
    await page.setViewportSize(touch?{width:375,height:812}:{width:1280,height:720});await visit();await page.locator('.coronary-pin[role=button]').waitFor();
    const canvas=await page.locator('canvas').elementHandle(),entry=(await pins())['左冠状动脉'];r.idle=await layout();
    check(entry.target==='CANVAS','Entry covered by HTML');
    check(await page.locator('.coronary-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['左冠状动脉 · 开始','心中静脉','冠状窦'].join(),'Entry labels');
    await shot('01-entry');
    await page.evaluate(()=>{
      const o=window.coronaryEvidence={times:[],phases:[],supply:[],exchange:[],drain:[],route:[],seeks:0,pointer:null};
      document.querySelector('canvas').addEventListener('pointerdown',e=>{o.pointer={type:e.pointerType,trusted:e.isTrusted,target:e.target.tagName,x:e.clientX,y:e.clientY};},{once:true});
      document.addEventListener('input',e=>{if(e.target.matches('.coronary-controls input'))o.seeks++;});
      const id=setInterval(()=>{const range=document.querySelector('.coronary-controls input'),f=document.querySelector('.coronary-inset');
        if(!range||!f||+range.value===o.times.at(-1))return;o.times.push(+range.value);
        if(+f.dataset.phase!==o.phases.at(-1))o.phases.push(+f.dataset.phase);
        const v=s=>Math.round(+(f.dataset[s]??0)*100)/100;
        if(v('supply')!==o.supply.at(-1))o.supply.push(v('supply'));
        if(v('exchange')!==o.exchange.at(-1))o.exchange.push(v('exchange'));
        if(v('drain')!==o.drain.at(-1))o.drain.push(v('drain'));
        if(v('route')!==o.route.at(-1))o.route.push(v('route'));
        if(+range.value===32)clearInterval(id);
      },20);
    });
    const start=Date.now();await tap(entry);await slider.waitFor({timeout:5000});
    await waitAt(.4);
    check(await page.locator('.coronary-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['左冠状动脉','心中静脉','冠状窦'].join(),'Labels after start');
    await sample('rest',2,{phase:0,supply:0,exchange:0,glow:0,drain:0,sinus:0,absorb:0,route:0,title:'冠状动脉伏在心脏表面',caption:'冠状动脉伏在心脏表面'},'02-rest');
    const supply=await sample('supply',9,{phase:1,supply:.156,exchange:0,glow:0,drain:0,sinus:0,absorb:0,route:.083,title:'舒张期主动脉压把血推进冠状动脉',caption:'舒张期主动脉压把血推进冠状动脉'},'03-supply');
    const lad=await sample('lad',15,{phase:2,supply:.844,exchange:0,glow:0,drain:0,sinus:0,absorb:0,route:.45,title:'前室间支沿前室间沟下行到心尖',caption:'前室间支沿前室间沟下行到心尖'},'04-lad');
    const exchange=await sample('exchange',22,{phase:3,supply:1,exchange:.741,glow:.741,drain:0,sinus:0,absorb:0,route:.534,title:'毛细血管把氧交给心肌，带走二氧化碳',caption:'毛细血管把氧交给心肌'},'05-exchange');
    const back=await sample('return',28,{phase:4,supply:1,exchange:1,glow:1,drain:.896,sinus:.741,absorb:0,route:.951,title:'静脉血经冠状窦回到右心房',caption:'心静脉汇入冠状窦，回到右心房'},'06-return');
    const drops=await sample('drops',30,{phase:4,supply:1,exchange:1,glow:.5,drain:1,sinus:1,absorb:.5,route:1,title:'静脉血经冠状窦回到右心房',caption:'心静脉汇入冠状窦，回到右心房'},'06b-drops');
    const end=await sample('end',32,{phase:4,supply:1,exchange:1,glow:0,drain:1,sinus:1,absorb:1,route:1,title:'冠状窦的静脉血回到右心房',caption:'冠状窦的静脉血回到右心房'},'07-ended');
    await page.waitForTimeout(180);const n=r.natural=await page.evaluate(()=>window.coronaryEvidence);r.elapsed=(Date.now()-start)/1000;r.pointer=n.pointer;
    check(n.pointer?.trusted&&n.pointer.target==='CANVAS'&&n.pointer.type===(touch?'touch':'mouse'),'No trusted canvas pointer');
    check(n.times[0]<=.2&&n.times.at(-1)===32&&n.times.length>150&&n.times.every((v,i)=>!i||v>n.times[i-1])&&!n.seeks,'Natural timeline incomplete');
    check(n.phases.join()==='0,1,2,3,4','Natural phases incomplete: '+n.phases.join());
    check(n.supply.every((v,i)=>!i||v>=n.supply[i-1])&&n.supply.at(-1)===1,'Arterial supply sequence: '+n.supply.join());
    check(n.exchange.every((v,i)=>!i||v>=n.exchange[i-1])&&n.exchange[0]===0&&n.exchange.at(-1)===1,'Exchange sequence: '+n.exchange.join());
    check(n.drain.every((v,i)=>!i||v>=n.drain[i-1])&&n.drain[0]===0&&n.drain.at(-1)===1,'Venous return sequence: '+n.drain.join());
    check(n.route.every((v,i)=>!i||v>=n.route[i-1])&&n.route.at(-1)===1,'Route front sequence: '+n.route.join());
    check(n.times.at(-2)<32,'Timeline jumped to the end');
    // Direction: the front runs down the anterior interventricular branch to the apex first, then
    // climbs the venous leg back to the coronary sinus, so its bounding box reaches the apex only
    // in the venous stage; the capillary glow sits on the apex; droplets end left of the sinus.
    check(supply.body.front&&lad.body.front&&lad.body.front.y1>=supply.body.front.y1+(touch?20:30),'The front does not descend along the anterior branch');
    check(back.body.front&&lad.body.front&&back.body.front.y1>lad.body.front.y1+(touch?25:60),'The venous front does not reach the apex');
    check(back.body.front&&back.body.front.y0<lad.body.front.y0+2,'The arterial part of the route disappears during venous return');
    check(exchange.body.glow&&lad.body.glow===null,'The capillary glow does not begin with exchange');
    check(exchange.body.glow.cy>lad.body.front.y1-(touch?60:90),'The capillary glow is not at the apex');
    check(back.body.sinus&&back.body.glow&&Math.abs(back.body.sinus.cx-back.body.glow.cx)>30,'The sinus ring is not separate from the apex');
    check(drops.body.drop&&back.body.sinus&&Math.abs(drops.body.drop.cx-back.body.sinus.cx)<(touch?60:90),'Droplets do not leave the coronary sinus');
    check(end.body.front===null&&end.body.glow===null&&end.body.drop===null,'Overlay lingers at the natural end');
    check(end.body.sinus!==null,'The schematic sinus ring is not kept at the end');
    check(await canvas.evaluate(el=>el===document.querySelector('canvas'))&&!await button('暂停').count()&&await button('重播').isVisible(),'Terminal stop failed');
    r.active=await layout();if(touch)for(const q of [r.idle,r.active])check(!q.overflow&&q.pins.every(bb=>bb.left>=0&&bb.right<=375&&bb.top>=0&&bb.bottom<q.panel.top),'Portrait clip: '+JSON.stringify(q));
    await press('重播');await waitAt(.3);r.replayAt=+await slider.inputValue();check(r.replayAt<2,'Replay did not restart');
    await press('阶段 3：前室间支');check((await cut()).phase===2,'Stage 3 seek failed');await press('继续');await waitAt(20);await press('暂停');
    const paused=await cut(),clip=touch?{x:50,y:90,width:300,height:230}:{x:640,y:180,width:400,height:300};
    const frozen=await page.screenshot({clip,scale:'css'});await page.waitForTimeout(1100);
    check(JSON.stringify(paused)===JSON.stringify(await cut())&&equal(frozen,await page.screenshot({clip,scale:'css'})),'Passive drift while paused');r.pause={time:paused.t,ms:1100};
    if(touch){await page.setViewportSize({width:812,height:375});await page.waitForTimeout(300);const q=r.landscape=await layout();
      check(!q.overflow&&q.controls.bottom<=q.panel.bottom&&q.panel.bottom<=375&&(await cut()).t===paused.t,'Paused landscape clip');
      await page.setViewportSize({width:375,height:812});await page.waitForTimeout(300);}
    else{await orbit();await page.waitForTimeout(720);const q=(await pins())['左冠状动脉'];check(Math.hypot(q.x-entry.x,q.y-entry.y)>3&&(await cut()).t===paused.t,'Paused orbit failed');}
    await press('继续');await waitAt(paused.t+.4);await press('阶段 1：定位');check((await cut()).phase===0,'Backward stage failed');await press('阶段 5：静脉回流');const last=(await cut());check(last.phase===4&&last.drain>.85,'Forward stage failed');await press('退出演示');await panel.waitFor({state:'hidden'});
    if(!touch){
      await page.getByRole('button',{name:'side view',exact:true}).click();await page.mouse.move(1150,88);await page.waitForTimeout(850);
      const side={x:410,y:10,width:510,height:550},before=await page.screenshot({clip:side,path:`${dir}/side-before.png`});
      await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:/^第二十六课/}).click();
      await page.getByRole('button',{name:'点击左冠状动脉开始播放'}).press('Enter');await slider.waitFor();await slider.press('End');await slider.press('Home');await slider.press('ArrowRight');
      check((await cut()).t===.1&&await button('继续').isVisible(),'Keyboard seek failed');await orbit();await press('退出演示');await panel.waitFor({state:'hidden'});await page.mouse.move(1150,88);await page.waitForTimeout(850);
      check(equal(before,await page.screenshot({clip:side,path:`${dir}/side-after.png`})),'Same-page view restoration failed');r.sideRestored=true;
      async function search(q,option){await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill(q);await page.getByRole('option',{name:option}).click();}
      await search('coronary sinus',/^coronary sinus 1 piece$/i);await page.getByRole('button',{name:'学习生理过程：冠状动脉的供血与静脉回流'}).click();await button('暂停').waitFor();await press('退出演示');await panel.waitFor({state:'hidden'});r.searchDetail=true;
      const courses=[['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联',-3,20],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示',2.5,10],['cori','右股外侧肌','乳酸循环原位演示',-3,6],['bile','胆囊','脂肪消化原位演示'],['cardiac-cycle','左心室腔','左心室心动周期原位演示'],['pupillary-reflex','右虹膜','瞳孔对光反射原位演示'],['tidal-breath','膈肌','平静呼吸原位演示'],['cortisol-feedback','右肾上腺','皮质醇负反馈原位演示'],['esophageal-wave','食管','食管蠕动原位演示'],['lens-accommodation','左晶状体','晶状体近物调节原位演示'],['calf-muscle-pump','左比目鱼肌','小腿肌泵原位演示'],['glottal-opening','左环杓后肌','声门外展原位演示'],['saltatory-conduction','左额神经','跳跃式传导原位演示'],['jejunal-glucose','近段空肠','空肠葡萄糖吸收原位演示'],['gastric-acid','胃','胃酸分泌原位演示'],['micturition','膀胱','排尿反射原位演示'],['spleen-filter','脾','脾脏滤血原位演示'],['hemostasis','左肱动脉','止血三联反应原位演示'],['ureteral-peristalsis','输尿管','输尿管蠕动原位演示'],['thymus-selection','胸腺','胸腺筛选原位演示'],['mucociliary-clearance','气管','气管黏液纤毛清除原位演示'],['lacrimal-drainage','泪腺','泪液引流原位演示'],['csf-circulation','脉络丛','脑脊液循环原位演示']];
      for(const [id,organ,region,dx,dy] of courses){await visit(id);const pin=page.getByRole('button',{name:`点击${organ}开始播放`});await pin.waitFor();let point=null;
        if(dx===undefined)await pin.click();else{point=await pin.evaluate((n,[dx,dy])=>{const x=Math.round(parseFloat(n.style.left)+dx),y=Math.round(parseFloat(n.style.top)+dy);return{x,y,target:document.elementFromPoint(x,y)?.tagName};},[dx,dy]);check(point.target==='CANVAS',id+' entry covered');await tap(point);}
        const old=page.getByRole('region',{name:region});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();check(!await panel.count(),'Panel leaked into '+id);await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});r.regressions.push({id,organ,point});}
    }
    check(!r.errors.length,r.errors.join('\n'));return{...r,status:'passed'};
  }catch(e){await shot('failure');return{...r,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',err);page.off('console',log);if(original)await page.setViewportSize(original);}
}

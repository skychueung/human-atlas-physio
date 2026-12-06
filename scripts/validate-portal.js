// Local Playwright CLI run-code for the isolated preview. Save its raw result with record-lesson-run.mjs portal-lesson28.
async page => {
  const origin=await page.evaluate(()=>location.origin);
  if(!['http://127.0.0.1:4174','http://localhost:4174'].includes(origin))throw Error('Use the isolated preview');
  const touch=await page.evaluate(()=>navigator.maxTouchPoints>0 && /Android|Mobile|iPhone/i.test(navigator.userAgent));
  const mode=touch?'touch':'desktop',dir=`output/playwright/portal-lesson28/${mode}-${Date.now()}`;
  const r={mode,dir,errors:[],samples:{},regressions:[]};
  const check=(v,message)=>{if(!v)throw Error(message);},equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const panel=page.getByRole('region',{name:'门静脉循环原位演示'}),slider=panel.getByRole('slider');
  const button=name=>panel.getByRole('button',{name,exact:true}),press=name=>touch?button(name).tap():button(name).click();
  const tap=({x,y})=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const err=e=>r.errors.push(String(e)),log=m=>{if(m.type()==='error')err(m.text());};
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const waitAt=t=>page.waitForFunction(t=>+(document.querySelector('.portal-controls input')?.value??-1)>=t,t,{timeout:25000});
  const visit=async(view='portal-circulation')=>{await page.goto(origin+'/?view='+view);await page.locator('canvas').waitFor();await page.locator('.loading').waitFor({state:'hidden',timeout:45000});};
  const pins=()=>page.locator('.portal-pin').evaluateAll(ns=>Object.fromEntries(ns.map(n=>{const x=Math.round(parseFloat(n.style.left)),y=Math.round(parseFloat(n.style.top));return[n.dataset.organ,{x,y,target:document.elementFromPoint(x,y)?.tagName}];})));
  const layout=()=>panel.evaluate(h=>{const box=n=>{const {left,right,top,bottom}=n.getBoundingClientRect();return{left,right,top,bottom};},c=h.querySelector('.stage-controls');return{viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,panel:box(h),controls:c&&box(c),pins:[...document.querySelectorAll('.portal-pin')].map(box)};});
  const cut=()=>panel.evaluate(h=>{const f=h.querySelector('figure.portal-inset'),num=s=>+(f.dataset[s]??NaN),front=f.querySelector('[data-front]'),splenic=f.querySelector('.portal-splenic-front');
    return{t:+h.querySelector('input').value,phase:+f.dataset.phase,enter:num('enter'),join:num('join'),route:num('route'),splenic:num('splenic'),sinus:num('sinus'),trace:num('trace'),
      front:!!front,dash:front?front.getAttribute('stroke-dasharray'):null,splenicPath:!!splenic,dashSplenic:splenic?splenic.getAttribute('stroke-dasharray'):null,
      sinuses:f.querySelectorAll('.portal-sinus').length,drops:f.querySelectorAll('.portal-drops circle').length,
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
    return{front:box([61,111,158]),splenic:box([138,79,196]),sinus:box([201,138,94]),drop:box([215,160,74])};
  },{data:png.toString('base64'),vw:touch?375:1280,touch});
  async function sample(key,t,expect,file){
    await waitAt(t);const section=await cut(),body=await overlay(await shot(file));
    r.samples[key]={section,body};
    check(section.phase===expect.phase,`${key}: phase ${section.phase}`);
    check(section.title===expect.title,`${key}: heading ${section.title}`);
    check(section.caption===expect.caption,`${key}: caption ${section.caption}`);
    for(const k of ['enter','join','route','splenic','sinus','trace'])check(Math.abs(section[k]-expect[k])<.01,`${key}: ${k} ${section[k]}`);
    check(section.sinuses===8,`${key}: ${section.sinuses} sinusoid dots`);
    check(section.drops===4,`${key}: ${section.drops} drop marks`);
    check(section.front===(expect.route>.01),`${key}: front path ${section.front}`);
    check(section.splenicPath===(expect.splenic>.01),`${key}: splenic path ${section.splenicPath}`);
    // The drawn 3D overlay: the front only while it moves, the splenic inflow only while it runs in,
    // the sinusoid exchange only while the liver processes, the droplets only while they leave.
    const has=k=>!!body[k]&&body[k].n>0;
    const frontOn=expect.route>.01&&expect.trace>.01;
    check(has('front')===frontOn,`${key}: 3D front ${JSON.stringify(body.front)}`);
    check(has('splenic')===(expect.splenic>.02),`${key}: 3D splenic inflow ${JSON.stringify(body.splenic)}`);
    check(has('sinus')===(expect.sinus>.05),`${key}: 3D sinusoid exchange ${JSON.stringify(body.sinus)}`);
    check(has('drop')===(expect.enter>0&&expect.enter<1),`${key}: 3D droplets ${JSON.stringify(body.drop)}`);
    return r.samples[key];
  }
  async function orbit(){await page.mouse.move(1000,300);await page.mouse.down();await page.mouse.move(1110,360,{steps:12});await page.mouse.up();}
  page.on('pageerror',err);page.on('console',log);const original=page.viewportSize();
  try{
    await page.setViewportSize(touch?{width:375,height:812}:{width:1280,height:720});await visit();await page.locator('.portal-pin[data-organ="回肠"]').waitFor();
    const canvas=await page.locator('canvas').elementHandle(),entry=(await pins())['回肠'];r.idle=await layout();
    check(entry.target==='CANVAS','Entry covered by HTML');
    check(await page.locator('.portal-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['回肠 · 开始','脾','门静脉','肝脏'].join(),'Entry labels');
    await shot('01-entry');
    await page.evaluate(()=>{
      const o=window.portalEvidence={times:[],phases:[],enter:[],join:[],route:[],splenic:[],sinus:[],trace:[],seeks:0,pointer:null};
      document.querySelector('canvas').addEventListener('pointerdown',e=>{o.pointer={type:e.pointerType,trusted:e.isTrusted,target:e.target.tagName,x:e.clientX,y:e.clientY};},{once:true});
      document.addEventListener('input',e=>{if(e.target.matches('.portal-controls input'))o.seeks++;});
      const id=setInterval(()=>{const range=document.querySelector('.portal-controls input'),f=document.querySelector('.portal-inset');
        if(!range||!f||+range.value===o.times.at(-1))return;o.times.push(+range.value);
        if(+f.dataset.phase!==o.phases.at(-1))o.phases.push(+f.dataset.phase);
        const v=s=>Math.round(+(f.dataset[s]??0)*100)/100;
        for(const k of ['enter','join','route','splenic','sinus','trace'])if(v(k)!==o[k].at(-1))o[k].push(v(k));
        if(+range.value===32)clearInterval(id);
      },20);
    });
    const start=Date.now();await tap(entry);await slider.waitFor({timeout:5000});
    await waitAt(.4);
    check(await page.locator('.portal-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['回肠','脾','门静脉','肝脏'].join(),'Labels after start');
    await sample('rest',1.5,{phase:0,enter:0,join:0,route:0,splenic:0,sinus:0,trace:1,title:'吸收的营养先走门静脉，而不是直接回心',caption:'吸收的营养先走门静脉，而不是直接回心'},'02-rest');
    const absorb=await sample('absorb',5,{phase:1,enter:.394,join:0,route:.009,splenic:0,sinus:0,trace:1,title:'回肠把吸收的物质送进肠壁静脉',caption:'回肠把吸收的物质送进肠壁静脉'},'03-absorb');
    const smv=await sample('smv',10,{phase:2,enter:1,join:0,route:.057,splenic:0,sinus:0,trace:1,title:'回肠静脉汇入肠系膜上静脉',caption:'回肠静脉汇入肠系膜上静脉'},'04-smv');
    const join=await sample('join',18,{phase:3,enter:1,join:.844,route:.492,splenic:.648,sinus:0,trace:1,title:'脾静脉加入，门静脉在第二腰椎水平形成',caption:'脾静脉汇入，门静脉形成'},'05-join');
    const porta=await sample('porta',20,{phase:4,enter:1,join:1,route:.504,splenic:1,sinus:0,trace:1,title:'门静脉在肝门分左右支，血进入肝窦',caption:'门静脉在肝门分为左右支'},'06-porta');
    const sinus=await sample('sinus',26,{phase:5,enter:1,join:1,route:.664,splenic:0,sinus:.896,trace:1,title:'处理后的血经肝静脉回到下腔静脉',caption:'肝窦里的肝细胞处理吸收来的物质'},'07-sinus');
    const drain=await sample('drain',30,{phase:5,enter:1,join:1,route:.868,splenic:0,sinus:1,trace:1,title:'处理后的血经肝静脉回到下腔静脉',caption:'肝静脉把血送回下腔静脉'},'08-drain');
    const end=await sample('end',32,{phase:5,enter:1,join:1,route:1,splenic:0,sinus:1,trace:0,title:'处理后的血经肝静脉进入下腔静脉',caption:'处理后的血经肝静脉进入下腔静脉'},'09-ended');
    await page.waitForTimeout(180);const n=r.natural=await page.evaluate(()=>window.portalEvidence);r.elapsed=(Date.now()-start)/1000;r.pointer=n.pointer;
    check(n.pointer?.trusted&&n.pointer.target==='CANVAS'&&n.pointer.type===(touch?'touch':'mouse'),'No trusted canvas pointer');
    check(n.times[0]<=.2&&n.times.at(-1)===32&&n.times.length>150&&n.times.every((v,i)=>!i||v>n.times[i-1])&&!n.seeks,'Natural timeline incomplete');
    check(n.phases.join()==='0,1,2,3,4,5','Natural phases incomplete: '+n.phases.join());
    for(const k of ['enter','join','route','sinus'])check(n[k].every((v,i)=>!i||v>=n[k][i-1])&&n[k].at(-1)===1,`${k} sequence: ${n[k].join()}`);
    check(n.trace.every((v,i)=>!i||v<=n.trace[i-1])&&n.trace.at(-1)===0,'The front does not fade at the end');
    // The splenic inflow is unimodal: it runs in at the confluence, then gives way to the portal leg.
    const peak=n.splenic.indexOf(Math.max(...n.splenic));
    check(n.splenic.every((v,i)=>!i||i>peak||v>=n.splenic[i-1])&&n.splenic.every((v,i)=>i<=peak||v<=n.splenic[i-1]),'The splenic inflow is not a single rise and fall');
    check(n.splenic[0]===0&&n.splenic.at(-1)===0&&n.splenic[peak]===1,'The splenic inflow does not start and end at rest');
    check(n.times.at(-2)<32,'Timeline jumped to the end');
    // Direction: the front climbs from the ileum toward the porta hepatis, the splenic inflow comes in
    // from the spleen on the right, the sinusoid exchange sits in the liver above the spleen, and the
    // droplets leave the ileal wall low in the frame.
    check(smv.body.front&&sinus.body.front&&sinus.body.front.y0<smv.body.front.y0-(touch?15:20),'The front does not climb toward the liver');
    check(join.body.splenic&&join.body.front&&join.body.splenic.cx>join.body.front.cx,'The splenic inflow does not come from the spleen side');
    check(sinus.body.sinus&&join.body.splenic&&sinus.body.sinus.cy<join.body.splenic.cy,'The sinusoid exchange is not in the liver above the spleen');
    check(absorb.body.drop&&sinus.body.sinus&&absorb.body.drop.cy>sinus.body.sinus.cy,'The droplets are not at the ileum');
    check(absorb.body.drop&&join.body.splenic&&absorb.body.drop.cx<join.body.splenic.cx,'The droplets are not at the ileum');
    check(end.body.front===null&&end.body.splenic===null&&end.body.drop===null,'Overlay lingers at the natural end');
    check(end.body.sinus!==null,'The schematic sinusoid ink is not kept at the end');
    check(await canvas.evaluate(el=>el===document.querySelector('canvas'))&&!await button('暂停').count()&&await button('重播').isVisible(),'Terminal stop failed');
    r.active=await layout();if(touch)for(const q of [r.idle,r.active])check(!q.overflow&&q.pins.every(bb=>bb.left>=0&&bb.right<=375&&bb.top>=0&&bb.bottom<q.panel.top),'Portrait clip: '+JSON.stringify(q));
    await press('重播');await waitAt(.3);r.replayAt=+await slider.inputValue();check(r.replayAt<2,'Replay did not restart');
    await press('阶段 3：肠系膜上静脉');check((await cut()).phase===2,'Stage 3 seek failed');await press('继续');await waitAt(19);await press('暂停');
    const paused=await cut(),clip=touch?{x:40,y:90,width:300,height:250}:{x:600,y:160,width:460,height:380};
    const frozen=await page.screenshot({clip,scale:'css'});await page.waitForTimeout(1100);
    check(JSON.stringify(paused)===JSON.stringify(await cut())&&equal(frozen,await page.screenshot({clip,scale:'css'})),'Passive drift while paused');r.pause={time:paused.t,ms:1100};
    if(touch){await page.setViewportSize({width:812,height:375});await page.waitForTimeout(300);const q=r.landscape=await layout();
      check(!q.overflow&&q.controls.bottom<=q.panel.bottom&&q.panel.bottom<=375&&(await cut()).t===paused.t,'Paused landscape clip');
      await page.setViewportSize({width:375,height:812});await page.waitForTimeout(300);}
    else{await orbit();await page.waitForTimeout(720);const q=(await pins())['回肠'];check(Math.hypot(q.x-entry.x,q.y-entry.y)>3&&(await cut()).t===paused.t,'Paused orbit failed');}
    await press('继续');await waitAt(paused.t+.4);await press('阶段 1：定位');check((await cut()).phase===0,'Backward stage failed');await press('阶段 6：肝静脉回流');const last=(await cut());check(last.phase===5&&last.sinus>.5,'Forward stage failed');await press('退出演示');await panel.waitFor({state:'hidden'});
    if(!touch){
      await page.getByRole('button',{name:'side view',exact:true}).click();await page.mouse.move(1150,88);await page.waitForTimeout(850);
      const side={x:410,y:10,width:510,height:550},before=await page.screenshot({clip:side,path:`${dir}/side-before.png`});
      await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:/^第二十八课/}).click();
      await page.getByRole('button',{name:'点击回肠开始播放'}).press('Enter');await slider.waitFor();await slider.press('End');await slider.press('Home');await slider.press('ArrowRight');
      check((await cut()).t===.1&&await button('继续').isVisible(),'Keyboard seek failed');await orbit();await press('退出演示');await panel.waitFor({state:'hidden'});await page.mouse.move(1150,88);await page.waitForTimeout(850);
      check(equal(before,await page.screenshot({clip:side,path:`${dir}/side-after.png`})),'Same-page view restoration failed');r.sideRestored=true;
      async function search(q,option){await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill(q);await page.getByRole('option',{name:option}).click();}
      await search('hepatic portal vein',/^hepatic portal vein 18 pieces$/i);await page.getByRole('button',{name:'学习生理过程：门静脉循环与肝脏首过'}).click();await button('暂停').waitFor();await press('退出演示');await panel.waitFor({state:'hidden'});r.searchDetail=true;
      const courses=[['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联',-3,20],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示',2.5,10],['cori','右股外侧肌','乳酸循环原位演示',-3,6],['bile','胆囊','脂肪消化原位演示'],['cardiac-cycle','左心室腔','左心室心动周期原位演示'],['pupillary-reflex','右虹膜','瞳孔对光反射原位演示'],['tidal-breath','膈肌','平静呼吸原位演示'],['cortisol-feedback','右肾上腺','皮质醇负反馈原位演示'],['esophageal-wave','食管','食管蠕动原位演示'],['lens-accommodation','左晶状体','晶状体近物调节原位演示'],['calf-muscle-pump','左比目鱼肌','小腿肌泵原位演示'],['glottal-opening','左环杓后肌','声门外展原位演示'],['saltatory-conduction','左额神经','跳跃式传导原位演示'],['jejunal-glucose','近段空肠','空肠葡萄糖吸收原位演示'],['gastric-acid','胃','胃酸分泌原位演示'],['micturition','膀胱','排尿反射原位演示'],['spleen-filter','脾','脾脏滤血原位演示'],['hemostasis','左肱动脉','止血三联反应原位演示'],['ureteral-peristalsis','输尿管','输尿管蠕动原位演示'],['thymus-selection','胸腺','胸腺筛选原位演示'],['mucociliary-clearance','气管','气管黏液纤毛清除原位演示'],['lacrimal-drainage','泪腺','泪液引流原位演示'],['csf-circulation','脉络丛','脑脊液循环原位演示'],['coronary-circulation','左冠状动脉','冠状动脉循环原位演示'],['colon-segmentation','升结肠','结肠分节与成形原位演示']];
      for(const [id,organ,region,dx,dy] of courses){await visit(id);const pin=page.getByRole('button',{name:`点击${organ}开始播放`});await pin.waitFor();let point=null;
        if(dx===undefined)await pin.click();else{point=await pin.evaluate((n,[dx,dy])=>{const x=Math.round(parseFloat(n.style.left)+dx),y=Math.round(parseFloat(n.style.top)+dy);return{x,y,target:document.elementFromPoint(x,y)?.tagName};},[dx,dy]);check(point.target==='CANVAS',id+' entry covered');await tap(point);}
        const old=page.getByRole('region',{name:region});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();check(!await panel.count(),'Panel leaked into '+id);await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});r.regressions.push({id,organ,point});}
    }
    check(!r.errors.length,r.errors.join('\n'));return{...r,status:'passed'};
  }catch(e){await shot('failure');return{...r,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',err);page.off('console',log);if(original)await page.setViewportSize(original);}
}

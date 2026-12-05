// Local Playwright CLI run-code for the isolated preview. Save its raw result with record-lesson-run.mjs micturition-lesson18.
async page => {
  const origin=await page.evaluate(()=>location.origin);
  if(!['http://127.0.0.1:4174','http://localhost:4174'].includes(origin))throw Error('Use the isolated preview');
  const touch=await page.evaluate(()=>navigator.maxTouchPoints>0 && /Android|Mobile|iPhone/i.test(navigator.userAgent));
  const mode=touch?'touch':'desktop',dir=`output/playwright/micturition-lesson18/${mode}-${Date.now()}`;
  const r={mode,dir,errors:[],samples:{},regressions:[]};let roi,a,b;
  const check=(v,message)=>{if(!v)throw Error(message);},equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const panel=page.getByRole('region',{name:'排尿反射原位演示'}),slider=panel.getByRole('slider');
  const button=name=>panel.getByRole('button',{name,exact:true}),press=name=>touch?button(name).tap():button(name).click();
  const tap=({x,y})=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const err=e=>r.errors.push(String(e)),log=m=>{if(m.type()==='error')err(m.text());};
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const waitAt=t=>page.waitForFunction(t=>+(document.querySelector('.micturition-controls input')?.value??-1)>=t,t,{timeout:20000});
  const visit=async(view='micturition')=>{await page.goto(origin+'/?view='+view);await page.locator('canvas').waitFor();await page.locator('.loading').waitFor({state:'hidden',timeout:45000});};
  const pins=()=>page.locator('.micturition-pin').evaluateAll(ns=>Object.fromEntries(ns.map(n=>{const x=Math.round(parseFloat(n.style.left)),y=Math.round(parseFloat(n.style.top));return[n.dataset.organ,{x,y,target:document.elementFromPoint(x,y)?.tagName}];})));
  const layout=()=>panel.evaluate(h=>{const box=n=>{const {left,right,top,bottom}=n.getBoundingClientRect();return{left,right,top,bottom};},c=h.querySelector('.stage-controls');return{viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,panel:box(h),controls:c&&box(c),pins:[...document.querySelectorAll('.micturition-pin')].map(box)};});
  const cut=()=>panel.evaluate(h=>{const f=h.querySelector('figure.micturition-inset'),p=f.querySelector('[data-bolus]');
    return{t:+h.querySelector('input').value,phase:+f.dataset.phase,voiding:f.dataset.voiding,
      bx:p?+p.getAttribute('cx'):null,
      internal:f.querySelector('[data-internal]').dataset.on,external:f.querySelector('[data-external]').dataset.on,
      urine:+f.querySelector('.mic-urine').getAttribute('width'),
      title:h.querySelector('h2').textContent};});
  // Read the original WebGL anatomy at fixed colours, in CSS-pixel-equivalent counts.
  const anatomy=(png,roi,vw)=>page.evaluate(async({data,roi,vw})=>{
    const im=await createImageBitmap(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/png'}));
    const dpr=im.width/vw,w=Math.round(roi.width*dpr),h=Math.round(roi.height*dpr),ctx=new OffscreenCanvas(w,h).getContext('2d');
    ctx.drawImage(im,Math.round(roi.x*dpr),Math.round(roi.y*dpr),w,h,0,0,w,h);im.close();
    const px=ctx.getImageData(0,0,w,h).data,palette={urine:[176,138,62],closed:[47,93,79],open:[143,163,154],signal:[45,111,168]},out={};
    for(const [k,rgb] of Object.entries(palette)){let n=0,cx=0,cy=0;
      for(let i=0;i<w*h;i++){const o=i*4;if(rgb.every((v,j)=>Math.abs(px[o+j]-v)<=6)){n++;cx+=i%w;cy+=Math.floor(i/w);}}
      out[k]={pixels:Math.round(n/(dpr*dpr)),centroid:n?[roi.x+cx/n/dpr,roi.y+cy/n/dpr]:null};}
    return out;
  },{data:png.toString('base64'),roi,vw});
  async function sample(key,t,expect,file){
    await waitAt(t);const section=await cut(),body=await anatomy(await shot(file),roi,touch?375:1280);
    const g=body.urine.centroid,fraction=g?((g[0]-a.x)*(b.x-a.x)+(g[1]-a.y)*(b.y-a.y))/((b.x-a.x)**2+(b.y-a.y)**2):null;
    r.samples[key]={section,body,fraction};
    check(section.phase===expect.phase,`${key}: phase ${section.phase}`);check(section.title===expect.title,`${key}: heading ${section.title}`);
    check(section.voiding===expect.voiding,`${key}: voiding ${section.voiding}`);
    check(section.internal===expect.internal,`${key}: internal sphincter ${section.internal}`);
    check(section.external===expect.external,`${key}: external sphincter ${section.external}`);
    if(expect.bxNull)check(section.bx===null,`${key}: bolus before it leaves ${section.bx}`);
    else if(expect.bxFrom!==undefined)check(section.bx>=expect.bxFrom&&section.bx<=expect.bxTo,`${key}: inset bolus x ${section.bx}`);
    if(expect.urineMax!==undefined)check(section.urine<=expect.urineMax,`${key}: inset urine width ${section.urine}`);
    if(expect.urineMin!==undefined)check(section.urine>=expect.urineMin,`${key}: inset urine width ${section.urine}`);
    check(body.closed.pixels+body.open.pixels>12,`${key}: no sphincter ring in the original anatomy`);
    if(expect.closedMin!==undefined)check(body.closed.pixels>=expect.closedMin,`${key}: closed ring ${body.closed.pixels}`);
    if(expect.urine){check(body.urine.pixels>10,`${key}: urine marker missing (${body.urine.pixels})`);check(fraction!==null&&fraction>=expect.from&&fraction<=expect.to,`${key}: urine at fraction ${fraction}`);}
    else check(body.urine.pixels<=4,`${key}: urine marker present while it should not be`);
    return r.samples[key];
  }
  async function orbit(){await page.mouse.move(1000,300);await page.mouse.down();await page.mouse.move(1110,360,{steps:12});await page.mouse.up();}
  page.on('pageerror',err);page.on('console',log);const original=page.viewportSize();
  try{
    await page.setViewportSize(touch?{width:375,height:812}:{width:1280,height:720});await visit();await page.locator('.micturition-pin[role=button]').waitFor();
    const canvas=await page.locator('canvas').elementHandle(),entry=(await pins())['膀胱'];r.idle=await layout();
    check(entry.target==='CANVAS','Entry covered by HTML');
    check(await page.locator('.micturition-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['膀胱 · 开始','膀胱颈','尿道外口'].join(),'Entry labels');
    await shot('01-entry');
    await page.evaluate(()=>{
      const o=window.micturitionEvidence={times:[],phases:[],voiding:[],internal:[],external:[],seeks:0,pointer:null};
      document.querySelector('canvas').addEventListener('pointerdown',e=>{o.pointer={type:e.pointerType,trusted:e.isTrusted,target:e.target.tagName,x:e.clientX,y:e.clientY};},{once:true});
      document.addEventListener('input',e=>{if(e.target.matches('.micturition-controls input'))o.seeks++;});
      const id=setInterval(()=>{const range=document.querySelector('.micturition-controls input'),f=document.querySelector('.micturition-inset');
        if(!range||!f||+range.value===o.times.at(-1))return;o.times.push(+range.value);
        if(+f.dataset.phase!==o.phases.at(-1))o.phases.push(+f.dataset.phase);
        if(f.dataset.voiding!==o.voiding.at(-1))o.voiding.push(f.dataset.voiding);
        const i=f.querySelector('[data-internal]')?.dataset.on,e=f.querySelector('[data-external]')?.dataset.on;
        if(i!==o.internal.at(-1))o.internal.push(i);if(e!==o.external.at(-1))o.external.push(e);
        if(+range.value===30)clearInterval(id);
      },20);
    });
    const start=Date.now();await tap(entry);await slider.waitFor({timeout:5000});
    const p=await pins();a=r.anchorNeck=p['膀胱颈'];b=r.anchorOpening=p['尿道外口'];
    const x0=Math.max(0,Math.min(a.x,b.x)-46),y0=Math.max(0,Math.min(a.y,b.y)-40),x1=Math.min(touch?375:1280,Math.max(a.x,b.x)+46),y1=Math.min(touch?812:720,Math.max(a.y,b.y)+40);
    roi=r.crop={x:Math.round(x0),y:Math.round(y0),width:Math.round(x1-x0),height:Math.round(y1-y0)};
    check(roi.width>80&&roi.height>80,'Voiding crop too small');
    await sample('rest',2,{phase:0,voiding:'0',internal:'0',external:'0',bxNull:true,urine:false,closedMin:120,title:'膀胱在储尿，两处括约肌都关着'},'02-rest');
    await sample('stretch',8,{phase:1,voiding:'0',internal:'0',external:'0',bxNull:true,urine:false,closedMin:120,title:'膀胱壁被牵张，信号送往骶髓'},'03-stretch');
    await sample('detrusor',14,{phase:2,voiding:'0',internal:'1',external:'0',bxNull:true,urine:false,title:'副交感传出使逼尿肌收缩'},'04-detrusor');
    const flow=await sample('flow',20,{phase:3,voiding:'1',internal:'1',external:'1',bxFrom:118,bxTo:175,urine:true,from:-.05,to:.75,title:'尿道外括约肌放松，尿液排出'},'05-flow');
    const opened=await sample('opened',22,{phase:3,voiding:'1',internal:'1',external:'1',bxFrom:140,bxTo:240,urine:true,from:.1,to:.95,title:'尿道外括约肌放松，尿液排出'},'06-opened');
    const end=await sample('end',30,{phase:4,voiding:'0',internal:'0',external:'0',bxNull:true,urine:false,urineMax:0,closedMin:120,title:'膀胱排空，两处括约肌重新关闭'},'07-ended');
    await page.waitForTimeout(180);const n=r.natural=await page.evaluate(()=>window.micturitionEvidence);r.elapsed=(Date.now()-start)/1000;r.pointer=n.pointer;
    check(n.pointer?.trusted&&n.pointer.target==='CANVAS'&&n.pointer.type===(touch?'touch':'mouse'),'No trusted canvas pointer');
    check(n.times[0]<=.2&&n.times.at(-1)===30&&n.times.length>150&&n.times.every((v,i)=>!i||v>n.times[i-1])&&!n.seeks,'Natural timeline incomplete');
    check(n.phases.join()==='0,1,2,3,4'&&n.voiding.join()==='0,1,0'&&n.internal.join()==='0,1,0'&&n.external.join()==='0,1,0','Natural sequence incomplete');
    check(n.times.at(-2)<30,'Timeline jumped to the end');
    check(flow.fraction<opened.fraction&&opened.fraction<=1.05,'Urine did not travel toward the urethral opening');
    check(await canvas.evaluate(el=>el===document.querySelector('canvas'))&&!await button('暂停').count()&&await button('重播').isVisible(),'Terminal stop failed');
    r.active=await layout();if(touch)for(const q of [r.idle,r.active])check(!q.overflow&&q.pins.every(bb=>bb.left>=0&&bb.right<=375&&bb.top>=0&&bb.bottom<q.panel.top),'Portrait clip: '+JSON.stringify(q));
    await press('重播');await waitAt(.3);r.replayAt=+await slider.inputValue();check(r.replayAt<2,'Replay did not restart');
    await press('阶段 4：外括约肌');check((await cut()).phase===3,'Stage 4 seek failed');await press('继续');await waitAt(19.5);await press('暂停');
    const paused=await cut(),frozen=await page.screenshot({clip:roi,scale:'css'});await page.waitForTimeout(1100);
    check(JSON.stringify(paused)===JSON.stringify(await cut())&&equal(frozen,await page.screenshot({clip:roi,scale:'css'})),'Passive drift while paused');r.pause={time:paused.t,ms:1100};
    if(touch){await page.setViewportSize({width:812,height:375});await page.waitForTimeout(300);const q=r.landscape=await layout();
      check(!q.overflow&&q.controls.bottom<=q.panel.bottom&&q.panel.bottom<=375&&(await cut()).t===paused.t,'Paused landscape clip');
      await page.setViewportSize({width:375,height:812});await page.waitForTimeout(300);}
    else{await orbit();await page.waitForTimeout(720);const q=(await pins())['膀胱颈'];check(Math.hypot(q.x-a.x,q.y-a.y)>3&&(await cut()).t===paused.t,'Paused orbit failed');}
    await press('继续');await waitAt(paused.t+.4);await press('阶段 1：储尿');check((await cut()).phase===0,'Backward stage failed');await press('阶段 5：排空');const last=(await cut());check(last.phase===4&&last.voiding==='0','Forward stage failed');await press('退出演示');await panel.waitFor({state:'hidden'});
    if(!touch){
      await page.getByRole('button',{name:'side view',exact:true}).click();await page.mouse.move(1150,88);await page.waitForTimeout(850);
      const side={x:410,y:10,width:510,height:550},before=await page.screenshot({clip:side,path:`${dir}/side-before.png`});
      await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:/^第十八课/}).click();
      await page.getByRole('button',{name:'点击膀胱开始播放'}).press('Enter');await slider.waitFor();await slider.press('End');await slider.press('Home');await slider.press('ArrowRight');
      check((await cut()).t===.1&&await button('继续').isVisible(),'Keyboard seek failed');await orbit();await press('退出演示');await panel.waitFor({state:'hidden'});await page.mouse.move(1150,88);await page.waitForTimeout(850);
      check(equal(before,await page.screenshot({clip:side,path:`${dir}/side-after.png`})),'Same-page view restoration failed');r.sideRestored=true;
      async function search(q,option){await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill(q);await page.getByRole('option',{name:option}).click();}
      await search('bladder',/^urinary bladder\s*1\s*piece$/i);await page.getByRole('button',{name:'学习生理过程：排尿反射与膀胱排空'}).click();await button('暂停').waitFor();await press('退出演示');await panel.waitFor({state:'hidden'});r.searchDetail=true;
      const courses=[['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联',-3,20],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示',2.5,10],['cori','右股外侧肌','乳酸循环原位演示',-3,6],['bile','胆囊','脂肪消化原位演示'],['cardiac-cycle','左心室腔','左心室心动周期原位演示'],['pupillary-reflex','右虹膜','瞳孔对光反射原位演示'],['tidal-breath','膈肌','平静呼吸原位演示'],['cortisol-feedback','右肾上腺','皮质醇负反馈原位演示'],['esophageal-wave','食管','食管蠕动原位演示'],['lens-accommodation','左晶状体','晶状体近物调节原位演示'],['calf-muscle-pump','左比目鱼肌','小腿肌泵原位演示'],['glottal-opening','左环杓后肌','声门外展原位演示'],['saltatory-conduction','左额神经','跳跃式传导原位演示'],['jejunal-glucose','近段空肠','空肠葡萄糖吸收原位演示'],['gastric-acid','胃','胃酸分泌原位演示']];
      for(const [id,organ,region,dx,dy] of courses){await visit(id);const pin=page.getByRole('button',{name:`点击${organ}开始播放`});await pin.waitFor();let point=null;
        if(dx===undefined)await pin.click();else{point=await pin.evaluate((n,[dx,dy])=>{const x=Math.round(parseFloat(n.style.left)+dx),y=Math.round(parseFloat(n.style.top)+dy);return{x,y,target:document.elementFromPoint(x,y)?.tagName};},[dx,dy]);check(point.target==='CANVAS',id+' entry covered');await tap(point);}
        const old=page.getByRole('region',{name:region});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();check(!await panel.count(),'Panel leaked into '+id);await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});r.regressions.push({id,organ,point});}
    }
    check(!r.errors.length,r.errors.join('\n'));return{...r,status:'passed'};
  }catch(e){await shot('failure');return{...r,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',err);page.off('console',log);if(original)await page.setViewportSize(original);}
}

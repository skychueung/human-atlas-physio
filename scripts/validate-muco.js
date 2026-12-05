// Local Playwright CLI run-code for the isolated preview. Save its raw result with record-lesson-run.mjs muco-lesson23.
async page => {
  const origin=await page.evaluate(()=>location.origin);
  if(!['http://127.0.0.1:4174','http://localhost:4174'].includes(origin))throw Error('Use the isolated preview');
  const touch=await page.evaluate(()=>navigator.maxTouchPoints>0 && /Android|Mobile|iPhone/i.test(navigator.userAgent));
  const mode=touch?'touch':'desktop',dir=`output/playwright/muco-lesson23/${mode}-${Date.now()}`;
  const r={mode,dir,errors:[],samples:{},regressions:[]};let band;
  const check=(v,message)=>{if(!v)throw Error(message);},equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const panel=page.getByRole('region',{name:'气管黏液纤毛清除原位演示'}),slider=panel.getByRole('slider');
  const button=name=>panel.getByRole('button',{name,exact:true}),press=name=>touch?button(name).tap():button(name).click();
  const tap=({x,y})=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const err=e=>r.errors.push(String(e)),log=m=>{if(m.type()==='error')err(m.text());};
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const waitAt=t=>page.waitForFunction(t=>+(document.querySelector('.muco-controls input')?.value??-1)>=t,t,{timeout:25000});
  const visit=async(view='mucociliary-clearance')=>{await page.goto(origin+'/?view='+view);await page.locator('canvas').waitFor();await page.locator('.loading').waitFor({state:'hidden',timeout:45000});};
  const pins=()=>page.locator('.muco-pin').evaluateAll(ns=>Object.fromEntries(ns.map(n=>{const x=Math.round(parseFloat(n.style.left)),y=Math.round(parseFloat(n.style.top));return[n.dataset.organ,{x,y,target:document.elementFromPoint(x,y)?.tagName}];})));
  const layout=()=>panel.evaluate(h=>{const box=n=>{const {left,right,top,bottom}=n.getBoundingClientRect();return{left,right,top,bottom};},c=h.querySelector('.stage-controls');return{viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,panel:box(h),controls:c&&box(c),pins:[...document.querySelectorAll('.muco-pin')].map(box)};});
  const cut=()=>panel.evaluate(h=>{const f=h.querySelector('figure.muco-inset'),pc=f.querySelector('rect[data-piece]');
    return{t:+h.querySelector('input').value,phase:+f.dataset.phase,landed:f.dataset.landed,layer:f.dataset.layer,piece:f.dataset.piece,
      dust:f.querySelectorAll('[data-dust]').length,pieceY:pc?+pc.getAttribute('y'):null,
      title:h.querySelector('h2').textContent,caption:f.querySelector('figcaption').textContent};});
  // Read the drawn overlay at fixed colours, in CSS-pixel counts, boxes and clusters.
  const overlay=(png,band)=>page.evaluate(async({data,vw,touch,band})=>{
    const im=await createImageBitmap(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/png'}));
    const w=im.width,h=im.height,dpr=w/vw,ctx=new OffscreenCanvas(w,h).getContext('2d');ctx.drawImage(im,0,0);
    const px=ctx.getImageData(0,0,w,h).data;im.close();
    const near=(o,rgb)=>Math.abs(px[o]-rgb[0])<=6&&Math.abs(px[o+1]-rgb[1])<=6&&Math.abs(px[o+2]-rgb[2])<=6;
    const X0=touch?0:Math.round(420*dpr),X1=w,Y1=touch?Math.round(440*dpr):h;
    const box=(test)=>{let n=0,x0=1e9,y0=1e9,x1=-1,y1=-1,sx=0,sy=0;
      for(let y=0;y<Y1;y++)for(let x=X0;x<X1;x++){const o=(y*w+x)*4;if(!test(o,x,y))continue;n++;sx+=x;sy+=y;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
      return n?{n:Math.round(n/(dpr*dpr)),x0:+(x0/dpr).toFixed(1),y0:+(y0/dpr).toFixed(1),x1:+(x1/dpr).toFixed(1),y1:+(y1/dpr).toFixed(1),
        cx:+(sx/n/dpr).toFixed(1),cy:+(sy/n/dpr).toFixed(1),w:+((x1-x0)/dpr).toFixed(1),h:+((y1-y0)/dpr).toFixed(1)}:null;};
    const piece=box(o=>near(o,[79,115,150]));
    // The panel is fixed; its band is taken once from the first sample, when the piece sits at its
    // lower end, and reused so later samples are measured over the same area.
    const fresh=band||(piece?{x0:piece.x0,x1:piece.x1,y0:+(piece.y1-(piece.y1-piece.y0)/0.26).toFixed(1),y1:piece.y1}:null);
    // Cilia are thin and antialiased, so they are read as green tint inside the panel band, not as an exact colour.
    let green=0,total=0;
    if(fresh)for(let y=Math.round(fresh.y0*dpr);y<=Math.round(fresh.y1*dpr);y++)for(let x=Math.round(fresh.x0*dpr);x<=Math.round(fresh.x1*dpr);x++){
      const o=(y*w+x)*4,rr=px[o],g=px[o+1],b=px[o+2];total++;if(g-rr>=10&&g-b>=2&&rr<=205)green++;}
    const inBand=(o,x,y)=>!!fresh&&x>=Math.round((fresh.x0-6)*dpr)&&x<=Math.round((fresh.x1+6)*dpr)&&y>=Math.round((fresh.y0-6)*dpr)&&y<=Math.round((fresh.y1+6)*dpr);
    const dust=box((o,x,y)=>near(o,[138,90,43])&&(!fresh||inBand(o,x,y)));
    let clusters=[];
    if(dust){const m=new Uint8Array(w*h);
      for(let y=0;y<Y1;y++)for(let x=X0;x<X1;x++){const o=(y*w+x)*4;if(near(o,[138,90,43])&&inBand(o,x,y))m[y*w+x]=1;}
      const seen=new Uint8Array(w*h);
      for(let i=0;i<w*h;i++){if(!m[i]||seen[i])continue;const st=[i];seen[i]=1;let n=0,sx=0,sy=0;
        while(st.length){const q=st.pop(),qx=q%w,qy=(q/w)|0;n++;sx+=qx;sy+=qy;
          for(const d of [-1,1,-w,w]){const p=q+d;if(p>=0&&p<w*h&&m[p]&&!seen[p]&&(d!==-1||qx>0)&&(d!==1||qx<w-1)){seen[p]=1;st.push(p);}}}
        if(n/(dpr*dpr)>=1.5)clusters.push({cx:+(sx/n/dpr).toFixed(1),cy:+(sy/n/dpr).toFixed(1)});}}
    return{piece,dust,clusters:clusters.sort((a,b)=>a.cy-b.cy),cilia:{green:Math.round(green/(dpr*dpr)),band:Math.round(total/(dpr*dpr))},band:fresh};
  },{data:png.toString('base64'),vw:touch?375:1280,touch,band});
  async function sample(key,t,expect,file){
    await waitAt(t);const section=await cut(),body=await overlay(await shot(file),band);
    r.samples[key]={section,body};if(!band&&body.band)band=r.band=body.band;
    check(section.phase===expect.phase,`${key}: phase ${section.phase}`);
    check(section.title===expect.title,`${key}: heading ${section.title}`);
    check(section.caption===expect.caption,`${key}: caption ${section.caption}`);
    check(section.landed===String(expect.landed),`${key}: landed ${section.landed}`);
    check(section.dust===expect.dust,`${key}: inset dust ${section.dust}`);
    check(section.layer===String(expect.layer),`${key}: layer ${section.layer}`);
    check(body.cilia.green>(touch?450:900),`${key}: cilia carpet missing (${body.cilia.green})`);
    if(expect.piece){check(body.piece,`${key}: mucus piece missing`);}
    else check(!body.piece,`${key}: mucus piece still drawn`);
    if(expect.landed&&expect.layer){check(body.dust&&body.dust.n>0,`${key}: dust missing on the mucus`);}
    else check(!body.dust,`${key}: dust still drawn (${body.dust?.n})`);
    return r.samples[key];
  }
  async function orbit(){await page.mouse.move(1000,300);await page.mouse.down();await page.mouse.move(1110,360,{steps:12});await page.mouse.up();}
  page.on('pageerror',err);page.on('console',log);const original=page.viewportSize();
  try{
    await page.setViewportSize(touch?{width:375,height:812}:{width:1280,height:720});await visit();await page.locator('.muco-pin[role=button]').waitFor();
    const canvas=await page.locator('canvas').elementHandle(),entry=(await pins())['气管'];r.idle=await layout();
    check(entry.target==='CANVAS','Entry covered by HTML');
    check(await page.locator('.muco-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['气管 · 开始','纤毛上皮','喉'].join(),'Entry labels');
    await shot('01-entry');
    await page.evaluate(()=>{
      const o=window.mucoEvidence={times:[],phases:[],landed:[],layer:[],dust:[],seeks:0,pointer:null};
      document.querySelector('canvas').addEventListener('pointerdown',e=>{o.pointer={type:e.pointerType,trusted:e.isTrusted,target:e.target.tagName,x:e.clientX,y:e.clientY};},{once:true});
      document.addEventListener('input',e=>{if(e.target.matches('.muco-controls input'))o.seeks++;});
      const id=setInterval(()=>{const range=document.querySelector('.muco-controls input'),f=document.querySelector('.muco-inset');
        if(!range||!f||+range.value===o.times.at(-1))return;o.times.push(+range.value);
        if(+f.dataset.phase!==o.phases.at(-1))o.phases.push(+f.dataset.phase);
        if(f.dataset.landed!==o.landed.at(-1))o.landed.push(f.dataset.landed);
        if(f.dataset.layer!==o.layer.at(-1))o.layer.push(f.dataset.layer);
        const d=f.querySelectorAll('[data-dust]').length;if(d!==o.dust.at(-1))o.dust.push(d);
        if(+range.value===30)clearInterval(id);
      },20);
    });
    const start=Date.now();await tap(entry);await slider.waitFor({timeout:5000});
    await waitAt(.4);
    check(await page.locator('.muco-pin').evaluateAll(ns=>ns.map(n=>n.textContent).join())===['气管','纤毛上皮','喉'].join(),'Labels after start');
    const rest=await sample('rest',2,{phase:0,landed:0,dust:0,layer:1,piece:true,title:'气管内面覆着黏液，纤毛在下面摆动',caption:'气管内面覆着黏液，纤毛在下面摆动'},'02-rest');
    const restBand=band;
    const land=await sample('land',8.8,{phase:1,landed:5,dust:5,layer:1,piece:true,title:'吸入的灰尘落到黏液上被粘住',caption:'灰尘落到黏液上被粘住'},'03-land');
    const sway=await sample('sway',14,{phase:2,landed:6,dust:6,layer:1,piece:true,title:'纤毛协调摆动，推动黏液层',caption:'纤毛协调摆动，推动黏液层'},'04-sway');
    const lift=await sample('lift',21,{phase:3,landed:6,dust:6,layer:1,piece:true,title:'黏液片连同灰尘向喉部上移',caption:'黏液片连同灰尘向喉部上移'},'05-lift');
    const near=await sample('near',27,{phase:4,landed:6,dust:6,layer:1,piece:true,title:'黏液片到达喉部，被咽下',caption:'黏液片到达喉部，随吞咽被咽下'},'06-near');
    const end=await sample('end',30,{phase:4,landed:6,dust:0,layer:0,piece:false,title:'黏液片已咽下，气管表面重新变干净',caption:'黏液片已咽下，气管表面重新变干净'},'07-ended');
    await page.waitForTimeout(180);const n=r.natural=await page.evaluate(()=>window.mucoEvidence);r.elapsed=(Date.now()-start)/1000;r.pointer=n.pointer;
    check(n.pointer?.trusted&&n.pointer.target==='CANVAS'&&n.pointer.type===(touch?'touch':'mouse'),'No trusted canvas pointer');
    check(n.times[0]<=.2&&n.times.at(-1)===30&&n.times.length>150&&n.times.every((v,i)=>!i||v>n.times[i-1])&&!n.seeks,'Natural timeline incomplete');
    check(n.phases.join()==='0,1,2,3,4','Natural phases incomplete: '+n.phases.join());
    check(n.landed[0]==='0'&&n.landed.at(-1)==='6'&&n.landed.every((v,i)=>!i||+v>=+n.landed[i-1]),'Landed sequence: '+n.landed.join());
    check(n.layer.join()==='1,0','Layer sequence: '+n.layer.join());
    check(n.dust[0]===0&&n.dust.includes(6)&&n.dust.at(-1)===0,'Dust sequence: '+n.dust.join());
    check(n.times.at(-2)<30,'Timeline jumped to the end');
    // Direction: the piece and its trapped dust climb from the lower trachea toward the larynx.
    const rise=(a,b)=>a&&b?a.y0-b.y0:NaN;
    const totalRise=rise(rest.body.piece,near.body.piece),midRise=rise(sway.body.piece,lift.body.piece),topRise=rise(lift.body.piece,near.body.piece);
    check(totalRise>(touch?110:200),`Piece does not climb (${totalRise})`);
    check(midRise>(touch?25:40)&&topRise>(touch?15:25),`Piece stalls (${midRise}, ${topRise})`);
    check(Math.abs(near.body.piece.y0-restBand.y0)<(touch?24:20),'Piece does not reach the larynx end');
    check(Math.abs(near.body.piece.h-rest.body.piece.h)<(touch?7:7)&&Math.abs(near.body.piece.w-rest.body.piece.w)<5,'Piece changes size while climbing');
    check(Math.abs(rest.body.piece.y1-restBand.y1)<=3,'Piece does not start at the lower end');
    check(land.body.dust.cy-lift.body.dust.cy>(touch?40:80)&&lift.body.dust.cy-near.body.dust.cy>(touch?30:50),'Dust does not climb with the piece');
    check(near.body.dust.y0<restBand.y0+(touch?30:34),'Dust does not reach the larynx end');
    if(!touch)check(lift.body.clusters.length===6&&near.body.clusters.length===6,'Inhaled dust is not six separate grains');
    check(end.body.cilia.green>rest.body.cilia.green*1.2,'Cilia carpet does not show once the piece is gone');
    check(await canvas.evaluate(el=>el===document.querySelector('canvas'))&&!await button('暂停').count()&&await button('重播').isVisible(),'Terminal stop failed');
    r.active=await layout();if(touch)for(const q of [r.idle,r.active])check(!q.overflow&&q.pins.every(bb=>bb.left>=0&&bb.right<=375&&bb.top>=0&&bb.bottom<q.panel.top),'Portrait clip: '+JSON.stringify(q));
    await press('重播');await waitAt(.3);r.replayAt=+await slider.inputValue();check(r.replayAt<2,'Replay did not restart');
    await press('阶段 3：摆动');check((await cut()).phase===2,'Stage 3 seek failed');await press('继续');await waitAt(19.5);await press('暂停');
    const paused=await cut(),clip={x:Math.max(0,Math.round(band.x0-60)),y:Math.max(0,Math.round(band.y0-30)),width:Math.round(band.x1-band.x0+120),height:Math.round(band.y1-band.y0+60)};
    const frozen=await page.screenshot({clip,scale:'css'});await page.waitForTimeout(1100);
    check(JSON.stringify(paused)===JSON.stringify(await cut())&&equal(frozen,await page.screenshot({clip,scale:'css'})),'Passive drift while paused');r.pause={time:paused.t,ms:1100};
    if(touch){await page.setViewportSize({width:812,height:375});await page.waitForTimeout(300);const q=r.landscape=await layout();
      check(!q.overflow&&q.controls.bottom<=q.panel.bottom&&q.panel.bottom<=375&&(await cut()).t===paused.t,'Paused landscape clip');
      await page.setViewportSize({width:375,height:812});await page.waitForTimeout(300);}
    else{await orbit();await page.waitForTimeout(720);const q=(await pins())['气管'];check(Math.hypot(q.x-entry.x,q.y-entry.y)>3&&(await cut()).t===paused.t,'Paused orbit failed');}
    await press('继续');await waitAt(paused.t+.4);await press('阶段 1：定位');check((await cut()).phase===0,'Backward stage failed');await press('阶段 5：咽下');const last=(await cut());check(last.phase===4&&+last.piece>.5,'Forward stage failed');await press('退出演示');await panel.waitFor({state:'hidden'});
    if(!touch){
      await page.getByRole('button',{name:'side view',exact:true}).click();await page.mouse.move(1150,88);await page.waitForTimeout(850);
      const side={x:410,y:10,width:510,height:550},before=await page.screenshot({clip:side,path:`${dir}/side-before.png`});
      await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:/^第二十三课/}).click();
      await page.getByRole('button',{name:'点击气管开始播放'}).press('Enter');await slider.waitFor();await slider.press('End');await slider.press('Home');await slider.press('ArrowRight');
      check((await cut()).t===.1&&await button('继续').isVisible(),'Keyboard seek failed');await orbit();await press('退出演示');await panel.waitFor({state:'hidden'});await page.mouse.move(1150,88);await page.waitForTimeout(850);
      check(equal(before,await page.screenshot({clip:side,path:`${dir}/side-after.png`})),'Same-page view restoration failed');r.sideRestored=true;
      async function search(q,option){await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill(q);await page.getByRole('option',{name:option}).click();}
      await search('trachea',/^trachea\s*1\s*piece$/i);await page.getByRole('button',{name:'学习生理过程：气管黏液纤毛清除'}).click();await button('暂停').waitFor();await press('退出演示');await panel.waitFor({state:'hidden'});r.searchDetail=true;
      const courses=[['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联',-3,20],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示',2.5,10],['cori','右股外侧肌','乳酸循环原位演示',-3,6],['bile','胆囊','脂肪消化原位演示'],['cardiac-cycle','左心室腔','左心室心动周期原位演示'],['pupillary-reflex','右虹膜','瞳孔对光反射原位演示'],['tidal-breath','膈肌','平静呼吸原位演示'],['cortisol-feedback','右肾上腺','皮质醇负反馈原位演示'],['esophageal-wave','食管','食管蠕动原位演示'],['lens-accommodation','左晶状体','晶状体近物调节原位演示'],['calf-muscle-pump','左比目鱼肌','小腿肌泵原位演示'],['glottal-opening','左环杓后肌','声门外展原位演示'],['saltatory-conduction','左额神经','跳跃式传导原位演示'],['jejunal-glucose','近段空肠','空肠葡萄糖吸收原位演示'],['gastric-acid','胃','胃酸分泌原位演示'],['micturition','膀胱','排尿反射原位演示'],['spleen-filter','脾','脾脏滤血原位演示'],['hemostasis','左肱动脉','止血三联反应原位演示'],['ureteral-peristalsis','输尿管','输尿管蠕动原位演示'],['thymus-selection','胸腺','胸腺筛选原位演示']];
      for(const [id,organ,region,dx,dy] of courses){await visit(id);const pin=page.getByRole('button',{name:`点击${organ}开始播放`});await pin.waitFor();let point=null;
        if(dx===undefined)await pin.click();else{point=await pin.evaluate((n,[dx,dy])=>{const x=Math.round(parseFloat(n.style.left)+dx),y=Math.round(parseFloat(n.style.top)+dy);return{x,y,target:document.elementFromPoint(x,y)?.tagName};},[dx,dy]);check(point.target==='CANVAS',id+' entry covered');await tap(point);}
        const old=page.getByRole('region',{name:region});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();check(!await panel.count(),'Panel leaked into '+id);await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});r.regressions.push({id,organ,point});}
    }
    check(!r.errors.length,r.errors.join('\n'));return{...r,status:'passed'};
  }catch(e){await shot('failure');return{...r,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',err);page.off('console',log);if(original)await page.setViewportSize(original);}
}

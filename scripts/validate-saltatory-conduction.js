// Local Playwright CLI run-code for the isolated preview. Save its raw result with record-lesson-run.mjs saltatory-conduction-lesson15.
async page => {
  const origin=await page.evaluate(()=>location.origin);
  if(!['http://127.0.0.1:4174','http://localhost:4174'].includes(origin))throw Error('Use the isolated preview');
  const touch=await page.evaluate(()=>navigator.maxTouchPoints>0 && /Android|Mobile|iPhone/i.test(navigator.userAgent));
  const mode=touch?'touch':'desktop',dir=`output/playwright/saltatory-conduction-lesson15/${mode}-${Date.now()}`;
  const r={mode,dir,errors:[],samples:{},regressions:[]};
  const check=(v,message)=>{if(!v)throw Error(message);},equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const panel=page.getByRole('region',{name:'跳跃式传导原位演示'}),slider=panel.getByRole('slider');
  const button=name=>panel.getByRole('button',{name,exact:true}),press=name=>touch?button(name).tap():button(name).click();
  const tap=({x,y})=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const err=e=>r.errors.push(String(e)),log=m=>{if(m.type()==='error')err(m.text());};
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const waitAt=t=>page.waitForFunction(t=>+(document.querySelector('.saltatory-controls input')?.value??-1)>=t,t,{timeout:18000});
  const visit=async(view='saltatory-conduction')=>{await page.goto(origin+'/?view='+view);await page.locator('canvas').waitFor();await page.locator('.loading').waitFor({state:'hidden',timeout:45000});};
  const pins=()=>page.locator('.saltatory-pin').evaluateAll(ns=>Object.fromEntries(ns.map(n=>{const x=Math.round(parseFloat(n.style.left)),y=Math.round(parseFloat(n.style.top));return[n.dataset.organ,{x,y,target:document.elementFromPoint(x,y)?.tagName}];})));
  const layout=()=>panel.evaluate(h=>{const box=n=>{const {left,right,top,bottom}=n.getBoundingClientRect();return{left,right,top,bottom};},c=h.querySelector('.stage-controls');return{viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,panel:box(h),controls:c&&box(c),pins:[...document.querySelectorAll('.saltatory-pin')].map(box)};});
  const cut=()=>panel.evaluate(h=>{const f=h.querySelector('figure');return{t:+h.querySelector('input').value,phase:+f.dataset.phase,title:h.querySelector('h2').textContent,
    states:[...f.querySelectorAll('[data-node]')].map(n=>n.dataset.state),sodium:[...f.querySelectorAll('[data-sodium]')].map(n=>n.dataset.sodium),
    bands:[...f.querySelectorAll('[data-interval]')].map(n=>({length:n.x2.baseVal.value-n.x1.baseVal.value,opacity:+n.getAttribute('opacity')}))};});
  // Read glyphs at fixed pixel coordinates on the original WebGL anatomy, excluding the SVG.
  // The maximum projected position of the blue stroke gives its visible forward extent.
  const anatomy=(png,sites,roi)=>page.evaluate(async({data,sites,roi})=>{
    const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0)),im=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
    const {x,y,width:w,height:h}=roi,ctx=new OffscreenCanvas(w,h).getContext('2d');ctx.drawImage(im,x,y,w,h,0,0,w,h);im.close();
    const px=ctx.getImageData(0,0,w,h).data;
    const is=(offset,rgb)=>rgb.every((v,k)=>Math.abs(px[offset+k]-v)<=7);
    const glyphs=sites.map(p=>{const counts={active:0,bar:0,paper:0};
      for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const at=4*((p.y-y+j)*w+p.x-x+i);
        if(is(at,[158,64,19]))counts.active++;if(is(at,[48,78,72]))counts.bar++;if(is(at,[255,253,245]))counts.paper++;}
      return{...counts,state:counts.active>=7?'active':counts.bar>=4?'recovering':counts.paper>=9?'rest':'unknown'};
    });
    const bands=[0,1].map(j=>{const a=sites[j],b=sites[j+1],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);let count=0,front=0;
      for(let k=0;k<w*h;k++){if(!is(k*4,[0,98,147]))continue;const vx=x+k%w-a.x,vy=y+Math.floor(k/w)-a.y,t=(vx*dx+vy*dy)/(len*len);
        if(t*len<7||(1-t)*len<7||Math.abs(vx*dy-vy*dx)/len>7)continue;count++;front=Math.max(front,t);}
      return{pixels:count,front};});return{glyphs,bands};
  },{data:png.toString('base64'),sites,roi});
  async function orbit(){await page.mouse.move(1000,348);await page.mouse.down();await page.mouse.move(1110,412,{steps:12});await page.mouse.up();}
  page.on('pageerror',err);page.on('console',log);const original=page.viewportSize();
  try{
    await page.setViewportSize(touch?{width:375,height:812}:{width:1280,height:720});await visit();await page.locator('.saltatory-pin[role=button]').waitFor();
    const canvas=await page.locator('canvas').elementHandle(),entry=(await pins())['左额神经'];r.idle=await layout();
    check(entry.target==='CANVAS','Entry covered by HTML');await shot('01-entry');
    await page.evaluate(()=>{
      const o=window.saltatoryEvidence={times:[],phases:[],active:[],seeks:0,pointer:null};
      document.querySelector('canvas').addEventListener('pointerdown',e=>{o.pointer={type:e.pointerType,trusted:e.isTrusted,target:e.target.tagName,x:e.clientX,y:e.clientY};},{once:true});
      document.addEventListener('input',e=>{if(e.target.matches('.saltatory-controls input'))o.seeks++;});
      const id=setInterval(()=>{const range=document.querySelector('.saltatory-controls input'),f=document.querySelector('.saltatory-inset');
        if(!range||!f||+range.value===o.times.at(-1))return;o.times.push(+range.value);if(+f.dataset.phase!==o.phases.at(-1))o.phases.push(+f.dataset.phase);
        const firing=f.querySelector('[data-sodium]')?.dataset.sodium;if(firing&&firing!==o.active.at(-1))o.active.push(firing);if(+range.value===28)clearInterval(id);
      },20);
    });
    const start=Date.now();await tap(entry);await slider.waitFor({timeout:5000});const p=await pins(),sites=r.sites=[p['额部侧'],p['左额神经'],p['眶深侧']];
    const [a,b,c]=sites,roi=r.crop={x:a.x-10,y:a.y-11,width:c.x-a.x+21,height:c.y-a.y+23};
    async function sample(key,t,expected,file){await waitAt(t);const section=await cut(),body=await anatomy(await shot(file),sites,roi);r.samples[key]={section,body};
      check(section.states.join()===expected.join() && body.glyphs.map(n=>n.state).join()===expected.join(),`${key} states ${JSON.stringify({section,body})}`);
      check(section.sodium.join()===expected.flatMap((s,i)=>s==='active'?['ABC'[i]]:[]).join(),'Na influx at the wrong node');return r.samples[key];}
    const R='rest',F='active',H='recovering';
    const rest=await sample('rest',2,[R,R,R],'02-rest');await sample('fireA',5.3,[F,R,R],'03-fire-A');
    const ab1=await sample('earlyAB',7.4,[H,R,R],'04-local-AB-early'),ab2=await sample('lateAB',10.2,[H,R,R],'05-local-AB-late');
    await sample('fireB',11.7,[H,F,R],'06-fire-B');
    const bc1=await sample('earlyBC',14.6,[R,H,R],'07-local-BC-early'),bc2=await sample('lateBC',17.2,[R,H,R],'08-local-BC-late');
    await sample('fireC',18.8,[R,H,F],'09-fire-C');await sample('return',23.6,[R,R,H],'10-recovery');
    const end=await sample('end',28,[R,R,R],'11-restored');await page.waitForTimeout(180);const n=r.natural=await page.evaluate(()=>window.saltatoryEvidence);r.elapsed=(Date.now()-start)/1000;r.pointer=n.pointer;
    check(n.pointer?.trusted && n.pointer.target==='CANVAS' && n.pointer.type===(touch?'touch':'mouse'),'No trusted canvas pointer');
    check(n.times[0]<=.2&&n.times.at(-1)===28&&n.times.length>150&&n.times.every((v,i)=>!i||v>n.times[i-1])&&!n.seeks&&n.phases.join()==='0,1,2,3,4'&&n.active.join()==='A,B,C'&&r.elapsed>=27.8,'Natural sequence incomplete');
    check(await canvas.evaluate(el=>el===document.querySelector('canvas')) && end.section.title==='信号已传至眶深侧，本段恢复静息' && !await button('暂停').count() && await button('重播').isVisible(),'Terminal stop failed');
    for(const [i,early,late] of [[0,ab1,ab2],[1,bc1,bc2]]){const x=early.body.bands[i],y=late.body.bands[i];
      check(x.pixels>=8&&x.front>.18&&x.front<.65&&y.front>.70&&y.front>x.front+.22&&y.pixels>x.pixels+5,'Original current did not extend on interval '+i+': '+JSON.stringify([x,y]));
      check(!early.body.bands[1-i].pixels&&!late.body.bands[1-i].pixels&&late.section.bands[i].length>early.section.bands[i].length,'Unexpected second leading interval');}
    check([rest,end].every(s=>s.body.bands.every(v=>v.pixels===0)),'Current persists outside the passing signal');
    r.active=await layout();if(touch)for(const q of [r.idle,r.active])check(!q.overflow && q.pins.every(b=>b.left>=0&&b.right<=375&&b.top>=0&&b.bottom<q.panel.top) && (!q.controls||q.controls.bottom<=q.panel.bottom) && q.panel.bottom<=812,'Portrait clip: '+JSON.stringify(q));
    await press('重播');await waitAt(.3);r.replayAt=+await slider.inputValue();check(r.replayAt<2,'Replay did not restart');
    await press('阶段 2：A 兴奋');await press('继续');await waitAt(8.7);await press('暂停');const paused=await cut(),frozen=await page.screenshot({clip:roi,scale:'css'});await page.waitForTimeout(1100);
    check(JSON.stringify(paused)===JSON.stringify(await cut())&&equal(frozen,await page.screenshot({clip:roi,scale:'css'})),'Passive current drift while paused');r.pause={time:paused.t,ms:1100};
    if(touch){await page.setViewportSize({width:812,height:375});await page.waitForTimeout(250);const q=r.landscape=await layout();check(!q.overflow&&q.controls.bottom<=q.panel.bottom&&q.panel.bottom<=375&&(await cut()).t===paused.t,'Paused landscape clip');await page.setViewportSize({width:375,height:812});await page.waitForTimeout(250);}
    else{await orbit();await page.waitForTimeout(720);const q=(await pins())['额部侧'];check(Math.hypot(q.x-a.x,q.y-a.y)>3&&(await cut()).t===paused.t,'Paused orbit failed');}
    await press('继续');await waitAt(paused.t+.4);await press('阶段 1：定位');check((await cut()).phase===0,'Backward stage failed');await press('阶段 4：C 再生');check((await cut()).sodium.join()==='C','Forward stage failed');await press('退出演示');await panel.waitFor({state:'hidden'});
    if(!touch){
      await page.getByRole('button',{name:'side view',exact:true}).click();await page.mouse.move(1150,88);await page.waitForTimeout(850);
      const side={x:410,y:10,width:510,height:550},before=await page.screenshot({clip:side,path:`${dir}/side-before.png`});
      await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:/^第十五课/}).click();await page.getByRole('button',{name:'点击左额神经开始播放'}).press('Enter');await slider.press('End');await slider.press('Home');await slider.press('ArrowRight');
      check((await cut()).t===.1&&await button('继续').isVisible(),'Keyboard seek failed');await orbit();await press('退出演示');await panel.waitFor({state:'hidden'});await page.mouse.move(1150,88);await page.waitForTimeout(850);check(equal(before,await page.screenshot({clip:side,path:`${dir}/side-after.png`})),'Same-page view restoration failed');r.sideRestored=true;
      async function search(q,option){await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill(q);await page.getByRole('option',{name:option}).click();}
      await search('额神经',/^frontal nerve\s+2 pieces$/i);await page.getByRole('button',{name:'学习生理过程：有髓纤维的跳跃式传导'}).click();await button('暂停').waitFor();await press('退出演示');await panel.waitFor({state:'hidden'});r.searchDetail=true;
      await search('左额神经',/^left frontal nerve\s+1 piece$/i);await page.getByRole('button',{name:'Isolate structure'}).click();await page.getByRole('button',{name:'Show surrounding anatomy'}).waitFor();await page.waitForTimeout(450);const atlasHit={x:584,y:334};
      check(await page.evaluate(p=>document.elementFromPoint(p.x,p.y)?.tagName,atlasHit)==='CANVAS','Isolated nerve covered');await tap(atlasHit);await button('暂停').waitFor({timeout:4500});await press('退出演示');await panel.waitFor({state:'hidden'});r.atlasHit=atlasHit;
      const courses=[['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联',-3,20],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示',2.5,10],['cori','右股外侧肌','乳酸循环原位演示',-3,6],['bile','胆囊','脂肪消化原位演示'],['cardiac-cycle','左心室腔','左心室心动周期原位演示'],['pupillary-reflex','右虹膜','瞳孔对光反射原位演示',0,0],['tidal-breath','膈肌','平静呼吸原位演示',0,0],['cortisol-feedback','右肾上腺','皮质醇负反馈原位演示',0,0],['esophageal-wave','食管','食管蠕动原位演示',0,0],['lens-accommodation','左晶状体','晶状体近物调节原位演示',0,0],['calf-muscle-pump','左比目鱼肌','小腿肌泵原位演示',0,0],['glottal-opening','左环杓后肌','声门外展原位演示',0,0]];
      for(const [id,organ,region,dx,dy] of courses){await visit(id);const pin=page.getByRole('button',{name:`点击${organ}开始播放`});await pin.waitFor();let point=null;
        if(dx===undefined)await pin.click();else{point=await pin.evaluate((n,[dx,dy])=>{const x=Math.round(parseFloat(n.style.left)+dx),y=Math.round(parseFloat(n.style.top)+dy);return{x,y,target:document.elementFromPoint(x,y)?.tagName};},[dx,dy]);check(point.target==='CANVAS',id+' entry covered');await tap(point);}
        const old=page.getByRole('region',{name:region});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();check(!await panel.count(),'Panel leaked into '+id);await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});r.regressions.push({id,organ,point});}
    }
    check(!r.errors.length,r.errors.join('\n'));return{...r,status:'passed'};
  }catch(e){await shot('failure');return{...r,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',err);page.off('console',log);if(original)await page.setViewportSize(original);}
}

// Run with the local Playwright CLI on port 4174. Pipe its --raw result to
// record-lesson-run.mjs glottal-opening-lesson14 to retain failures as well as passes.
async page => {
  const origin=await page.evaluate(()=>location.origin);
  if (!['http://127.0.0.1:4174','http://localhost:4174'].includes(origin)) throw Error('Use the isolated preview');
  const touch=await page.evaluate(()=>navigator.maxTouchPoints>0 && /Mobile|Android|iPhone/i.test(navigator.userAgent));
  const mode=touch?'touch':'desktop', dir=`output/playwright/glottal-opening-lesson14/${mode}-${Date.now()}`;
  const report={dir,mode,errors:[],samples:{},regressions:[]};
  const check=(value,message)=>{if(!value)throw Error(message);};
  const same=(a,b)=>a.length===b.length && a.every((v,i)=>v===b[i]);
  const hud=page.getByRole('region',{name:'声门外展原位演示'}), slider=hud.getByRole('slider');
  const button=name=>hud.getByRole('button',{name,exact:true});
  const press=name=>touch?button(name).tap():button(name).click();
  const tap=({x,y})=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const waitAt=t=>page.waitForFunction(t=>+(document.querySelector('.glottal-controls input')?.value??-1)>=t,t,{timeout:20000});
  const shot=name=>page.screenshot({path:`${dir}/${name}.png`,scale:'css'});
  const error=e=>report.errors.push(String(e)), log=m=>{if(m.type()==='error')error(m.text());};
  const visit=async(view='glottal-opening')=>{
    await page.goto(origin+'/?view='+view);await page.locator('canvas').waitFor();
    await page.locator('.loading').waitFor({state:'hidden',timeout:45000});
  };
  const pins=()=>page.locator('.glottal-pin').evaluateAll(nodes=>Object.fromEntries(nodes.map(n=>{
    const x=Math.round(parseFloat(n.style.left)),y=Math.round(parseFloat(n.style.top));
    return [n.dataset.organ,{x,y,target:document.elementFromPoint(x,y)?.tagName}];
  })));
  const layout=()=>hud.evaluate(h=>{
    const box=n=>{const {left,right,top,bottom}=n.getBoundingClientRect();return{left,right,top,bottom};};
    const controls=h.querySelector('.stage-controls');return{viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,
      panel:box(h),controls:controls&&box(controls),pins:[...document.querySelectorAll('.glottal-pin')].map(box)};
  });
  const section=()=>hud.evaluate(h=>{
    const fig=h.querySelector('figure'), ends=[...fig.querySelectorAll('[data-side]')].map(g=>({side:g.dataset.side,
      front:[g.querySelector('rect').x.baseVal.value,g.querySelector('rect').y.baseVal.value],
      back:[g.querySelector('circle').cx.baseVal.value,g.querySelector('circle').cy.baseVal.value]}));
    const air=fig.querySelector('[data-air]');return{time:+h.querySelector('input').value,phase:+fig.dataset.phase,
      title:h.querySelector('h2').textContent,ends,airY:air?.transform.baseVal.getItem(0).matrix.f??null};
  });
  // Measure the PNG, independently of the lesson clock, SVG, or Three.js objects. Components
  // identify four anatomical endpoints. A fixed horizontal scan crosses both ligament surfaces.
  const anatomy=(png,roi,scan)=>page.evaluate(async({encoded,roi,scan})=>{
    const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
    const im=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
    const {width:w,height:h}=roi, ctx=new OffscreenCanvas(w,h).getContext('2d');
    ctx.drawImage(im,roi.x,roi.y,w,h,0,0,w,h);im.close();const data=ctx.getImageData(0,0,w,h).data;
    function components(rgb){
      const mask=new Uint8Array(w*h),found=[];
      for(let i=0;i<mask.length;i++)mask[i]=rgb.every((v,k)=>Math.abs(data[i*4+k]-v)<=5)?1:0;
      for(let i=0;i<mask.length;i++){
        if(!mask[i])continue;
        const stack=[i];mask[i]=0;let sx=0,sy=0,count=0;
        while(stack.length){const j=stack.pop(),x=j%w,y=Math.floor(j/w);sx+=x;sy+=y;count++;
          for(const k of [x>0?j-1:-1,x<w-1?j+1:-1,y>0?j-w:-1,y<h-1?j+w:-1])if(k>=0&&mask[k]){mask[k]=0;stack.push(k);}
        }
        if(count>=6)found.push({x:roi.x+sx/count,y:roi.y+sy/count,pixels:count});
      }
      return found.sort((a,b)=>a.x-b.x);
    }
    // Look outward from the clear central strip. Use the same row and window for every frame.
    // Requiring adjacent warm, light pixels rejects noise; the central strip excludes the air glyph.
    const bounds=[];
    for(const sign of [-1,1]){
      let count=0,first=null;
      for(let d=scan.inner;d<=scan.outer;d++){
        const x=scan.x+sign*d,j=4*((scan.y-roi.y)*w+x-roi.x),[r,g,b]=data.subarray(j,j+3);
        if(r>=231 && g>=224 && b>=204 && r-g>=2 && g-b>=4){
          if(count===0)first=x;
          if(++count===2){bounds.push(first);break;}
        }else count=0;
      }
    }
    const [left,right]=bounds;
    return {front:components([38,61,56]),back:components([0,98,147]),air:components([163,72,18]),
      tissueGap:{y:scan.y,left,right,width:bounds.length===2?right-left-1:null}};
  },{encoded:png.toString('base64'),roi,scan});
  async function orbit(){
    await page.mouse.move(1020,347);await page.mouse.down();
    await page.mouse.move(1130,411,{steps:12});await page.mouse.up();
  }
  const original=page.viewportSize();page.on('pageerror',error);page.on('console',log);
  try {
    await page.setViewportSize(touch?{width:375,height:812}:{width:1280,height:720});
    await visit();await page.locator('.glottal-pin[role=button]').waitFor();
    const canvas=await page.locator('canvas').elementHandle(),p=report.pins=await pins();
    const front=p['前端附着'], back=p['声韧带后端'],span=back.y-front.y;
    check(span>50,'Unresolved front/back landmarks');report.idle=await layout();
    const entry=touch?{x:241,y:328}:p['左环杓后肌']; // Right and left persistent muscle anchors respectively.
    check(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.tagName,entry)==='CANVAS','Muscle entry covered');
    const width=touch?375:1280, x=Math.max(0,Math.floor(front.x-span*1.15)), y=front.y-13;
    const roi=report.crop={x,y,width:Math.min(width-x,Math.ceil(span*2.3)),height:Math.ceil(back.y-y+20)};
    const scan=report.scan={x:Math.round(front.x-.052*span),y:Math.round(front.y+.62*span),inner:Math.round(span*.10),outer:Math.round(span*.80)};
    await shot('01-entry');
    await page.evaluate(()=>{
      const observation=window.glottalObservation={times:[],phases:[],seeks:0,pointer:null};
      document.querySelector('canvas').addEventListener('pointerdown',e=>{observation.pointer={type:e.pointerType,trusted:e.isTrusted,x:e.clientX,y:e.clientY,target:e.target.tagName};},{once:true});
      document.addEventListener('input',e=>{if(e.target.matches('.glottal-controls input'))observation.seeks++;});
      const interval=setInterval(()=>{const range=document.querySelector('.glottal-controls input'),fig=document.querySelector('.glottal-inset');
        if(!range||!fig||+range.value===observation.times.at(-1))return;
        observation.times.push(+range.value);if(+fig.dataset.phase!==observation.phases.at(-1))observation.phases.push(+fig.dataset.phase);
        if(+range.value===28)clearInterval(interval);
      },20);
    });
    const start=Date.now();await tap(entry);await slider.waitFor({timeout:5000});
    async function sample(key,time,phase,file){
      await waitAt(time);const sec=await section(),body=await anatomy(await shot(file),roi,scan);
      const sample=report.samples[key]={section:sec,body};check(sec.phase===phase,'Missed '+key);return sample;
    }
    const rest=await sample('rest',2,0,'02-rest');
    await sample('traction',7.2,1,'03-traction');
    const opening=await sample('opening',12.1,2,'04-opening');
    const early=await sample('earlyAir',15.9,3,'05-air-above'),late=await sample('lateAir',19.7,3,'06-air-below');
    const closing=await sample('return',24.5,4,'07-return'),end=await sample('end',28,4,'08-restored');
    await page.waitForTimeout(180);report.elapsed=(Date.now()-start)/1000;const natural=report.natural=await page.evaluate(()=>window.glottalObservation);
    report.pointer=natural.pointer;
    check(natural.pointer?.target==='CANVAS' && natural.pointer.trusted && natural.pointer.type===(touch?'touch':'mouse'),'Original mesh was not tapped');
    check(natural.times[0]<=.2 && natural.times.at(-1)===28 && natural.times.length>150 && natural.times.every((v,i)=>!i||v>natural.times[i-1]) && natural.phases.join()==='0,1,2,3,4' && !natural.seeks && report.elapsed>=27.8,'Incomplete natural play');
    check(await canvas.evaluate(n=>n===document.querySelector('canvas')) && await button('重播').isVisible() && !await button('暂停').count() && end.section.title==='声门裂已回到静息通气位','Terminal pose did not stop in the original scene');
    const all=Object.values(report.samples),sep=b=>b.back[1].x-b.back[0].x,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
    for(const {body} of all){check(body.front.length===2 && body.back.length===2,'Expected two squares and two circles: '+JSON.stringify(body));
      check(body.front.every((v,i)=>dist(v,rest.body.front[i])<1.2),'Anterior attachment drift');}
    check(rest.body.back[0].x>early.body.back[0].x+8 && rest.body.back[1].x<early.body.back[1].x-8 && sep(early.body)>sep(rest.body)*1.6,'Posterior points did not move bilaterally');
    check(sep(opening.body)>sep(rest.body) && sep(closing.body)<sep(early.body) && end.body.back.every((v,i)=>dist(v,rest.body.back[i])<1.2),'Posterior return failed');
    const gaps=[rest,early,late,end].map(s=>s.body.tissueGap);
    check(gaps.every(g=>g.width>3) && gaps[1].width>1.55*gaps[0].width && gaps[2].left===gaps[1].left && gaps[2].right===gaps[1].right && gaps[3].left===gaps[0].left && gaps[3].right===gaps[0].right,'Ligament boundaries on the fixed scan: '+JSON.stringify(gaps));
    check([early,late].every(s=>s.body.air.length===1 && s.body.back[0].x<s.body.air[0].x && s.body.air[0].x<s.body.back[1].x) && late.body.air[0].y>early.body.air[0].y+12 && !rest.body.air.length && !end.body.air.length,'Air marker missed its passage');
    check(early.section.airY<late.section.airY && end.section.airY===null && JSON.stringify(end.section.ends)===JSON.stringify(rest.section.ends) && early.section.ends[0].back[0]<rest.section.ends[0].back[0] && early.section.ends[1].back[0]>rest.section.ends[1].back[0],'Section disagrees with the original anatomy');
    report.active=await layout();
    if(touch)for(const v of [report.idle,report.active])check(!v.overflow && v.pins.every(b=>b.left>=0 && b.right<=375 && b.top>=0 && b.bottom<v.panel.top) && (!v.controls||v.controls.bottom<=v.panel.bottom) && v.panel.bottom<=812,'Clipped portrait: '+JSON.stringify(v));
    await press('重播');await waitAt(.3);report.replayAt=+await slider.inputValue();check(report.replayAt<2,'Replay did not restart');
    await press('阶段 4：通气');await press('继续');await waitAt(18.5);await press('暂停');
    const paused=await section(), frozen=await page.screenshot({clip:roi,scale:'css'});await page.waitForTimeout(1100);
    check(JSON.stringify(paused)===JSON.stringify(await section()) && same(frozen,await page.screenshot({clip:roi,scale:'css'})),'Image or clock drifted during pause');report.pause={time:paused.time,ms:1100};
    if(touch){await page.setViewportSize({width:812,height:375});await page.waitForTimeout(240);const v=report.landscape=await layout();
      check(!v.overflow && (await section()).time===paused.time && v.controls.bottom<=v.panel.bottom && v.panel.bottom<=375,'Landscape controls clipped');
      await page.setViewportSize({width:375,height:812});await page.waitForTimeout(240);
    }else{const before=(await pins())['声韧带后端'];await orbit();await page.waitForTimeout(720);const after=(await pins())['声韧带后端'];
      check(dist(before,after)>4 && (await section()).time===paused.time,'Paused orbit failed');report.orbit={before,after};}
    await press('继续');await waitAt(paused.time+.4);await press('阶段 1：静息');check((await section()).phase===0,'Backward stage failed');
    await press('阶段 5：复位');check((await section()).phase===4,'Forward stage failed');await press('退出演示');await hud.waitFor({state:'hidden'});
    if(!touch){
      await page.getByRole('button',{name:'side view',exact:true}).click();await page.mouse.move(1160,88);await page.waitForTimeout(850);
      const sideCrop={x:410,y:10,width:510,height:550},before=await page.screenshot({clip:sideCrop,path:`${dir}/side-before.png`});
      await page.getByRole('button',{name:'基础生理',exact:true}).click();await page.getByRole('button',{name:/^第十四课/}).click();
      await page.getByRole('button',{name:'点击左环杓后肌开始播放'}).press('Enter');await slider.press('End');await slider.press('Home');await slider.press('ArrowRight');
      check((await section()).time===.1 && await button('继续').isVisible(),'Keyboard seek failed');await orbit();await press('退出演示');await hud.waitFor({state:'hidden'});
      await page.mouse.move(1160,88);await page.waitForTimeout(850);check(same(before,await page.screenshot({clip:sideCrop,path:`${dir}/side-after.png`})),'Same-page side view not restored');report.sideRestored=true;
      const search=async(q,option)=>{await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill(q);await page.getByRole('option',{name:option}).click();};
      await search('声韧带',/^vocal ligament\s+2 pieces$/i);await page.getByRole('button',{name:'学习生理过程：吸气时的声门外展'}).click();await button('暂停').waitFor();await press('退出演示');await hud.waitFor({state:'hidden'});report.ligamentDetail=true;
      await search('左环杓后肌',/^left posterior crico-arytenoid\s+1 piece$/i);await page.getByRole('button',{name:'Isolate structure'}).click();
      await page.getByRole('button',{name:'Show surrounding anatomy'}).waitFor();await page.waitForTimeout(450);
      for(const [x,y] of [[595,325],[584,319],[610,310],[597,345]]){
        check(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.tagName,[x,y])==='CANVAS','Isolated muscle covered');
        await tap({x,y});if(await button('暂停').isVisible()){report.atlasHit={x,y};break;}
      }
      check(report.atlasHit,'Isolated ordinary-atlas muscle did not start the course');await press('退出演示');await hud.waitFor({state:'hidden'});
      const courses=[['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联',-3,20],['kidney','右肾','ADH 与集合管'],
        ['oxygen','右肺','氧运输原位演示',2.5,10],['cori','右股外侧肌','乳酸循环原位演示',-3,6],['bile','胆囊','脂肪消化原位演示'],['cardiac-cycle','左心室腔','左心室心动周期原位演示'],
        ['pupillary-reflex','右虹膜','瞳孔对光反射原位演示',0,0],['tidal-breath','膈肌','平静呼吸原位演示',0,0],['cortisol-feedback','右肾上腺','皮质醇负反馈原位演示',0,0],
        ['esophageal-wave','食管','食管蠕动原位演示',0,0],['lens-accommodation','左晶状体','晶状体近物调节原位演示',0,0],['calf-muscle-pump','左比目鱼肌','小腿肌泵原位演示',0,0]];
      for(const [id,organ,region,dx,dy] of courses){
        await visit(id);const pin=page.getByRole('button',{name:`点击${organ}开始播放`});await pin.waitFor();let point=null;
        if(dx===undefined)await pin.click();else{point=await pin.evaluate((n,[dx,dy])=>{const x=Math.round(parseFloat(n.style.left)+dx),y=Math.round(parseFloat(n.style.top)+dy);return{x,y,target:document.elementFromPoint(x,y)?.tagName};},[dx,dy]);check(point.target==='CANVAS',id+' hit obstructed');await tap(point);}
        const old=page.getByRole('region',{name:region});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();
        check(!await hud.count(),'Glottal HUD leaked into '+id);await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});report.regressions.push({id,organ,point});
      }
    }
    check(!report.errors.length,report.errors.join('\n'));return {...report,status:'passed'};
  }catch(e){await shot('failure');return {...report,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',error);page.off('console',log);if(original)await page.setViewportSize(original);}
}

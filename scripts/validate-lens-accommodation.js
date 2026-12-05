// Local Playwright CLI run-code; pipe --raw output to record-lesson-run.mjs lens-accommodation-lesson12.
async page => {
  const origin = await page.evaluate(() => location.origin);
  if (!['http://127.0.0.1:4174', 'http://localhost:4174'].includes(origin)) throw Error('Use the isolated preview');
  const mobile = await page.evaluate(() => navigator.maxTouchPoints > 0 && /Mobile|Android|iPhone/i.test(navigator.userAgent));
  const mode = mobile ? 'touch' : 'desktop', dir = `output/playwright/lens-accommodation-lesson12/${mode}-${Date.now()}`;
  const r = {dir, mode, errors: [], samples: {}, regressions: [], previousCanvas: {}};
  const check = (ok, msg) => { if (!ok) throw Error(msg); };
  const equal = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const hud = page.getByRole('region', {name: '晶状体近物调节原位演示'}), slider = hud.getByRole('slider');
  const btn = name => hud.getByRole('button', {name, exact: true});
  const press = name => mobile ? btn(name).tap() : btn(name).click();
  const tap = p => mobile ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y);
  const waitTime = t => page.waitForFunction(t => +(document.querySelector('.lens-controls input')?.value ?? -1) >= t, t, {timeout: 18000});
  const shot = name => page.screenshot({path: `${dir}/${name}.png`, scale: 'css'});
  const errors = e => r.errors.push(String(e)), consoleError = m => { if (m.type() === 'error') errors(m.text()); };
  page.on('pageerror', errors); page.on('console', consoleError);
  async function visit(view = 'lens-accommodation') {
    await page.goto(origin + '/?view=' + view); await page.locator('canvas').waitFor();
    await page.locator('.loading').waitFor({state: 'hidden', timeout: 45000});
  }
  const sites = () => page.locator('.lens-pin').evaluateAll(ns => Object.fromEntries(ns.map(n => {
    const x = Math.round(parseFloat(n.style.left)), y = Math.round(parseFloat(n.style.top));
    return [n.dataset.organ, {x, y, target: document.elementFromPoint(x, y)?.tagName}];
  })));
  const layout = () => hud.evaluate(h => {
    const box = n => { const {left, right, top, bottom} = n.getBoundingClientRect(); return {left, right, top, bottom}; };
    const controls = h.querySelector('.stage-controls');
    return {viewport: [innerWidth, innerHeight], panel: box(h), controls: controls && box(controls), overflow: document.documentElement.scrollWidth > innerWidth, pins: [...document.querySelectorAll('.lens-pin')].map(box)};
  });
  const read = () => hud.evaluate(h => {
    const fig = h.querySelector('figure'), capsule = fig.querySelector('[data-lens]').getBBox();
    const rays = [...fig.querySelectorAll('[data-ray]')].map(n => [...n.points].map(p => [p.x, p.y]));
    const crowns = [...fig.querySelectorAll('[data-crown]')].map(n => n.getBBox().y), strands = [...fig.querySelectorAll('[data-zonule]')].map(n => n.getAttribute('d'));
    return {t: +h.querySelector('input').value, phase: +fig.dataset.phase, title: h.querySelector('h2').textContent, lensWidth: capsule.width, lensHeight: capsule.height,
      crownGap: Math.abs(crowns[1] - crowns[0]), strands, rays, incomingGap: Math.abs(rays[1][0][1] - rays[0][0][1]),
      rimGap: Math.abs(rays[1][1][1] - rays[0][1][1]), retinalGap: Math.abs(rays[1][2][1] - rays[0][2][1]), spots: fig.querySelectorAll('[data-spot]').length};
  });
  async function measure(png, clip, landmarkSpan) {
    // The crop contains the eye on the original canvas. All distances are in screenshot CSS pixels.
    return page.evaluate(async ({bytes, clip, landmarkSpan}) => {
      const img = await createImageBitmap(new Blob([new Uint8Array(bytes)], {type: 'image/png'}));
      const {width: w, height: h} = clip, ctx = new OffscreenCanvas(w, h).getContext('2d'); ctx.drawImage(img, -clip.x, -clip.y); img.close();
      const data = ctx.getImageData(0, 0, w, h).data;
      function components(matches) {
        const mask = new Uint8Array(w * h), result = [];
        for (let i = 0; i < mask.length; i++) if (matches(data[4*i], data[4*i+1], data[4*i+2], clip.x + i % w)) mask[i] = 1;
        for (let i = 0; i < mask.length; i++) {
          if (!mask[i]) continue;
          const q = [i]; mask[i] = 0; let sx = 0, sy = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
          for (let k = 0; k < q.length; k++) {
            const x = q[k] % w, y = Math.floor(q[k] / w); sx += x; sy += y;
            x0 = Math.min(x0,x); x1 = Math.max(x1,x); y0 = Math.min(y0,y); y1 = Math.max(y1,y);
            for (let yy = Math.max(0,y-1); yy <= Math.min(h-1,y+1); yy++) for (let xx = Math.max(0,x-1); xx <= Math.min(w-1,x+1); xx++) {
              const j = yy*w+xx; if (mask[j]) { mask[j] = 0; q.push(j); }
            }
          }
          if (q.length >= 3) result.push({n: q.length, x: clip.x+sx/q.length, y: clip.y+sy/q.length, width: x1-x0+1, height: y1-y0+1});
        }
        return result.sort((a,b) => b.n-a.n);
      }
      const ink = (red, green, blue) => (r,g,b) => Math.abs(r-red) <= 5 && Math.abs(g-green) <= 5 && Math.abs(b-blue) <= 5;
      const poles = components(ink(0,98,147)), spots = components(ink(163,72,18));
      if (poles.length !== 2) return {poles, spots, surface: null};
      // The overlaid rays divide the tissue into islands. Measure their union near the two poles,
      // not the largest island. Size the window from the resting lens–corona landmark spacing.
      const cx = (poles[0].x + poles[1].x) / 2, cy = (poles[0].y + poles[1].y) / 2, radius = .53 * landmarkSpan;
      const left = Math.max(clip.x, Math.ceil(cx-radius)), right = Math.min(clip.x+w-1, Math.floor(cx+radius));
      const top = Math.max(clip.y, Math.ceil(cy-radius)), bottom = Math.min(clip.y+h-1, Math.floor(cy+radius));
      let n=0, x0=Infinity, x1=-Infinity, y0=Infinity, y1=-Infinity;
      for (let y=top; y<=bottom; y++) for (let x=left; x<=right; x++) {
        const i=4*((y-clip.y)*w + x-clip.x), r=data[i], g=data[i+1], b=data[i+2];
        if (!(b-r>12 && g-r>6 && b>=g && r>35)) continue;
        n++; x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y);
      }
      // A tissue edge on the window boundary is a truncated silhouette, not a valid measurement.
      const surface = n && left<x0 && x1<right && top<y0 && y1<bottom
        ? {n, bounds:[x0,x1,y0,y1], width:x1-x0+1, height:y1-y0+1} : null;
      return {poles, spots, surface};
    }, {bytes: Array.from(png), clip, landmarkSpan});
  }
  const originalSize = page.viewportSize();
  try {
    await page.setViewportSize(mobile ? {width:375,height:812} : {width:1280,height:720});
    await visit(); await page.locator('.lens-pin[role=button]').waitFor();
    const canvas = await page.locator('canvas').elementHandle(), p = r.sites = await sites();
    const lens = p['左晶状体'], corona = p['睫状冠'], retina = p['视网膜'];
    check([lens,corona,retina].every(s => s?.target === 'CANVAS'), 'Covered anatomical anchor: ' + JSON.stringify(p));
    r.idle = await layout(); await shot('01-entry'); await tap(retina); check(!await slider.count(), 'Retina started the lens lesson');
    const left = Math.max(0,lens.x-72), top = Math.max(0,corona.y-45);
    const clip = {x:left, y:top, width: Math.min(page.viewportSize().width, retina.x+47)-left, height: Math.max(lens.y,retina.y)+52-top};
    await page.evaluate(() => {
      const log = window.lensRun = {times:[], phases:[], seeks:0, pointer:null};
      document.querySelector('canvas').addEventListener('pointerdown',e => {log.pointer = {type:e.pointerType, target:e.target.tagName, trusted:e.isTrusted, x:e.clientX,y:e.clientY};},{once:true});
      document.addEventListener('input',e => { if (e.target.matches('.lens-controls input')) log.seeks++; });
      const id = setInterval(() => { const range = document.querySelector('.lens-controls input'), fig = document.querySelector('.lens-inset');
        if (!range || !fig || +range.value === log.times.at(-1)) return;
        log.times.push(+range.value); if (+fig.dataset.phase !== log.phases.at(-1)) log.phases.push(+fig.dataset.phase);
        if (+range.value === 28) clearInterval(id);
      },20);
    });
    const start = Date.now(); await tap(lens); await slider.waitFor({timeout:5000});
    async function sample(key,t,phase,file) {
      await waitTime(t); const cut = await read(), pins = await sites(), png = await shot(file);
      const s = r.samples[key] = {cut, pins, body:await measure(png,clip,Math.abs(lens.y-corona.y))};
      check(cut.phase === phase, `Missed ${key} at ${cut.t}`); return s;
    }
    const far = await sample('far',1.5,0,'02-distant-focus'), blur = await sample('nearBefore',8.4,1,'03-near-defocus');
    const contraction = await sample('contract',13,2,'04-ciliary-contraction'), shaping = await sample('rounding',18,3,'05-lens-rounding');
    const end = await sample('terminal',28,4,'06-near-focus'); await page.waitForTimeout(200);
    const log = r.natural = await page.evaluate(() => window.lensRun); r.elapsed = (Date.now()-start)/1000; r.pointer=log.pointer;
    check(log.pointer?.type === (mobile?'touch':'mouse') && log.pointer.trusted && log.pointer.target === 'CANVAS', 'Failed real organ pointer');
    check(log.times[0] <= .2 && log.times.at(-1) === 28 && log.times.length > 130 && log.phases.join() === '0,1,2,3,4' && !log.seeks && r.elapsed >= 27.8 && log.times.every((t,i) => !i || t>log.times[i-1]), 'Not a natural run');
    check(!await btn('暂停').count() && await btn('重播').isVisible() && end.cut.title === '近物已在视网膜上重新对焦' && await canvas.evaluate(n => n === document.querySelector('canvas')), 'Did not stop in original scene');
    for (const s of [far,blur,contraction,shaping,end]) check(s.body.poles.length === 2 && s.body.surface && dist(s.pins['视网膜'],retina) === 0, 'Missing visible capsule or moving retina: '+JSON.stringify(s.body));
    const poleGap = s => dist(...s.body.poles), spotGap = s => s.body.spots.length === 1 ? 0 : dist(...s.body.spots);
    check(far.body.spots.length === 1 && blur.body.spots.length === 2 && end.body.spots.length === 1 && dist(far.body.spots[0],end.body.spots[0]) < 2, 'Retinal image did not split and refocus');
    check(spotGap(blur)>10 && spotGap(blur)>spotGap(shaping) && poleGap(end)>poleGap(far)+4 && Math.abs(poleGap(far)-poleGap(blur))<2, 'Incorrect order of optical changes');
    const resting = far.body.surface, defocused = blur.body.surface, rounded = end.body.surface;
    check(Math.abs(defocused.width-resting.width)<=1 && Math.abs(defocused.height-resting.height)<=1, 'Lens changed before accommodation: '+JSON.stringify([resting,defocused]));
    check(rounded.width>resting.width+1 && rounded.height<resting.height-3 && rounded.width/rounded.height>resting.width/resting.height, 'Original lens silhouette did not round: '+JSON.stringify([resting,rounded]));
    check(far.cut.incomingGap===far.cut.rimGap && blur.cut.incomingGap<blur.cut.rimGap-5 && Math.abs(blur.cut.incomingGap-end.cut.incomingGap)<.01 && far.cut.retinalGap===0 && end.cut.retinalGap===0 && blur.cut.retinalGap>shaping.cut.retinalGap && shaping.cut.retinalGap>0, 'Optical section disagrees with body');
    check(end.cut.lensWidth>far.cut.lensWidth && end.cut.lensHeight<far.cut.lensHeight && end.cut.crownGap<contraction.cut.crownGap && contraction.cut.crownGap<far.cut.crownGap && end.cut.strands.join()!==far.cut.strands.join(), 'No change in capsule, ring or attached fibers');
    r.active = await layout();
    if (mobile) for (const l of [r.idle,r.active]) check(!l.overflow && l.pins.every(b=>b.left>=0 && b.right<=375 && b.top>=0 && b.bottom<l.panel.top) && (!l.controls || l.controls.bottom<=l.panel.bottom) && l.panel.bottom<=812, 'Clipped portrait layout');
    await press('重播'); await waitTime(.3); r.replayAt=+await slider.inputValue(); check(r.replayAt<2,'Replay did not reset');
    await press('阶段 4：变凸'); await press('继续'); await waitTime(18.3); await press('暂停');
    const paused = await read(), before = await page.screenshot({clip,scale:'css'}); await page.waitForTimeout(1100);
    check(JSON.stringify(paused)===JSON.stringify(await read()) && equal(before,await page.screenshot({clip,scale:'css'})),'Paused optics or body drifted'); r.pause={at:paused.t,ms:1100};
    const orbit = async () => { await page.mouse.move(1020,347); await page.mouse.down(); await page.mouse.move(1140,410,{steps:12}); await page.mouse.up(); };
    if (!mobile) {const a=(await sites())['视网膜']; await orbit(); await page.waitForTimeout(750); const b=(await sites())['视网膜']; check(dist(a,b)>4 && JSON.stringify(paused)===JSON.stringify(await read()),'Paused orbit failed');r.orbit={a,b};}
    await press('继续'); await waitTime(paused.t+.4); await press('阶段 2：移近'); check((await read()).spots===2,'Backward seek left a focused image');
    await press('阶段 5：对焦'); check((await read()).spots===1,'Forward seek failed'); await press('退出演示'); await hud.waitFor({state:'hidden'});
    if (!mobile) {
      await page.getByRole('button',{name:'side view',exact:true}).click(); await page.mouse.move(1150,85); await page.waitForTimeout(850);
      const side={x:410,y:10,width:510,height:550}, initial=await page.screenshot({clip:side,path:`${dir}/side-before.png`});
      await page.getByRole('button',{name:'基础生理',exact:true}).click(); await page.getByRole('button',{name:/^第十二课/}).click(); await page.getByRole('button',{name:'点击左晶状体开始播放'}).press('Enter');
      await slider.press('End'); check((await read()).t===28,'End key'); await slider.press('Home'); await slider.press('ArrowRight');check((await read()).t===.1 && await btn('继续').isVisible(),'Keyboard seek');
      await orbit(); await press('退出演示'); await hud.waitFor({state:'hidden'}); await page.mouse.move(1150,85); await page.waitForTimeout(850);
      check(equal(initial,await page.screenshot({clip:side,path:`${dir}/side-after.png`})),'Side view changed after exit'); r.sideRestored=true;
      const search=async()=>{await page.getByRole('button',{name:'Search anatomy'}).click();await page.getByRole('combobox').fill('左晶状体');await page.getByRole('option',{name:/^left lens\s+1 piece$/i}).click();};
      await search();await page.getByRole('button',{name:'学习生理过程：晶状体近物调节'}).click();await btn('暂停').waitFor();await press('退出演示');await hud.waitFor({state:'hidden'});r.detail=true;
      await search();await page.getByRole('button',{name:'Isolate structure'}).click();await page.getByRole('button',{name:'Show surrounding anatomy'}).waitFor();await page.waitForTimeout(500);
      const isolated={x:595,y:325};check(await page.evaluate(p=>document.elementFromPoint(p.x,p.y)?.tagName,isolated)==='CANVAS','Atlas surface covered');await tap(isolated);await btn('暂停').waitFor({timeout:4000});await press('退出演示');await hud.waitFor({state:'hidden'});r.atlasHit=isolated;
      const courses=[['body-glucose','胰腺','人体血流演示'],['muscle','右股外侧肌','骨骼肌兴奋收缩耦联'],['kidney','右肾','ADH 与集合管'],['oxygen','右肺','氧运输原位演示'],['cori','肝脏','乳酸循环原位演示'],['bile','胆囊','脂肪消化原位演示'],['cardiac-cycle','左心室腔','左心室心动周期原位演示'],['pupillary-reflex','右虹膜','瞳孔对光反射原位演示'],['tidal-breath','膈肌','平静呼吸原位演示'],['cortisol-feedback','右肾上腺','皮质醇负反馈原位演示'],['esophageal-wave','食管','食管蠕动原位演示']];
      for(const [id,organ,region] of courses){
        await visit(id);const pin=page.getByRole('button',{name:`点击${organ}开始播放`});await pin.waitFor();
        if(['oxygen','pupillary-reflex','tidal-breath','cortisol-feedback','esophageal-wave'].includes(id)){
          const p=await pin.evaluate((n,lung)=>{const x=Math.round(parseFloat(n.style.left)+(lung?2.5:0)),y=Math.round(parseFloat(n.style.top)+(lung?10:0));return{x,y,target:document.elementFromPoint(x,y)?.tagName};},id==='oxygen');check(p.target==='CANVAS',id+' covered');await tap(p);r.previousCanvas[id]=p;
        }else await pin.click();
        const old=page.getByRole('region',{name:region});await old.getByRole('button',{name:'暂停',exact:true}).click();await old.getByRole('button',{name:'继续',exact:true}).waitFor();
        if(id==='esophageal-wave'){await old.getByRole('button',{name:'阶段 4：入胃'}).click();check(await old.locator('[data-bolus="B1"]').count()===1 && !await page.locator('.swallow-pin[role=button]').count(),'Swallow marker or trigger regression');}
        check(!await hud.count(),'Lens HUD remained in '+id);await old.getByRole('button',{name:'退出演示'}).click();await old.waitFor({state:'hidden'});r.regressions.push(id);
      }
    }
    check(!r.errors.length,r.errors.join('\n'));return {...r,status:'passed'};
  }catch(e){await shot('failure');return {...r,status:'failed',failure:String(e)};}
  finally{page.off('pageerror',errors);page.off('console',consoleError);if(originalSize)await page.setViewportSize(originalSize);await page.goto(origin+'/?view=lens-accommodation');}
}

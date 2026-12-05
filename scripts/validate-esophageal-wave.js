// Local Playwright CLI run-code. Pipe --raw output to record-lesson-run.mjs esophageal-wave-lesson11.
async page => {
  const origin = await page.evaluate(() => location.origin);
  if (!['http://127.0.0.1:4174', 'http://localhost:4174'].includes(origin)) throw Error('Use the isolated preview');
  const touch = await page.evaluate(() => navigator.maxTouchPoints > 0 && /Android|iPhone|Mobile/i.test(navigator.userAgent));
  const mode = touch ? 'touch' : 'desktop', dir = `output/playwright/esophageal-wave-lesson11/${mode}-${Date.now()}`;
  const report = {dir, mode, errors: [], samples: {}, regressions: []};
  const onError = e => report.errors.push(String(e));
  const onConsole = m => { if (m.type() === 'error') onError(m.text()); };
  const check = (condition, message) => { if (!condition) throw Error(message); };
  const equal = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  const hud = page.getByRole('region', {name: '食管蠕动原位演示'}), slider = hud.getByRole('slider');
  const button = name => hud.getByRole('button', {name, exact: true});
  const press = name => touch ? button(name).tap() : button(name).click();
  const clickPoint = ({x, y}) => touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y);
  const time = t => page.waitForFunction(t => +(document.querySelector('.swallow-controls input')?.value ?? -1) >= t, t, {timeout: 24000});
  const shot = name => page.screenshot({path: `${dir}/${name}.png`, scale: 'css'});
  async function visit(view = 'esophageal-wave') {
    await page.goto(origin + '/?view=' + view);
    await page.locator('canvas').waitFor();
    await page.locator('.loading').waitFor({state: 'hidden', timeout: 45000});
  }
  const sites = () => page.locator('.swallow-pin').evaluateAll(nodes => Object.fromEntries(nodes.map(n => {
    const x = Math.round(parseFloat(n.style.left)), y = Math.round(parseFloat(n.style.top));
    return [n.dataset.organ, {x, y, target: document.elementFromPoint(x, y)?.tagName}];
  })));
  const layout = () => hud.evaluate(h => {
    const box = n => { const {left, right, top, bottom} = n.getBoundingClientRect(); return {left, right, top, bottom}; };
    return {size: [innerWidth, innerHeight], overflow: document.documentElement.scrollWidth > innerWidth,
      panel: box(h), controls: h.querySelector('.stage-controls') ? box(h.querySelector('.stage-controls')) : null,
      pins: [...document.querySelectorAll('.swallow-pin')].map(box)};
  });
  function cutaway() {
    return hud.evaluate(h => {
      const figure = h.querySelector('figure'), food = figure.querySelector('[data-bolus="B1"]'), wave = figure.querySelector('[data-wave="wall"]');
      const walls = ['top', 'bottom'].map(side => [...figure.querySelector(`[data-wall="${side}"]`).getAttribute('d').matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(m => [+m[1], +m[2]]));
      function height(wall, x) {
        const i = wall.findIndex(p => p[0] >= x);
        if (i <= 0) return (i < 0 ? wall[wall.length - 1] : wall[0])[1];
        const a = wall[i - 1], b = wall[i];
        return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
      }
      const widthAt = x => height(walls[1], x) - height(walls[0], x);
      const x = food.cx.baseVal.value, waveX = wave?.transform.baseVal.getItem(0).matrix.e ?? null;
      const station = figure.querySelector('[data-station="les"]').getBBox().x;
      return {time: +h.querySelector('input').value, phase: +figure.dataset.phase, title: h.querySelector('h2').textContent,
        x, radius: food.rx.baseVal.value, waveX, station, gateWidth: widthAt(station),
        behindWidth: waveX === null ? null : widthAt(waveX), aheadWidth: widthAt(x + 4)};
    });
  }
  async function readBody(png, crop, gate) {
    // Measure only the projected anatomy. The panel, its SVG and the labels beside the markers are outside the relevant masks.
    return page.evaluate(async ({bytes, crop, gate}) => {
      const image = await createImageBitmap(new Blob([new Uint8Array(bytes)], {type: 'image/png'}));
      const ctx = new OffscreenCanvas(crop.width, crop.height).getContext('2d');
      ctx.drawImage(image, -crop.x, -crop.y); image.close();
      const {width: w, height: h} = crop, pixels = ctx.getImageData(0, 0, w, h).data;
      function components(rgb, gateOnly = false) {
        const mask = new Uint8Array(w * h), groups = [];
        for (let i = 0; i < mask.length; i++) {
          if (gateOnly && (Math.abs(crop.x + i % w - gate.x) > 32 || Math.abs(crop.y + Math.floor(i / w) - gate.y) > 14)) continue;
          if (rgb.every((v, k) => Math.abs(pixels[i * 4 + k] - v) <= 6)) mask[i] = 1;
        }
        for (let i = 0; i < mask.length; i++) {
          if (!mask[i]) continue;
          const points = [i]; mask[i] = 0;
          let x0 = w, x1 = 0, y0 = h, y1 = 0, sx = 0, sy = 0;
          for (let k = 0; k < points.length; k++) {
            const x = points[k] % w, y = Math.floor(points[k] / w);
            sx += x; sy += y; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
            for (let yy = Math.max(0, y - 1); yy <= Math.min(h - 1, y + 1); yy++) {
              for (let xx = Math.max(0, x - 1); xx <= Math.min(w - 1, x + 1); xx++) {
                const j = yy * w + xx;
                if (mask[j]) { mask[j] = 0; points.push(j); }
              }
            }
          }
          if (points.length >= 3) groups.push({pixels: points.length, x: crop.x + sx / points.length, y: crop.y + sy / points.length, width: x1 - x0 + 1, height: y1 - y0 + 1});
        }
        return groups.sort((a, b) => a.x - b.x);
      }
      return {food: components([0, 98, 147]), wave: components([163, 72, 18]), gate: components([56, 71, 73], true)};
    }, {bytes: Array.from(png), crop, gate});
  }
  async function observeNatural() {
    await page.evaluate(() => {
      const canvas = document.querySelector('canvas'); let firstFood;
      const log = window.swallowNatural = {times: [], phases: [], passage: [], seeks: 0, sameCanvas: true, sameBolus: true, pointer: null};
      canvas.addEventListener('pointerdown', e => { log.pointer = {type: e.pointerType, target: e.target.tagName, trusted: e.isTrusted, x: e.clientX, y: e.clientY}; }, {once: true});
      document.addEventListener('input', e => { if (e.target.matches('.swallow-controls input')) log.seeks++; });
      const timer = setInterval(() => {
        const range = document.querySelector('.swallow-controls input'), fig = document.querySelector('.swallow-inset');
        if (!range || !fig || log.times.at(-1) === +range.value) return;
        const foods = fig.querySelectorAll('[data-bolus="B1"]'), food = foods[0], t = +range.value, phase = +fig.dataset.phase;
        firstFood ??= food;
        log.sameCanvas &&= canvas === document.querySelector('canvas'); log.sameBolus &&= foods.length === 1 && firstFood === food;
        log.times.push(t); if (log.phases.at(-1) !== phase) log.phases.push(phase);
        const station = fig.querySelector('[data-station="les"]').getBBox().x;
        if (Math.abs(food.cx.baseVal.value - station) <= food.rx.baseVal.value) log.passage.push({t, station, gap: fig.querySelector('[data-gate="les"]').getBBox().height - 6});
        if (t === 32) clearInterval(timer);
      }, 20);
    });
  }
  const orbit = async () => { await page.mouse.move(1020, 350); await page.mouse.down(); await page.mouse.move(1140, 420, {steps: 12}); await page.mouse.up(); };
  const originalSize = page.viewportSize();
  page.on('pageerror', onError); page.on('console', onConsole);
  try {
    await page.setViewportSize(touch ? {width: 375, height: 812} : {width: 1280, height: 720});
    await visit(); await page.locator('.swallow-pin[role=button]').waitFor();
    const pins = report.sites = await sites(), esophagus = pins['食管'], gate = pins['下括约区'], stomach = pins['胃'];
    check([esophagus, gate, stomach].every(p => p?.target === 'CANVAS'), 'Anatomical anchors covered');
    report.idle = await layout(); await shot('01-entry'); await clickPoint(stomach);
    check(!await slider.count(), 'Stomach started the course');
    await observeNatural(); const start = Date.now(); await clickPoint(esophagus); await slider.waitFor({timeout: 5500});
    const x0 = Math.max(0, Math.min(esophagus.x, gate.x) - 34), y0 = Math.max(0, esophagus.y - Math.ceil((gate.y - esophagus.y) * .4));
    const crop = {x: x0, y: y0, width: Math.min(page.viewportSize().width, stomach.x + 34) - x0, height: stomach.y + 24 - y0};
    async function sample(name, t, phase, file) {
      await time(t); const cut = await cutaway(), png = await shot(file), body = await readBody(png, crop, gate);
      const value = report.samples[name] = {cut, body};
      check(cut.phase === phase, `${name} observed at ${cut.time}`);
      return value;
    }
    const early = await sample('start', .4, 0, '02-bolus');
    const propel = await sample('propel', 9, 1, '03-wall-behind');
    const lower = await sample('lower', 17, 2, '04-open-ahead');
    const transit = await sample('transit', 22, 3, '05-passage');
    const terminal = await sample('terminal', 32, 4, '06-terminal');
    await page.waitForTimeout(160); report.elapsed = (Date.now() - start) / 1000;
    const log = report.natural = await page.evaluate(() => window.swallowNatural); report.pointer = log.pointer;
    check(log.pointer?.trusted && log.pointer.type === (touch ? 'touch' : 'mouse') && log.pointer.target === 'CANVAS', 'Missing actual organ input');
    check(log.sameCanvas && log.sameBolus && log.seeks === 0 && log.phases.join() === '0,1,2,3,4' && log.times[0] <= .2 && log.times.at(-1) === 32 && log.times.length > 140 && log.times.every((t, i) => !i || t > log.times[i - 1]) && report.elapsed >= 31.8, 'Incomplete natural run');
    check(!await button('暂停').count() && await button('重播').isVisible() && terminal.cut.title === '食团已入胃，下括约区恢复张力', 'Missing natural stop');
    for (const s of [early, propel, lower, transit, terminal]) check(s.body.food.length === 1 && s.cut.station === 225, 'Expected one visible food marker and fixed station');
    for (const s of [propel, lower, transit]) {
      check(s.body.wave.length === 1 && s.body.wave[0].y < s.body.food[0].y - 4 && s.body.wave[0].width > s.body.wave[0].height, 'Wall band must be above the bolus: ' + JSON.stringify(s.body));
      check(s.cut.waveX < s.cut.x && s.cut.behindWidth + 3 < s.cut.aheadWidth, 'Missing narrowing behind the food');
    }
    check(early.body.food[0].y < propel.body.food[0].y && propel.body.food[0].y < lower.body.food[0].y && lower.body.food[0].y < transit.body.food[0].y, 'Food did not advance');
    check(!terminal.body.wave.length && terminal.body.food[0].y > gate.y + 8 && terminal.cut.waveX === null && terminal.cut.x - terminal.cut.radius > terminal.cut.station, 'Food did not reach the gastric side');
    check(propel.cut.x + propel.cut.radius < propel.cut.station && propel.cut.gateWidth > early.cut.gateWidth + 10 && log.passage.length && log.passage.every(p => p.station === propel.cut.station && Math.abs(p.gap - propel.cut.gateWidth) < .05) && terminal.cut.gateWidth < 3, 'Wrong relaxation or closure sequence');
    const ends = [early, lower, terminal].map(s => s.body.gate);
    check(ends.every(pair => pair.length === 2 && pair.every(p => Math.abs(p.y - gate.y) < 5)), 'Two stationary LES ends missing: ' + JSON.stringify(ends));
    const gap = pair => pair[1].x - pair[0].x, midpoint = pair => (pair[0].x + pair[1].x) / 2;
    check(gap(ends[1]) > gap(ends[0]) + 5 && gap(ends[1]) > gap(ends[2]) + 5 && ends.every(pair => Math.abs(midpoint(pair) - gate.x) < 4), 'LES did not open and return at the same site');
    check(!await page.locator('.swallow-pin[role=button]').count(), 'Start label remained active');
    report.active = await layout();
    if (touch) for (const l of [report.idle, report.active]) check(!l.overflow && l.pins.every(p => p.left >= 0 && p.right <= l.size[0] && p.top >= 0 && p.bottom < l.panel.top) && (!l.controls || l.controls.bottom <= l.panel.bottom) && l.panel.bottom <= l.size[1], 'Touch labels or controls clipped');

    await press('重播'); await time(.3); report.replay = +await slider.inputValue(); check(report.replay < 2, 'Replay did not reset');
    await time(6.2); await press('暂停'); const paused = await cutaway(), held = await page.screenshot({clip: crop, scale: 'css'});
    await page.waitForTimeout(1150); check(JSON.stringify(paused) === JSON.stringify(await cutaway()) && equal(held, await page.screenshot({clip: crop, scale: 'css'})), 'Paused diagram or body pixels drifted');
    report.pause = {at: paused.time, ms: 1150};
    if (!touch) {
      const before = (await sites())['食管']; await orbit(); await page.waitForTimeout(750); const after = (await sites())['食管'];
      check(Math.hypot(before.x - after.x, before.y - after.y) > 4 && (await cutaway()).time === paused.time, 'Paused orbit failed'); report.orbit = {before, after};
    }
    await press('继续'); await time(paused.time + .5); await press('阶段 4：入胃'); check((await cutaway()).phase === 3, 'Forward seek failed');
    await press('阶段 2：推进'); check((await cutaway()).phase === 1, 'Backward seek failed'); await press('退出演示'); await hud.waitFor({state: 'hidden'});
    if (!touch) {
      await page.getByRole('button', {name: 'side view', exact: true}).click(); await page.mouse.move(1160, 85); await page.waitForTimeout(850);
      const side = {x: 410, y: 10, width: 510, height: 550}, before = await page.screenshot({clip: side, path: `${dir}/side-before.png`});
      await page.getByRole('button', {name: '基础生理', exact: true}).click(); await page.getByRole('button', {name: /^第十一课/}).click();
      await page.getByRole('button', {name: '点击食管开始播放'}).press('Enter'); await press('阶段 5：复位'); check((await cutaway()).time === 30, 'Last phase shortcut');
      await slider.press('End'); check((await cutaway()).time === 32, 'End key'); await slider.press('Home'); await slider.press('ArrowRight'); check((await cutaway()).time === .1, 'Keyboard seek');
      await orbit(); await press('退出演示'); await hud.waitFor({state: 'hidden'}); await page.mouse.move(1160, 85); await page.waitForTimeout(850);
      const after = await page.screenshot({clip: side, path: `${dir}/side-after.png`}); check(equal(before, after), 'Side camera not restored'); report.sideRestored = true;
      const search = async query => { await page.getByRole('button', {name: 'Search anatomy'}).click(); await page.getByRole('combobox').fill(query); await page.getByRole('option', {name: /^esophagus\s+1 piece$/i}).click(); };
      await search('食管'); await page.getByRole('button', {name: '学习生理过程：食管蠕动'}).click(); await button('暂停').waitFor(); await press('退出演示'); await hud.waitFor({state: 'hidden'}); report.detail = true;
      await search('食道'); await page.getByRole('button', {name: 'Isolate structure'}).click(); await page.getByRole('button', {name: 'Show surrounding anatomy'}).waitFor(); await page.waitForTimeout(500);
      const isolated = {x: 595, y: 325}; check(await page.evaluate(p => document.elementFromPoint(p.x, p.y)?.tagName, isolated) === 'CANVAS', 'Isolated organ covered');
      await clickPoint(isolated); await button('暂停').waitFor({timeout: 4000}); await press('退出演示'); await hud.waitFor({state: 'hidden'}); report.atlasHit = isolated;
      const previous = [['body-glucose','胰腺','人体血流演示'], ['muscle','右股外侧肌','骨骼肌兴奋收缩耦联'], ['kidney','右肾','ADH 与集合管'], ['oxygen','右肺','氧运输原位演示'], ['cori','肝脏','乳酸循环原位演示'], ['bile','胆囊','脂肪消化原位演示'], ['cardiac-cycle','左心室腔','左心室心动周期原位演示'], ['pupillary-reflex','右虹膜','瞳孔对光反射原位演示'], ['tidal-breath','膈肌','平静呼吸原位演示'], ['cortisol-feedback','右肾上腺','皮质醇负反馈原位演示']];
      report.previousCanvas = {};
      for (const [id, organ, region] of previous) {
        await visit(id); const pin = page.getByRole('button', {name: `点击${organ}开始播放`}); await pin.waitFor();
        if (['oxygen', 'tidal-breath', 'cortisol-feedback'].includes(id)) {
          const p = await pin.evaluate((n, lung) => { const x = Math.round(parseFloat(n.style.left) + (lung ? 2.5 : 0)), y = Math.round(parseFloat(n.style.top) + (lung ? 10 : 0)); return {x, y, target: document.elementFromPoint(x, y)?.tagName}; }, id === 'oxygen');
          check(p.target === 'CANVAS', id + ' covered'); await clickPoint(p); report.previousCanvas[id] = p;
        } else await pin.click();
        const old = page.getByRole('region', {name: region}); await old.getByRole('button', {name: '暂停', exact: true}).click(); await old.getByRole('button', {name: '继续', exact: true}).waitFor();
        if (id === 'tidal-breath') { await old.getByRole('button', {name: '阶段 3：吸气末'}).click(); check(!await old.locator('[data-air]').count(), 'End-inspiratory flow regression'); }
        if (id === 'cortisol-feedback') { await old.getByRole('button', {name: '阶段 5：负反馈'}).click(); check(await old.locator('[data-inhibit]').count() === 2, 'Dual feedback regression'); }
        check(!await hud.count(), 'Swallow panel leaked into ' + id); await old.getByRole('button', {name: '退出演示'}).click(); await old.waitFor({state: 'hidden'}); report.regressions.push(id);
      }
    }
    check(!report.errors.length, report.errors.join('\n')); return {...report, status: 'passed'};
  } catch (e) { await shot('failure'); return {...report, status: 'failed', failure: String(e)}; }
  finally { page.off('pageerror', onError); page.off('console', onConsole); if (originalSize) await page.setViewportSize(originalSize); await page.goto(origin + '/?view=esophageal-wave'); }
}

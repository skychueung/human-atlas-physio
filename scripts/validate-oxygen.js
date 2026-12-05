// Run with Playwright CLI's run-code --filename in an open local atlas test tab.
async page => {
  const startUrl = page.url();
  const localAtlas = await page.evaluate(() =>
    ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname) &&
    !!document.querySelector('[aria-label="氧运输原位演示"]'));
  if (!localAtlas) throw new Error('Open the local atlas at /?view=oxygen in the test tab first.');

  const viewport = page.viewportSize();
  const report = { samples: {}, pageErrors: [] };
  const onError = error => report.pageErrors.push(String(error));
  page.on('pageerror', onError);
  const check = (condition, message) => { if (!condition) throw new Error(message); };
  const hud = page.getByRole('region', { name: '氧运输原位演示' });
  const button = name => hud.getByRole('button', { name, exact: true });
  const slider = hud.getByRole('slider', { name: '氧运输演示进度' });
  const right = page.getByRole('button', { name: '点击右肺开始播放' });
  const left = page.getByRole('button', { name: '点击左肺开始播放' });
  const waitForTime = time => page.waitForFunction(minimum =>
    Number(document.querySelector('.o2-controls input')?.value) >= minimum,
    time, { timeout: 20000 });

  // Measure the actual translated SVG shapes in the displayed close-up.
  const exchange = () => page.locator('.oxygen-lens svg').evaluate(svg => {
    const cell = svg.querySelector('[data-mark="r1"]');
    const oxygen = svg.querySelector('[data-mark="exchanged-oxygen"]');
    const lumen = svg.querySelector('[data-compartment="lumen"]').getBBox();
    const fibre = svg.querySelector('[data-compartment="fibre"]')?.getBBox();
    const center = element => {
      const { e, f } = element.transform.baseVal.getItem(0).matrix;
      return { x: e, y: f };
    };
    const band = (box, y, radius = 0) => !!box && y - radius >= box.y && y + radius <= box.y + box.height;
    const gas = center(oxygen);
    const disc = cell && center(cell);
    const radius = Number(cell?.querySelector('ellipse')?.getAttribute('ry'));
    return {
      gas, disc, cellInLumen: disc && band(lumen, disc.y, radius),
      oxygenInLumen: band(lumen, gas.y), oxygenInFibre: band(fibre, gas.y),
      retained: !!cell?.querySelector('[data-mark="retained-oxygen"]')
    };
  });

  try {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(startUrl);
    await right.waitFor();
    await page.getByRole('status').filter({ hasText: 'Preparing the anatomy' }).waitFor({ state: 'hidden' });
    const canvas = await page.locator('canvas').elementHandle();
    const hit = await right.evaluate(pin => {
      const x = Math.round(parseFloat(pin.style.left) + 2.5);
      const y = Math.round(parseFloat(pin.style.top) + 10);
      return { x, y, target: document.elementFromPoint(x, y)?.tagName };
    });
    check(hit.target === 'CANVAS', 'The chosen right-lung point is covered.');
    await page.mouse.click(hit.x, hit.y);
    await hud.getByRole('heading', { name: '从右心室出发' }).waitFor();
    const marker = await page.locator('[data-cell-id="R1"]').elementHandle();
    report.hit = hit;

    await waitForTime(4.2);
    const air = report.samples.air = await exchange();
    check(air.cellInLumen && air.gas.y < 46, 'Expected oxygen on the air side and R1 in blood.');
    await waitForTime(6.2);
    await button('暂停').click();
    await button('继续').waitFor();
    report.pausedAt = await slider.inputValue();
    const held = JSON.stringify(await exchange());
    await page.waitForTimeout(1300);
    check(await slider.inputValue() === report.pausedAt && JSON.stringify(await exchange()) === held,
      'Time or a gas-exchange marker advanced while paused.');
    await button('继续').click();

    await waitForTime(9.4);
    const loaded = report.samples.loaded = await exchange();
    check(loaded.cellInLumen && loaded.oxygenInLumen && Math.abs(loaded.gas.x - loaded.disc.x) < 22,
      'Oxygen did not reach the red cell in the pulmonary capillary.');
    await hud.getByRole('heading', { name: '肺静脉把 R1 送到左心' }).waitFor();
    await hud.getByRole('heading', { name: '左心室把血送往右大腿' }).waitFor();
    await waitForTime(20.4);
    const blood = report.samples.muscleBlood = await exchange();
    check(blood.cellInLumen && blood.oxygenInLumen && !blood.oxygenInFibre, 'Expected blood-side oxygen before unloading.');
    await page.waitForFunction(() => {
      const gas = document.querySelector('[data-site="muscle"] [data-mark="exchanged-oxygen"]');
      const y = gas?.transform.baseVal.getItem(0).matrix.f;
      return y > 73 && y < 83;
    });
    const interstitium = report.samples.interstitium = await exchange();
    check(interstitium.cellInLumen && interstitium.gas.y > 70 && interstitium.gas.y < 89,
      'Expected oxygen in interstitial fluid while R1 stayed inside the vessel.');
    await waitForTime(24.8);
    const tissue = report.samples.muscleFibre = await exchange();
    check(tissue.cellInLumen && tissue.oxygenInFibre && tissue.retained, 'Expected partial unloading into the muscle fibre.');
    await waitForTime(29.5);
    const returning = report.samples.return = await exchange();
    await hud.getByRole('heading', { name: 'R1 已回到右心房' }).waitFor();
    const end = report.samples.end = await exchange();
    check(!returning.disc && returning.oxygenInFibre && end.oxygenInFibre && end.gas.y === returning.gas.y,
      'Released oxygen moved out of the fibre during venous return.');
    check(await slider.inputValue() === '32' && await button('重播').isVisible(), 'The lesson did not end at 32.');
    check(await marker.evaluate(node => node === document.querySelector('[data-cell-id="R1"]')) &&
      await canvas.evaluate(node => node === document.querySelector('canvas')), 'The R1 marker or canvas was replaced.');
    await button('重播').click();
    await hud.getByRole('heading', { name: '从右心室出发' }).waitFor();
    check(Number(await slider.inputValue()) < 3, 'Replay did not restart the clock.');
    await button('退出演示').click();
    await hud.waitFor({ state: 'hidden' });

    await page.setViewportSize({ width: 375, height: 812 });
    await page.getByRole('button', { name: '基础生理', exact: true }).click();
    await page.getByRole('button', { name: '第四课｜跟着红细胞看氧运输' }).click();
    for (const pin of [left, right]) {
      const bounds = await pin.boundingBox();
      check(bounds && bounds.x >= 0 && bounds.x + bounds.width <= 375, 'A lung label is clipped on a phone.');
    }
    await left.click();
    for (const stage of ['阶段 2：肺泡摄氧', '阶段 5：肌肉卸氧']) {
      await button(stage).click();
      await button('继续').waitFor();
      const lens = page.getByRole('complementary', { name: stage.startsWith('阶段 2') ? '左肺 · 肺泡摄氧' : '右股外侧肌 · 毛细血管交换' });
      await lens.waitFor();
      await page.waitForFunction(() => {
        const rect = document.querySelector('.oxygen-lens')?.getBoundingClientRect();
        const panel = document.querySelector('.oxygen-panel')?.getBoundingClientRect();
        const tag = document.querySelector('[data-cell-id="R1"]')?.getBoundingClientRect();
        if (!rect || !panel || !tag) return false;
        const clearOfCell = rect.left >= tag.right || rect.right <= tag.left || rect.top >= tag.bottom || rect.bottom <= tag.top;
        return clearOfCell && rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.bottom <= panel.top;
      });
    }
    await button('退出演示').click();
    await hud.waitFor({ state: 'hidden' });
    check(report.pageErrors.length === 0, report.pageErrors.join('\n'));
    return { status: 'passed', ...report, naturalEnd: 32, replay: true, leftLung: true, mobileLayout: true };
  } finally {
    page.off('pageerror', onError);
    if (viewport) await page.setViewportSize(viewport);
    await page.goto(startUrl);
  }
}

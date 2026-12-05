"""Production browser walk. Requires Python playwright, Chromium and Pillow.
ATLAS_URL overrides the local preview; screenshots go to ATLAS_EVIDENCE when set."""
from playwright.sync_api import sync_playwright, expect
from PIL import Image, ImageChops, ImageStat
from io import BytesIO
from pathlib import Path
import os
url=os.getenv('ATLAS_URL','http://127.0.0.1:3016/')
out=os.getenv('ATLAS_EVIDENCE')
def save(page,name):
    if out:page.screenshot(path=str(Path(out)/(name+'.png')))
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel=os.getenv('ATLAS_BROWSER','chromium-headless-shell'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1200,'height':820},device_scale_factor=1)
    page.set_default_timeout(30000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url)
    def btn(name):return page.get_by_role('button',name=name,exact=True)
    def click(name):print('click:',name,flush=True);btn(name).click()
    def stage(s):expect(page.locator('.lesson-kicker')).to_contain_text(s)
    def frame():page.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
    def area():return Image.open(BytesIO(page.screenshot(clip={'x':340,'y':200,'width':400,'height':410}))).convert('RGB')
    expect(btn('基础生理')).to_be_enabled(timeout=120000)
    click('Organs');layers=page.get_by_role('switch').evaluate_all("els=>els.map(e=>e.getAttribute('aria-checked'))")
    click('Search anatomy');page.get_by_role('combobox').fill('胰腺');page.get_by_role('option',name='pancreas',exact=False).first.click()
    expect(btn('学习生理过程：餐后血糖调节')).to_be_visible()
    click('Isolate structure');frame()
    # Move away from preset before taking the pre-course image.
    page.mouse.move(560,405);page.mouse.down();page.mouse.move(602,410,steps=5);page.mouse.up();page.wait_for_timeout(1800)
    original=area();click('学习生理过程：餐后血糖调节');stage('课程导读')
    expect(page.locator('.organ-pin')).to_have_text('胰腺')
    click('开始课程');stage('第 1 幕');expect(page.locator('.organ-pin')).to_have_count(4)
    click('摄入一顿含碳水化合物的餐食');stage('第 2 幕');click('暂停动画');expect(page.locator('.absorb')).to_have_css('animation-play-state','paused');click('继续动画')
    click('下一步');stage('0/4')
    for k in (1,2):click('下一步');stage(str(k)+'/4')
    click('葡萄糖进入小肠');expect(page.get_by_role('status')).to_contain_text('不是肠道吸收');expect(page.locator('svg')).not_to_have_count(0)
    click('回到相关步骤');stage('3/4');click('上一步');stage('2/4');click('颗粒胞吐')
    click('下一步');stage('3/4');click('下一步');stage('4/4');save(page,'beta')
    click('下一步');stage('第 4 幕');click('下一步');stage('第 5 幕')
    for b in ('看骨骼肌','看肝脏','并排比较','看肝脏','看骨骼肌','并排比较'):click(b);expect(btn(b)).to_have_attribute('aria-pressed','true')
    click('肝 → 血：葡萄糖输出减少');click('回到相关步骤');expect(btn('看骨骼肌')).to_have_attribute('aria-pressed','true')
    click('并排比较');click('囊泡 → 膜上 GLUT4 增多');save(page,'comparison')
    click('下一步');stage('第 6 幕');expect(page.locator('.trend-stroke')).to_have_count(0)
    click('开始回落');click('没有');expect(page.get_by_role('status')).to_contain_text('净增加');click('有');expect(page.locator('.trend-stroke')).to_have_count(1)
    click('为什么钙要进入细胞？');stage('3/4');click('退出');frame();expect(btn('Show surrounding anatomy')).to_be_visible()
    assert layers==page.get_by_role('switch').evaluate_all("els=>els.map(e=>e.getAttribute('aria-checked'))");restored=area();delta=max(ImageStat.Stat(ImageChops.difference(original,restored)).mean)
    print(f'Isolated, rotated pancreas restored: mean per-channel viewport difference <= {delta:.3f}/255',flush=True);assert delta<3
    expect(page.locator('.organ-pin')).to_have_count(0);expect(page.locator('canvas')).to_have_count(1)
    click('Close');page.set_viewport_size({'width':390,'height':844});page.emulate_media(reduced_motion='reduce')
    click('基础生理');click('第一课｜餐后血糖怎样回落？');stage('课程导读');click('开始课程');click('摄入一顿含碳水化合物的餐食')
    expect(page.locator('.absorb')).to_have_css('animation-name','none');save(page,'narrow-reduced')
    page.keyboard.press('ArrowRight');stage('0/4');page.keyboard.press('ArrowLeft');stage('第 2 幕')
    page.evaluate("for(let i=0;i<8;i++)window.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}))");frame();expect(page.locator('canvas')).to_have_count(1);page.keyboard.press('ArrowLeft');stage('第 2 幕');
    click('重播本步');expect(page.locator('.absorb')).to_have_count(1);click('退出')
    expect(page.locator('.absorb,.organ-pin,.course-ui')).to_have_count(0);expect(page.locator('canvas')).to_have_count(1)
    assert not errors,errors
    print('PASS: search + catalog, six scenes, four beta triggers, alternate branch orders, quiz feedback/deep links, replay, keyboard, camera/selection restoration, narrow reduced-motion re-entry and cleanup.')
    browser.close()



# 415 第十六课｜葡萄糖怎样穿过空肠上皮

[打开独立本地课程](http://127.0.0.1:4174/?view=jejunal-glucose)。点原人体上的**近段空肠**，沿一段放大的肠壁截面，看同一个葡萄糖分子从肠腔侧进入上皮细胞，再经基底外侧膜到达组织液侧。留意两处膜各用不同的转运体：顶端靠 Na⁺ 梯度同向转运，基底外侧靠顺浓度易化扩散；中间的钠泵不搬葡萄糖，只维持顶端所需的 Na⁺ 梯度。

## 看什么，为什么

| 教学时间 | 原位观察 |
| --- | --- |
| 0–5 秒 · 定位 | 一个葡萄糖停在肠腔侧，与顶端刷状缘膜之间留有空隙。原图谱的肠壁片段用于定位，细胞与两层膜是放大示意。 |
| 5–11 秒 · 同向转运 | SGLT1 在顶端膜高亮；葡萄糖与一枚 Na⁺ 一起向细胞内移动，进入细胞质后停在膜内侧。 |
| 11–16.5 秒 · 钠泵 | 基底外侧膜上的泵环高亮，Na⁺ 从胞内被泵出；葡萄糖此时不动。 |
| 16.5–23 秒 · 易化扩散 | GLUT2 高亮，葡萄糖顺浓度穿出基底外侧膜，进入组织液侧。 |
| 23–30 秒 · 入血 | 葡萄糖已在组织液中，可进入绒毛毛细血管。演示自行停止时标题变为「葡萄糖已到达组织液，可进入绒毛毛细血管」，保留重播。 |

- **机制依据：**肠腔葡萄糖经顶端膜的钠–葡萄糖同向转运体（SGLT1）与 Na⁺ 一起进入上皮细胞，Na⁺ 顺电化学梯度提供驱动力；基底外侧膜的 Na⁺/K⁺ 泵消耗 ATP 把 Na⁺ 泵出，维持胞内低 Na⁺；胞内积累的葡萄糖再经基底外侧膜 GLUT2 顺浓度进入组织液，这一步不直接耗能。[OpenStax《Anatomy and Physiology 2e》§23.7：化学消化与吸收](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-7-chemical-digestion-and-absorption-a-closer-look)
- **解剖依据：**原图谱分割的近段空肠 `FJ2606 / FMA16981` 是一段管状肠壁，课程在其上选一处代表性截面。相邻的两段近段空肠 `FJ2617`、`FJ2622`、`FJ2623` 保留在视野里提供肠襻方位。不延伸到门静脉、肝或血糖调节。
- **示意边界：**原图谱分割的是整段肠壁，不是单个上皮细胞。细胞、顶端膜、基底外侧膜、SGLT1、GLUT2、泵环和 Na⁺ 标记均为放大示意；位置沿一条固定截面方向按固定比例排布。30 教学秒、标记尺寸和膜间距不表示真实转运速率或细胞尺寸。未逐条核对特定年度 415 考纲。

## 网格与时序复核

入口为近段空肠 `FJ2606 / FMA16981`（201 个顶点、308 个三角面）。沿固定截面方向从肠腔中点向两侧与原三角面求交：向组织液侧命中壁面 **0.013434** 图谱单位，反向命中对侧壁 **0.008397**。顶端膜在壁面前 0.001104、基底外侧膜在壁面后 0.001095、组织液取样点在壁面后 0.003095 处，均在正确的侧别。四个站位到壁面的距离依次为 0.01233 / 0.01343 / 0.01453 / 0.01653。

两个视口的入口像素以及上下左右各偏两像素的取点，第一命中均为近段空肠。以 0.01 教学秒遍历 **3,001 个时刻**：五阶段依次出现；葡萄糖位置单调推进，9.62 秒由肠腔进入细胞质，20.4 秒由细胞质进入组织液；SGLT1、泵、GLUT2 的高亮与 Na⁺ 标记出现在各自阶段；30 秒自然终态。[几何与时序读数](../output/playwright/jejunal-glucose-lesson16/desktop-1796402611577/geometry.json) · [几何检查脚本](../scripts/check-jejunal-glucose.mjs) · [地标和共享时序](../app/lesson/jejunalGlucose.ts)

## 独立本地浏览器验收

桌面鼠标在 `(700,380)`、模拟触屏在 `(92,247)` 实点原 WebGL 画布。两端均收到浏览器可信事件，在**同一画布**上自然经过五阶段，各记录 0–30 秒的全部 **301 个显示刻度**、零进度输入。终态标题为「葡萄糖已到达组织液，可进入绒毛毛细血管」，暂停按钮消失，保留重播。[桌面报告](../output/playwright/jejunal-glucose-lesson16/desktop-1796402611577/acceptance.json) · [模拟触屏报告](../output/playwright/jejunal-glucose-lesson16/touch-1796403354908/acceptance.json) · [浏览器验收脚本](../scripts/validate-jejunal-glucose.js)

以下读数来自**原人体截图**，不含面板示意图。在「肠腔侧」与「组织液侧」两个标签之间取直线，葡萄糖标记投影到该线的位置为分数（肠腔侧 0，组织液侧 1）；同时按精确色值统计原画布上的葡萄糖、膜、转运体、泵与 Na⁺ 像素。读数用于核对显示顺序，不是对真实浓度或转运速率的测量。

| 原位证据 | 桌面 1280 × 720 | 模拟触屏 375 × 812 |
| --- | --- | --- |
| 2 秒，葡萄糖在肠腔侧，无 Na⁺、无泵环 | 分数 −0.003；[定位帧](../output/playwright/jejunal-glucose-lesson16/desktop-1796402611577/02-rest.png) | 分数 −0.008；[定位帧](../output/playwright/jejunal-glucose-lesson16/touch-1796403354908/02-rest.png) |
| 8 秒，SGLT1 高亮，葡萄糖与 Na⁺ 一起向内移动 | 分数 0.410，SGLT1 64 像素，Na⁺ 119 像素；[同向转运](../output/playwright/jejunal-glucose-lesson16/desktop-1796402611577/03-enter.png) | 分数 0.421，SGLT1 26 像素，Na⁺ 41 像素；[同向转运](../output/playwright/jejunal-glucose-lesson16/touch-1796403354908/03-enter.png) |
| 10.6 秒，葡萄糖已在细胞质，SGLT1 仍高亮 | 分数 0.786，葡萄糖 300 像素；[进入细胞](../output/playwright/jejunal-glucose-lesson16/desktop-1796402611577/04-cytosol.png) | 分数 0.793，葡萄糖 106 像素；[进入细胞](../output/playwright/jejunal-glucose-lesson16/touch-1796403354908/04-cytosol.png) |
| 14 秒，泵环高亮，Na⁺ 被泵出，葡萄糖停在原处 | 分数 0.786，泵 372 像素，Na⁺ 140 像素；[钠泵](../output/playwright/jejunal-glucose-lesson16/desktop-1796402611577/05-pump.png) | 分数 0.793，泵 121 像素，Na⁺ 51 像素；[钠泵](../output/playwright/jejunal-glucose-lesson16/touch-1796403354908/05-pump.png) |
| 18.5 秒，GLUT2 高亮，葡萄糖穿出基底外侧膜 | 分数 0.825，GLUT2 34 像素；[易化扩散](../output/playwright/jejunal-glucose-lesson16/desktop-1796402611577/06-efflux.png) | 分数 0.830，GLUT2 5 像素；[易化扩散](../output/playwright/jejunal-glucose-lesson16/touch-1796403354908/06-efflux.png) |
| 23.5 秒与 30 秒，葡萄糖在组织液侧；终态保留重播 | 分数 1.000；[到达组织液](../output/playwright/jejunal-glucose-lesson16/desktop-1796402611577/07-arrive.png) / [自然终态](../output/playwright/jejunal-glucose-lesson16/desktop-1796402611577/08-ended.png) | 分数 0.994；[到达组织液](../output/playwright/jejunal-glucose-lesson16/touch-1796403354908/07-arrive.png) / [自然终态](../output/playwright/jejunal-glucose-lesson16/touch-1796403354908/08-ended.png) |

- 葡萄糖分数在两端均严格递增（−0.003 → 0.410 → 0.786 → 0.825 → 1.000）；膜标记像素在整段播放中稳定存在，泵环只在 14 秒的钠泵阶段出现，Na⁺ 只在同向转运与钠泵阶段出现。
- 两端均在 21.5 教学秒暂停 1.1 秒：原人体裁剪图、局部图状态及进度均未改变。继续、重播从头（0.3 秒）、阶段前后切换和退出通过。模拟触屏在 375 × 812 与 812 × 375 之间切换时保持暂停，控件与面板均在视口内；不是实体手机测试。
- 桌面另测基础生理目录、定位标签键盘启动、进度键及中文「近段空肠」的详情入口。在普通图谱中搜索「近段空肠」并单独显示，实点同样启动课程。在图谱侧视进入课程、旋转后退出，同一页同一区域截图逐像素相同：[进课前](../output/playwright/jejunal-glucose-lesson16/desktop-1796402611577/side-before.png) / [退出后](../output/playwright/jejunal-glucose-lesson16/desktop-1796402611577/side-after.png)。
- 前十五课逐一回归启动、暂停与退出；其中三课（骨骼肌、肺、股外侧肌乳酸循环）实点原组织，其余十二课通过各自原位标签启动。两端正式报告均无页面或控制台错误。类型、原图谱、交互检查和独立临时目录构建通过。[只读保护检查](../scripts/check-415-protected.mjs)通过：原三卡队列与第四课源码、交接、证据保留，`3016` 返回的 HTML、JS 和 CSS 与保留静态包逐字节相同。

本地实测通过，**待人工确认**。未发布，未推送。

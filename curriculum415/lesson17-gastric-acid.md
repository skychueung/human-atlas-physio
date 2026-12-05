# 415 第十七课｜胃酸分泌与碱潮

[打开独立本地课程](http://127.0.0.1:4174/?view=gastric-acid)。点原人体上的**胃**，沿一处放大的胃壁截面，看同一个壁细胞怎样把一份 H⁺ 送进胃腔、把同一份 HCO₃⁻ 送进血液。留意两侧方向相反：顶端膜用 H⁺/K⁺ 泵把 H⁺ 排进胃腔，基底外侧膜用 Cl⁻/HCO₃⁻ 交换体把 HCO₃⁻ 排进血液，中间的碳酸酐酶只负责把 CO₂ 和水拆成这两份离子。

## 看什么，为什么

| 教学时间 | 原位观察 |
| --- | --- |
| 0–4 秒 · 定位 | 胃腔侧与血液侧之间是一层放大的壁细胞截面，两侧各留空隙。原图谱的胃用于定位，细胞与两层膜是放大示意。 |
| 4–10 秒 · 碳酸酐酶 | CO₂ 从血液侧移入壁细胞；碳酸酐酶高亮后，CO₂ 消失，同一位置出现一枚 H⁺ 和一枚 HCO₃⁻。 |
| 10–17 秒 · 质子泵 | 顶端膜的 H⁺/K⁺ 泵高亮，H⁺ 向胃腔侧移动并停在腔侧；Cl⁻ 随后沿同一方向进入胃腔。 |
| 17–24 秒 · 碱潮 | 基底外侧的 Cl⁻/HCO₃⁻ 交换体高亮，HCO₃⁻ 穿出基底外侧膜，进入血液侧并停在那里。 |
| 24–30 秒 · 终态 | H⁺ 留在胃腔、HCO₃⁻ 留在血液侧，两侧各有一枚静止标记。演示自行停止时标题变为「胃腔变酸，血液暂时偏碱」，保留重播。 |

- **机制依据：**壁细胞内，CO₂ 与水在碳酸酐酶（CAII）作用下生成碳酸，随即解离为 H⁺ 和 HCO₃⁻；顶端膜的 H⁺/K⁺-ATPase 消耗 ATP 把 H⁺ 泵入胃腔、把 K⁺ 换回细胞，Cl⁻ 经顶端氯通道随之进入，与 H⁺ 组成盐酸；留在胞内的 HCO₃⁻ 经基底外侧的 Cl⁻/HCO₃⁻ 交换体（AE2）进入血液，使餐后静脉血短暂偏碱，即「碱潮」。[OpenStax《Anatomy and Physiology 2e》§23.4：胃](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-4-the-stomach) · [Engevik, Kaji & Goldenring, *The Physiology of the Gastric Parietal Cell*, 2020（PMC7327232）](https://europepmc.org/article/PMC/PMC7327232) · [Do, Vasquez & Soleimani, *Metabolic Alkalosis: Core Curriculum 2022*（PMC10947768）](https://europepmc.org/article/PMC/PMC10947768)
- **解剖依据：**原图谱中胃是单个网格 `FJ2564 / FMA7148`（852 个顶点、1,686 个三角面）。课程在胃大弯侧选一处表面法线朝向镜头的三角形，沿其法线方向做固定截面。不延伸到食管、十二指肠或肾脏对碱潮的后续代偿。
- **示意边界：**原图谱分割的是整个胃，不是单个腺体或壁细胞。细胞、顶端膜、基底外侧膜、H⁺/K⁺ 泵、Cl⁻/HCO₃⁻ 交换体与四种离子标记均为放大示意；位置沿一条固定截面方向按固定比例排布，横截面人为加宽以便阅读。30 教学秒、标记尺寸和膜间距不表示真实分泌速率、细胞尺寸或胃内 pH。未逐条核对特定年度 415 考纲。

## 网格与时序复核

入口为胃 `FJ2564 / FMA7148`。从壁面取样点向胃腔一侧 0.0065 图谱单位处设胃腔站位，向血液一侧 0.0031 处设血液站位：胃腔站位与原三角面恰好相交 **1 次**（即仍在胃腔内），血液站位相交 **0 次**（已在胃壁外），反向到对侧胃壁为 **0.0759**，说明胃腔站位确实在胃腔里而不是穿透到另一侧。顶端膜在壁面前 0.0011、基底外侧膜在壁面后 0.0011，各自位于正确的侧别。两个视口的入口像素以及上下左右各偏两像素的取点，第一命中均为胃。

以 0.01 教学秒遍历 **3,001 个时刻**：五阶段依次出现（0/1/2/3/4）；7.6 秒发生碳酸酐酶拆分；H⁺ 分数沿「胃腔 0 → 血液 1」单调下降（0.677 → 0.421 → 0），HCO₃⁻ 分数单调上升（0.677 → 1），Cl⁻ 分数由 0.023 降到 0；泵在 10–17 秒高亮、交换体在 17–24 秒高亮；30 秒自然终态。[几何与时序读数](../output/playwright/gastric-acid-lesson17/desktop-1796408786711/geometry.json) · [几何检查脚本](../scripts/check-gastric-acid.mjs) · [地标和共享时序](../app/lesson/gastricAcid.ts)

## 独立本地浏览器验收

桌面鼠标在 `(732,268)`、模拟触屏在 `(118,177)` 实点原 WebGL 画布。两端均收到浏览器可信事件，在**同一画布**上自然经过五阶段，各记录 0–30 秒的全部 **301 个显示刻度**、零进度输入。终态标题为「胃腔变酸，血液暂时偏碱」，暂停按钮消失，保留重播。[桌面报告](../output/playwright/gastric-acid-lesson17/desktop-1796408786711/acceptance.json) · [模拟触屏报告](../output/playwright/gastric-acid-lesson17/touch-1796408873125/acceptance.json) · [浏览器验收脚本](../scripts/validate-gastric-acid.js)

以下读数来自**原人体截图**，不含面板示意图。在「胃腔侧」与「血液侧」两个标签之间取直线，H⁺ 标记投影到该线的位置为分数（胃腔侧 0，血液侧 1）；同时按精确色值统计原画布上的 H⁺、CO₂、HCO₃⁻、Cl⁻、膜、泵与交换体像素。读数用于核对显示顺序，不是对真实分泌速率或胃内 pH 的测量。

| 原位证据 | 桌面 1280 × 720 | 模拟触屏 375 × 812 |
| --- | --- | --- |
| 2 秒，定位：无离子标记，两层膜静止 | H⁺ 0 像素，膜 615 像素；[定位帧](../output/playwright/gastric-acid-lesson17/desktop-1796408786711/02-rest.png) | H⁺ 0 像素，膜 185 像素；[定位帧](../output/playwright/gastric-acid-lesson17/touch-1796408873125/02-rest.png) |
| 6 秒，CO₂ 从血液侧移入细胞 | CO₂ 255 像素；[碳酸酐酶](../output/playwright/gastric-acid-lesson17/desktop-1796408786711/03-enzyme.png) | CO₂ 67 像素；[碳酸酐酶](../output/playwright/gastric-acid-lesson17/touch-1796408873125/03-enzyme.png) |
| 8.5 秒，拆分：CO₂ 消失，H⁺ 与 HCO₃⁻ 同处胞内 | 分数 0.660，H⁺ 404 像素，HCO₃⁻ 333 像素；[拆分](../output/playwright/gastric-acid-lesson17/desktop-1796408786711/04-split.png) | 分数 0.667，H⁺ 157 像素，HCO₃⁻ 131 像素；[拆分](../output/playwright/gastric-acid-lesson17/touch-1796408873125/04-split.png) |
| 12 秒，H⁺/K⁺ 泵高亮，H⁺ 向胃腔移动 | 分数 0.421，泵 226 像素；[质子泵](../output/playwright/gastric-acid-lesson17/desktop-1796408786711/05-pump.png) | 分数 0.427，泵 76 像素；[质子泵](../output/playwright/gastric-acid-lesson17/touch-1796408873125/05-pump.png) |
| 15 秒，H⁺ 已到胃腔侧，Cl⁻ 进入 | 分数 −0.001，泵 352 像素；[进入胃腔](../output/playwright/gastric-acid-lesson17/desktop-1796408786711/06-lumen.png) | 分数 −0.003，泵 126 像素；[进入胃腔](../output/playwright/gastric-acid-lesson17/touch-1796408873125/06-lumen.png) |
| 18.5 秒，Cl⁻/HCO₃⁻ 交换体高亮，HCO₃⁻ 穿出基底外侧 | 交换体 70 像素，H⁺ 仍在胃腔侧；[碱潮](../output/playwright/gastric-acid-lesson17/desktop-1796408786711/07-exchange.png) | 交换体 29 像素；[碱潮](../output/playwright/gastric-acid-lesson17/touch-1796408873125/07-exchange.png) |
| 22 秒与 30 秒，HCO₃⁻ 停在血液侧；终态保留重播 | 交换体 121 像素，H⁺ 在胃腔侧；[到达血液](../output/playwright/gastric-acid-lesson17/desktop-1796408786711/08-base.png) / [自然终态](../output/playwright/gastric-acid-lesson17/desktop-1796408786711/09-ended.png) | 交换体 49 像素；[到达血液](../output/playwright/gastric-acid-lesson17/touch-1796408873125/08-base.png) / [自然终态](../output/playwright/gastric-acid-lesson17/touch-1796408873125/09-ended.png) |

- H⁺ 分数在两端均沿「胃腔 → 血液」严格下降（0.660 → 0.421 → −0.001），即标记持续向胃腔侧移动；膜标记像素在整段播放中稳定存在，泵环只在 12–15 秒的质子泵阶段出现，交换体只在 18.5–22 秒的碱潮阶段出现。
- 两端均在 21.5 教学秒暂停 1.1 秒：原人体裁剪图、局部图状态及进度均未改变。继续、重播从头（0.3 秒）、阶段前后切换和退出通过。模拟触屏在 375 × 812 与 812 × 375 之间切换时保持暂停，控件与面板均在视口内；不是实体手机测试。
- 桌面另测基础生理目录、定位标签键盘启动、进度键及中文「胃」的详情入口。在普通图谱中搜索「胃」并单独显示，实点同样启动课程。在图谱侧视进入课程、旋转后退出，同一页同一区域截图逐像素相同：[进课前](../output/playwright/gastric-acid-lesson17/desktop-1796408786711/side-before.png) / [退出后](../output/playwright/gastric-acid-lesson17/desktop-1796408786711/side-after.png)。
- 前十六课逐一回归启动、暂停与退出；其中三课（骨骼肌、肺、股外侧肌乳酸循环）实点原组织，其余十三课通过各自原位标签启动。两端正式报告均无页面或控制台错误。类型、原图谱、交互检查和独立临时目录构建通过。[只读保护检查](../scripts/check-415-protected.mjs)通过：原三卡队列与第四课源码、交接、证据保留，`3016` 返回的 HTML、JS 和 CSS 与保留静态包逐字节相同。

本地实测通过，**待人工确认**。未发布，未推送。

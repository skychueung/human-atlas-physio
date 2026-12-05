# 415 第八课｜单眼受光与双眼缩瞳

[打开本地课程](http://127.0.0.1:4174/?view=pupillary-reflex)。点人体**自身右眼的虹膜**开始（正面看在观察者左边）。射入右眼的是光；从右眼传往中脑、再传往双眼的是神经信号。左眼没有受到这束光的直接照射。

## 五个时段

| 教学秒 | 看哪里 | 生理过程 |
| --- | --- | --- |
| 0–5 | 右侧瞳孔和视网膜 | 入射光穿过瞳孔到达视网膜。持续的单侧光照使后续双侧反应可以对比。 |
| 5–11 | 右视神经、视交叉与两侧视束 | 右眼视网膜神经节细胞的轴突通过视神经。鼻侧纤维交叉，颞侧纤维同侧行进；两侧视束都有来自右眼的输入。不是一条轴突在视交叉处分叉。 |
| 11–16 | 中脑顶盖前区 | 顶盖前区向两侧动眼神经副核（Edinger–Westphal 核的节前神经元群）投射。这解释了为什么刺激一只眼能驱动两侧传出。 |
| 16–22 | 两侧动眼神经、睫状神经节与睫状短神经 | 副交感节前纤维随动眼神经走行，在同侧睫状神经节换元；节后纤维经睫状短神经到达虹膜的瞳孔括约肌。 |
| 22–28 | 对照两眼的孔径 | 两侧瞳孔括约肌收缩。右眼是直接对光反射，未受直接照射的左眼是间接（共同）对光反射。结束时光照仍在，不演示撤光后的再扩瞳。 |

## 解剖地标与依据

- 虹膜：右 `FJ1348 / FMA58236`，左 `FJ1297 / FMA58237`。真实点击落在环形组织上，而不是点中央瞳孔的空处。右视网膜视部 `FJ1367`、右视神经 `FJ1364`、视交叉 `FJ1818/FJ1771`、右/左视束 `FJ1820/FJ1773` 定位传入段。中脑 `FJ1817/FJ1770` 用于定位中央接替。
- 两侧睫状神经节（右 `FJ1339`、左 `FJ1288`）、睫状短神经（右 `FJ1370`、左 `FJ1319`）及动眼神经下支（右 `FJ1344`、左 `FJ1293`）用于定位传出段。顶盖前区、动眼神经副核和瞳孔括约肌未用独立网格分割；连线与孔径变化是示意，不是逐束追踪、实测瞳孔直径或反射潜伏期。
- 已核对 [UTHealth Houston《Neuroscience Online》第 III 部分，第 7 章，图 7.3](https://nba.uth.tmc.edu/neuroscience/s3/chapter07.html) 的对光反射通路、顶盖前区的双侧投射、睫状神经节至虹膜括约肌的传出，以及直接和间接反应的定义。[OpenStax《Anatomy and Physiology 2e》§16.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/16-3-the-cranial-nerve-exam) 的瞳孔反射正文亦区分视网膜传入和节后纤维支配的环形肌。视交叉处的部分交叉另核对了 [OpenStax §14.2，图 14.22](https://openstax.org/books/anatomy-and-physiology-2e/pages/14-2-central-processing)：鼻侧视网膜轴突交叉，颞侧视网膜轴突保持在同侧。备考关联为神经反射与自主神经；未核对具体年度细纲。

## 本地验收｜待人工确认

**桌面自然播放。** 在 `4174` 的 1280 × 720 预览中，先点左虹膜，课程未启动；随后用鼠标在 `(692, 439)` 点中右虹膜的 `CANVAS`。首遍未暂停、未切阶段、未拖进度，记录到从 0 到 28 教学秒的 281 个刻度，进度条输入为 0。右眼受光、视神经传入、中脑双侧投射、双侧传出、缩瞳五个阶段依次出现，28 秒自然停在「右眼仍受光，双眼瞳孔均已缩小」。[桌面原始记录](../output/playwright/pupillary-reflex-lesson08/desktop-1796177489210/acceptance.json)

| 对照实际画面 | 2.7 秒：受光 | 28 秒：自然终态 |
| --- | --- | --- |
| 人体画布上瞳孔深色区域（右 / 左，像素数） | 574 / 652 | 91 / 120 |
| 人体画布上两眼附近的入射光束（右 / 左，像素数） | 192 / 0 | 165 / 0 |
| 同步放大图中瞳孔半径（右 / 左，SVG 单位） | 8.12 / 8.12 | 3.64 / 3.64 |

光束接触右侧瞳孔，不止于虹膜边缘；左侧取样区两个时点都没有光束像素。体内传入和传出时各自的示踪点均移动。两瞳的放大图半径在 23 秒同为 7.65、25.1 秒同为 5.08，虹膜外缘半径始终为 14。像素计数受投影和右眼光束遮盖影响，不能用来比较真实瞳孔直径。 [右眼受光](../output/playwright/pupillary-reflex-lesson08/desktop-1796177489210/02-right-light.png) · [视神经传入](../output/playwright/pupillary-reflex-lesson08/desktop-1796177489210/03-afferent.png) · [中脑投射](../output/playwright/pupillary-reflex-lesson08/desktop-1796177489210/04-central.png) · [双侧传出](../output/playwright/pupillary-reflex-lesson08/desktop-1796177489210/05-efferent.png) · [双瞳缩小](../output/playwright/pupillary-reflex-lesson08/desktop-1796177489210/06-both-closing.png) · [自然终态](../output/playwright/pupillary-reflex-lesson08/desktop-1796177489210/07-terminal.png)

- **播放与退出。** 重播后在 7.0 秒暂停 1.15 秒，时钟、眼部图和人体上的传入信号均冻结；旋转时右虹膜定位由 `(692, 439)` 移至 `(885, 501)`，继续后时钟恢复。阶段前后切换、键盘调进度及键盘启动均通过。从侧视进课，旋转后退出，原 510 × 550 像素侧视区域逐像素相同。[进课前侧视](../output/playwright/pupillary-reflex-lesson08/desktop-1796177489210/side-before.png) · [退出后侧视](../output/playwright/pupillary-reflex-lesson08/desktop-1796177489210/side-after.png)
- **窄屏。** 375 × 812 触屏模拟器在 `(76, 308)` 以 `touch` 命中右虹膜画布。可在 14 秒检查中脑双侧投射，再到 25.5 秒对照双瞳缩小，继续、暂停并退出。光源离左屏边仍有 17 像素，两眼标签、阶段按钮和进度控件均在屏内。[触屏截图](../output/playwright/pupillary-reflex-lesson08/touch-1796177496173/02-touch-constriction.png) · [触屏原始记录](../output/playwright/pupillary-reflex-lesson08/touch-1796177496173/acceptance.json)
- **入口与保护。** 目录、中文「右虹膜」详情以及普通图谱中单独显示右虹膜后实点 `(536, 330)` 均能开课。前七课逐一验证原器官标签启动、暂停和退出。类型、模型、交互检查和独立临时目录构建通过，仅有分块大小提示。原三卡队列、第四课交接和证据的哈希未变，`3016` 仍提供原有 JS/CSS；没有发布或推送。[浏览器验收脚本](../scripts/validate-pupillary-reflex.js)

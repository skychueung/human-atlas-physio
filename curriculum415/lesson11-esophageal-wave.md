# 415 第十一课｜食管蠕动：同一食团怎样进入胃

点人体上的食管，跟随一个蓝色食团从食管上段进入胃。先看食团后方哪一段管壁在收缩，再看食管下端的括约区何时舒张、何时恢复张力。适用情境是健康成人的一次吞咽，从食管期开始。[打开本地课程](http://127.0.0.1:4174/?view=esophageal-wave)

| 教学时间 | 食团与管壁 | 食管下括约区 |
| --- | --- | --- |
| 0–4 秒 | 食团已进入食管上段 | 从静息状态开始舒张 |
| 4–13 秒 | 食团后方的环行肌收缩，管腔变窄。前方管段舒张，容纳向胃移动的食团 | 在食团抵达前已舒张 |
| 13–21 秒 | 相邻管段依次收缩，推进波向胃侧传递 | 位于食管下端，保持低阻力 |
| 21–27 秒 | 同一食团通过食管胃交界，推进波在食管内结束 | 食团通过时保持舒张 |
| 27–32 秒 | 食团已完全入胃 | 恢复静息张力，有助于限制胃内容物反流 |

## 科学依据与图谱范围

- OpenStax 对食管期的描述涵盖蠕动传播、食管下括约区舒张和食团入胃。膈肌也有助于抗反流。NIDDK 的消化道说明给出食物后方肌肉收缩、前方舒张的方向关系。[OpenStax §23.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-3-the-mouth-pharynx-and-esophagus) · [OpenStax §23.2，图 23.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-2-digestive-system-processes-and-regulation) · [NIDDK 消化道运动](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works#food)
- 食管 `FJ2563 / FMA7131` 和胃 `FJ2564 / FMA7148` 各有一个独立网格。食管的启动锚点取自前壁表面。食团路线取自食管逐层横截面，经食管和胃外形的交界延入胃内。椭球长轴随局部路线转向。[路线与共享时钟](../app/lesson/esophagealWave.ts)
- 蓝色椭球表示始终跟踪的同一食团。棕带着色于食管原三角面，标明此刻收缩的管段。图谱提供静态器官外形，下括约区没有独立分割网格。固定高度的两道标记用间距表示舒张和复位，局部管腔变化则由同一时钟驱动的展开纵剖展示。示踪标记透过器官表面可见。[人体绘制](../app/lesson/esophagealWaveFlow.ts) · [同步纵剖](../app/lesson/EsophagealWaveHUD.tsx)
- 教学秒、食团大小、剖面管径和标记间距用于说明先后顺序与方向。课程限于食管推进，未核对特定年度 415 细纲。

## 网格路线核验

在原图谱上逐一检查 321 个教学刻度，每次检查食团中心、72 个椭球表面方向及六个轴端点，共 25,359 个采样点。针对食管胃交界，另在 21–24.5 教学秒间每隔 0.025 秒加密采样，共 41,595 点。修正长轴朝向后，先前在 22.9 秒出界的弯段及全程均通过检查。食团通过时括约区已舒张，27 秒起的所有终段采样点均在胃外形内、食管外形外。此项检查针对图谱外形，管腔舒张及收缩的教学形态见同步纵剖。[可重复运行的检查](../scripts/check-swallow-route.mjs)

另取同一桌面视角的三个分步画面，把棕色收缩带的实际像素反投影到原食管三角面。9、17 和 22.1 教学秒分别测得 224、189 和 240 个棕色像素，全部命中当时收缩高度内的食管壁。最初用静息组织颜色识别时，较浅的下段被低估，最终核对使用原网格。三张图用于辨认管壁位置，自然播放另行记录。[反投影记录](../output/playwright/esophageal-wave-lesson11/desktop-1796185232941/wall-registration.json) · [上段](../output/playwright/esophageal-wave-lesson11/desktop-1796185232941/wall-upper.png) · [中段](../output/playwright/esophageal-wave-lesson11/desktop-1796185232941/wall-middle.png) · [下段](../output/playwright/esophageal-wave-lesson11/desktop-1796185232941/wall-distal.png)

## 从人体实点到自然终态

- **桌面。** 1280 × 720 下，鼠标在 `(813, 195)` 点中食管画布。五阶段按序出现，从 0 到 32 教学秒记录 321 个刻度，进度输入为 0。每个刻度检查到同一张人体画布、同一个剖面食团元素。下括约区固定在纵剖 `x=225`，7 秒时已达最大开度；21.6–22.5 秒食团轮廓经过该处时保持舒张。32 秒食团完全位于胃侧，开度回到起点，推进波消失。开度从 2.8 增至 24.8 再回到 2.8，均为纵剖绘图单位。[逐刻记录](../output/playwright/esophageal-wave-lesson11/desktop-1796185528443/acceptance.json) · [自然终态](../output/playwright/esophageal-wave-lesson11/desktop-1796185528443/natural-desktop-terminal.png)
- **手机。** 375 × 812 触屏模拟器在 `(166, 124)` 以 `touch` 点中食管画布，完整记录 321 个刻度和五个阶段，进度输入为 0。32 秒自然停在「食团已入胃，下括约区恢复张力」。早期一次采集用了浏览器默认的 30 秒等待期限，正式记录使用足以覆盖整课的时限。[触屏逐刻记录](../output/playwright/esophageal-wave-lesson11/touch-1796185083714/acceptance.json) · [触屏自然终态](../output/playwright/esophageal-wave-lesson11/touch-1796185083714/natural-touch-terminal.png)

## 操作与视角

- 自然终态后重播，时钟重新经过 0.3 教学秒。第 6 教学秒暂停 1.15 秒，人体截屏与剖面完全静止。暂停时旋转人体，食管锚点随视角从 `(813, 195)` 移到 `(785, 216)`，继续后时钟恢复。目录、键盘启动、阶段前后切换与进度键均可用。从侧视进课、旋转、退出，同页 510 × 550 像素裁剪区逐像素复原。[操作记录](../output/playwright/esophageal-wave-lesson11/desktop-1796185647079/acceptance.json) · [进课前](../output/playwright/esophageal-wave-lesson11/desktop-1796185647079/side-before.png) · [退出后](../output/playwright/esophageal-wave-lesson11/desktop-1796185647079/side-after.png)
- 手机在 17 教学秒暂停后，从 375 × 812 竖屏转到 812 × 375 横屏再转回。时钟与剖面食团位置保持不动，竖屏时食管锚点回到原位置。横屏的三处标签与控制区均可见。
- 普通图谱中，搜索「食道」并单独显示食管后，点击 `(595, 325)` 的真实网格可以直接启动本课。单独显示胃之后同点保留胃详情。在同页从食管课退出，再点右肺进入第四课，返回第十一课时仍可从食管重新启动。

## 完整浏览器验收与旧课回归

[桌面验收原件](../output/playwright/esophageal-wave-lesson11/desktop-1796185911972/acceptance.json) · [触屏验收原件](../output/playwright/esophageal-wave-lesson11/touch-1796185917842/acceptance.json) · [本机 Playwright CLI 验收脚本](../scripts/validate-esophageal-wave.js)

| 观察时点 | 原人体画布与同步纵剖 |
| --- | --- |
| [9 秒，推进](../output/playwright/esophageal-wave-lesson11/desktop-1796185911972/03-wall-behind.png) | 桌面画布上只有一个蓝色食团，棕带位于食团上方。展开纵剖中，收缩带处的管腔宽约 6.5，食团前方宽约 27.9，单位为 SVG 绘图单位。 |
| [17 秒，提前舒张](../output/playwright/esophageal-wave-lesson11/desktop-1796185911972/04-open-ahead.png) | 收缩带与食团已向下移动。下括约区两侧标记在原位置分开，早于食团抵达。 |
| [22 秒，食团通过](../output/playwright/esophageal-wave-lesson11/desktop-1796185911972/05-passage.png) | 蓝色食团抵达两枚固定标记之间，棕带仍位于其口侧。触屏实测也能辨认这三个标记。[触屏画面](../output/playwright/esophageal-wave-lesson11/touch-1796185917842/05-passage.png) |
| [32 秒，自然结束](../output/playwright/esophageal-wave-lesson11/desktop-1796185911972/06-terminal.png) | 食团在胃内，管壁收缩带消失。桌面画布上两道括约区标记的中心距由舒张时约 28.5 像素回到约 8.6 像素，纵剖同步恢复。[触屏终态](../output/playwright/esophageal-wave-lesson11/touch-1796185917842/06-terminal.png) |

- 完整桌面和触屏用例均先点胃，随后实点食管，从头自然播放至 32 教学秒，再单独核对暂停、继续、重播、阶段跳转和退出。两份报告的自然段均有五个阶段、零进度输入和零页面错误，分别采到 320 和 321 个显示刻度。上节独立的桌面逐刻记录完整采到 321 个刻度。
- 课程目录及中文搜索后的食管详情通过。前十课逐一启动、暂停并退出。其中第四课实点右肺 `(619, 215)`、第九课实点膈肌 `(742, 435)`、第十课实点右肾上腺 `(795, 632)`，其余七课通过各自的定位标签启动。第九课吸气末仍无净气流，第十课末仍有两处反馈标记。
- 图谱资源、原有基础交互、TypeScript 类型检查和独立临时目录构建均通过。Vite 提示主分块超过 500 kB。只读保护检查核对了原三卡队列、第四课文件和原始验收，以及 `3016` 实际提供的首页、JS、CSS。[保护检查](../scripts/check-415-protected.mjs)

# 415 第十四课｜吸气时的声门外展

在原人体上点左侧或右侧环杓后肌。从喉的后上方看，两块肌肉收缩时牵拉各自杓状软骨的肌突。杓状软骨向外转，另一端的声带突就带着声韧带后端向外分开。比较后端的两个圆点与前端的两个方点，可以看到声门裂是从哪里变宽的。[打开独立本地课程](http://127.0.0.1:4174/?view=glottal-opening)

| 教学时间 | 原人体上的观察 |
| --- | --- |
| 0–4 秒 · 静息 | 从健康成人不发声时的通气位开始。左右声韧带之间已有间隙。 |
| 4–9 秒 · 牵拉 | 两侧环杓后肌活动增强，肌突受到牵拉，声带开始外展。 |
| 9–15 秒 · 外展 | 杓状软骨带着声带突转向外侧。后端圆点分开，甲状软骨一侧的前端方点保持原位。 |
| 15–21 秒 · 通气 | 声门裂保持较宽。跟踪同一枚空气标记从咽侧穿过声门，向气管侧移动。 |
| 21–28 秒 · 复位 | 额外的外展减弱，两侧后端回到静息位置。演示自动停止时仍留有通气间隙。 |

## 解剖与生理依据

- 环杓后肌起于环状软骨板后面，止于杓状软骨肌突。肌突受牵引使杓状软骨向外旋转，声带外展，声门裂扩大。[Kenhub 环杓后肌](https://www.kenhub.com/en/library/anatomy/posterior-cricoarytenoid-muscle) · [TeachMeAnatomy 喉肌](https://teachmeanatomy.info/neck/viscera/larynx/muscles/)
- 声韧带位于声带内，前端附着于甲状软骨，后端连到杓状软骨的声带突。因而可以用同一条韧带的两个端点辨认哪一端随杓状软骨运动。[Kenhub 声带与声韧带附着](https://www.kenhub.com/en/library/anatomy/vocal-cords) · [OpenStax《Anatomy and Physiology 2e》§22.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-1-organs-and-structures-of-the-respiratory-system)
- 声门外展提供通道。吸气肌使胸廓扩张，肺泡压降至大气压以下，空气才沿压差流入。动画选取一小部分空气来观察方向，标记出现的时刻不代表真实吸气气流才开始。[OpenStax §22.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing) · [第九课的胸廓、肺泡压与气流](lesson09-tidal-breath.md)
- 课程演示一次从静息通气位开始的较深吸气。图谱定位来自成人参考模型。关节的转动和轻微滑动、教学秒数、标记尺寸及屏幕像素均为定性示意。未逐条核对特定年度 415 细纲。

| 原图谱结构 | 左侧 | 右侧 |
| --- | --- | --- |
| 环杓后肌 | `FJ2782 / FMA46578` | `FJ2800 / FMA46577` |
| 杓状软骨 | `FJ2775 / FMA55114` | `FJ2792 / FMA55113` |
| 声韧带 | `FJ2787 / FMA55246` | `FJ2805 / FMA55245` |

环状软骨 `FJ2769` 和甲状软骨 `FJ2808` 提供固定参照。转动中心取自关节附近的图谱位置，适用于讲解运动方向。两侧的圆点和方点分别取在原声韧带的后、前端顶点。[地标与阶段](../app/lesson/glottalOpening.ts) · [原人体表面运动](../app/lesson/glottalOpeningFlow.ts)

## 原图谱几何复核

- 对同一对持久化的肌肉表面锚点，在 1280 × 720 和 375 × 812 两个视口分别投影，取整到屏幕像素，再用普通图谱的正面三角形拾取。桌面左右分别首命中 `(778,520)`、`(928,511)`，竖屏分别是 `(145,333)`、`(241,328)`。每处向上下左右偏两像素仍先命中同侧肌肉。两份浏览器报告中实际点下的位置与其中两条射线完全一致。
- 在 101 个开度上检查了两侧声韧带后端与对应声带突、肌肉止点附近与对应肌突的相对距离，同时检查前端附着与肌肉下方参照点保持原位。两块杓状软骨向相反方向刚性转动，左右肌肉两参照点之间的距离均缩短。后端标记之间的距离从 0.004633 增至 0.010941 图谱单位。
- 在空气路径上取一条横穿两侧声韧带的固定横线。由该线中心分别向左右投射，首先遇到的都是同侧声韧带的真实三角面。两内壁间距按静息、最大外展、自然终态依次为 **0.003308、0.010116、0.003308 图谱单位**，各可动网格的终态顶点均与原模型重合。
- 从八个可见结构上方的外部沿空气路径检查到标记终点，双面三角形交点为零。以 0.01 教学秒遍历全程 2,801 个时刻，其中显示标记的 600 个时刻均处于完全外展段，标记沿已核实的线段单向下行，穿过两侧声韧带之间的横线。[几何原始结果](../output/playwright/glottal-opening-lesson14/desktop-1796224295829/geometry.json) · [可复跑的几何检查](../scripts/check-glottal-opening.mjs)

## 独立本地浏览器验收

桌面以鼠标实点左环杓后肌 `(778,520)`，模拟触屏以触摸实点右环杓后肌 `(241,328)`。两次事件均落在原 WebGL 画布上。两端各记录了 0 至 28 教学秒的 281 个显示刻度，依次经过五个阶段，整段没有进度输入。自然终态仍在同一画布上，面板显示「声门裂已回到静息通气位」和「重播」。[桌面原始报告](../output/playwright/glottal-opening-lesson14/desktop-1796224295829/acceptance.json) · [模拟触屏原始报告](../output/playwright/glottal-opening-lesson14/touch-1796224310113/acceptance.json) · [验收脚本](../scripts/validate-glottal-opening.js)

下表在原人体截图的同一条横线上辨认两侧声韧带的内缘，分别使用桌面 `y=293` 和竖屏 `y=187`。间隙统计两内缘之间的像素。两组端点的中心距另行测量，侧栏俯视示意不参与这些读数。

| 时刻 | 桌面 / 竖屏间隙（像素） | 画面 |
| --- | --- | --- |
| 2 秒 · 静息 | 47 / 31 | [桌面静息](../output/playwright/glottal-opening-lesson14/desktop-1796224295829/02-rest.png) |
| 7.2 秒 · 牵拉 | 55 / 36 | [环杓后肌颜色加深，后端开始移动](../output/playwright/glottal-opening-lesson14/desktop-1796224295829/03-traction.png) |
| 12.1 秒 · 外展中 | 114 / 73 | [后端向外移动](../output/playwright/glottal-opening-lesson14/desktop-1796224295829/04-opening.png) |
| 15.9 至 19.7 秒 · 通气 | 131 / 84 | [标记在咽侧](../output/playwright/glottal-opening-lesson14/desktop-1796224295829/05-air-above.png) · [移向气管侧](../output/playwright/glottal-opening-lesson14/desktop-1796224295829/06-air-below.png) · [竖屏通气](../output/playwright/glottal-opening-lesson14/touch-1796224310113/06-air-below.png) |
| 24.5 秒 · 复位中 | 85 / 55 | [两侧逐渐回位](../output/playwright/glottal-opening-lesson14/desktop-1796224295829/07-return.png) |
| 28 秒 · 自然终态 | 47 / 31 | [桌面终态](../output/playwright/glottal-opening-lesson14/desktop-1796224295829/08-restored.png) · [竖屏终态](../output/playwright/glottal-opening-lesson14/touch-1796224310113/08-restored.png) |

两后端圆点的中心距在桌面为 67.1 → 158.8 → 67.1 像素，竖屏为 43.2 → 101.6 → 43.2 像素。前端方点的中心距在所测各帧分别保持 21.0 和 14.0 像素。

- 两端均在 18.5 教学秒暂停 1.1 秒，人体裁剪图、侧栏图形和时钟冻结。继续、阶段前后切换、重播和退出通过。模拟触屏在 375 × 812 和 812 × 375 间切换后保持暂停，各控件可见。另在 320 × 568 预览中实点「通气」阶段，面板可纵向滚动，三个原位标签均位于面板上方，页面无横向溢出。
- 桌面从图谱侧视进入课程，暂停时旋转，退出后同页 510 × 550 裁剪图与进课前逐像素相同。[进课前](../output/playwright/glottal-opening-lesson14/desktop-1796224295829/side-before.png) · [退出后](../output/playwright/glottal-opening-lesson14/desktop-1796224295829/side-after.png)
- 桌面还通过基础生理目录、键盘启动和进度键、中文搜索后的声韧带详情。普通图谱里单独显示左环杓后肌，实点 `(595,325)` 同样启动本课。
- 前十三课的启动、暂停和退出均在桌面回归。第二、四、五、八至十三课实点对应网格，其余四课用各自的定位标签。两端正式报告均未记录页面或控制台错误。
- 类型检查、原图谱 2,234 个网格检查、基础交互检查和独立临时目录构建通过。保护检查核对了原三卡与第四课文件，`3016` 返回的 HTML、JS、CSS 与保留的静态包逐字节一致。[保护检查脚本](../scripts/check-415-protected.mjs)

本地实测通过，课程状态为 **待人工确认**。

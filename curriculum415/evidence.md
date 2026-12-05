# 415 原位课程｜验收证据

## body-glucose

2026-12-01，健康成人餐后示例。验收对象是[原位 3D 入口](http://127.0.0.1:3016/?view=body-glucose)，不是首页响应或另一套播放器。问题：餐后葡萄糖从哪里进入循环，为什么随后会回落？以下秒数都是播放器读数，不是人体反应时间。

| 检查 | 本轮实际观察 |
|---|---|
| 入口 | 本地 Chromium 浏览器，1280×720。人体和器官标签可见后，实际点击锚定在模型上的“胰腺 · 点击播放”标签；不是用脚本调用播放函数，也不把这次标签点击记为网格射线点击。开始后首个标题为“小肠吸收葡萄糖”。[入口截图](../output/playwright/body-glucose-20261201/01-ready.png) · [启动快照](../output/playwright/body-glucose-20261201/02-started.yml) |
| 暂停和继续 | 在“胰腺释放胰岛素”暂停于 9.9 秒，按钮变为“继续”。间隔至少 1.5 秒的两帧中，人体区域逐像素一致，进度不变；点“继续”后自然推进至 10.4 秒。[暂停帧](../output/playwright/body-glucose-20261201/02-paused.png) · [稍后同帧](../output/playwright/body-glucose-20261201/02-paused-later.png) |
| 组织响应 | 16.3 秒可见“肝脏和骨骼肌同时响应”，人体上同时标注肝脏减少供糖、增加储存，以及右股外侧肌摄糖增加；播放中的两帧在人体彩色轨迹/信号处发生变化。[并行响应截图](../output/playwright/body-glucose-20261201/03-response.png) |
| 自然终态 | 24.2 秒看到“血糖向基础水平回落”；继续等待至 32/32 自动停止，出现“重播”，再观察至少 1.2 秒仍为 32。全程没有拖动进度、快进或答题。[终态截图](../output/playwright/body-glucose-20261201/04-terminal.png) · [终态快照](../output/playwright/body-glucose-20261201/04-terminal.yml) |
| 退出 | 点“退出演示”后 HUD 和胰腺触发标签消失，人体画布、相机和图层控件恢复，2,229 件可见，浏览器控制台未报错。[直达退出](../output/playwright/body-glucose-20261201/05-exit.png) |
| 原视角的独立复核 | 冷启动直达链接没有入课前视角；退出后与单独打开首页的默认构图有纵向差异，不能据此声称两次导航视角相同。另在**同一页面**选定侧视，保存基线；通过“基础生理”进入同一首课，等到重播再退出。侧视仍选中，可见数仍为 2,229，前后整张截图逐像素一致。[入课前](../output/playwright/body-glucose-20261201/06-side-before.png) · [退出后](../output/playwright/body-glucose-20261201/06-side-after.png) |

**机制与来源。** 模型索引中 `FMA7198` 为胰腺；`FJ1895` 为胰腺网格，`FJ2629` 为胰腺实质。正文使用人体示例，肠道输入渐弱、组织仍摄糖与血糖回落的定性方向相符；同步脉冲不是两个组织在人体内同一秒起效的实测数据。

- OpenStax, *Anatomy and Physiology 2e*（2022），[§23.7](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-7-chemical-digestion-and-absorption-a-closer-look)：核对了小肠绒毛毛细血管吸收水溶性营养物质、经肝门静脉抵达肝的路径。[§17.9](https://openstax.org/books/anatomy-and-physiology-2e/pages/17-9-the-endocrine-pancreas)：核对了吸收后血糖上升刺激胰岛素分泌，以及肝和肌储存糖原的叙述。
- Petersen、Shulman（2018），[Mechanisms of Insulin Action and Insulin Resistance](https://doi.org/10.1152/physrev.00063.2017)：核对题录和摘要；综述区分骨骼肌与肝等靶组织，不作人体动画时序的数据来源。本轮 PMC 全文入口返回 403，未据此宣称核过全文。
- 考试相关性：**备考候选，未核对当年细纲**。本轮不将课程标题或教材章节当成某年 415 必考条款，也不把本次交互验收作为对独立细胞级示意的验收。

## muscle

2026-12-01，健康成人骨骼肌、一次兴奋后舒张的定性示例。问题：一次神经兴奋如何引起肌节收缩，刺激结束后又为什么能回到静息？以下时刻为**播放器读数**，不代表人体反应时间。

| 检查 | 本轮实际观察 |
|---|---|
| 原位器官触发 | [打开第二课](http://127.0.0.1:3016/?view=muscle)，等模型就绪，在画布上实际点中高亮的**右股外侧肌本体**，不是标签或播放按钮。由“运动神经传入兴奋”自动推进至“神经肌接头传递”和“肌膜兴奋，肌质网释钙”。模型索引：`FJ1442` 为 Right vastus lateralis，概念 `FMA38930`。[入口](../output/playwright/muscle-20261201/01-ready.png) · [启动](../output/playwright/muscle-20261201/02-started.png) |
| 暂停 / 继续 | 12.0 秒暂停，间隔超过 1.6 秒的两帧中，人体与肌节示意区逐像素不变，进度仍为 12.0；点“继续”后自然到达 12.5 秒。[暂停](../output/playwright/muscle-20261201/02-paused.png) · [稍后同帧](../output/playwright/muscle-20261201/02-paused-later.png) |
| 收缩 → 舒张 | 21 秒标注“右股外侧肌 · 收缩”，肌肉局部外形改变，局部示意两条 Z 线靠近；27 秒标注“舒张”，Z 线再次分开，钙离子示意点向肌质网回移。[收缩](../output/playwright/muscle-20261201/03-contraction.png) · [舒张](../output/playwright/muscle-20261201/04-relaxation.png) |
| 自然终态 | 未拖动进度、快进或答题，自动停在 32/32，出现“重播”和“回到静息”；再等 1.35 秒读数不变。终态大腿局部与播放前同区域像素一致，Z 线间距和钙点也回到起始位置。[静息截图](../output/playwright/muscle-20261201/05-rest.png) · [终态快照](../output/playwright/muscle-20261201/05-rest.yml) |
| 退出及视角恢复 | 点“退出演示”后课程面板消失，3D 人体、相机与图层控件恢复，2,229 件可见。另在同页侧视经目录进入**同一课**，点肌肉旁标签也能启动；自然结束并退出后，入课前与退出后的整个视口逐像素一致。浏览器控制台无报错。[直达退出](../output/playwright/muscle-20261201/06-exit.png) · [侧视入课前](../output/playwright/muscle-20261201/07-side-before.png) · [侧视退出后](../output/playwright/muscle-20261201/07-side-after.png) |

**来源和边界。** 已核对本课界面所引 OpenStax, *Anatomy and Physiology 2e*（2022），[§10.3 Muscle Fiber Contraction and Relaxation](https://openstax.org/books/anatomy-and-physiology-2e/pages/10-3-muscle-fiber-contraction-and-relaxation)：肌浆 Ca²⁺ 结合肌钙蛋白，ATP 支持横桥循环；随后耗能钙泵将 Ca²⁺ 运回肌质网，肌纤维舒张。整体使用人体网格，钙点和 Z 线是独立的局部示意，不是实测浓度或长度。考试相关性：**备考候选，未核对当年细纲**。

## kidney

2026-12-01，健康成人缺水、血浆渗透压升高的示例。问题：在肾髓质渗透梯度存在时，ADH 如何使集合管回收更多水，最终让尿量减少？下列时间仅为播放器读数；尿流量条是定性示意，不是人体测量值。

| 检查 | 本轮实际观察 |
|---|---|
| 原位启动 | [打开肾脏课](http://127.0.0.1:3016/?view=kidney)，待人体和双肾标签就绪后，直接点击 3D 画布中的**右肾本体**。播放器先显示“垂体后叶释放 ADH”，再显示“循环把信号送到双肾”。模型索引：右肾 `FJ3147` / `FMA7204`，左肾 `FJ3145` / `FMA7205`。[起点](../output/playwright/kidney-20261201/01-ready.png) · [启动](../output/playwright/kidney-20261201/02-started.png) |
| 暂停与继续 | “集合管增加水通道”阶段 15.0 秒暂停；超过 1.6 秒后进度仍为 15.0，人体及局部示意区不变。点“继续”后进度自然推进至 15.5 秒，随后三个 AQP2 标记到达管腔侧膜。[暂停](../output/playwright/kidney-20261201/03-paused.png) · [稍后同帧](../output/playwright/kidney-20261201/03-paused-later.png) |
| 水的方向 | 在自然播放中追踪同一个蓝色水点，依次进入**管腔 → 主细胞 → 间质 → 直小血管**所示的区域。两侧人体肾脏标签同时显示“水重吸收 ↑”。[水重吸收画面](../output/playwright/kidney-20261201/04-reabsorption.png) |
| 自然终态 | 无拖动、快进或答题。出现“排出的尿量减少”后，相对尿流量条继续缩短，但未归零。自然停在 32/32 时出现“重播”，再等 1.4 秒仍为 32；终态明确是尿量减少，不是停止排尿。[尿流量开始下降](../output/playwright/kidney-20261201/05-flow-falling.png) · [终态](../output/playwright/kidney-20261201/06-terminal.png) · [终态快照](../output/playwright/kidney-20261201/06-terminal.yml) |
| 退出与原视角 | 点“退出演示”后课程面板及双肾标签消失，人体、相机和图层控件恢复，2,229 件可见。另在同一页选侧视，再经目录进入本课，用**左肾定位标签**启动，自然结束并退出；入课前与退出后的整个视口逐像素一致。浏览器控制台无报错。[退出](../output/playwright/kidney-20261201/07-exit.png) · [侧视入课前](../output/playwright/kidney-20261201/08-side-before.png) · [侧视退出后](../output/playwright/kidney-20261201/08-side-after.png) |

**来源和边界。** 已核对 OpenStax, *Anatomy and Physiology 2e*（2022），[§25.8 Endocrine Regulation of Kidney Function](https://openstax.org/books/anatomy-and-physiology-2e/pages/25-8-endocrine-regulation-of-kidney-function)：垂体后叶释放 ADH，促进水通道移至主细胞顶端膜，增加水回收并降低尿量。课内引用为 Pearce 等（2015）综述 [Collecting Duct Principal Cell Transport Processes and Their Regulation](https://pubmed.ncbi.nlm.nih.gov/24875192/)；已核对题录和摘要关于 AVP 调节主细胞 AQP2 的陈述。PMC 网页返回 403，本轮未以这篇综述的全文作为其余细节的逐项证据。局部示意不是人体肾小管实拍；考试相关性：**备考候选，未核对当年细纲**。

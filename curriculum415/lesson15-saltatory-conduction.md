# 415 第十五课｜有髓感觉纤维的跳跃式传导

[打开独立本地课程](http://127.0.0.1:4174/?view=saltatory-conduction)。点原人体上的**左额神经**，沿一条代表性感觉轴突，从额部侧的 A 看向眶深侧的 C。留意 B：蓝线向它延伸时，B 仍是空心点；达到阈值后 B 才变实，局部图的 Na⁺ 内流箭头也出现在 B，而不是从 A 移过来。

## 看什么，为什么

| 教学时间 | 原位观察 |
| --- | --- |
| 0–4 秒 · 定位 | 三个空心点标出同一轴突上的三个连续郎飞结，两段髓鞘的位置固定。 |
| 4–11 秒 · A 兴奋 | A 变为铜色实心；随后 A 开始恢复，蓝线沿结间段向 B 延伸。B 在达到阈值前保持静息。 |
| 11–18 秒 · B 再生 | B 自己的电压门控钠通道开放，Na⁺ 在 B 当地内流。此时 A 仍在恢复，随后可见 B 到 C 的前向去极化。 |
| 18–22 秒 · C 再生 | C 在原位再生动作电位，B 处于恢复期。传过来的是膜电位变化，不是同一批钠离子。 |
| 22–28 秒 · 恢复 | C 最后恢复静息。演示自行停止时，三结均为空心、蓝线消失，结点和髓鞘仍在原位。 |

- **机制依据：**髓鞘使结间段的跨膜漏流减少，局部电流可以使下一结点去极化。下一结点达到阈值后，由当地电压门控钠通道再生动作电位。刚兴奋的膜暂处于不应期。蓝线只画与这次向中枢传导有关的前向分量，不表示被动电流只能向前流。复极与钠通道失活、钾外流有关。[OpenStax《Anatomy and Physiology 2e》§12.4：动作电位与传导](https://openstax.org/books/anatomy-and-physiology-2e/pages/12-4-the-action-potential)
- **解剖依据：**额神经是三叉神经眼支的感觉分支，经眶上神经、滑车上神经等分支传入额部感觉。本课观察健康成人一次额部触觉传入在左额神经内的一段，不延伸到突触或大脑皮层。[TeachMeAnatomy：三叉神经的眼支及感觉分布](https://teachmeanatomy.info/head/cranial-nerves/trigeminal-nerve/)
- **示意边界：**原图谱分割的是整条神经，不是单根轴突。A、B、C、两段髓鞘及 Na⁺ 箭头是放大示意；空心、实心、带横杠分别表示静息、兴奋、恢复中。标记尺寸、结间距离和 28 教学秒不表示真实纤维的直径、结间距或传导速度。未逐条核对特定年度 415 考纲。

## 网格与时序复核

入口为左额神经 `FJ1290 / FMA52640`。左眶上神经 `FJ1325`、左滑车上神经 `FJ1326`、左眼神经 `FJ1312` 和左巩膜 `FJ1317` 提供方位参照。示意中心线连接九个原神经横截面的中心。对沿线 **1,001 个截面**重新与原三角面求交，每个样点向左右各穿过一次神经壁；点到所在截面边界的最小距离为 **0.000655738 图谱单位**。它是截面内距离，不是纤维半径。

两个视口的入口像素以及上下左右各偏两像素的取点，第一命中均为左额神经。以 0.01 教学秒遍历 2,801 个时刻，A、B、C 在 4、11、18 秒开始兴奋，各自在 12.5、19.5、26.5 秒恢复静息。下一结点兴奋时，前向去极化已到达，上一结点仍在恢复；终态两段蓝线透明度均为零。[几何与时序读数](../output/playwright/saltatory-conduction-lesson15/desktop-1796226878117/geometry.json) · [几何检查脚本](../scripts/check-saltatory-conduction.mjs) · [地标和共享时序](../app/lesson/saltatoryConduction.ts)

## 独立本地浏览器验收

桌面鼠标在 `(845,362)`、模拟触屏在 `(188,235)` 实点原 WebGL 画布。两端均收到浏览器可信事件，在**同一画布**上自然经过五阶段，各记录 0–28 秒的全部 **281 个显示刻度**、零进度输入。终态标题为「信号已传至眶深侧，本段恢复静息」，暂停按钮消失，保留重播。[桌面报告](../output/playwright/saltatory-conduction-lesson15/desktop-1796226878117/acceptance.json) · [模拟触屏报告](../output/playwright/saltatory-conduction-lesson15/touch-1796227003020/acceptance.json) · [浏览器验收脚本](../scripts/validate-saltatory-conduction.js)

以下读数来自**原人体截图**，不含面板示意图。沿相邻两结的屏幕连线量蓝线最前端的位置（起点为 0，下一结点为 1；排除结点符号覆盖的像素）。读数用于核对显示顺序，不是对真实膜电位或传播速度的测量。

| 原位证据 | 桌面 1280 × 720 | 模拟触屏 375 × 812 |
| --- | --- | --- |
| 7.4 → 10.2 秒，B 尚静息，A→B 蓝线延长 | 0.42 → 0.87；[早帧](../output/playwright/saltatory-conduction-lesson15/desktop-1796226878117/04-local-AB-early.png) / [晚帧](../output/playwright/saltatory-conduction-lesson15/desktop-1796226878117/05-local-AB-late.png) | 0.40 → 0.86；[晚帧](../output/playwright/saltatory-conduction-lesson15/touch-1796227003020/05-local-AB-late.png) |
| 11.7 秒，B 实心且当地出现 Na⁺ 箭头；A 带恢复横杠，C 仍空心 | [B 再生](../output/playwright/saltatory-conduction-lesson15/desktop-1796226878117/06-fire-B.png) | [B 再生](../output/playwright/saltatory-conduction-lesson15/touch-1796227003020/06-fire-B.png) |
| 14.6 → 17.2 秒，C 尚静息，B→C 蓝线延长 | 0.46 → 0.87；[早帧](../output/playwright/saltatory-conduction-lesson15/desktop-1796226878117/07-local-BC-early.png) / [晚帧](../output/playwright/saltatory-conduction-lesson15/desktop-1796226878117/08-local-BC-late.png) | 约 0.45 → 0.86；[晚帧](../output/playwright/saltatory-conduction-lesson15/touch-1796227003020/08-local-BC-late.png) |
| 18.8 秒 C 在原位兴奋；28 秒三结均静息、无蓝线 | [C 兴奋](../output/playwright/saltatory-conduction-lesson15/desktop-1796226878117/09-fire-C.png) / [自然终态](../output/playwright/saltatory-conduction-lesson15/desktop-1796226878117/11-restored.png) | [C 兴奋](../output/playwright/saltatory-conduction-lesson15/touch-1796227003020/09-fire-C.png) / [自然终态](../output/playwright/saltatory-conduction-lesson15/touch-1796227003020/11-restored.png) |

- 两端均在 8.7 教学秒暂停 1.1 秒：原人体裁剪图、局部图状态及进度均未改变。继续、重播从头、阶段前后切换和退出通过。模拟触屏在 375 × 812 与 812 × 375 之间切换时保持暂停，控件可用；不是实体手机测试。
- 桌面另测基础生理目录、定位标签键盘启动、进度键及中文「额神经」的详情入口。在普通图谱中搜索「左额神经」并单独显示，实点 `(584,334)` 同样启动课程。在图谱侧视进入课程、旋转后退出，同一页同一区域截图逐像素相同：[进课前](../output/playwright/saltatory-conduction-lesson15/desktop-1796226878117/side-before.png) / [退出后](../output/playwright/saltatory-conduction-lesson15/desktop-1796226878117/side-after.png)。
- 前十四课逐一回归启动、暂停与退出；其中十课实点原组织、四课通过各自定位标签。两端正式报告均无页面或控制台错误。类型、原图谱、交互检查和独立临时目录构建通过。[只读保护检查](../scripts/check-415-protected.mjs)通过：原三卡队列与第四课源码、交接、证据保留，`3016` 返回的 HTML、JS 和 CSS 与保留静态包逐字节相同。

本地实测通过，**待人工确认**。未发布，未推送。

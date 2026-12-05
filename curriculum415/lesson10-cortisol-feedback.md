# 415 第十课｜皮质醇对下丘脑和垂体的负反馈

[打开本地课程](http://127.0.0.1:4174/?view=cortisol-feedback)。点任一侧肾上腺开始。观察时保持应激输入不变：血中皮质醇升高后，为什么下丘脑和垂体前叶的激素分泌反而会减弱？这是健康成人下丘脑–垂体–肾上腺皮质轴（HPA 轴）的长反馈，不是快速的交感–肾上腺髓质反应。

| 教学时间 | 观察哪一段 | 传递或调节的是什么 |
| --- | --- | --- |
| 0–4 秒：应激 | 下丘脑 | 应激输入增强 CRH（促肾上腺皮质激素释放激素）的释放。 |
| 4–10 秒：门脉 | 下丘脑 → 垂体前叶 | CRH 在正中隆起释放到一级毛细血管网，经垂体门脉到前叶，不先绕行全身体循环。 |
| 10–17 秒：ACTH | 垂体前叶 → 两侧肾上腺皮质 | ACTH（促肾上腺皮质激素）入体循环，刺激束状带。它不是 CRH，也不是沿神经传播的冲动。 |
| 17–23 秒：皮质醇 | 两侧肾上腺皮质 → 血 | 束状带合成并释放皮质醇。髓质不是本课皮质醇的来源。 |
| 23–32 秒：负反馈 | 血中皮质醇 → 下丘脑、垂体前叶 | 两个上游部位都受到负反馈：CRH 和 ACTH 的分泌比反馈前弱，但没有清零。至此停止展示，不声称血中皮质醇已恢复到基础水平。 |

## 教材与图谱边界

- [OpenStax《Anatomy and Physiology 2e》§17.3，图 17.9 及前叶激素正文](https://openstax.org/books/anatomy-and-physiology-2e/pages/17-3-the-pituitary-gland-and-hypothalamus)：下丘脑释放激素通过门脉系统到前叶，前叶激素经第二级毛细血管网进入全身循环；CRH 调控 ACTH 释放。
- [OpenStax §17.6，Zona Fasciculata](https://openstax.org/books/anatomy-and-physiology-2e/pages/17-6-the-adrenal-glands)：皮质和髓质是不同组织。束状带产生糖皮质激素，人体的主要产物是皮质醇。[Society for Endocrinology：Cortisol，How is cortisol controlled?](https://www.yourhormones.info/hormones/cortisol/) 明确区分皮质醇对下丘脑 CRH 和垂体 ACTH 释放的两处负反馈。
- 真实网格：下丘脑 `FJ1760`、`FJ1808`（`FMA62008`）；整垂体 `FJ1796`（`FMA13889`）；右肾上腺 `FJ3130`（`FMA15629`）、左肾上腺 `FJ3129`（`FMA15630`）。总概念 `FMA9604` 含两侧肾上腺。点击定位取自实际组织的表面顶点；垂体不是其门脉或前叶的独立重建，肾上腺整腺也不是独立的束状带。
- 人体上只显示源端、局部传递和靶端；长距离体循环省略，不画一条由脑穿过躯干的假血管。圆、菱形、六边形依次代表 CRH、ACTH、皮质醇；两侧符号不是同一个分子一分为二。时间、标记尺寸、释放强弱均为定性教学示意，不是浓度、分子计数或应激持续时间。
- 本课只分段突出一次应激中的 HPA 长反馈；真实分泌与反馈可重叠，并有基础分泌、节律等其他调节。不涉及给药、疾病诊断或肾上腺素演示，也不据此推定特定年度细纲。

## 独立预览验收

**桌面首遍自然播放。** 在 `4174` 的 1280 × 720 画面中，先点垂体，课程未启动；随后用鼠标在 `(795, 632)` 点中人体右肾上腺的画布。五个阶段依次出现，记录到 0–32 教学秒的 321 个刻度，进度条输入为 0。自然停在「两处负反馈：CRH 与 ACTH 分泌减弱」，仍是进入时的同一张画布。[桌面原始记录](../output/playwright/cortisol-feedback-lesson10/desktop-1796182349190/acceptance.json)

| 对照画面 | 实际看到的变化 |
| --- | --- |
| [CRH 进入门脉](../output/playwright/cortisol-feedback-lesson10/desktop-1796182349190/02-crh-portal.png) | 4.9 至 8.8 秒，同一圆形标记从下丘脑附近移向垂体定位处。 |
| [ACTH 到达双侧靶器官](../output/playwright/cortisol-feedback-lesson10/desktop-1796182349190/03-acth-both.png) | 11.4 秒先在垂体附近见一个菱形；13.5 至 16.1 秒，两侧各一个菱形，分别接近各自的肾上腺。 |
| [皮质醇离开肾上腺](../output/playwright/cortisol-feedback-lesson10/desktop-1796182349190/04-cortisol-release.png) | 17.7 至 21.6 秒，两枚六边形分别远离两腺。同步剖面中，释出箭头从皮质束状带出发，不从中央髓质出发。 |
| [反馈到达](../output/playwright/cortisol-feedback-lesson10/desktop-1796182349190/05-feedback-arriving.png) → [自然终态](../output/playwright/cortisol-feedback-lesson10/desktop-1796182349190/06-terminal.png) | 24 秒在两个脑部地标附近各见一枚六边形；32 秒下丘脑与垂体各有一个完整的 T 形抑制端。同步图中 CRH 释放条由 48 缩至 18.07、ACTH 由 47 缩至 18.20，两者都不为零。这些是 SVG 绘图单位，不是血中浓度。 |

- **播放与退出。** 重播后在 11.4 教学秒暂停 1.15 秒，时钟、示意图和人体标记像素均未动。暂停旋转时右肾上腺定位由 `(795, 632)` 移至 `(814, 598)`，继续后计时恢复。键盘启动、进度键及分步前后切换均通过。从侧视进课、旋转并退出，同页 510 × 550 像素的原视角逐像素相同。[进课前](../output/playwright/cortisol-feedback-lesson10/desktop-1796182349190/side-before.png) · [退出后](../output/playwright/cortisol-feedback-lesson10/desktop-1796182349190/side-after.png)
- **手机。** 375 × 812 触屏模拟器在 `(225, 382)` 用 `touch` 点中左肾上腺画布。14.5 秒可见双侧 ACTH 标记，30 秒可见两个分离、完整的反馈端；能继续、暂停、退出。标签在面板上方，控件在屏内。[触屏靶点](../output/playwright/cortisol-feedback-lesson10/touch-1796182355062/02-touch-adrenals.png) · [触屏双处反馈](../output/playwright/cortisol-feedback-lesson10/touch-1796182355062/03-touch-feedback.png) · [触屏原始记录](../output/playwright/cortisol-feedback-lesson10/touch-1796182355062/acceptance.json)
- **入口与旧课。** 课程目录、中文「右肾上腺」详情，以及在普通图谱中单独显示右肾上腺后点击 `(595, 325)` 均能进入第十课。前九课逐一复核启动、暂停和退出：右肺画布仍打开第四课，膈肌仍打开第九课，呼吸课的吸气末无气流与平静呼气向外均保持。没有把旧课重新登记为人工确认。[浏览器验收脚本](../scripts/validate-cortisol-feedback.js)
- **保护与构建。** 图谱与基础交互检查、类型检查和最新文案的独立临时目录构建均通过；Vite 仅提示主分块超过 500 kB。旧开发模块曾报 500，已在不重启服务的情况下修正；曾挡住 T 端的标签引线已缩短。上述最终桌面及触屏报告均无页面错误。[只读保护检查](../scripts/check-415-protected.mjs)核对了原三卡队列、第四课课程文件及交接与验收原件，也逐字节比对了 `3016` 实际提供的首页和两个原静态资源。未发布或推送。

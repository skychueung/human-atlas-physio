# 415 第五课｜乳酸循环：从工作肌到肝，再回到肌肉

**状态：待人工确认，未发布。** [打开本地课程](http://127.0.0.1:4174/?view=cori)。点人体上的右股外侧肌或肝脏即可开始；无论点哪一处，讲解都从工作肌产生乳酸开始。也可从「基础生理」选第五课，或搜索「肝脏」后从结构详情进入。本课与第二课共用股外侧肌地标，不改变第二课的入口。

## 要看什么

六个实心点是碳计数器。去程分为两组三碳乳酸，回程是一组六碳葡萄糖。符号表示净碳收支，不是分子结构式、同位素定位或实测速率。

| 时间（教学秒） | 位置与过程 |
| --- | --- |
| 0–5 | 工作肌：乳酸脱氢酶催化部分丙酮酸还原为乳酸，NADH 被氧化，补回糖酵解可用的 NAD⁺。 |
| 5–13 | 追踪其中两份乳酸入血，经静脉、心肺循环和肝动脉分支抵肝。大腿静脉并非直接汇入肝门静脉。 |
| 13–17 | 肝细胞：乳酸被氧化回丙酮酸，NAD⁺ 被还原为 NADH。此时仍为两组三碳。 |
| 17–23 | 肝糖异生：通过多步耗能反应，两份三碳底物净生成一份六碳葡萄糖，并非两个乳酸分子直接连接。 |
| 23–32 | 新生葡萄糖经肝静脉入血、经心肺和体循环动脉送回工作肌。32 秒自然停在肌肉摄取葡萄糖。 |

这是人体运动状态下**部分乳酸的一条去路**。形成乳酸不要求完全缺氧；乳酸也能在肌肉、心脏等组织被氧化。人体路线按模型地标简化，不代表每个乳酸分子必经同一血管分支。备考关联为糖酵解、糖异生与肌肝代谢联系，未核对当年逐条考试细纲。

## 依据

- [MIT OCW《Biological Chemistry I》讲义 15/16，第 2 页图 1](https://ocw.mit.edu/courses/5-07sc-biological-chemistry-i-fall-2013/c34a4e14ad6bce37dc21080517491396_MIT5_07SCF13_Lec15_16.pdf#page=2)：核对了 Cori 循环图和图注，支持活动肌、血液、肝与葡萄糖回供的顺序。
- [OpenStax *Anatomy and Physiology 2e* §24.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/24-2-carbohydrate-metabolism) 与 [*Biology 2e* §7.5](https://openstax.org/books/biology-2e/pages/7-5-metabolism-without-oxygen)：核对教材关于乳酸入血到肝、乳酸脱氢酶与 NAD⁺ 再生的正文。
- [*Cell Biology, Genetics, and Biochemistry for Pre-Clinical Students* §5.1](https://med.libretexts.org/Bookshelves/Basic_Science/Cell_Biology_Genetics_and_Biochemistry_for_Pre-Clinical_Students/05%3A_Fuel_for_Later/5.01%3A_Gluconeogenesis_and_glycogenolysis)：核对肝内乳酸氧化为丙酮酸、糖异生需能量和葡萄糖返回外周组织。
- [Brooks, 2018, *The Science and Translation of Lactate Shuttle Theory*](https://doi.org/10.1016/j.cmet.2018.03.008)：核对题录和摘要；支持有氧条件下也形成乳酸，乳酸既是氧化底物也是糖异生前体。未将摘要作为糖异生各步的证据。
- 图谱以右股外侧肌 `FJ1442`、肝实质第 V 段 `FJ2821` 为两端。去肝段依次参考腹腔干 `FJ3421`、肝总动脉 `FJ3078`、肝固有动脉 `FJ3081` 和肝段动脉 `FJ3075`，回程参考右肝静脉 `FJ2416`。点这些血管不会冒充点肝实质。

## 实际验收

- **连续播放：** 1280 × 720 Chromium 中实际鼠标点大腿 `(718,546)`，命中 `CANVAS`。首趟不暂停、不拖动、不切阶段；3.4 秒肌内显示乳酸，15.5 秒肝内显示丙酮酸，22.4 秒肝内显示葡萄糖，32 秒返回相同的肌肉定位，出现「葡萄糖已回到工作肌」和「重播」。画布及六个碳点的标识持续一致。另测肝实质 `(748,288)`、肝定位标签及中文搜索详情入口。
- **暂停与退出：** 重播后在 7.0 秒暂停 1.3 秒，时间、物质、碳点和人体定位不变；暂停时拖动人体，定位随相机移动，代谢进度不动。继续、阶段前进／回退和退出通过。同页侧视从进课前到退出后的 510 × 550 像素对照完全一致。
- **清晰度：** 修正碳点在糖异生中重叠、标签引线拦截模型点击及拖动惯性影响退课视角的问题。最终复测在糖异生阶段的 53 个采样中，点心最小间距 10.81，超过点直径 8.2（示意图单位）。375 × 812 视口无横向溢出，载体标签与播放控件均可见；另在触屏模拟视口核对肝入口和分步。
- **回归与工程检查：** 四个旧课入口均能启动、暂停并退出，未混入第五课面板。本课最终浏览器脚本无页面异常。TypeScript、模型及基础交互校验通过（2,234 个网格、3,432 条概念映射）。独立生产构建通过；主 JS 999.92 kB，保留超过 500 kB 的体积提示，未覆盖 `3016`。

[原始读数](../output/playwright/cori-lesson05/run-1796171853875/acceptance.json) · [肌内乳酸](../output/playwright/cori-lesson05/run-1796171853875/02-muscle-lactate.png) · [肝内新生葡萄糖](../output/playwright/cori-lesson05/run-1796171853875/03-liver-glucose.png) · [返回肌肉的自然终点](../output/playwright/cori-lesson05/run-1796171853875/04-muscle-return.png) · [手机画面](../output/playwright/cori-lesson05/run-1796171853875/05-phone.png) · [复测脚本](../scripts/validate-cori.js)

// 课程数据：来源记录可被任意场景复用，和网格、动画均无依赖。
export const title = "第一课｜餐后血糖怎样回落？";
export const organs = {
  pancreas: { id: "FMA7198", label: "胰腺" },
  gut: { id: "FMA7200", label: "小肠" },
  liver: { id: "FMA7197", label: "肝脏" },
  muscle: { id: "FMA38930", label: "右股外侧肌" },
};
export type Organ = keyof typeof organs;
const all: Organ[] = ["gut", "pancreas", "liver", "muscle"];
const book = "https://openstax.org/books/anatomy-and-physiology-2e/pages/";
export const sources = {
  absorption: [
    "Anatomy and Physiology 2e §23.7",
    "OpenStax，2022 · 人体教材",
    book + "23-7-chemical-digestion-and-absorption-a-closer-look",
    "小肠绒毛吸收葡萄糖，门静脉把它送到肝脏。",
  ],
  beta: [
    "Pancreatic β-Cell Electrical Activity and Insulin Secretion: Of Mice and Men",
    "P. Rorsman、F. M. Ashcroft，2018 · 比较人和小鼠的综述",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC5866358/",
    "支持代谢、钾通道、膜去极化、钙内流与胞吐的经典触发链；不同物种的通道构成并不完全相同。",
  ],
  tissue: [
    "Mechanisms of Insulin Action and Insulin Resistance",
    "M. C. Petersen、G. I. Shulman，2018 · 人体与动物研究综述",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC6170977/",
    "肝糖输出、肝糖原合成和肌细胞 GLUT4 转位是不同的调节环节。",
  ],
  route: [
    "The Measurement of Insulin Clearance",
    "F. Piccinini、R. N. Bergman，2020 · 生理测量综述",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC7440908/",
    "门静脉胰岛素首先经过肝脏；部分被清除，其余进入体循环。",
  ],
  feedback: [
    "Anatomy and Physiology 2e §17.9",
    "OpenStax，2022 · 人体教材",
    book + "17-9-the-endocrine-pancreas",
    "血糖刺激胰岛素释放；血糖回落会减弱该刺激。",
  ],
};
type Scene = {
  id: string;
  title: string;
  where: string;
  change: string;
  why: string;
  notice: string;
  deep: string;
  organs: Organ[];
  sources: (keyof typeof sources)[];
};
export const scenes: Scene[] = [
  {
    id: "balance",
    title: "餐前：平稳不等于静止",
    where: "全身 · 血液与组织",
    change: "肝脏向血中供糖，组织同时从血中取糖。",
    why: "两边速率相近，血糖就相对平稳。",
    notice: "看两端的箭头，不只看中间的血糖。",
    deep: "血液中本来就有葡萄糖，也有基础分泌的胰岛素。",
    organs: all,
    sources: ["tissue", "feedback"],
  },
  {
    id: "absorption",
    title: "小肠：葡萄糖进入血液",
    where: "小肠 · 肠腔与毛细血管之间",
    change: "可消化碳水化合物被分解，其中的葡萄糖跨过肠上皮。",
    why: "葡萄糖先经门静脉到肝脏；随着吸收继续，全身血糖也开始上升。",
    notice: "这份新输入来自餐食，不是胰腺制造的。",
    deep: "图中画的是消化产物里的葡萄糖，并非所有单糖都是葡萄糖。",
    organs: ["gut"],
    sources: ["absorption"],
  },
  {
    id: "trigger",
    title: "胰岛 β 细胞：从代谢到释放",
    where: "胰腺 → 胰岛 → β 细胞",
    change: "先在三维图上找到胰腺，再看胰岛内的一枚 β 细胞。",
    why: "β 细胞把代谢变化变成电信号，再变成释放信号。",
    notice: "葡萄糖不是胰岛素的直接原料。",
    deep: "本课简化了什么：这里只展示经典触发路径，不展开肠促胰素、双相分泌和代谢放大。人类 β 细胞的葡萄糖入口不止一种。",
    organs: ["pancreas"],
    sources: ["beta"],
  },
  {
    id: "delivery",
    title: "血液：燃料与信号同行",
    where: "胰岛静脉回流 → 门静脉 → 肝 → 体循环",
    change: "胰岛素随血液先到肝脏。一部分在肝脏被清除，其余随体循环到达骨骼肌等组织。",
    why: "葡萄糖是可用的底物；胰岛素是调节组织怎样处理底物的信号。",
    notice: "胰岛素不搬运葡萄糖，也不经过胰管。",
    deep: "路径图省略了心肺等中间结构；箭头不是一条胰腺直通肌肉的血管。",
    organs: ["pancreas", "liver", "muscle"],
    sources: ["route"],
  },
  {
    id: "responses",
    title: "同一种信号，两种组织响应",
    where: "肝脏与右股外侧肌 · 以此肌肉代表骨骼肌",
    change: "肝脏减少供糖，骨骼肌增加取糖。",
    why: "两种响应可同时发生；切换标签只改变观察对象。",
    notice: "这是本课强调的区别，不是器官作用的完整清单。",
    deep: "餐后葡萄糖供应增加，胰岛素等信号共同促进肝糖原合成。肝糖原分解受抑，糖异生受调节，不是瞬间归零。肌细胞调动已有转运蛋白，不是当场合成大量新蛋白。",
    organs: ["liver", "muscle"],
    sources: ["tissue"],
  },
  {
    id: "feedback",
    title: "负反馈：为什么反应会减弱？",
    where: "全身 · 血糖收支与 β 细胞",
    change: "肠道输入渐弱，肝脏输出减少，组织摄取增加。",
    why: "先比较进入和离开血液的总速率，再预测血糖怎么走。",
    notice: "分泌速率是每次流入血中的量除以时间，不等于血中浓度。",
    deep: "健康成人静息、固定一餐；忽略短时血容量变化。各幕是观察顺序，不是生理计时器，也不用于个体预测。",
    organs: all,
    sources: ["feedback", "tissue"],
  },
];
export const beta = [
  "葡萄糖进入 β 细胞并被代谢，三磷酸腺苷与二磷酸腺苷（ATP/ADP）的比值升高。",
  "ATP 敏感性钾通道（KATP）关闭，K⁺ 外流减少，膜内变得不那么负：这就是去极化。",
  "去极化打开电压门控钙通道，Ca²⁺ 从细胞外流向细胞内。",
  "胞内 Ca²⁺ 升高，触发预存颗粒与膜融合。胰岛素通过胞吐释放到细胞外，随后进入血液。",
];
export const quiz = [
  {
    ask: "若 KATP 已关闭，但电压门控 Ca²⁺ 通道没有打开，哪一步会明显减弱？",
    options: ["颗粒胞吐", "葡萄糖进入小肠"],
    correct: 0,
    explain: "Ca²⁺ 内流不足，由这条经典通路触发的颗粒胞吐会减弱。",
    wrong: "改变的是 β 细胞内的触发链，不是肠道吸收。",
    back: 5,
  },
  {
    ask: "哪幅图应放在骨骼肌，而不是作为肝细胞的典型图？",
    options: ["囊泡 → 膜上 GLUT4 增多", "肝 → 血：葡萄糖输出减少"],
    correct: 0,
    explain: "肌细胞调动葡萄糖转运蛋白 4（GLUT4）来增加取糖；肝脏强调减少输出、增加储存。",
    wrong: "输出减少是肝脏的典型响应。",
    back: 8,
  },
  {
    ask: "如果小肠仍在吸收少量葡萄糖，血糖有没有可能已经开始下降？",
    options: ["没有", "有"],
    correct: 1,
    explain: "只要组织摄取的总速率大于肠道输入与内源性输出之和，血糖仍可回落。",
    wrong: "有输入不等于净增加，还要看离开的速率。",
    back: 9,
  },
];
export const review = [
  ["餐后新增的葡萄糖来自哪里？", 1],
  ["为什么钙要进入细胞？", 5],
  ["同一信号，肝和肌各改变什么？", 8],
  ["追加分泌为什么减弱？", 9],
] as const;
export const sceneAt = (n: number) => (n < 0 ? 2 : n < 2 ? n : n <= 6 ? 2 : n - 4);

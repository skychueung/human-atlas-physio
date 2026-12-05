import type { ReactNode } from "react";
export type Branch = "肝脏" | "骨骼肌" | "并排比较";
const ink = "#185856",
  gold = "#a15c06",
  blue = "#5a4887";
const label = (x: number, y: number, s: string, color = ink) => (
  <text x={x} y={y} fill={color} textAnchor="middle">
    {s}
  </text>
);
const zone = (x: number, y: number, w: number, h: number, fill = "#deeee9") => (
  <rect {...{ x, y, width: w, height: h, fill, rx: 10 }} />
);
const glucose = (x: number, y: number) => <circle cx={x} cy={y} r="4" fill={gold} />;
const insulin = (x: number, y: number) => <path d={`M${x} ${y - 6}l5 9h-10z`} fill={blue} />;
function flow(x:number,y:number,dx:number,dy:number,kind:"sugar"|"signal"|"calcium",seconds=2) {
  const mark=kind==="signal"?insulin(x,y):kind==="sugar"?glucose(x,y):<circle cx={x} cy={y} r={3} fill="#2583a7"/>;
  return <g className="phys-flow" style={{"--dx":dx+"px","--dy":dy+"px",animationDuration:seconds+"s"} as import("react").CSSProperties}>{mark}</g>;
}
function arrow(x: number, y: number, end: number, w = 2, color = ink) {
  const d = Math.sign(end - x);
  return (
    <g stroke={color} fill={color}>
      <path d={`M${x} ${y}H${end - 6 * d}`} strokeWidth={w} />
      <path d={`M${end} ${y}l${-7 * d} -4v8z`} />
    </g>
  );
}
function svg(name: string, h: number, children: ReactNode) {
  return (
    <svg className="lesson-figure" viewBox={`0 0 360 ${h}`} role="img" aria-label={name}>
      <title>{name}</title>
      {children}
    </svg>
  );
}
function basal() {
  return svg(
    "肝供糖与组织取糖并存，血中已有底物和信号",
    80,
    <>
      {zone(3, 10, 70, 52)}
      {zone(115, 10, 130, 52, "#f5e8e0")}
      {zone(288, 10, 68, 52)}
      {label(38, 40, "肝脏")}
      {label(180, 31, "血液")}
      {label(322, 40, "组织")}
      {arrow(72, 37, 114)}
      {arrow(247, 37, 287)}
      {flow(73,37,38,0,"sugar")}{flow(248,37,36,0,"sugar")}{glucose(152, 47)}
      {glucose(170, 47)}
      {insulin(201, 47)}
    </>,
  );
}
function gut() {
  return svg(
    "肠腔内葡萄糖跨上皮到毛细血管，再经门静脉到肝",
    125,
    <>
      {zone(2, 6, 108, 83, "#fbefcf")}
      {zone(112, 6, 44, 83)}
      {zone(158, 6, 127, 83, "#f7e6e2")}
      {zone(300, 6, 57, 83)}
      {label(54, 29, "肠腔")}
      {label(134, 30, "上皮")}
      {label(219, 29, "毛细血管")}
      {label(327, 30, "肝")}
      {label(53, 54, "餐食 → 葡萄糖")}
      {arrow(58, 70, 204, 3, gold)}
      {arrow(226, 66, 323, 3, gold)}
      <g className="absorb">{glucose(65, 69)}</g>
      {label(238, 110, "经门静脉 · 路径示意")}
    </>,
  );
}
function cell(step: number, blocked: boolean) {
  return svg(
    "胰岛及 β 细胞膜两侧，经典触发路径的累计状态",
    206,
    <>
      {zone(2, 3, 356, 55, "#f8ebe6")}
      {zone(2, 61, 356, 142)}
      {label(62, 22, "细胞外 · 血侧")}
      {label(55, 184, "β 细胞内")}
      <path d="M5 59H355" stroke={ink} strokeWidth="4" />
      {step === 0 ? (
        <>
          <ellipse cx="179" cy="118" rx="65" ry="37" fill="#99c4ae" />
          {[147, 169, 191, 212].map((x, i) => (
            <circle
              key={x}
              cx={x}
              cy={116 + (i % 2) * 10}
              r="9"
              fill={i === 2 ? blue : "#628f80"}
            />
          ))}
          {label(252, 166, "胰岛中的 β 细胞")}
        </>
      ) : (
        <>
          {flow(48,40,0,36,"sugar")}
          {label(45, 93, "↓ 葡萄糖")}
          {label(47, 117, "代谢")}
          {label(58, 142, "ATP/ADP ↑")}
          {label(132, 31, step < 2 ? "K⁺ 外流" : "K⁺ 外流 ↓")}
          <path
            className={step === 2 ? "k-fade" : ""}
            d="M128 74V43m-5 6 5-6 5 6"
            fill="none"
            stroke={ink}
            strokeWidth={step < 2 ? 4 : 1}
            strokeDasharray={step < 2 ? undefined : "3 2"}
          />
          {label(137, 91, step < 2 ? "KATP 开" : "KATP 关")}
          {step >= 2 && (
            <g className={step === 2 ? "voltage" : undefined}>
              {label(139, 117, "外流减少")}
              {label(141, 141, "膜去极化")}
            </g>
          )}
          {step >= 3 ? (
            <>
              {label(218, 41, "Ca²⁺")}
              <path d="M218 46v42m-5-7 5 7 5-7" stroke={blue} strokeWidth="3" fill="none" />
              {flow(218,46,0,42,"calcium",1.4)}{label(218, 111, "胞内钙 ↑")}
            </>
          ) : blocked ? (
            <>
              {label(222, 49, "Ca²⁺ ×", blue)}
              {label(224, 90, "内流不足", blue)}
              {label(300, 139, "胞吐减弱", blue)}
            </>
          ) : (
            label(219, 84, "钙通道关")
          )}
          {step >= 4 ? (
            <>
              <path d="M277 59q13 36 27 0" fill="#fbede7" stroke={blue} strokeWidth="3" />
              <g className="release">
                {insulin(289, 44)}
                {insulin(308, 31)}
              </g>
              {label(303, 113, "融合 / 胞吐")}
            </>
          ) : (
            <>
              <circle cx="308" cy="94" r="17" fill="#faf2ff" stroke={blue} />
              {insulin(308, 94)}
            </>
          )}
        </>
      )}
    </>,
  );
}
function delivery() {
  return svg(
    "胰岛静脉回流到达肝，剩余信号经体循环到组织",
    126,
    <>
      {zone(1, 5, 357, 115, "#f6ede8")}
      {label(54, 29, "胰岛静脉")}
      {label(177, 29, "肝脏")}
      {label(304, 29, "骨骼肌等")}
      {arrow(43, 58, 163, 2, blue)}
      {arrow(191, 58, 316, 2, blue)}
      {flow(46,57,112,0,"signal")}{flow(194,57,114,0,"signal",3)}
      {insulin(70, 48)}
      {insulin(86, 48)}
      {insulin(225, 48)}
      {glucose(250, 48)}
      {label(102, 83, "门静脉")}
      {label(250, 83, "体循环")}
      {label(177, 106, "部分信号在肝内清除")}
    </>,
  );
}
function liver() {
  return svg(
    "肝糖输出箭头变细，肝内糖原储存增加",
    120,
    <>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${i * 180} 0)`}>
          {zone(2, 4, 174, 110)}
          {label(88, 23, i ? "餐后" : "餐前")}
          {label(25, 66, "肝")}
          {arrow(46, 61, 128, i ? 2 : 6, gold)}{flow(47,61,78,0,"sugar",i?4:1.5)}
          {label(150, 67, "血")}
          {i === 1 && (
            <>
              <path d="M22 99l23-16m-12 8v-9m3 7h12" fill="none" stroke={gold} strokeWidth="3" />
              {label(103, 98, "糖原合成 ↑")}
            </>
          )}
        </g>
      ))}
    </>,
  );
}
function muscle() {
  return svg(
    "受体结合与葡萄糖跨膜是不同的位置；既有 GLUT4 移到膜上",
    164,
    <>
      {zone(1, 4, 357, 54, "#f8ebe6")}
      {zone(1, 63, 357, 98)}
      {label(44, 25, "血侧")}
      {label(107, 27, "胰岛素")}
      {insulin(112, 43)}
      <path d="M101 44l11 12 12-12m-12 12v16" stroke={blue} fill="none" strokeWidth="4" />
      {label(60, 96, "① 受体结合")}
      {label(147, 143, "② 囊泡移向膜并融合")}
      {glucose(251, 30)}
      {label(299, 33, "葡萄糖")}
      <g className="muscle-entry">
        {label(249, 75, "↓")}
        {glucose(249, 82)}
      </g>
      {label(294, 60, "③ GLUT4 ↑")}
      {label(270, 99, "④ 摄取增加")}
      {label(277, 132, "↙ 供能　↘ 肌糖原")}
      <path d="M159 112q17-30 69-47" stroke={ink} strokeDasharray="4 3" fill="none" />
      <circle
        className="vesicle-travel"
        cx="156"
        cy="111"
        r="10"
        fill="none"
        stroke={ink}
        strokeWidth="4"
      />
      <path className="transporters" d="M239 54v15m18-15v15" stroke={ink} strokeWidth="5" />
    </>,
  );
}
function trend() {
  return svg(
    "血糖从峰值向非零基础水平靠近；只画相对浓度",
    114,
    <>
      {label(97, 18, "全身血糖浓度 · 相对基础水平")}
      <path d="M16 26v66h329" stroke="#777" fill="none" />
      <path d="M16 76h322" stroke="#999" strokeDasharray="4 4" />
      <path
        className="trend-stroke"
        d="M17 76C63 76 82 28 134 28S223 73 336 74"
        stroke={gold}
        strokeWidth="4"
        pathLength="1"
        fill="none"
      />
      {label(282, 108, "教学阶段 →")}
    </>,
  );
}
export function Diagram({
  n,
  branch,
  blocked,
  reveal,
}: {
  n: number;
  branch: Branch;
  blocked: boolean;
  reveal: boolean;
}) {
  if (n === 0) return basal();
  if (n === 1) return gut();
  if (n <= 6) return cell(n - 2, blocked);
  if (n === 7) return delivery();
  if (n === 8)
    return branch === "肝脏" ? (
      liver()
    ) : branch === "骨骼肌" ? (
      muscle()
    ) : (
      <div className="compare">
        <b>肝：减少向血供糖，增加储存。</b>
        {liver()}<b>肌：增加从血中取糖，用于供能或储存。</b>{muscle()}
      </div>
    );
  return (
    <>
      {svg(
        "进入血液的两项与离开血液的一项",
        86,
        <>
          {label(58, 27, "肠道输入 ↓")}
          {label(58, 65, "肝脏输出 ↓")}
          {arrow(113, 24, 165, 2, gold)}
          {arrow(113, 62, 165, 2, gold)}
          {zone(167, 15, 55, 52, "#f7e6e2")}
          {label(194, 46, "血液")}
          {arrow(222, 40, 277, 6, gold)}
          {flow(114,24,48,0,"sugar",3)}{flow(114,62,48,0,"sugar",4)}{flow(224,40,50,0,"sugar",1)}{label(315, 45, "摄取 ↑")}
        </>,
      )}
      {reveal && trend()}
    </>
  );
}

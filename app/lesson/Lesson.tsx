import { useEffect, useRef, useState } from "react";
import { title, scenes, sceneAt, beta, sources } from "./content";
import { Diagram, type Branch } from "./Diagrams";
export default function Lesson({
  n,
  go,
  exit,
}: {
  n: number;
  go: (n: number) => void;
  exit: () => void;
}) {
  const [branch, setBranch] = useState<Branch>("并排比较"),
    [paused, pause] = useState(false),
    [replay, repeat] = useState(0),
    [auto, setAuto] = useState(false);
  const body = useRef<HTMLDivElement>(null),
    heading = useRef<HTMLHeadingElement>(null);
  const s = sceneAt(n), scene = scenes[s];
  useEffect(() => {
    if (!auto || paused || n >= 9) return;
    const timer = window.setTimeout(() => go(n + 1), 6000);
    return () => window.clearTimeout(timer);
  }, [auto, paused, n, go, replay]);
  const forward = () => {
    if (n < 9) go(n + 1);
  };
  useEffect(() => {
    if (body.current) body.current.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
  }, [n]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.repeat || e.target instanceof HTMLInputElement)
        return;
      if (e.key === "ArrowRight" && n < 9) {
        e.preventDefault();
        go(n + 1);
      } else if (e.key === "ArrowLeft" && n > 0) {
        e.preventDefault();
        go(n - 1);
      } else if (e.key === "Escape") {
        e.preventDefault();
        exit();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [n, go, exit]);
  const feedback = n === 9;
  return (
    <div className="course-ui" lang="zh-CN">
      <header className="course-head">
        <small>HUMAN ATLAS　 /　基础生理</small>
        <h1>{title}</h1>
      </header>
      <aside className="lesson-card">
        <div className="lesson-kicker">
          {n < 0 ? "课程导读" : `第 ${s + 1} 幕 / 共六幕`}
          {n >= 2 && n <= 6 && `　·　触发路径 ${n - 2}/4`}
        </div>
        <div className="lesson-scroll" ref={body}><a href="/?view=glucose">观看组织间联动全景图 ↗</a>
          <h2 ref={heading} tabIndex={-1}>
            {n < 0 ? "先定位调节器官" : scene.title}
          </h2>
          {n < 0 ? (
            <>
              <p className="lesson-lead">
                你选中的是调节器官；我们先回到进食后，看看变化从哪里开始。
              </p>
              <p>健康成人 · 静息 · 一顿以碳水化合物为主的餐食</p>
              <p>选择「连续播放」即可观看整条路径；也可以逐步观察。</p>
            </>
          ) : (
            <>
              <small>现在看哪里</small>
              <p>{scene.where}</p>
              <small>发生了什么</small>
              {n === 8 && (
                <div className="branch-tabs">
                  {(["肝脏", "骨骼肌", "并排比较"] as const).map((b) => (
                    <button key={b} aria-pressed={b === branch} onClick={() => setBranch(b)}>
                      {b === "并排比较" ? b : "看" + b}
                    </button>
                  ))}
                </div>
              )}
              <figure key={n + "-" + replay + "-" + branch} className={paused ? "still" : ""}>
                <figcaption>
                  {s === 2 || (n === 8 && branch === "骨骼肌")
                    ? "微观机制示意，非按比例"
                    : n === 1 || n === 7
                      ? "路径示意 · 非血管网格"
                      : "定性示意，非实测数据"}
                </figcaption>
                <Diagram
                  n={n}
                  branch={branch}
                  blocked={false}
                  reveal={feedback}
                />
              </figure>
              <p>
                {n >= 3 && n <= 6
                  ? beta[n - 3]
                  : n === 8 && branch === "肝脏"
                    ? "餐后，在葡萄糖供应增加和胰岛素等信号共同作用下，肝脏减少向血液输出葡萄糖，并增加糖原合成。"
                    : n === 8 && branch === "骨骼肌"
                      ? "胰岛素结合受体后，已有的葡萄糖转运蛋白 4（GLUT4）随囊泡移到膜上，葡萄糖由此进入肌细胞。"
                      : scene.change}
              </p>
              <small>为什么</small>
              <p>
                {feedback
                  ? "血糖回落 → β 细胞受到的葡萄糖刺激减弱 → 追加胰岛素分泌速率逐渐向基础水平靠近。"
                  : scene.why}
              </p>
              <p className="notice">观察点　{scene.notice}</p>
              <details>
                <summary>再深一层 · 本课简化了什么</summary>
                {scene.deep}
              </details>
              <details>
                <summary>依据</summary>
                {scene.sources.map((k) => {
                  const [t, a, url, claim] = sources[k];
                  return (
                    <p key={k}>
                      <a href={url} target="_blank" rel="noreferrer">
                        {t} ↗
                      </a>
                      <br />
                      {a}
                      <br />
                      {claim}
                    </p>
                  );
                })}
              </details>
            </>
          )}
        </div>
        <div className="legend">
          <b>● 葡萄糖</b>　<strong>▲ 胰岛素</strong>
          <br />
          血中疏密 / 曲线＝相对浓度；箭头方向 / 粗细＝流向 / 相对速率。
          {n >= 0 && n < 9 && (
            <div className="blood">
              全身血糖　{n === 0 ? "● ●　基础" : "● ● ● ●　高于基础"}　<span>定性示意</span>
            </div>
          )}
        </div>
      </aside>
      <footer className="lesson-nav">
        <button disabled={n <= 0} onClick={() => go(n - 1)}>
          上一步
        </button>
        <button className="primary" disabled={n === 9} onClick={forward}>
          {n < 0 ? "开始课程" : n === 0 ? "摄入一顿含碳水化合物的餐食" : "下一步"}
        </button>
        <button
          onClick={() => {
            repeat(replay + 1);
            pause(false);

          }}
        >
          重播本步
        </button>
        <button aria-pressed={auto && n < 9} onClick={() => {
          if (n === 9) {go(0); setAuto(true);} else {setAuto(!auto); if (!auto && n < 0) go(0);}
          pause(false);
        }}>{n === 9 ? "从头连播" : auto ? "切回分步" : "连续播放"}</button>
        <button aria-pressed={paused} onClick={() => pause(!paused)}>
          {paused ? "继续动画" : "暂停动画"}
        </button>
        <button onClick={exit}>退出</button>
      </footer>
    </div>
  );
}


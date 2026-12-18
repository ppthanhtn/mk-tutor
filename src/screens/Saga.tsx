import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Ctx } from "../app";
import { Star } from "../components/Icons";
import { currentLevel, levelInfo, PER_ROUND, playTopic, regionRange } from "../data/levels";
import { topicById } from "../data/topics";
import { layout } from "../lib/saga";
import { TopBar } from "./TopBar";

const Lock = () => (
  <svg
    aria-hidden="true"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
  >
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 018 0v3" />
  </svg>
);

function Stars({ n, size }: { n: number; size: number }) {
  return (
    <span className="saga-stars" aria-hidden="true">
      {[0, 1, 2].map((k) => (
        <Star key={k} size={size} off={k >= n} />
      ))}
    </span>
  );
}

function useWide() {
  const q = "(orientation: landscape) and (min-width: 900px)";
  const [wide, setWide] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q);
    const on = () => setWide(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return wide;
}

function LevelStart({ ctx, n, onClose }: { ctx: Ctx; n: number; onClose: () => void }) {
  const { data, go } = ctx;
  const info = levelInfo(n);
  const topic = playTopic(info, data);
  const best = data.progress.levels[String(n)];
  const play = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const id = setTimeout(() => play.current?.focus(), 300);
    return () => clearTimeout(id);
  }, []);
  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`Màn ${n}`}
      onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div
        className="card level-card pop"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        role="document"
      >
        <div className="level-tag head">Màn {n}</div>
        <button type="button" className="icon-btn level-close" aria-label="Đóng" onClick={onClose}>
          <svg
            aria-hidden="true"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <p className="head" style={{ fontSize: 26, color: "var(--green-dark)" }}>
          {info.label}
        </p>
        {topic !== info.topic && (
          <p className="muted" style={{ fontSize: 16 }}>
            Ba chưa nhập tên gia đình, nên màn này hỏi chủ đề {topicById(topic).name}.
          </p>
        )}
        <Stars n={best?.stars ?? 0} size={72} />
        <div className="level-facts">
          <div style={{ background: "var(--cream)" }}>
            <span className="head" style={{ fontSize: 44, color: "var(--blue)" }}>
              {info.size}
            </span>
            <span className="head" style={{ fontSize: 24 }}>
              câu hỏi
            </span>
          </div>
          <div style={{ background: "#FFE0EA" }}>
            {best ? (
              <span className="head" style={{ fontSize: 24 }}>
                Đã qua · {best.stars} sao
              </span>
            ) : (
              <>
                <span className="sticker-q head">?</span>
                <span className="head" style={{ fontSize: 24 }}>
                  1 sticker mới
                </span>
              </>
            )}
          </div>
        </div>
        <p className="muted" style={{ fontSize: 20 }}>
          {best && best.stars === 3
            ? "Bạn đã lấy đủ 3 sao. Chơi lại cho vui nhé!"
            : `Đúng ngay cả ${info.size} câu là được 3 sao!`}
        </p>
        <button
          ref={play}
          type="button"
          className="btn btn-green btn-big"
          style={{ fontSize: 40, padding: "0 72px" }}
          onClick={() => go({ to: "play", level: n, run: Date.now() })}
        >
          Chơi!
        </button>
      </div>
    </div>
  );
}

export function Saga(ctx: Ctx & { open?: number }) {
  const { data } = ctx;
  const wide = useWide();
  const cur = currentLevel(data);
  // The whole round the child is in (15 regions, 87 levels): the regions still to come show, locked.
  const count = (levelInfo(cur).round + 1) * PER_ROUND;
  const box = useRef<HTMLDivElement>(null);
  const curRef = useRef<HTMLDivElement>(null);
  const [across, setAcross] = useState(0);
  const [open, setOpen] = useState<number | undefined>(ctx.open);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setAcross(wide ? el.clientHeight : el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [wide]);

  useEffect(() => {
    if (across) curRef.current?.scrollIntoView({ block: "center", inline: "center" });
  }, [across]);

  const L = across ? layout(count, across, wide) : undefined;
  const regions = L
    ? L.points
        .filter((p) => levelInfo(p.n).inRegion === 1)
        .map((a) => {
          const [, last] = regionRange(a.n);
          const b = L.points[Math.min(count, last) - 1]!;
          const info = levelInfo(a.n);
          return { a, b, info, t: topicById(info.topic) };
        })
    : [];
  const half = 66;
  const [rFirst, rLast] = regionRange(cur);
  const passedHere = Array.from({ length: rLast - rFirst + 1 }, (_, k) => rFirst + k).filter(
    (n) => data.progress.levels[String(n)],
  ).length;

  return (
    <main className="saga">
      <div className="saga-top">
        <TopBar {...ctx} />
      </div>
      <div ref={box} className={`saga-scroll${wide ? " wide" : ""}`}>
        {L && (
          <div className="saga-world" style={{ width: L.width, height: L.height }}>
            <svg
              aria-hidden="true"
              width={L.width}
              height={L.height}
              style={{ position: "absolute", inset: 0 }}
            >
              {regions.map(({ a, b, t }) =>
                wide ? (
                  <rect
                    key={a.n}
                    x={a.x - half}
                    y={0}
                    width={b.x - a.x + 2 * half}
                    height={L.height}
                    fill={t.bg}
                  />
                ) : (
                  <rect
                    key={a.n}
                    x={0}
                    y={b.y - half}
                    width={L.width}
                    height={a.y - b.y + 2 * half}
                    fill={t.bg}
                  />
                ),
              )}
              <path
                d={L.trail}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="34"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={L.trail}
                fill="none"
                stroke="#E0C9A6"
                strokeWidth="34"
                strokeLinecap="round"
                strokeDasharray="2 40"
              />
            </svg>
            {regions.map(({ a, info, t }) => (
              <div
                key={`r${a.n}`}
                className="saga-banner head"
                style={
                  wide
                    ? { left: a.x - half + 12, top: 14, background: t.bar }
                    : {
                        left: a.x > L.width / 2 ? 16 : undefined,
                        right: a.x > L.width / 2 ? undefined : 16,
                        top: a.y + 30,
                        background: t.bar,
                      }
                }
              >
                {info.label}
              </div>
            ))}
            {L.points.map((p) => {
              const passed = data.progress.levels[String(p.n)];
              const isCur = p.n === cur;
              const here = levelInfo(p.n);
              const regionEndHere = here.inRegion === here.regionSize;
              return (
                <div
                  key={p.n}
                  ref={isCur ? curRef : undefined}
                  className="saga-node"
                  style={{ left: p.x, top: p.y }}
                >
                  {passed && (
                    <>
                      <Stars n={passed.stars} size={26} />
                      <button
                        type="button"
                        className="node done head"
                        aria-label={`Màn ${p.n}, ${passed.stars} sao`}
                        onClick={() => setOpen(p.n)}
                      >
                        {p.n}
                      </button>
                    </>
                  )}
                  {isCur && (
                    <>
                      <div className="node-me bob">
                        {data.profile.photo && <img src={data.profile.photo} alt="" />}
                        {data.profile.name}
                      </div>
                      <div className="node-cur-wrap">
                        <div className="node-pulse" />
                        <button
                          type="button"
                          className="node current head"
                          aria-label={`Màn ${p.n}, chơi ngay`}
                          onClick={() => setOpen(p.n)}
                        >
                          {p.n}
                        </button>
                      </div>
                    </>
                  )}
                  {!passed && !isCur && (
                    <div className="node locked head" role="img" aria-label={`Màn ${p.n}, chưa mở`}>
                      <Lock />
                      {p.n}
                    </div>
                  )}
                  {regionEndHere && <div className="node-crown">Hết vùng</div>}
                </div>
              );
            })}
          </div>
        )}
      </div>
      <div className="saga-bottom">
        <div className="card saga-bar">
          <span style={{ fontWeight: 800, fontSize: 20 }}>
            {levelInfo(cur).label}: {passedHere} / {rLast - rFirst + 1} màn
          </span>
          <button
            type="button"
            className="btn btn-green"
            style={{ minHeight: 56, fontSize: 26 }}
            onClick={() => setOpen(cur)}
          >
            Chơi màn {cur}
          </button>
        </div>
      </div>
      {open !== undefined && <LevelStart ctx={ctx} n={open} onClose={() => setOpen(undefined)} />}
    </main>
  );
}

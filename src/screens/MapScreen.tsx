import type { Ctx } from "../app";
import { TopicIcon } from "../components/Icons";
import { mastery, poolFor } from "../data/questions";
import { MATH_TOPICS, type Topic, WORD_TOPICS } from "../data/topics";
import { TopBar } from "./TopBar";

function TopicCard({ t, ctx }: { t: Topic; ctx: Ctx }) {
  const { data, go } = ctx;
  const stage = data.progress.stages[t.id];
  const empty = !t.op && poolFor(t.id, data).length === 0;
  const pct = t.op ? Math.min(1, (stage?.won ?? 0) / 10) : mastery(t.id, data);
  const label = empty ? "Nhờ ba thêm tên" : `${stage?.won ?? 0} quà · ${stage?.done ?? 0} chặng`;
  return (
    <button
      type="button"
      className="card topic-card"
      disabled={empty}
      onClick={() => go({ to: "play", topic: t.id, run: Date.now() })}
    >
      <div className="topic-art" style={{ background: t.bg }}>
        {t.op ? (
          <span className="math-sign" style={{ color: t.bar }}>
            {t.icon}
          </span>
        ) : (
          <TopicIcon d={t.icon} />
        )}
      </div>
      <div className="head" style={{ fontSize: 28 }}>
        {t.name}
      </div>
      <div className="row" style={{ flexWrap: "nowrap" }}>
        <div className="bar">
          <div style={{ width: `${Math.round(pct * 100)}%`, background: t.bar }} />
        </div>
        <span className="muted" style={{ fontSize: 15, whiteSpace: "nowrap" }}>
          {label}
        </span>
      </div>
    </button>
  );
}

export function MapScreen(ctx: Ctx) {
  const n = ctx.data.settings.stageSize;
  return (
    <main className="screen">
      <div className="wrap" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <TopBar {...ctx} />
        <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
          <h1 className="head" style={{ fontSize: 48 }}>
            Hôm nay mình học gì?
          </h1>
          <p className="muted" style={{ fontSize: 20 }}>
            {ctx.data.settings.strict
              ? `Đúng hết ${n} câu là được 1 món quà!`
              : `Trả lời đúng ${n} câu là được 1 món quà!`}
          </p>
        </div>
        <section className="topic-grid" aria-label="Học chữ">
          {WORD_TOPICS.map((t) => (
            <TopicCard key={t.id} t={t} ctx={ctx} />
          ))}
        </section>
        <h2 className="head" style={{ fontSize: 36, marginTop: 8 }}>
          Làm toán{" "}
          <span className="muted" style={{ fontSize: 22 }}>
            (trong phạm vi 50)
          </span>
        </h2>
        <section className="topic-grid" aria-label="Làm toán">
          {MATH_TOPICS.map((t) => (
            <TopicCard key={t.id} t={t} ctx={ctx} />
          ))}
        </section>
      </div>
    </main>
  );
}

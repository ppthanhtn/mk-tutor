import { useMemo, useState } from "react";
import type { Ctx } from "../app";
import { Arrow, Bulb, Check, Star } from "../components/Icons";
import { Picture } from "../components/Picture";
import { useLateFocus } from "../components/useLateFocus";
import { COLOR_SWATCHES, type Question } from "../data/bank";
import { levelInfo, playTopic, starsFor } from "../data/levels";
import { buildStage, isMath, RECENT_SIZE } from "../data/questions";
import { pickSticker } from "../data/stickers";
import { topicById } from "../data/topics";
import { check, hintOf, mainKey, segments, words } from "../lib/text";

type Phase = "ask" | "right" | "wrong";

/** Text with the words that hit a keyword highlighted. */
function Marked({ text, keys }: { text: string; keys: string }) {
  const { hit } = check(text, keys, true);
  return (
    <>
      {segments(text).map((s, i) =>
        s.word >= 0 && hit.includes(s.word) ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: static split of one string
          <mark key={i} className="key">
            {s.text}
          </mark>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: static split of one string
          <span key={i}>{s.text}</span>
        ),
      )}
    </>
  );
}

/** The colour the child named, for colour questions ("Đây là màu đen"). */
function namedColor(answer: string) {
  const w = ` ${words(answer, false).join(" ")} `;
  return COLOR_SWATCHES.find((c) => w.includes(` ${words(c.name, false).join(" ")} `));
}

const CONFETTI = ["#FF8A1F", "#7B5CFA", "#2B5BD7", "#E8457A", "#FFD23F", "#178A52"];
function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <i
          // biome-ignore lint/suspicious/noArrayIndexKey: decorative
          key={i}
          style={{
            left: `${(i * 97) % 100}%`,
            background: CONFETTI[i % CONFETTI.length],
            animationDelay: `${(i % 9) * 0.12}s`,
          }}
        />
      ))}
    </div>
  );
}

function NextButton({ last, onClick }: { last: boolean; onClick: () => void }) {
  const ref = useLateFocus<HTMLButtonElement>();
  return (
    <button ref={ref} type="button" className="btn btn-blue btn-big" onClick={onClick}>
      {last ? "Xong màn" : "Câu tiếp theo"} <Arrow />
    </button>
  );
}

/** How many questions level n asks: 5 (or 10 if Ba chose 10), and always 10 from round 2. */
export function levelSize(level: number, stageSize: number) {
  return Math.max(levelInfo(level).size, stageSize);
}

export function Play({ data, mutate, go, level }: Ctx & { level: number }) {
  const info = levelInfo(level);
  // Fixed when the level starts, like the questions: nothing changes under the child.
  const [topic] = useState(() => playTopic(info, data));
  const t = topicById(topic);
  const settings = data.settings;
  const [qs] = useState<Question[]>(() => buildStage(topic, data, levelSize(level, settings.stageSize)));
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<Phase>("ask");
  const [input, setInput] = useState("");
  const [last, setLast] = useState("");
  const [nearly, setNearly] = useState(false);
  const [hint, setHint] = useState(false);
  const [tried, setTried] = useState(false);
  const [firsts, setFirsts] = useState<boolean[]>([]);
  const [copy, setCopy] = useState("");
  const q = qs[i];
  const math = isMath(topic);
  const n = qs.length;

  const stat = (id: string, ok: boolean) => {
    if (math) return;
    mutate((d) => {
      const s = d.progress.stats[id] ?? { ok: 0, bad: 0 };
      if (ok) s.ok++;
      else s.bad++;
      d.progress.stats[id] = s;
    });
  };

  const submit = () => {
    if (!q || !input.trim()) return;
    const r = check(input, q.keys, settings.acceptNoAccents);
    setLast(input);
    if (r.ok) {
      const first = !tried;
      setFirsts((f) => [...f, first]);
      stat(q.id, true);
      mutate((d) => {
        d.progress.stars += first ? 10 : 5;
      });
      setPhase("right");
    } else {
      stat(q.id, false);
      setTried(true);
      setNearly(r.nearly);
      setCopy("");
      setPhase("wrong");
    }
  };

  const next = () => {
    if (i + 1 < n) {
      setI(i + 1);
      setInput("");
      setHint(false);
      setTried(false);
      setPhase("ask");
      return;
    }
    const firstTry = firsts.filter(Boolean).length;
    const stars = starsFor(firstTry, n);
    // Strict mode (Ba's setting): a level only counts when every answer was right the first time.
    const passed = settings.strict ? stars === 3 : true;
    const before = data.progress.levels[String(level)];
    // One new sticker the first time a level is passed; replays only improve the stars.
    const sticker = passed && !before ? pickSticker(data.progress.stickers) : undefined;
    mutate((d) => {
      if (passed) {
        const l = d.progress.levels[String(level)];
        d.progress.levels[String(level)] = {
          stars: Math.max(l?.stars ?? 1, stars) as 1 | 2 | 3,
          plays: (l?.plays ?? 0) + 1,
        };
      }
      if (sticker) d.progress.stickers.push(sticker.id);
      // Remember what this level asked, so the next levels ask other questions first.
      const ids = qs.map((x) => x.id);
      d.progress.recent = [...d.progress.recent.filter((id) => !ids.includes(id)), ...ids].slice(
        -RECENT_SIZE,
      );
    });
    go({
      to: "levelDone",
      level,
      topic,
      firstTry,
      size: n,
      stars,
      passed,
      best: Math.max(before?.stars ?? 0, stars),
      sticker: sticker?.id,
    });
  };

  const retry = () => {
    setInput("");
    setPhase("ask");
  };

  const dots = useMemo(
    () =>
      qs.map((_, k) => {
        if (k < firsts.length) return firsts[k] ? "done" : "retry";
        if (k === i) return "now";
        return "";
      }),
    [qs, firsts, i],
  );

  if (!q) {
    return (
      <main className="screen center">
        <p className="head" style={{ fontSize: 36 }}>
          Chủ đề này chưa có câu hỏi.
        </p>
        <button type="button" className="btn" onClick={() => go({ to: "map" })}>
          Về bản đồ
        </button>
      </main>
    );
  }

  const header = (
    <header className="topbar">
      <div className="row">
        <button type="button" className="icon-btn" aria-label="Về bản đồ" onClick={() => go({ to: "map" })}>
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div className="pill head" style={{ background: t.bg, fontSize: 22 }}>
          Màn {level} · {t.name}
        </div>
        <div className="pill">
          <Star />
          {data.progress.stars}
        </div>
      </div>
      <ol
        className="dots"
        aria-label={`Câu ${Math.min(i + 1, n)} trên ${n}`}
        style={{ listStyle: "none", margin: 0, padding: 0 }}
      >
        {dots.map((c, k) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: one dot per question position
          <li key={k} className={`dot ${c}`}>
            {c === "done" ? "✓" : k + 1}
          </li>
        ))}
      </ol>
    </header>
  );

  if (phase === "right") {
    return (
      <main className="screen" style={{ background: "var(--green-soft)" }}>
        <Confetti />
        <div className="wrap" style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {header}
          <div
            className="center"
            style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "center" }}
          >
            <div
              className="pop"
              style={{
                width: 140,
                height: 140,
                borderRadius: "50%",
                background: "var(--green)",
                border: "5px solid var(--ink)",
                boxShadow: "0 8px 0 var(--ink)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
              }}
            >
              <Check />
            </div>
            <h1 className="head result-big" style={{ color: "var(--green-dark)" }}>
              Đúng rồi!
            </h1>
            <div
              className="card"
              style={{
                width: "100%",
                maxWidth: 760,
                padding: "24px 32px",
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <p className="muted" style={{ fontSize: 18 }}>
                Bạn đã gõ:
              </p>
              <p style={{ fontWeight: 800, fontSize: 40, overflowWrap: "anywhere" }}>
                <Marked text={last} keys={q.keys} />
              </p>
              {q.full && (
                <p className="muted" style={{ fontSize: 22 }}>
                  Đọc lại cả câu: <strong style={{ color: "var(--ink)" }}>{q.full}</strong>
                </p>
              )}
            </div>
            <div className="row head" style={{ fontSize: 34 }}>
              <Star size={40} />+{tried ? 5 : 10} sao
            </div>
            <NextButton last={i + 1 >= n} onClick={next} />
          </div>
        </div>
      </main>
    );
  }

  if (phase === "wrong") {
    const said = namedColor(last);
    const pic = q.pic;
    const right = pic?.kind === "shape" ? COLOR_SWATCHES.find((c) => c.hex === pic.color) : undefined;
    const copied = copy.trim() !== "" && check(copy, mainKey(q.keys), settings.acceptNoAccents).ok;
    return (
      <main className="screen" style={{ background: "var(--orange-soft)" }}>
        <div className="wrap" style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {header}
          <div className="row" style={{ gap: 24, justifyContent: "center" }}>
            <svg width="110" height="110" viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="54" fill="#FFD23F" stroke="#1E2A4A" strokeWidth="5" />
              <circle cx="42" cy="50" r="7" fill="#1E2A4A" />
              <circle cx="78" cy="50" r="7" fill="#1E2A4A" />
              <path
                d="M40 78q20 14 40 0"
                fill="none"
                stroke="#1E2A4A"
                strokeWidth="6"
                strokeLinecap="round"
              />
            </svg>
            <div>
              <h1 className="head" style={{ fontSize: 60, color: "#B3400B" }}>
                {nearly ? "Đúng chữ rồi!" : "Gần đúng rồi!"}
              </h1>
              <p className="head" style={{ fontSize: 28 }}>
                {nearly ? "Nhớ gõ thêm dấu nhé." : "Mình cùng xem lại nhé."}
              </p>
            </div>
          </div>
          <div
            style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24 }}
          >
            <div
              className="card"
              style={{ padding: "22px 28px", display: "flex", flexDirection: "column", gap: 10 }}
            >
              <p className="muted" style={{ fontSize: 20 }}>
                {q.q} — Bạn đã gõ:
              </p>
              <p
                style={{
                  fontWeight: 800,
                  fontSize: 38,
                  textDecoration: "line-through",
                  textDecorationColor: "#B3400B",
                  textDecorationThickness: 4,
                  overflowWrap: "anywhere",
                }}
              >
                {last}
              </p>
              {said && right && said.name !== right.name && (
                <div className="row" style={{ fontWeight: 800, fontSize: 22 }}>
                  <span className="swatch" style={{ background: said.hex }} />
                  Đây là màu {said.name}
                </div>
              )}
            </div>
            <div
              className="card"
              style={{
                padding: "22px 28px",
                display: "flex",
                flexDirection: "column",
                gap: 10,
                borderColor: "var(--green)",
                boxShadow: "0 8px 0 var(--green-dark)",
              }}
            >
              <p style={{ fontWeight: 800, fontSize: 20, color: "var(--green-dark)" }}>Câu đúng là:</p>
              <p style={{ fontWeight: 800, fontSize: 38 }}>
                <Marked text={q.full ?? mainKey(q.keys)} keys={q.keys} />
              </p>
              {right && (
                <div className="row" style={{ fontWeight: 800, fontSize: 22 }}>
                  <span className="swatch" style={{ background: right.hex }} />
                  Đây là màu {right.name}
                </div>
              )}
            </div>
          </div>
          <div
            className="card"
            style={{
              padding: "18px 28px",
              border: "4px dashed var(--blue)",
              boxShadow: "none",
              display: "flex",
              alignItems: "center",
              gap: 20,
              flexWrap: "wrap",
            }}
          >
            <label htmlFor="copy" className="head" style={{ fontSize: 26 }}>
              Gõ lại chữ <span style={{ color: "var(--blue)" }}>{mainKey(q.keys)}</span>:
            </label>
            {/* A form, so the Enter / ✓ key of a phone or tablet keyboard (Gboard) submits too:
                Android often sends no usable Enter key event while a word is being typed. */}
            <form
              className="contents"
              onSubmit={(e) => {
                e.preventDefault();
                if (copied) retry();
              }}
            >
              <input
                id="copy"
                className="input-big"
                style={{ flex: 1, minWidth: 200, height: 72, fontSize: 34 }}
                value={copy}
                autoFocus
                autoComplete="off"
                autoCapitalize="none"
                enterKeyHint="done"
                onChange={(e) => setCopy(e.target.value)}
              />
            </form>
            {copied && (
              <span className="pop" style={{ color: "var(--green)" }} role="img" aria-label="Đúng">
                <Check size={56} />
              </span>
            )}
          </div>
          <div className="row" style={{ justifyContent: "center", gap: 18 }}>
            <button type="button" className={`btn btn-yellow${copied ? " bob" : ""}`} onClick={retry}>
              Thử lại câu này
            </button>
            <button type="button" className="btn btn-sm" onClick={() => go({ to: "map" })}>
              Nghỉ một chút
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="screen">
      <div className="wrap" style={{ flex: 1, display: "flex", flexDirection: "column", gap: 22 }}>
        {header}
        <div className="qa">
          <div className="card qa-pic">
            <Picture key={`${i}`} pic={q.pic} />
          </div>
          <div className="qa-side">
            <p className="muted" style={{ fontSize: 20 }}>
              Câu {i + 1} / {n}
            </p>
            <h1 className="head q-title">{q.q}</h1>
            <label htmlFor="answer" style={{ fontWeight: 800, fontSize: 20 }}>
              Gõ câu trả lời của bạn:
            </label>
            {/* A form, so the Enter / ✓ key of a phone or tablet keyboard (Gboard) submits too:
                Android often sends no usable Enter key event while a word is being typed. */}
            <form
              className="contents"
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <input
                id="answer"
                key={`a${i}`}
                className="input-big"
                value={input}
                autoFocus
                autoComplete="off"
                autoCapitalize="none"
                enterKeyHint="done"
                autoCorrect="off"
                spellCheck={false}
                inputMode={math ? "numeric" : "text"}
                onChange={(e) => setInput(e.target.value)}
              />
            </form>
            {hint && (
              <div className="hint pop">
                <Bulb />
                <span>
                  {math ? "Gợi ý: " : "Chữ bắt đầu bằng: "}
                  <span style={{ letterSpacing: 4, color: "var(--orange)" }}>
                    {math
                      ? `số có ${mainKey(q.keys).length} chữ số, bắt đầu bằng ${mainKey(q.keys)[0]}`
                      : hintOf(q.keys)}
                  </span>
                </span>
              </div>
            )}
            <div className="row" style={{ gap: 16 }}>
              {settings.allowHint && !hint && (
                <button type="button" className="btn" onClick={() => setHint(true)}>
                  Gợi ý
                </button>
              )}
              <button
                type="button"
                className="btn btn-green"
                style={{ flex: 1 }}
                disabled={!input.trim()}
                onClick={submit}
              >
                Kiểm tra
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

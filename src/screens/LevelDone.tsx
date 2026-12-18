import type { Ctx, Screen } from "../app";
import { Arrow, Star } from "../components/Icons";
import { LateButton } from "../components/LateButton";
import { levelInfo } from "../data/levels";
import { stickerById } from "../data/stickers";
import { topicById } from "../data/topics";

type Props = Ctx & Omit<Extract<Screen, { to: "levelDone" }>, "to">;

const CONFETTI = ["#FF8A1F", "#E8457A", "#2FB36B", "#7B5CFA", "#FFD23F"];

export function LevelDone({ data, go, level, topic, firstTry, size, stars, passed, best, sticker }: Props) {
  const s = sticker ? stickerById(sticker) : undefined;
  const t = topicById(topic);
  const next = level + 1;
  const replay = () => go({ to: "play", level, run: Date.now() });
  return (
    <main className="screen center level-done">
      <div className="confetti" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => (
          <i
            // biome-ignore lint/suspicious/noArrayIndexKey: decorative
            key={i}
            style={{
              left: `${(i * 89) % 100}%`,
              background: CONFETTI[i % CONFETTI.length],
              animationDelay: `${(i % 8) * 0.15}s`,
            }}
          />
        ))}
      </div>
      <div className="level-done-col">
        <p className="head" style={{ fontSize: 30, color: "var(--yellow)" }}>
          Màn {level} · {t.name}
        </p>
        <h1 className="head" style={{ fontSize: "clamp(52px, 8vw, 76px)", lineHeight: 1 }}>
          {passed ? "Qua màn rồi!" : "Gần được rồi!"}
        </h1>
        <div
          className="row"
          style={{ alignItems: "flex-end", gap: 14 }}
          role="img"
          aria-label={`${stars} sao`}
        >
          {[0, 1, 2].map((k) => (
            <span key={k} className={k < stars ? "pop" : undefined} style={{ animationDelay: `${k * 0.2}s` }}>
              <Star size={k === 1 ? 124 : 96} off={k >= stars} />
            </span>
          ))}
        </div>
        <p style={{ fontSize: 24, fontWeight: 800 }}>
          Đúng ngay {firstTry} / {size} câu · {stars} sao
          {best > stars && ` (kỷ lục: ${best} sao)`}
        </p>
        {!passed && (
          <p style={{ fontSize: 22, fontWeight: 700 }}>Đúng ngay cả {size} câu là qua màn. Chơi lại nhé!</p>
        )}
        {s && (
          <div className="card level-sticker">
            <div className="level-sticker-pic pop" style={{ background: s.bg }} aria-hidden="true">
              {s.char}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, textAlign: "left" }}>
              <span style={{ fontWeight: 800, fontSize: 18, color: "#C2255C" }}>Sticker mới!</span>
              <span className="head" style={{ fontSize: 40, lineHeight: 1.05 }}>
                {s.name}
              </span>
              <span className="muted" style={{ fontSize: 18 }}>
                Đã cất vào tủ sticker
              </span>
            </div>
          </div>
        )}
        {passed && !data.progress.levels[String(next)] && (
          <div className="level-open">
            Màn {next} đã mở! {levelInfo(next).inRegion === 1 && `Sang ${levelInfo(next).label}`}
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          {passed ? (
            <LateButton className="btn btn-yellow btn-big" onClick={() => go({ to: "map", open: next })}>
              Màn tiếp theo <Arrow />
            </LateButton>
          ) : (
            <LateButton className="btn btn-yellow btn-big" onClick={replay}>
              Chơi lại màn {level}
            </LateButton>
          )}
          <div className="row" style={{ justifyContent: "center", gap: 14 }}>
            {passed && best < 3 && (
              <button type="button" className="btn btn-sm" onClick={replay}>
                Chơi lại lấy 3 sao
              </button>
            )}
            {s && (
              <button type="button" className="btn btn-sm" onClick={() => go({ to: "stickers" })}>
                Tủ sticker
              </button>
            )}
            <button type="button" className="btn btn-sm" onClick={() => go({ to: "map" })}>
              Về bản đồ
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

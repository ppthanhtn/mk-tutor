import type { Ctx } from "../app";
import { Back } from "../components/Icons";
import { STICKERS } from "../data/stickers";

export function Stickers({ data, go }: Ctx) {
  const owned = data.progress.stickers;
  const count = (id: string) => owned.filter((x) => x === id).length;
  const have = STICKERS.filter((s) => count(s.id) > 0).length;
  // Won ones first (in the set's order), then the ones still to win.
  const list = [...STICKERS].sort((a, b) => Number(count(b.id) > 0) - Number(count(a.id) > 0));
  return (
    <main className="screen" style={{ background: "#F0E8FF" }}>
      <div className="wrap" style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <header className="topbar">
          <div className="row" style={{ gap: 20 }}>
            <button
              type="button"
              className="icon-btn"
              aria-label="Về bản đồ"
              onClick={() => go({ to: "map" })}
            >
              <Back />
            </button>
            <h1 className="head" style={{ fontSize: 48 }}>
              Tủ sticker của {data.profile.name}
            </h1>
          </div>
          <div className="pill head" style={{ fontSize: 26 }}>
            {have} / {STICKERS.length}
          </div>
        </header>
        <ul className="card sticker-grid" style={{ listStyle: "none", margin: 0 }}>
          {list.map((s) => {
            const c = count(s.id);
            return c > 0 ? (
              <li key={s.id} className="sticker">
                <div className="sticker-face" style={{ background: s.bg }} aria-hidden="true">
                  {s.char}
                </div>
                {s.name}
                {c > 1 ? ` ×${c}` : ""}
              </li>
            ) : (
              <li key={s.id} className="sticker locked">
                <div className="sticker-face" aria-hidden="true">
                  ?
                </div>
                ???
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}

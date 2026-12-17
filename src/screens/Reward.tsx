import { useState } from "react";
import type { Ctx } from "../app";
import { LateButton } from "../components/LateButton";
import { stickerById } from "../data/stickers";
import { topicById } from "../data/topics";
import type { TopicId } from "../lib/storage";

export function Reward({ data, go, topic, sticker }: Ctx & { topic: TopicId; sticker: string }) {
  const [open, setOpen] = useState(false);
  const s = stickerById(sticker);
  const t = topicById(topic);
  return (
    <main className="screen center" style={{ background: "#2B3A8C", color: "#fff" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26, maxWidth: 800 }}>
        <p className="head" style={{ fontSize: 28, color: "var(--yellow)" }}>
          {t.name} · {data.settings.strict ? `Đúng hết ${data.settings.stageSize} câu` : "Xong chặng"}
        </p>
        <h1 className="head" style={{ fontSize: 72 }}>
          Giỏi quá, {data.profile.name}!
        </h1>
        {!open ? (
          <>
            <svg className="wiggle" width="260" height="240" viewBox="0 0 260 240" aria-hidden="true">
              <rect
                x="30"
                y="100"
                width="200"
                height="130"
                rx="14"
                fill="#E8457A"
                stroke="#1E2A4A"
                strokeWidth="6"
              />
              <rect
                x="16"
                y="70"
                width="228"
                height="46"
                rx="12"
                fill="#FF6F9C"
                stroke="#1E2A4A"
                strokeWidth="6"
              />
              <rect x="112" y="70" width="36" height="160" fill="#FFD23F" stroke="#1E2A4A" strokeWidth="6" />
              <path
                d="M130 70 C90 20 50 40 80 68 M130 70 C170 20 210 40 180 68"
                fill="#FFD23F"
                stroke="#1E2A4A"
                strokeWidth="6"
                strokeLinecap="round"
              />
            </svg>
            <LateButton className="btn btn-yellow btn-big" onClick={() => setOpen(true)}>
              Mở quà!
            </LateButton>
          </>
        ) : (
          <>
            <div
              className="pop"
              style={{
                width: 240,
                height: 240,
                borderRadius: "50%",
                background: s?.bg ?? "#FFF4D6",
                border: "8px solid var(--yellow)",
                boxShadow: "0 0 0 8px var(--ink)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 140,
              }}
              aria-hidden="true"
            >
              {s?.char}
            </div>
            <p className="head" style={{ fontSize: 34 }}>
              Bạn nhận được sticker <span style={{ color: "var(--yellow)" }}>{s?.name}</span>!
            </p>
            <div className="row" style={{ justifyContent: "center", gap: 18 }}>
              <LateButton
                className="btn btn-green"
                onClick={() => go({ to: "play", topic, run: Date.now() })}
              >
                Chơi tiếp
              </LateButton>
              <button type="button" className="btn" onClick={() => go({ to: "stickers" })}>
                Tủ sticker
              </button>
              <button type="button" className="btn btn-sm" onClick={() => go({ to: "map" })}>
                Về bản đồ
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

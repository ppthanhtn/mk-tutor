import { useRef, useState } from "react";
import type { Ctx } from "../app";
import { CameraDialog } from "../components/CameraDialog";
import { Back } from "../components/Icons";
import { currentLevel, levelInfo, PER_ROUND } from "../data/levels";
import { photoOf } from "../data/people";
import { poolFor } from "../data/questions";
import { ALL_TOPICS, topicById, WORD_TOPICS } from "../data/topics";
import { fileToSquareJpeg } from "../lib/image";
import { type AppData, clearProgress, downloadJson, newId, parseData, type TopicId } from "../lib/storage";

type PhotoTarget = { kind: "kid" } | { kind: "member"; id: string } | { kind: "custom" };

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="row" style={{ justifyContent: "space-between", fontWeight: 700 }}>
      {label}
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ width: 24, height: 24, accentColor: "#178A52" }}
      />
    </label>
  );
}

function Profile({ data, mutate, onPhoto }: Ctx & { onPhoto: (t: PhotoTarget) => void }) {
  const p = data.profile;
  return (
    <section className="panel">
      <h2>Thông tin của bé</h2>
      <div className="row" style={{ alignItems: "flex-start", flexWrap: "nowrap" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          {p.photo ? (
            <img
              src={p.photo}
              alt="Ảnh của bé"
              className="thumb"
              style={{ width: 72, height: 72, borderRadius: "50%" }}
            />
          ) : (
            <div
              className="thumb"
              style={{ width: 72, height: 72, borderRadius: "50%", background: "#e6f0ff" }}
            />
          )}
          <button
            type="button"
            className="pbtn"
            style={{ minHeight: 36, padding: "0 10px" }}
            onClick={() => onPhoto({ kind: "kid" })}
          >
            Đổi ảnh
          </button>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "70px minmax(0,1fr)",
            gap: 8,
            alignItems: "center",
            flex: 1,
          }}
        >
          <label htmlFor="p-name">Tên</label>
          <input
            id="p-name"
            className="field"
            value={p.name}
            onChange={(e) =>
              mutate((d) => {
                d.profile.name = e.target.value;
              })
            }
          />
          <label htmlFor="p-age">Tuổi</label>
          <input
            id="p-age"
            className="field"
            value={p.age}
            placeholder="vd 10"
            onChange={(e) =>
              mutate((d) => {
                d.profile.age = e.target.value;
              })
            }
          />
          <label htmlFor="p-grade">Lớp</label>
          <input
            id="p-grade"
            className="field"
            value={p.grade}
            placeholder="vd 2"
            onChange={(e) =>
              mutate((d) => {
                d.profile.grade = e.target.value;
              })
            }
          />
          <label htmlFor="p-gender">Bé là</label>
          <select
            id="p-gender"
            className="field"
            value={p.gender}
            onChange={(e) =>
              mutate((d) => {
                d.profile.gender = e.target.value as AppData["profile"]["gender"];
              })
            }
          >
            <option value="">(không hỏi)</option>
            <option value="trai">con trai</option>
            <option value="gái">con gái</option>
          </select>
        </div>
      </div>
      <p className="muted" style={{ fontSize: 14 }}>
        Dùng để tạo câu “Bạn tên gì?”, “Bạn mấy tuổi?”, “Đây là ai?” (ảnh của bé)…
      </p>
    </section>
  );
}

function Family({ data, mutate, onPhoto }: Ctx & { onPhoto: (t: PhotoTarget) => void }) {
  return (
    <section className="panel">
      <h2>Gia đình của bé</h2>
      <p className="muted" style={{ fontSize: 14 }}>
        Tạo câu “Ba tên gì?”, “Ai tên là …?”, và “Đây là ai?” nếu có ảnh.
      </p>
      {data.family.map((m, k) => (
        <div key={m.id} className="row" style={{ flexWrap: "nowrap" }}>
          <button
            type="button"
            onClick={() => onPhoto({ kind: "member", id: m.id })}
            style={{ padding: 0, border: "none", background: "none", cursor: "pointer" }}
            aria-label={`Ảnh của ${m.role}`}
          >
            {photoOf(m) ? (
              <img src={photoOf(m)} alt="" className="thumb" />
            ) : (
              <div
                className="thumb"
                style={{
                  background: "#eef0f6",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                }}
              >
                Ảnh
              </div>
            )}
          </button>
          <input
            className="field"
            style={{ width: 96 }}
            aria-label="Vai (Ba, Mẹ…)"
            value={m.role}
            onChange={(e) =>
              mutate((d) => {
                d.family[k]!.role = e.target.value;
              })
            }
          />
          <input
            className="field"
            style={{ flex: 1 }}
            aria-label={`Tên của ${m.role}`}
            placeholder="Tên"
            value={m.name}
            onChange={(e) =>
              mutate((d) => {
                d.family[k]!.name = e.target.value;
              })
            }
          />
          <button
            type="button"
            className="pbtn danger"
            aria-label={`Xóa ${m.role}`}
            onClick={() =>
              mutate((d) => {
                d.family.splice(k, 1);
              })
            }
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        className="pbtn"
        style={{ alignSelf: "flex-start", borderStyle: "dashed", color: "#2b5bd7" }}
        onClick={() =>
          mutate((d) => {
            d.family.push({ id: newId(), role: "", name: "" });
          })
        }
      >
        + Thêm người
      </button>
    </section>
  );
}

function Rules({ data, mutate }: Ctx) {
  const s = data.settings;
  return (
    <section className="panel">
      <h2>Luật chơi</h2>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <span style={{ fontWeight: 700 }}>Số câu mỗi màn</span>
        <div className="row" style={{ background: "#eef0f6", borderRadius: 12, padding: 4, gap: 4 }}>
          {([5, 10] as const).map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={s.stageSize === n}
              onClick={() =>
                mutate((d) => {
                  d.settings.stageSize = n;
                })
              }
              style={{
                minWidth: 72,
                minHeight: 40,
                borderRadius: 9,
                border: "none",
                fontWeight: 800,
                cursor: "pointer",
                background: s.stageSize === n ? "#fff" : "transparent",
                color: s.stageSize === n ? "#1e2a4a" : "#4a5578",
              }}
            >
              {n} câu
            </button>
          ))}
        </div>
      </div>
      <Toggle
        label="Chấp nhận gõ không dấu (nau = nâu)"
        checked={s.acceptNoAccents}
        onChange={(v) =>
          mutate((d) => {
            d.settings.acceptNoAccents = v;
          })
        }
      />
      <Toggle
        label="Cho phép xem gợi ý"
        checked={s.allowHint}
        onChange={(v) =>
          mutate((d) => {
            d.settings.allowHint = v;
          })
        }
      />
      <Toggle
        label="Chỉ qua màn khi đúng hết ngay lần đầu"
        checked={s.strict}
        onChange={(v) =>
          mutate((d) => {
            d.settings.strict = v;
          })
        }
      />
      <p className="muted" style={{ fontSize: 14 }}>
        Tắt mục cuối: sai thì thử lại, chơi hết màn là qua màn và có sticker. Từ vòng 2 (sau màn {PER_ROUND})
        mỗi màn luôn có 10 câu.
      </p>
    </section>
  );
}

function Bank({
  data,
  mutate,
  pending,
  onPhoto,
  clearPending,
}: Ctx & { pending?: string; onPhoto: (t: PhotoTarget) => void; clearPending: () => void }) {
  const [topic, setTopic] = useState<TopicId>("animals");
  const [q, setQ] = useState("");
  const [keys, setKeys] = useState("");
  const [full, setFull] = useState("");
  const t = topicById(topic);
  const pool = t.op ? [] : poolFor(topic, data);
  const canAdd = !t.op && q.trim() && keys.trim();
  const add = () => {
    if (!canAdd) return;
    mutate((d) => {
      d.custom.push({
        id: newId(),
        topic,
        q: q.trim(),
        keys: keys.trim(),
        full: full.trim() || undefined,
        photo: pending,
      });
    });
    setQ("");
    setKeys("");
    setFull("");
    clearPending();
  };
  return (
    <section className="panel">
      <div className="row">
        <h2 style={{ flex: 1 }}>
          Ngân hàng câu hỏi{" "}
          <span className="muted">· {t.op ? "tự sinh, không giới hạn" : `${pool.length} câu`}</span>
        </h2>
        <label htmlFor="bank-topic" style={{ fontWeight: 700 }}>
          Chủ đề
        </label>
        <select
          id="bank-topic"
          className="field"
          value={topic}
          onChange={(e) => setTopic(e.target.value as TopicId)}
        >
          {ALL_TOPICS.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
      </div>
      {t.op ? (
        <p className="muted">
          Câu toán được tạo ngẫu nhiên mỗi chặng, mọi số và kết quả trong phạm vi 0–50, phép chia luôn chia
          hết.
        </p>
      ) : (
        <>
          <div
            style={{
              border: "2px dashed #c9cedd",
              borderRadius: 14,
              padding: 14,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <strong>Thêm câu vào chủ đề “{t.name}”</strong>
            <div className="row">
              <input
                className="field"
                style={{ flex: "2 1 220px" }}
                placeholder="Câu hỏi, vd: Con mèo màu gì?"
                aria-label="Câu hỏi"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <input
                className="field"
                style={{ flex: "1 1 160px" }}
                placeholder="Từ khóa, vd: trắng | đen"
                aria-label="Từ khóa"
                value={keys}
                onChange={(e) => setKeys(e.target.value)}
              />
            </div>
            <div className="row">
              <input
                className="field"
                style={{ flex: "2 1 220px" }}
                placeholder="Câu mẫu (không bắt buộc), vd: Con mèo màu trắng."
                aria-label="Câu mẫu"
                value={full}
                onChange={(e) => setFull(e.target.value)}
              />
              <button type="button" className="pbtn" onClick={() => onPhoto({ kind: "custom" })}>
                {pending ? "Đổi hình" : "Thêm hình"}
              </button>
              {pending && <img src={pending} alt="" className="thumb" />}
              <button type="button" className="pbtn go" disabled={!canAdd} onClick={add}>
                + Thêm câu
              </button>
            </div>
            <span className="muted" style={{ fontSize: 13 }}>
              Nhiều từ khóa cách nhau bằng “|”: gõ trúng một từ là đúng.
            </span>
          </div>
          <div style={{ overflowX: "auto", maxHeight: 420, overflowY: "auto" }}>
            <table className="qtable">
              <thead>
                <tr>
                  <th>Câu hỏi</th>
                  <th>Từ khóa đúng</th>
                  <th>Hình</th>
                  <th>Đúng / Sai</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {pool.map((x) => {
                  const st = data.progress.stats[x.id];
                  const own = x.id.startsWith("custom:") ? x.id.slice(7) : undefined;
                  return (
                    <tr key={x.id}>
                      <td>{x.q}</td>
                      <td>
                        <span className="kw">{x.keys}</span>
                      </td>
                      <td style={{ fontSize: 26 }}>
                        {x.pic?.kind === "emoji" && x.pic.char}
                        {x.pic?.kind === "count" && `${x.pic.n}×${x.pic.char}`}
                        {x.pic?.kind === "shape" && (
                          <span
                            className="swatch"
                            style={{
                              background: x.pic.color,
                              display: "inline-block",
                              width: 28,
                              height: 28,
                            }}
                          />
                        )}
                        {x.pic?.kind === "photo" && <img src={x.pic.src} alt="" className="thumb" />}
                      </td>
                      <td className="muted">{st ? `${st.ok} / ${st.bad}` : "–"}</td>
                      <td>
                        {own && (
                          <button
                            type="button"
                            className="pbtn danger"
                            onClick={() =>
                              mutate((d) => {
                                d.custom = d.custom.filter((c) => c.id !== own);
                              })
                            }
                          >
                            Xóa
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

function Report({ data }: Ctx) {
  const passed = Object.values(data.progress.levels);
  const all = WORD_TOPICS.flatMap((t) => poolFor(t.id, data));
  const missed = all
    .map((q) => ({ q, s: data.progress.stats[q.id] }))
    .filter((x) => x.s && x.s.bad > 0)
    .sort((a, b) => b.s!.bad - b.s!.ok - (a.s!.bad - a.s!.ok))
    .slice(0, 10);
  return (
    <section className="panel">
      <h2>Bé đang học thế nào</h2>
      <p style={{ fontWeight: 700 }}>
        {data.progress.stars} sao · {data.progress.stickers.length} sticker · đang ở màn {currentLevel(data)}{" "}
        ({levelInfo(currentLevel(data)).label}) · {passed.length} màn đã qua,{" "}
        {passed.filter((l) => l.stars === 3).length} màn 3 sao
      </p>
      <strong>Câu bé hay sai (nên dạy thêm)</strong>
      {missed.length === 0 ? (
        <p className="muted">Chưa có.</p>
      ) : (
        <ol style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 4 }}>
          {missed.map(({ q, s }) => (
            <li key={q.id}>
              {q.q} {q.pic?.kind === "emoji" ? q.pic.char : ""} → <span className="kw">{q.keys}</span>{" "}
              <span className="muted">
                (sai {s!.bad}, đúng {s!.ok})
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function ResetBox({ data, replace }: Ctx & { replace: (d: AppData) => void }) {
  const [armed, setArmed] = useState<"results" | "all">();
  const [msg, setMsg] = useState("");
  const levels = Object.keys(data.progress.levels).length;
  const answered = Object.keys(data.progress.stats).length;
  const run = (what: "results" | "all") => {
    if (armed !== what) {
      setArmed(what);
      setMsg("");
      return;
    }
    replace(clearProgress(data, what));
    setArmed(undefined);
    setMsg(
      what === "results"
        ? "Đã xóa kết quả các bài đã làm. Sao và sticker vẫn giữ."
        : "Đã xóa toàn bộ tiến độ. Bé bắt đầu lại từ đầu.",
    );
  };
  const btn = (what: "results" | "all", label: string) => (
    <button type="button" className="pbtn danger" onClick={() => run(what)}>
      {armed === what ? "Bấm lần nữa để xóa" : label}
    </button>
  );
  return (
    <section className="panel">
      <h2>Xóa bài đã làm</h2>
      <p className="muted" style={{ fontSize: 14 }}>
        Luôn giữ lại: thông tin của bé, gia đình, luật chơi và câu hỏi ba đã thêm. Đang có {levels} màn đã
        qua, {answered} câu đã trả lời, {data.progress.stars} sao, {data.progress.stickers.length} sticker.
      </p>
      <div
        style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 10, alignItems: "center" }}
      >
        <span>
          <strong>Xóa kết quả làm bài</strong>
          <br />
          <span className="muted" style={{ fontSize: 14 }}>
            Thống kê đúng/sai và danh sách câu hay sai. Bé vẫn giữ bản đồ (các màn đã qua), sao và sticker.
          </span>
        </span>
        {btn("results", "Xóa kết quả")}
        <span>
          <strong>Xóa toàn bộ tiến độ</strong>
          <br />
          <span className="muted" style={{ fontSize: 14 }}>
            Như trên, và xóa luôn bản đồ, sao và sticker: bé chơi lại từ màn 1.
          </span>
        </span>
        {btn("all", "Xóa tất cả")}
      </div>
      {armed && (
        <p style={{ fontWeight: 700, color: "#c92a2a" }}>
          Không lấy lại được. Muốn chắc ăn, ba bấm “Xuất file JSON” để sao lưu trước.
        </p>
      )}
      {msg && <p style={{ fontWeight: 700 }}>{msg}</p>}
    </section>
  );
}

function DataBox({ data, replace }: Ctx & { replace: (d: AppData) => void }) {
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const importFile = async (f: File | undefined) => {
    if (!f) return;
    try {
      replace(parseData(JSON.parse(await f.text())));
      setMsg("Đã nhập dữ liệu từ file.");
    } catch {
      setMsg("File này không phải dữ liệu của MK Tutor, không nhập.");
    }
    if (file.current) file.current.value = "";
  };
  return (
    <section className="panel">
      <h2>Sao lưu dữ liệu</h2>
      <p className="muted" style={{ fontSize: 14 }}>
        Mọi thứ lưu trong trình duyệt này. Xuất file để sao lưu hoặc chuyển sang máy khác.
      </p>
      <div className="row">
        <button type="button" className="pbtn primary" onClick={() => downloadJson(data)}>
          Xuất file JSON
        </button>
        <button type="button" className="pbtn" onClick={() => file.current?.click()}>
          Nhập file JSON
        </button>
      </div>
      {msg && <p style={{ fontWeight: 700 }}>{msg}</p>}
      <input
        ref={file}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => void importFile(e.target.files?.[0])}
      />
    </section>
  );
}

export function Parent(ctx: Ctx & { replace: (d: AppData) => void }) {
  const { mutate, go } = ctx;
  const [photoFor, setPhotoFor] = useState<PhotoTarget>();
  const [pending, setPending] = useState<string>();
  const custom = useRef<HTMLInputElement>(null);

  const onPhoto = (t: PhotoTarget) => {
    if (t.kind === "custom") custom.current?.click();
    else setPhotoFor(t);
  };
  const setPhoto = (src: string) => {
    const t = photoFor;
    setPhotoFor(undefined);
    if (!t) return;
    mutate((d) => {
      if (t.kind === "kid") d.profile.photo = src;
      if (t.kind === "member") {
        const m = d.family.find((x) => x.id === t.id);
        if (m) m.photo = src;
      }
    });
  };

  return (
    <main className="screen parent">
      <div className="wrap" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <header className="row">
          <button
            type="button"
            className="icon-btn"
            style={{ width: 44, height: 44, border: "2px solid #c9cedd" }}
            aria-label="Quay lại"
            onClick={() => go({ to: "map" })}
          >
            <Back />
          </button>
          <h1 className="head" style={{ fontSize: 36, flex: 1 }}>
            Góc của ba
          </h1>
          <button
            type="button"
            className="pbtn"
            title="Về màn hình đầu tiên. Không xóa dữ liệu nào."
            onClick={() => {
              mutate((d) => {
                d.signedIn = false;
              });
              go({ to: "welcome" });
            }}
          >
            Đăng xuất
          </button>
        </header>
        <div className="cols">
          <div style={{ flex: "1 1 340px", display: "flex", flexDirection: "column", gap: 20, minWidth: 0 }}>
            <Profile {...ctx} onPhoto={onPhoto} />
            <Family {...ctx} onPhoto={onPhoto} />
            <Rules {...ctx} />
          </div>
          <div style={{ flex: "2 1 560px", display: "flex", flexDirection: "column", gap: 20, minWidth: 0 }}>
            <Bank {...ctx} pending={pending} onPhoto={onPhoto} clearPending={() => setPending(undefined)} />
            <Report {...ctx} />
            <DataBox {...ctx} />
            <ResetBox {...ctx} />
          </div>
        </div>
      </div>
      {photoFor && <CameraDialog onClose={() => setPhotoFor(undefined)} onPhoto={setPhoto} />}
      <input
        ref={custom}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) setPending(await fileToSquareJpeg(f).catch(() => undefined));
          e.target.value = "";
        }}
      />
    </main>
  );
}

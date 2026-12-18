import { useState } from "react";
import type { Ctx } from "../app";
import { CameraDialog } from "../components/CameraDialog";
import { Arrow, Camera } from "../components/Icons";
import { nameKeys } from "../data/questions";
import { check } from "../lib/text";

/**
 * Sign-in: type your name and take a photo. The first time, the name and photo are saved; after
 * signing out, typing your own name again signs back in. Once signed in, the app opens on the map.
 */
export function Welcome({ data, mutate, go }: Ctx) {
  const known = data.profile.name.trim();
  const [name, setName] = useState("");
  const [photo, setPhoto] = useState(data.profile.photo);
  const [camera, setCamera] = useState(false);
  const [wrong, setWrong] = useState(0);

  const typed = name.trim();
  const ready = typed.length >= 2 && Boolean(photo);

  const next = () => {
    if (!ready) return;
    if (known && !check(typed, nameKeys(known), data.settings.acceptNoAccents).ok) {
      setWrong((w) => w + 1);
      return;
    }
    mutate((d) => {
      if (!known) d.profile.name = typed.replace(/\s+/g, " ");
      d.profile.photo = photo;
      d.signedIn = true;
    });
    go({ to: "map" });
  };

  return (
    <main className="screen center" style={{ overflow: "hidden" }}>
      <div
        className="wrap"
        style={{ maxWidth: 760, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}
      >
        <div>
          <p className="head" style={{ fontSize: 28, color: "var(--blue)" }}>
            Xin chào!
          </p>
          <h1 className="head" style={{ fontSize: 64, color: "var(--orange)" }}>
            Cùng học vui nào
          </h1>
        </div>
        <div
          className="card"
          style={{
            width: "100%",
            padding: "32px 40px",
            display: "flex",
            gap: 36,
            alignItems: "center",
            flexWrap: "wrap",
            textAlign: "left",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
              flexShrink: 0,
              margin: "0 auto",
            }}
          >
            {photo ? (
              <img
                src={photo}
                alt="Ảnh của bạn"
                style={{
                  width: 190,
                  height: 190,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "5px solid var(--ink)",
                }}
              />
            ) : (
              <div
                style={{
                  width: 190,
                  height: 190,
                  borderRadius: "50%",
                  background: "var(--blue-soft)",
                  border: "5px dashed var(--blue)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--blue)",
                }}
              >
                <Camera />
              </div>
            )}
            <button type="button" className="btn btn-yellow btn-sm" onClick={() => setCamera(true)}>
              {photo ? "Chụp lại" : "Chụp hình"}
            </button>
          </div>
          <div style={{ flex: 1, minWidth: 260, display: "flex", flexDirection: "column", gap: 12 }}>
            <label htmlFor="kid-name" className="head" style={{ fontSize: 30 }}>
              Bạn tên gì?
            </label>
            {/* A form, so the Enter / ✓ key of a phone or tablet keyboard (Gboard) submits too:
                Android often sends no usable Enter key event while a word is being typed. */}
            <form
              className="contents"
              onSubmit={(e) => {
                e.preventDefault();
                next();
              }}
            >
              <input
                id="kid-name"
                className={`input-big${wrong ? " shake" : ""}`}
                key={wrong}
                value={name}
                autoComplete="off"
                autoCapitalize="none"
                enterKeyHint="done"
                autoFocus
                onChange={(e) => setName(e.target.value)}
              />
            </form>
            <p className="muted" style={{ fontSize: 18 }}>
              {wrong > 0 && known
                ? `Gần đúng rồi! Tên của bạn là: ${known}`
                : photo
                  ? "Gõ tên của bạn rồi bấm Tiếp tục."
                  : "Gõ tên của bạn, rồi bấm Chụp hình nhé."}
            </p>
          </div>
        </div>
        <button
          type="button"
          className={`btn btn-green btn-big${ready ? " bob" : ""}`}
          disabled={!ready}
          onClick={next}
        >
          Tiếp tục <Arrow size={34} />
        </button>
      </div>
      {camera && (
        <CameraDialog
          onClose={() => setCamera(false)}
          onPhoto={(p) => {
            setPhoto(p);
            setCamera(false);
          }}
        />
      )}
    </main>
  );
}

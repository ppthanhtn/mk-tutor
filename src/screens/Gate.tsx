import { useState } from "react";
import type { Ctx } from "../app";

/** A grown-up question in front of Ba's settings, so the child does not wander in by accident. */
export function Gate({ go }: Ctx) {
  const [[a, b]] = useState(() => [6 + Math.floor(Math.random() * 4), 6 + Math.floor(Math.random() * 4)]);
  const [v, setV] = useState("");
  const [bad, setBad] = useState(false);
  const ok = () => {
    if (Number(v.trim()) === (a ?? 0) * (b ?? 0)) go({ to: "parent" });
    else setBad(true);
  };
  return (
    <main className="screen center parent">
      <div
        className="panel"
        style={{ maxWidth: 420, width: "100%", alignItems: "center", textAlign: "center", gap: 16 }}
      >
        <h1 className="head" style={{ fontSize: 32 }}>
          Góc của ba
        </h1>
        <label htmlFor="gate" style={{ fontWeight: 700 }}>
          Dành cho người lớn: {a} × {b} = ?
        </label>
        {/* A form, so the Enter / ✓ key of a phone or tablet keyboard (Gboard) submits too:
            Android often sends no usable Enter key event while a word is being typed. */}
        <form
          className="contents"
          onSubmit={(e) => {
            e.preventDefault();
            ok();
          }}
        >
          <input
            id="gate"
            className="field"
            style={{ width: 140, textAlign: "center", fontSize: 22 }}
            inputMode="numeric"
            autoFocus
            value={v}
            onChange={(e) => {
              setV(e.target.value);
              setBad(false);
            }}
          />
        </form>
        {bad && <p style={{ color: "#c92a2a", fontWeight: 700 }}>Chưa đúng.</p>}
        <div className="row">
          <button type="button" className="pbtn" onClick={() => go({ to: "map" })}>
            Quay lại
          </button>
          <button type="button" className="pbtn primary" onClick={ok}>
            Vào
          </button>
        </div>
      </div>
    </main>
  );
}

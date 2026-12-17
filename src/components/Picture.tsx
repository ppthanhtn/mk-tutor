import type { Picture as Pic, ShapeName } from "../data/bank";

/** Darker edge for a fill colour, so white and yellow shapes still read on white. */
const EDGE = "#1E2A4A";

function Shape({ shape, color }: { shape: ShapeName; color: string }) {
  const s = { fill: color, stroke: EDGE, strokeWidth: 5, strokeLinejoin: "round" as const };
  switch (shape) {
    case "ball":
      return (
        <svg viewBox="0 0 200 200" width="300" height="300" aria-hidden="true">
          <circle cx="100" cy="100" r="80" {...s} />
          <path d="M28 80q72 30 144 0M28 120q72 30 144 0" fill="none" stroke={EDGE} strokeWidth="5" />
        </svg>
      );
    case "star":
      return (
        <svg viewBox="0 0 200 200" width="300" height="300" aria-hidden="true">
          <path d="M100 15l24 52 57 6-43 39 12 56-50-29-50 29 12-56-43-39 57-6z" {...s} />
        </svg>
      );
    case "heart":
      return (
        <svg viewBox="0 0 200 200" width="300" height="300" aria-hidden="true">
          <path d="M100 175S20 125 20 70a40 40 0 0180-15 40 40 0 0180 15c0 55-80 105-80 105z" {...s} />
        </svg>
      );
    case "shirt":
      return (
        <svg viewBox="0 0 200 200" width="300" height="300" aria-hidden="true">
          <path d="M70 25l-50 25 18 40 22-10v95h80V80l22 10 18-40-50-25q-30 25-60 0z" {...s} />
        </svg>
      );
    case "car":
      return (
        <svg viewBox="0 0 240 160" width="340" height="226" aria-hidden="true">
          <path d="M20 110V85l30-10 25-40h80l30 40 35 10v25z" {...s} />
          <path d="M85 45h28v30H70zM125 45h25l22 30h-47z" fill="#DDF3FF" stroke={EDGE} strokeWidth="4" />
          <circle cx="65" cy="115" r="22" fill="#2B2F3A" stroke={EDGE} strokeWidth="5" />
          <circle cx="180" cy="115" r="22" fill="#2B2F3A" stroke={EDGE} strokeWidth="5" />
          <circle cx="65" cy="115" r="8" fill="#ADB5BD" />
          <circle cx="180" cy="115" r="8" fill="#ADB5BD" />
        </svg>
      );
    case "flower":
      return (
        <svg viewBox="0 0 200 220" width="290" height="320" aria-hidden="true">
          <path d="M100 120v90" stroke="#2F9E44" strokeWidth="10" strokeLinecap="round" />
          <path d="M100 180q30-30 50-20-15 30-50 20z" fill="#2F9E44" />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="100" cy="55" rx="28" ry="40" transform={`rotate(${a} 100 95)`} {...s} />
          ))}
          <circle cx="100" cy="95" r="22" fill="#FCC419" stroke={EDGE} strokeWidth="5" />
        </svg>
      );
    case "fish":
      return (
        <svg viewBox="0 0 240 160" width="340" height="226" aria-hidden="true">
          <path d="M20 80q60-70 150-20l50-35v110l-50-35q-90 50-150-20z" {...s} />
          <circle cx="70" cy="70" r="9" fill={EDGE} />
          <circle cx="73" cy="67" r="3" fill="#fff" />
        </svg>
      );
    case "dog":
      return (
        <svg viewBox="0 0 380 320" width="380" height="320" aria-hidden="true">
          <path d="M300 150q40-40 30-80" fill="none" stroke={color} strokeWidth="16" strokeLinecap="round" />
          <path d="M300 150q40-40 30-80" fill="none" stroke={EDGE} strokeWidth="4" strokeLinecap="round" />
          <rect x="110" y="140" width="200" height="110" rx="55" {...s} />
          <rect x="128" y="220" width="30" height="66" rx="14" {...s} />
          <rect x="172" y="226" width="30" height="60" rx="14" {...s} />
          <rect x="250" y="220" width="30" height="66" rx="14" {...s} />
          <circle cx="118" cy="120" r="66" {...s} />
          <path d="M68 70q-30 20-18 80q22 4 34-30z" {...s} />
          <path d="M162 66q32 18 22 78q-22 4-34-28z" {...s} />
          <ellipse cx="112" cy="150" rx="34" ry="24" fill="#F1DCC4" stroke={EDGE} strokeWidth="4" />
          <circle cx="98" cy="110" r="9" fill={color === "#212529" ? "#FFFFFF" : EDGE} />
          <circle cx="140" cy="110" r="9" fill={color === "#212529" ? "#FFFFFF" : EDGE} />
          <ellipse cx="112" cy="140" rx="12" ry="8" fill={EDGE} />
          <path d="M100 160q12 10 24 0" fill="none" stroke={EDGE} strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
  }
}

export function Picture({ pic }: { pic?: Pic }) {
  if (!pic) {
    return (
      <div className="math-pic" style={{ color: "#2B5BD7" }} aria-hidden="true">
        ?
      </div>
    );
  }
  switch (pic.kind) {
    case "emoji":
      return (
        <div className="emoji-pic pop" aria-hidden="true">
          {pic.char}
        </div>
      );
    case "count":
      return (
        <div className="count-pic pop" aria-hidden="true">
          {Array.from({ length: pic.n }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: identical items, order never changes
            <span key={i}>{pic.char}</span>
          ))}
        </div>
      );
    case "shape":
      return (
        <div className="pop shape-wrap">
          <Shape shape={pic.shape} color={pic.color} />
        </div>
      );
    case "photo":
      return <img className="photo-pic pop" src={pic.src} alt="" />;
    case "math":
      return <div className="math-pic pop">{pic.text}</div>;
  }
}

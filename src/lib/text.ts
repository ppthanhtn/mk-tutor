// Answer checking: an answer is right when it contains one of the question's keywords as whole
// words. Keywords are separated by "|" ("hai | 2"); a keyword may be several words ("xe máy").

const WORD = /[\p{L}\p{N}]+/gu;

/** Lower-cases and composes; without accents also strips the marks and maps đ to d. */
export function fold(s: string, keepAccents: boolean): string {
  const t = s.normalize("NFC").toLowerCase();
  if (keepAccents) return t;
  return t.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").normalize("NFC");
}

export function words(s: string, keepAccents: boolean): string[] {
  return fold(s, keepAccents).match(WORD) ?? [];
}

/** The alternatives of a keyword string, each as its list of words; empty ones are dropped. */
export function alternatives(keys: string, keepAccents: boolean): string[][] {
  return keys
    .split("|")
    .map((k) => words(k, keepAccents))
    .filter((w) => w.length > 0);
}

/** Index of the first run of `needle` inside `hay`, or -1. */
function findRun(hay: string[], needle: string[]): number {
  for (let i = 0; i + needle.length <= hay.length; i++) {
    if (needle.every((w, j) => hay[i + j] === w)) return i;
  }
  return -1;
}

export interface MatchResult {
  ok: boolean;
  /** Right words but missing or wrong accents (only when accents are required). */
  nearly: boolean;
  /** Indices of the matched words in the answer (for highlighting), empty when not ok. */
  hit: number[];
}

export function check(answer: string, keys: string, acceptNoAccents: boolean): MatchResult {
  const run = (keepAccents: boolean) => {
    const hay = words(answer, keepAccents);
    for (const alt of alternatives(keys, keepAccents)) {
      const at = findRun(hay, alt);
      if (at >= 0) return alt.map((_, j) => at + j);
    }
    return null;
  };
  if (acceptNoAccents) {
    const hit = run(false);
    return { ok: hit !== null, nearly: false, hit: hit ?? [] };
  }
  const hit = run(true);
  if (hit) return { ok: true, nearly: false, hit };
  return { ok: false, nearly: run(false) !== null, hit: [] };
}

export interface Segment {
  text: string;
  /** Index among the word segments, or -1 for spaces and punctuation. */
  word: number;
}

/** Splits text into word and non-word pieces, so matched words can be highlighted in place. */
export function segments(s: string): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  let n = 0;
  for (const m of s.matchAll(WORD)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ text: s.slice(last, at), word: -1 });
    out.push({ text: m[0], word: n++ });
    last = at + m[0].length;
  }
  if (last < s.length) out.push({ text: s.slice(last), word: -1 });
  return out;
}

/** The first alternative of a keyword string, as shown to the child ("nâu" of "nâu | nau"). */
export function mainKey(keys: string): string {
  return (keys.split("|")[0] ?? "").trim();
}

/** "n _ _" for "nâu": the first letter of the main keyword, then one blank per letter. */
export function hintOf(keys: string): string {
  const k = mainKey(keys);
  return [...k].map((c, i) => (i === 0 ? c : c === " " ? "  " : "_")).join(" ");
}

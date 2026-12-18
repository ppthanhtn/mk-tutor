// Arithmetic questions within 50, made fresh for every stage: every operand and every result
// lies in 0..50, a difference is never negative and a division never leaves a remainder.

export type Op = "add" | "sub" | "mul" | "div";
export const MAX = 50;

export interface MathItem {
  op: Op;
  a: number;
  b: number;
  result: number;
}

const SIGN: Record<Op, string> = { add: "+", sub: "−", mul: "×", div: ":" };
const WORD: Record<Op, string> = { add: "cộng", sub: "trừ", mul: "nhân", div: "chia" };

type Rand = () => number;
/** An integer in lo..hi inclusive. */
const int = (rand: Rand, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));

export function makeItem(op: Op, rand: Rand = Math.random): MathItem {
  switch (op) {
    case "add": {
      const result = int(rand, 2, MAX);
      const a = int(rand, 1, result - 1);
      return { op, a, b: result - a, result };
    }
    case "sub": {
      const a = int(rand, 2, MAX);
      const b = int(rand, 1, a);
      return { op, a, b, result: a - b };
    }
    case "mul": {
      const a = int(rand, 1, 10);
      const b = int(rand, 1, Math.floor(MAX / a));
      return { op, a, b, result: a * b };
    }
    case "div": {
      const b = int(rand, 1, 10);
      const result = int(rand, 1, Math.floor(MAX / b));
      return { op, a: result * b, b, result };
    }
  }
}

export const expression = (m: MathItem) => `${m.a} ${SIGN[m.op]} ${m.b}`;
export const reading = (m: MathItem) => `${m.a} ${WORD[m.op]} ${m.b} bằng mấy?`;

/** n distinct items where possible (no two identical sums in one stage). */
/** `avoid`: expressions asked lately; left out while there are enough others. */
export function makeStage(
  op: Op,
  n: number,
  rand: Rand = Math.random,
  avoid: Set<string> = new Set(),
): MathItem[] {
  const seen = new Set<string>();
  const out: MathItem[] = [];
  for (let tries = 0; out.length < n && tries < n * 50; tries++) {
    const m = makeItem(op, rand);
    const key = expression(m);
    if (seen.has(key) || (avoid.has(key) && tries < n * 40)) continue;
    seen.add(key);
    out.push(m);
  }
  return out;
}

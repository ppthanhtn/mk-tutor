// Where each level sits on the road. Upright screens: a road going up, level 1 at the bottom.
// Wide screens: a road going right, level 1 on the left. Pure maths, so it is unit-tested.

export interface Point {
  n: number;
  x: number;
  y: number;
}

export interface SagaLayout {
  width: number;
  height: number;
  points: Point[];
  /** Smooth SVG path through every point. */
  trail: string;
}

const STEP = 132;
const PAD = 130;

export function layout(count: number, across: number, horizontal: boolean): SagaLayout {
  const swing = Math.max(80, Math.min(across * 0.3, 240));
  const mid = across / 2;
  const main = PAD * 2 + (count - 1) * STEP;
  const points: Point[] = [];
  for (let i = 0; i < count; i++) {
    const along = PAD + i * STEP;
    const side = mid + Math.sin(i * 0.95) * swing;
    points.push(
      horizontal
        ? { n: i + 1, x: along, y: side }
        : // level 1 at the bottom of a tall column
          { n: i + 1, x: side, y: main - along },
    );
  }
  return {
    width: horizontal ? main : across,
    height: horizontal ? across : main,
    points,
    trail: smooth(points),
  };
}

/** A curve through the points: each corner rounded with a quadratic to the next midpoint. */
export function smooth(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return "";
  const [first] = pts;
  let d = `M${first!.x} ${first!.y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i]!;
    const q = pts[i + 1]!;
    d += ` Q${p.x} ${p.y} ${(p.x + q.x) / 2} ${(p.y + q.y) / 2}`;
  }
  const last = pts[pts.length - 1]!;
  if (pts.length > 1) d += ` L${last.x} ${last.y}`;
  return d;
}

import { layout, smooth } from "./saga";

describe("layout", () => {
  it("puts level 1 at the bottom of an upright road and keeps every level inside", () => {
    const l = layout(20, 700, false);
    expect(l.points).toHaveLength(20);
    const [p1, p2] = l.points;
    expect(p1!.y).toBeGreaterThan(p2!.y);
    for (const p of l.points) {
      expect(p.x).toBeGreaterThan(60);
      expect(p.x).toBeLessThan(640);
      expect(p.y).toBeGreaterThan(0);
      expect(p.y).toBeLessThan(l.height);
    }
  });
  it("runs left to right on a wide screen", () => {
    const l = layout(10, 500, true);
    expect(l.points[1]!.x).toBeGreaterThan(l.points[0]!.x);
    for (const p of l.points) expect(p.y).toBeGreaterThan(0);
    expect(l.width).toBeGreaterThan(l.height);
  });
});

describe("smooth", () => {
  it("starts at the first point and ends at the last", () => {
    const d = smooth([
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 20, y: 0 },
    ]);
    expect(d.startsWith("M0 0")).toBe(true);
    expect(d.endsWith("L20 0")).toBe(true);
  });
});

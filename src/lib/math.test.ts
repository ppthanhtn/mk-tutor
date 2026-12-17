import { MAX, makeItem, makeStage, type Op } from "./math";

const OPS: Op[] = ["add", "sub", "mul", "div"];

describe("makeItem", () => {
  for (const op of OPS) {
    it(`keeps ${op} within 0..${MAX} and correct`, () => {
      for (let i = 0; i < 5000; i++) {
        const { a, b, result } = makeItem(op);
        for (const v of [a, b, result]) {
          expect(Number.isInteger(v)).toBe(true);
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(MAX);
        }
        if (op === "add") expect(a + b).toBe(result);
        if (op === "sub") expect(a - b).toBe(result);
        if (op === "mul") expect(a * b).toBe(result);
        if (op === "div") {
          expect(b).toBeGreaterThan(0);
          expect(b * result).toBe(a);
        }
      }
    });
  }
});

describe("makeStage", () => {
  it("gives distinct questions", () => {
    const items = makeStage("mul", 10).map((m) => `${m.a}x${m.b}`);
    expect(items).toHaveLength(10);
    expect(new Set(items).size).toBe(10);
  });
});

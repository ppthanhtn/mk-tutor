import { emptyData } from "../lib/storage";
import { check } from "../lib/text";
import { BANK } from "./bank";
import { buildStage, nameKeys, poolFor } from "./questions";
import { WORD_TOPICS } from "./topics";

describe("bank", () => {
  it("has unique ids", () => {
    const ids = BANK.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("accepts its own model sentence for every question", () => {
    for (const q of BANK) {
      if (q.full) expect({ id: q.id, ok: check(q.full, q.keys, false).ok }).toEqual({ id: q.id, ok: true });
    }
  });
  it("is big", () => {
    expect(BANK.length).toBeGreaterThan(300);
  });
});

describe("nameKeys", () => {
  it("takes the given name or the full name", () => {
    expect(nameKeys(" Trần  Văn An ")).toBe("An | Trần Văn An");
    expect(nameKeys("Lan")).toBe("Lan");
  });
});

describe("buildStage", () => {
  it("fills a stage from a small pool without back-to-back repeats", () => {
    const d = emptyData();
    d.family[0]!.name = "Tuấn";
    d.settings.stageSize = 10;
    const stage = buildStage("family", d);
    expect(stage).toHaveLength(10);
    for (let i = 1; i < stage.length; i++) expect(stage[i]!.id).not.toBe(stage[i - 1]!.id);
  });
  it("works with a pool of one", () => {
    const d = emptyData();
    d.profile.name = "An";
    expect(buildStage("self", d)).toHaveLength(5);
  });
  it("gives nothing for an empty pool", () => {
    // "Bản thân" has nothing to ask before the child's name is set.
    expect(buildStage("self", emptyData())).toEqual([]);
  });
  it("makes math questions whose answer is the result", () => {
    const stage = buildStage("div", emptyData());
    expect(stage).toHaveLength(5);
    for (const q of stage) expect(check(q.full ?? "", q.keys, true).ok).toBe(true);
  });
  it("gives every word topic but family and self some questions with no setup", () => {
    for (const t of WORD_TOPICS) {
      if (t.id === "family" || t.id === "self") continue;
      expect(poolFor(t.id, emptyData()).length).toBeGreaterThan(10);
    }
  });
});

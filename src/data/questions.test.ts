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
      if (t.id === "faces" || t.id === "family" || t.id === "self") continue;
      expect(poolFor(t.id, emptyData()).length).toBeGreaterThan(10);
    }
  });
});

describe("Người thân", () => {
  const pool = poolFor("faces", emptyData());
  const byId = (id: string) => pool.find((q) => q.id === id)!;

  it("asks the name of everyone in a photo", () => {
    expect(pool).toHaveLength(10);
    for (const q of pool) expect(q).toMatchObject({ q: "Người này tên gì?", pic: { kind: "photo" } });
  });
  it("takes the name, or who the person is when only one person is that", () => {
    expect(check("Thanh", byId("faces:ba").keys, true).ok).toBe(true);
    expect(check("ba", byId("faces:ba").keys, true).ok).toBe(true);
    expect(check("Tuyền", byId("faces:tuyen").keys, true).ok).toBe(true);
    expect(check("em họ", byId("faces:tuyen").keys, true).ok).toBe(false);
    expect(check("bà nội", byId("faces:banoi").keys, true).ok).toBe(true);
  });
});

describe("family photos", () => {
  const pool = poolFor("family", emptyData());
  const byId = (id: string) => pool.find((q) => q.id === id)!;

  it("asks who is in each photo", () => {
    expect(byId("family:ba:anh")).toMatchObject({ q: "Đây là ai?", pic: { kind: "photo" } });
    expect(check("ba", byId("family:ba:anh").keys, true).ok).toBe(true);
    expect(check("Thanh", byId("family:ba:anh").keys, true).ok).toBe(true);
    expect(check("ông nội", byId("family:ongnoi:anh").keys, true).ok).toBe(true);
  });
  it("asks cousins by name, never by the role they share", () => {
    expect(check("Ben", byId("family:ben:anh").keys, true).ok).toBe(true);
    expect(check("anh em họ", byId("family:ben:anh").keys, true).ok).toBe(false);
    expect(pool.some((q) => q.q === "Em họ tên gì?")).toBe(false);
    expect(check("em họ", byId("family:nhi:la-gi").keys, true).ok).toBe(true);
    expect(check("anh họ", byId("family:nhi:la-gi").keys, true).ok).toBe(false);
  });
  it("knows which cousins are boys and girls", () => {
    expect(byId("family:ben:gioi-ten")).toMatchObject({ q: "Ben là con trai hay con gái?", keys: "trai" });
    expect(byId("family:nhi:gioi-ten").keys).toBe("gái");
    expect(byId("family:ben:ho").keys).toBe("em họ");
    expect(byId("family:ben:ho").q).toMatch(/anh họ/);
    expect(byId("family:nhi:ho").q).toMatch(/chị họ/);
    expect(byId("family:ho:may").keys).toBe("5 | năm");
    expect(check("Chíp", byId("family:ho:ke").keys, true).ok).toBe(true);
  });
  it("accepts just 'anh' for Anh 2", () => {
    expect(check("anh", byId("family:anh2:ai").keys, true).ok).toBe(true);
  });
  it("counts only the household in 'Nhà bạn có mấy người?'", () => {
    const d = emptyData();
    d.profile.name = "An";
    const q = poolFor("self", d).find((x) => x.id === "self:nha-may-nguoi")!;
    expect(q.keys).toBe("4 | bốn");
  });
});

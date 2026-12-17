import { clearProgress, emptyData, load, parseData, save } from "./storage";

describe("storage", () => {
  beforeEach(() => localStorage.clear());

  it("starts empty and round-trips", () => {
    const d = load();
    expect(d).toEqual(emptyData());
    d.profile.name = "Bé An";
    d.progress.stars = 30;
    expect(save(d)).toBe(true);
    expect(load()).toEqual(d);
  });

  it("survives an exported file going through JSON", () => {
    const d = emptyData();
    d.custom.push({ id: "x", topic: "animals", q: "Đây là con gì?", keys: "mèo" });
    expect(parseData(JSON.parse(JSON.stringify(d)))).toEqual(d);
  });

  it("rejects a file that is not ours", () => {
    expect(() => parseData({ hello: 1 })).toThrow();
  });

  it("falls back to empty data when storage is corrupt", () => {
    localStorage.setItem("mk-tutor:v1", "{not json");
    expect(load()).toEqual(emptyData());
  });
});

describe("clearProgress", () => {
  const filled = () => {
    const d = emptyData();
    d.profile = { name: "An", photo: "data:image/jpeg;base64,x", age: "10", grade: "2", gender: "trai" };
    d.family[0]!.name = "Tuấn";
    d.settings.stageSize = 10;
    d.custom.push({ id: "c", topic: "animals", q: "Con gì?", keys: "mèo" });
    d.progress = {
      stars: 120,
      stickers: ["s1", "s2"],
      stages: { add: { done: 3, won: 2 } },
      stats: { "animals:mèo": { ok: 2, bad: 1 } },
    };
    return d;
  };

  it("results: forgets stages and answers, keeps stars, stickers and the whole setup", () => {
    const d = filled();
    const r = clearProgress(d, "results");
    expect(r.progress).toEqual({ stars: 120, stickers: ["s1", "s2"], stages: {}, stats: {} });
    expect({ ...r, progress: null }).toEqual({ ...d, progress: null });
  });

  it("all: also clears stars and stickers, keeps the setup", () => {
    const d = filled();
    const r = clearProgress(d, "all");
    expect(r.progress).toEqual(emptyData().progress);
    expect({ ...r, progress: null }).toEqual({ ...d, progress: null });
  });

  it("does not change the data it was given", () => {
    const d = filled();
    clearProgress(d, "all");
    expect(d.progress.stars).toBe(120);
  });
});

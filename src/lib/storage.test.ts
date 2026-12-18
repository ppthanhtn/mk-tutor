import { clearProgress, emptyData, load, parseData, RELATIVES, save } from "./storage";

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
      levels: { "1": { stars: 3, plays: 1 }, "2": { stars: 2, plays: 2 } },
      recent: ["animals:mèo"],
    };
    return d;
  };

  it("results: forgets the right/wrong record, keeps the map, stars, stickers and the setup", () => {
    const d = filled();
    const r = clearProgress(d, "results");
    expect(r.progress).toEqual({ ...d.progress, stages: {}, stats: {}, recent: [] });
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

describe("data saved by older versions", () => {
  // Exactly what the first released version (topic stages, no level map) stored.
  const v1 = {
    v: 1,
    profile: { name: "An", photo: "data:image/jpeg;base64,x", age: "10", grade: "", gender: "" },
    family: [{ id: "ba", role: "Ba", name: "Tuấn", photo: "data:image/jpeg;base64,y" }],
    settings: { stageSize: 5, acceptNoAccents: true, allowHint: true, strict: false },
    custom: [
      { id: "c1", topic: "animals", q: "Con gì đây?", keys: "mèo", photo: "data:image/jpeg;base64,z" },
    ],
    progress: {
      stars: 95,
      stickers: ["s3", "s9"],
      stages: { add: { done: 2, won: 2 } },
      stats: { "animals:mèo": { ok: 3, bad: 1 } },
    },
  };

  it("loads after an update with everything kept and an empty level map", () => {
    localStorage.setItem("mk-tutor:v1", JSON.stringify(v1));
    const d = load();
    // Empty grade and gender get the set-up values (lớp 1, trai); the rest is as saved.
    expect(d.profile).toEqual({ ...v1.profile, grade: "1", gender: "trai" });
    // The relatives set up from the start are added after the family Ba entered.
    expect(d.family).toEqual([...v1.family, ...RELATIVES]);
    expect(d.custom).toEqual(v1.custom);
    expect(d.progress).toEqual({ ...v1.progress, levels: {}, recent: [] });
  });

  it("imports an old exported file the same way", () => {
    expect(parseData(v1).progress.stickers).toEqual(["s3", "s9"]);
  });
});

describe("family names set up from the start", () => {
  const old = (family: { id: string; role: string; name: string }[]) => ({
    v: 1,
    profile: { name: "An", age: "", grade: "", gender: "" },
    family,
    settings: { stageSize: 5, acceptNoAccents: true, allowHint: true, strict: false },
    custom: [],
    progress: { stars: 0, stickers: [], stages: {}, stats: {} },
  });

  it("are there on a new install", () => {
    expect(emptyData().family.map((m) => m.name)).toEqual([
      "Thanh",
      "Ngọc",
      "Triết",
      "",
      "",
      "Ben",
      "Nhi",
      "Tuyền",
      "Hải",
      "Chíp",
    ]);
  });
  it("fill only the empty names of older data, and keep names Ba typed", () => {
    const d = parseData(
      old([
        { id: "ba", role: "Ba", name: "Tuấn" },
        { id: "me", role: "Mẹ", name: "" },
        { id: "anh2", role: "Anh 2", name: " " },
        { id: "x1", role: "Bà", name: "" },
      ]),
    );
    expect(d.family.slice(0, 4).map((m) => m.name)).toEqual(["Tuấn", "Ngọc", "Triết", ""]);
    expect(d.familySeeded).toBe(true);
  });
  it("are filled once: a name Ba clears later stays cleared", () => {
    const d = parseData(old([{ id: "ba", role: "Ba", name: "" }]));
    d.family[0]!.name = "";
    expect(parseData(JSON.parse(JSON.stringify(d))).family[0]!.name).toBe("");
  });
});

describe("grade and gender set up from the start", () => {
  const old = (grade: string, gender: "" | "trai" | "gái") => ({
    v: 1,
    profile: { name: "An", age: "", grade, gender },
    family: [],
    settings: { stageSize: 5, acceptNoAccents: true, allowHint: true, strict: false },
    custom: [],
    progress: { stars: 0, stickers: [], stages: {}, stats: {} },
  });
  it("are there on a new install", () => {
    expect(emptyData().profile).toMatchObject({ grade: "1", gender: "trai" });
  });
  it("fill empty ones once and keep what Ba typed", () => {
    expect(parseData(old("", "")).profile).toMatchObject({ grade: "1", gender: "trai" });
    expect(parseData(old("3", "gái")).profile).toMatchObject({ grade: "3", gender: "gái" });
    const d = parseData(old("", ""));
    d.profile.grade = "";
    expect(parseData(JSON.parse(JSON.stringify(d))).profile.grade).toBe("");
  });
});

describe("relatives set up from the start", () => {
  it("are added once, and one Ba deletes stays deleted", () => {
    const d = parseData({
      ...emptyData(),
      relativesSeeded: false,
      family: [{ id: "ben", role: "Anh em họ", name: "Ben" }],
    });
    expect(d.family.filter((m) => m.id === "ben")).toHaveLength(1);
    expect(d.family).toHaveLength(RELATIVES.length);
    d.family = d.family.filter((m) => m.id !== "nhi");
    expect(parseData(JSON.parse(JSON.stringify(d))).family.some((m) => m.id === "nhi")).toBe(false);
  });
});

describe("cousins set up as 'Anh em họ' before", () => {
  it("become 'Em họ' with their gender, unless Ba changed the role", () => {
    const d = parseData({
      ...emptyData(),
      family: [
        { id: "ben", role: "Anh em họ", name: "Ben" },
        { id: "nhi", role: "Bạn", name: "Nhi" },
      ],
    });
    expect(d.family[0]).toMatchObject({ role: "Em họ", gender: "trai" });
    expect(d.family[1]).toMatchObject({ role: "Bạn" });
  });
});

describe("signed in", () => {
  it("is off on a new install and for data saved before sign-in existed", () => {
    expect(emptyData().signedIn).toBe(false);
    expect(parseData({ ...emptyData(), signedIn: undefined }).signedIn).toBe(false);
  });
  it("is kept when results or all progress are cleared", () => {
    const d = { ...emptyData(), signedIn: true };
    expect(clearProgress(d, "all").signedIn).toBe(true);
  });
});

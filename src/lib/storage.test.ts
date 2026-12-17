import { emptyData, load, parseData, save } from "./storage";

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

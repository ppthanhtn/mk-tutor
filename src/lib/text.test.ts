import { check, fold, hintOf, segments } from "./text";

describe("fold", () => {
  it("strips accents and maps đ", () => {
    expect(fold("Đường Nâu", false)).toBe("duong nau");
    expect(fold("Đường Nâu", true)).toBe("đường nâu");
  });
  it("composes decomposed input", () => {
    expect(fold("na\u0302u", true)).toBe("nâu");
  });
});

describe("check", () => {
  it("accepts the keyword inside a sentence, any case", () => {
    expect(check("Con chó màu NÂU", "nâu", true).ok).toBe(true);
    expect(check("Con chó màu nâu", "nâu", true).hit).toEqual([3]);
  });
  it("accepts no accents when allowed", () => {
    expect(check("con cho mau nau", "nâu", true).ok).toBe(true);
    expect(check("duong", "đường", true).ok).toBe(true);
  });
  it("requires accents when asked, and says it was nearly right", () => {
    const r = check("mau nau", "nâu", false);
    expect(r.ok).toBe(false);
    expect(r.nearly).toBe(true);
    expect(check("màu nâu", "nâu", false).ok).toBe(true);
  });
  it("matches whole words only", () => {
    expect(check("bạn", "ba", true).ok).toBe(false);
    expect(check("ba", "ba", true).ok).toBe(true);
    expect(check("120", "12", true).ok).toBe(false);
    expect(check("7 + 5 = 12", "12", true).ok).toBe(true);
  });
  it("takes alternatives and multi-word keywords", () => {
    expect(check("2", "hai | 2", true).ok).toBe(true);
    expect(check("hai cái", "hai | 2", true).ok).toBe(true);
    expect(check("xe máy", "xe máy", true).hit).toEqual([0, 1]);
    expect(check("máy xe", "xe máy", true).ok).toBe(false);
    expect(check("đây là xe", "xe máy", true).ok).toBe(false);
  });
  it("rejects a wrong or empty answer", () => {
    expect(check("đen", "nâu", true)).toEqual({ ok: false, nearly: false, hit: [] });
    expect(check("   ", "nâu", true).ok).toBe(false);
  });
});

describe("segments", () => {
  it("numbers the words and keeps the rest", () => {
    expect(segments("Con, chó!")).toEqual([
      { text: "Con", word: 0 },
      { text: ", ", word: -1 },
      { text: "chó", word: 1 },
      { text: "!", word: -1 },
    ]);
  });
});

describe("hintOf", () => {
  it("shows the first letter and blanks", () => {
    expect(hintOf("nâu | nau")).toBe("n _ _");
  });
});

import { emptyData } from "../lib/storage";
import { currentLevel, levelInfo, PER_ROUND, playTopic, regionRange, starsFor, totalStars } from "./levels";

describe("levelInfo", () => {
  it("walks regions of 6 levels in the set order", () => {
    expect(levelInfo(1)).toMatchObject({
      topic: "faces",
      inRegion: 1,
      size: 5,
      region: 0,
      label: "Vùng 1 · Người thân",
    });
    expect(levelInfo(3)).toMatchObject({ topic: "faces", inRegion: 3, regionSize: 3 });
    expect(levelInfo(4)).toMatchObject({ topic: "self", inRegion: 1, label: "Vùng 2 · Bản thân" });
    expect(levelInfo(9)).toMatchObject({ topic: "self", inRegion: 6, regionSize: 6 });
    expect(levelInfo(10)).toMatchObject({ topic: "family", inRegion: 1, label: "Vùng 3 · Gia đình" });
    expect(levelInfo(22).topic).toBe("add");
    expect(PER_ROUND).toBe(87);
    expect(levelInfo(PER_ROUND).topic).toBe("daily");
  });
  it("starts round 2 with 10 questions after the last region", () => {
    expect(levelInfo(PER_ROUND + 1)).toMatchObject({ topic: "faces", round: 1, size: 10, region: 15 });
    expect(levelInfo(PER_ROUND + 1).label).toBe("Vùng 16 · Người thân (vòng 2)");
  });
  it("gives the region's first and last level", () => {
    expect(regionRange(2)).toEqual([1, 3]);
    expect(regionRange(4)).toEqual([4, 9]);
    expect(regionRange(9)).toEqual([4, 9]);
    expect(regionRange(PER_ROUND + 2)).toEqual([PER_ROUND + 1, PER_ROUND + 3]);
  });
});

describe("starsFor", () => {
  it("rates a level of 5 and of 10", () => {
    expect([5, 4, 3, 0].map((k) => starsFor(k, 5))).toEqual([3, 2, 1, 1]);
    expect([10, 9, 8, 7].map((k) => starsFor(k, 10))).toEqual([3, 2, 2, 1]);
  });
});

describe("progress on the map", () => {
  it("plays the first level not passed and adds up stars", () => {
    const d = emptyData();
    expect(currentLevel(d)).toBe(1);
    d.progress.levels = { "1": { stars: 3, plays: 1 }, "2": { stars: 1, plays: 3 } };
    expect(currentLevel(d)).toBe(3);
    expect(totalStars(d)).toBe(4);
  });
  it("asks Hằng ngày in a Bản thân level until the child's name is set", () => {
    const d = emptyData();
    expect(playTopic(levelInfo(1), d)).toBe("faces");
    expect(playTopic(levelInfo(4), d)).toBe("daily");
    d.profile.name = "An";
    expect(playTopic(levelInfo(4), d)).toBe("self");
    for (const m of d.family) m.name = "";
    // General family questions need no names.
    expect(playTopic(levelInfo(10), d)).toBe("family");
    expect(playTopic(levelInfo(22), d)).toBe("add");
  });
});

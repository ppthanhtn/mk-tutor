// Everything the app keeps lives in one versioned JSON object in this browser's localStorage.
// Ba can export it to a .json file and import it back (or on another computer).
import { z } from "zod";

const KEY = "mk-tutor:v1";

export const TOPIC_IDS = [
  "faces",
  "family",
  "self",
  "animals",
  "colors",
  "food",
  "body",
  "counting",
  "objects",
  "vehicles",
  "daily",
  "add",
  "sub",
  "mul",
  "div",
] as const;
export type TopicId = (typeof TOPIC_IDS)[number];

const photo = z.string().startsWith("data:image/").optional();

export const memberSchema = z.object({
  id: z.string(),
  role: z.string(),
  name: z.string(),
  photo,
  /** Boy or girl, when the role does not say it (cousins). */
  gender: z.enum(["trai", "gái"]).optional(),
});
export type Member = z.infer<typeof memberSchema>;

export const customSchema = z.object({
  id: z.string(),
  topic: z.enum(TOPIC_IDS),
  q: z.string().min(1),
  keys: z.string().min(1),
  full: z.string().optional(),
  photo,
});
export type CustomQuestion = z.infer<typeof customSchema>;

const statSchema = z.object({ ok: z.number().int().min(0), bad: z.number().int().min(0) });

export const dataSchema = z.object({
  v: z.literal(1),
  profile: z.object({
    name: z.string(),
    photo,
    age: z.string().default(""),
    grade: z.string().default(""),
    gender: z.enum(["", "trai", "gái"]).default(""),
  }),
  family: z.array(memberSchema),
  /** The family's names were filled in once (FAMILY_NAMES); never again, so a name Ba clears stays cleared. */
  familySeeded: z.boolean().default(false),
  /**
   * Signed in: the name and photo were given on the first screen, so the app opens on the map.
   * Signing out only sets this back; it never deletes anything.
   */
  signedIn: z.boolean().default(false),
  /** Same for the child's grade and gender (PROFILE_DEFAULTS). */
  profileSeeded: z.boolean().default(false),
  /** Same for the relatives of RELATIVES (grandparents, cousins), added once to the family. */
  relativesSeeded: z.boolean().default(false),
  settings: z.object({
    stageSize: z.union([z.literal(5), z.literal(10)]),
    acceptNoAccents: z.boolean(),
    allowHint: z.boolean(),
    /** Reward only when every question of the stage was right on the first try. */
    strict: z.boolean(),
  }),
  custom: z.array(customSchema),
  progress: z.object({
    stars: z.number().int().min(0),
    /** Sticker ids, in the order they were won (a sticker may come back once all are won). */
    stickers: z.array(z.string()),
    /** Old topic-by-topic stages (before the level map); kept so old data still reads. */
    stages: z.record(z.string(), z.object({ done: z.number().int().min(0), won: z.number().int().min(0) })),
    stats: z.record(z.string(), statSchema),
    /** Passed levels of the map, by level number: best stars and how often it was played. */
    levels: z
      .record(z.string(), z.object({ stars: z.number().int().min(1).max(3), plays: z.number().int().min(1) }))
      .default({}),
    /** Ids of the questions asked most recently (newest last), so the next levels ask others. */
    recent: z.array(z.string()).default([]),
  }),
});
export type AppData = z.infer<typeof dataSchema>;

/** Names the family set up from the start (Ba can change them in Góc của ba). */
export const FAMILY_NAMES: Record<string, string> = { ba: "Thanh", me: "Ngọc", anh2: "Triết" };
/**
 * The other relatives the child is closest to, set up from the start. Their photos are built in
 * (src/data/people.ts), so the saved data stays small; a photo Ba takes replaces the built-in one.
 */
export const RELATIVES: Member[] = [
  { id: "ongnoi", role: "Ông nội", name: "" },
  { id: "banoi", role: "Bà nội", name: "" },
  { id: "ben", role: "Em họ", name: "Ben", gender: "trai" },
  { id: "nhi", role: "Em họ", name: "Nhi", gender: "gái" },
  { id: "tuyen", role: "Em họ", name: "Tuyền", gender: "gái" },
  { id: "hai", role: "Em họ", name: "Hải", gender: "trai" },
  { id: "chip", role: "Em họ", name: "Chíp", gender: "gái" },
];

/** The child's grade and gender, set up from the start (Ba can change them). */
export const PROFILE_DEFAULTS = { grade: "1", gender: "trai" } as const;

export function emptyData(): AppData {
  return {
    v: 1,
    profile: { name: "", age: "", ...PROFILE_DEFAULTS },
    family: [
      { id: "ba", role: "Ba", name: FAMILY_NAMES.ba! },
      { id: "me", role: "Mẹ", name: FAMILY_NAMES.me! },
      { id: "anh2", role: "Anh 2", name: FAMILY_NAMES.anh2! },
      ...RELATIVES.map((m) => ({ ...m })),
    ],
    signedIn: false,
    familySeeded: true,
    profileSeeded: true,
    relativesSeeded: true,
    settings: { stageSize: 5, acceptNoAccents: true, allowHint: true, strict: false },
    custom: [],
    progress: { stars: 0, stickers: [], stages: {}, stats: {}, levels: {}, recent: [] },
  };
}

export function parseData(json: unknown): AppData {
  const d = dataSchema.parse(json);
  if (!d.familySeeded) {
    // Data from before the names were set up: fill only the names still empty, once.
    for (const m of d.family) {
      const name = FAMILY_NAMES[m.id];
      if (name && !m.name.trim()) m.name = name;
    }
    d.familySeeded = true;
  }
  if (!d.profileSeeded) {
    if (!d.profile.grade.trim()) d.profile.grade = PROFILE_DEFAULTS.grade;
    if (!d.profile.gender) d.profile.gender = PROFILE_DEFAULTS.gender;
    d.profileSeeded = true;
  }
  if (!d.relativesSeeded) {
    for (const r of RELATIVES) if (!d.family.some((m) => m.id === r.id)) d.family.push({ ...r });
    d.relativesSeeded = true;
  }
  // The cousins were first set up as "Anh em họ" with no gender: bring them up to date, unless
  // Ba has changed them since.
  for (const m of d.family) {
    const r = RELATIVES.find((x) => x.id === m.id);
    if (r && m.role === "Anh em họ") {
      m.role = r.role;
      if (!m.gender && r.gender) m.gender = r.gender;
    }
  }
  return d;
}

export function load(): AppData {
  const raw = localStorage.getItem(KEY);
  if (!raw) return emptyData();
  try {
    return parseData(JSON.parse(raw));
  } catch (e) {
    // Keep the unreadable copy aside instead of overwriting it with a fresh start.
    console.warn("mk-tutor: saved data unreadable, kept as backup, starting fresh", e);
    try {
      localStorage.setItem(`${KEY}:broken-${Date.now()}`, raw);
    } catch {
      /* storage full: nothing more to do */
    }
    return emptyData();
  }
}

/** Returns false when the browser refused (storage full, private mode). */
export function save(data: AppData): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    console.warn("mk-tutor: could not save", e);
    return false;
  }
}

export function downloadJson(data: AppData) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `mk-tutor-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export const newId = () => Math.random().toString(36).slice(2, 10);

/**
 * Clears what the child has done, never who they are or how the app is set up: the profile, the
 * family, the settings and Ba's own questions always stay.
 * - "results": the right/wrong record of every question (the "hay sai" list, and what makes
 *   missed questions come back more often). The map, stars and stickers stay.
 * - "all": also the map, stars and stickers: a fresh start from level 1.
 */
export function clearProgress(d: AppData, what: "results" | "all"): AppData {
  const fresh = emptyData().progress;
  return {
    ...d,
    progress:
      what === "all"
        ? fresh
        : { ...d.progress, stages: fresh.stages, stats: fresh.stats, recent: fresh.recent },
  };
}

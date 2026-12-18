// Questions for a topic: the built-in bank, the ones made from Ba's settings (the child's name,
// family members) and Ba's own. Math questions are made fresh for every stage.
import { expression, makeStage, reading } from "../lib/math";
import type { AppData, TopicId } from "../lib/storage";
import { BANK, type Question } from "./bank";
import { topicById } from "./topics";

/** The keywords for a person's name: the given name (last word) or the whole name. */
export function nameKeys(name: string): string {
  const full = name.trim().replace(/\s+/g, " ");
  const given = full.split(" ").pop() ?? full;
  return given === full ? full : `${given} | ${full}`;
}

const NUMBER_WORDS = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín", "mười"];

/** Who a family role is: boy or girl, and what that person calls the child. */
function roleFacts(role: string): { gender?: "trai" | "gái"; callsYou?: string } {
  const r = role.trim().toLowerCase().split(" ")[0] ?? "";
  if (["ba", "bố", "cha"].includes(r)) return { gender: "trai", callsYou: "con" };
  if (["mẹ", "má"].includes(r)) return { gender: "gái", callsYou: "con" };
  if (["anh"].includes(r)) return { gender: "trai", callsYou: "em" };
  if (["chị"].includes(r)) return { gender: "gái", callsYou: "em" };
  if (["ông", "chú", "cậu", "bác"].includes(r)) return { gender: "trai" };
  if (["bà", "cô", "dì", "thím", "mợ"].includes(r)) return { gender: "gái" };
  if (["em"].includes(r)) return {};
  return {};
}

/** The first letter of a name's given name, as the child would type it ("Ngọc" → "N"). */
function firstLetter(name: string): string {
  const given = name.trim().split(/\s+/).pop() ?? "";
  return given.normalize("NFC").charAt(0).toUpperCase();
}

function selfQuestions(d: AppData): Question[] {
  const p = d.profile;
  const out: Question[] = [];
  if (!p.name.trim()) return out;
  const nk = nameKeys(p.name);
  out.push({ id: "self:ten", topic: "self", q: "Bạn tên gì?", keys: nk, full: `Mình tên là ${p.name}.` });
  if (p.photo) {
    out.push({
      id: "self:anh",
      topic: "self",
      q: "Đây là ai?",
      keys: `${nk} | mình | tôi | con | em`,
      full: `Đây là mình, ${p.name}.`,
      pic: { kind: "photo", src: p.photo },
    });
  }
  if (p.age.trim()) {
    out.push({
      id: "self:tuoi",
      topic: "self",
      q: "Bạn mấy tuổi?",
      keys: p.age.trim(),
      full: `Mình ${p.age.trim()} tuổi.`,
    });
  }
  if (p.grade.trim()) {
    out.push({
      id: "self:lop",
      topic: "self",
      q: "Bạn học lớp mấy?",
      keys: p.grade.trim(),
      full: `Mình học lớp ${p.grade.trim()}.`,
    });
  }
  if (p.gender) {
    out.push({
      id: "self:gioi",
      topic: "self",
      q: "Bạn là con trai hay con gái?",
      keys: p.gender,
      full: `Mình là con ${p.gender}.`,
    });
  }
  const named = d.family.filter((m) => m.name.trim());
  for (const m of named) {
    out.push({
      id: `self:${m.id}`,
      topic: "self",
      q: `${m.role} của bạn tên gì?`,
      keys: nameKeys(m.name),
      full: `${m.role} của mình tên là ${m.name.trim()}.`,
    });
    out.push({
      id: `self:goi:${m.id}`,
      topic: "self",
      q: `Bạn gọi ${m.name.trim()} là gì?`,
      keys: m.role,
      full: `Mình gọi ${m.name.trim()} là ${m.role.toLowerCase()}.`,
    });
  }
  if (named.length > 0 && named.length < NUMBER_WORDS.length - 1) {
    const n = named.length + 1;
    out.push({
      id: "self:nha-may-nguoi",
      topic: "self",
      q: "Nhà bạn có mấy người?",
      keys: `${n} | ${NUMBER_WORDS[n]}`,
      full: `Nhà mình có ${n} người: ${named.map((m) => m.role.toLowerCase()).join(", ")} và mình.`,
    });
  }
  out.push({
    id: "self:chu-dau",
    topic: "self",
    q: "Tên của bạn bắt đầu bằng chữ gì?",
    keys: firstLetter(p.name),
    full: `Tên mình là ${p.name.trim()}, bắt đầu bằng chữ ${firstLetter(p.name)}.`,
  });
  return out;
}

function familyQuestions(d: AppData): Question[] {
  const named = d.family.filter((m) => m.name.trim());
  return named.flatMap((m, i) => {
    const name = m.name.trim();
    const role = m.role.toLowerCase();
    const facts = roleFacts(m.role);
    const other = named[(i + 1) % named.length];
    const qs: Question[] = [
      {
        id: `family:${m.id}:ten`,
        topic: "family",
        q: `${m.role} tên gì?`,
        keys: nameKeys(name),
        full: `${m.role} tên là ${name}.`,
      },
      {
        id: `family:${m.id}:ai`,
        topic: "family",
        q: `Ai tên là ${name}?`,
        keys: m.role,
        full: `${m.role} tên là ${name}.`,
      },
    ];
    qs.push({
      id: `family:${m.id}:chu`,
      topic: "family",
      q: `Tên của ${role} bắt đầu bằng chữ gì?`,
      keys: firstLetter(name),
      full: `${m.role} tên là ${name}, bắt đầu bằng chữ ${firstLetter(name)}.`,
    });
    if (other && other.id !== m.id && other.role.toLowerCase() !== role) {
      // Alternate which role is said first, so the answer is not always the first word.
      const [a, b] = i % 2 === 0 ? [role, other.role.toLowerCase()] : [other.role.toLowerCase(), role];
      qs.push({
        id: `family:${m.id}:la-ai`,
        topic: "family",
        q: `${name} là ${a} hay ${b}?`,
        keys: m.role,
        full: `${name} là ${role}.`,
      });
    }
    if (facts.gender) {
      qs.push({
        id: `family:${m.id}:gioi`,
        topic: "family",
        q: `${m.role} là con trai hay con gái?`,
        keys: facts.gender,
        full: `${m.role} là con ${facts.gender}.`,
      });
    }
    if (facts.callsYou) {
      qs.push({
        id: `family:${m.id}:goi`,
        topic: "family",
        q: `${m.role} gọi bạn là gì?`,
        keys: facts.callsYou,
        full: `${m.role} gọi mình là ${facts.callsYou}.`,
      });
    }
    if (m.photo) {
      qs.push({
        id: `family:${m.id}:anh`,
        topic: "family",
        q: "Đây là ai?",
        keys: `${m.role} | ${nameKeys(name)}`,
        full: `Đây là ${m.role.toLowerCase()}, tên là ${name}.`,
        pic: { kind: "photo", src: m.photo },
      });
    }
    return qs;
  });
}

function customQuestions(d: AppData, topic: TopicId): Question[] {
  return d.custom
    .filter((c) => c.topic === topic)
    .map((c) => ({
      id: `custom:${c.id}`,
      topic,
      q: c.q,
      keys: c.keys,
      full: c.full || undefined,
      pic: c.photo ? { kind: "photo" as const, src: c.photo } : undefined,
    }));
}

/** Every question of a word topic (empty for math topics). */
export function poolFor(topic: TopicId, d: AppData): Question[] {
  const own = customQuestions(d, topic);
  if (topic === "self") {
    const mine = selfQuestions(d);
    // Without the child's name the level falls back to Hằng ngày (see playTopic).
    return mine.length ? [...mine, ...BANK.filter((q) => q.topic === "self"), ...own] : own;
  }
  if (topic === "family") return [...familyQuestions(d), ...BANK.filter((q) => q.topic === "family"), ...own];
  return [...BANK.filter((q) => q.topic === topic), ...own];
}

function shuffle<T>(xs: T[], rand: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/**
 * How much a question should come up: not yet learned and often missed ones more, and ones asked
 * in the last levels much less, so level after level brings different questions.
 */
function weight(id: string, d: AppData): number {
  const s = d.progress.stats[id];
  let w = 1;
  if (!s) w = 3;
  else if (s.bad > s.ok) w = 4;
  else if (s.ok === 0) w = 3;
  return d.progress.recent.includes(id) ? w * 0.05 : w;
}

/** How many of the last asked questions are remembered (to keep them out of the next levels). */
export const RECENT_SIZE = 40;

/**
 * The questions of one stage. A small pool (a family of three) is repeated in a new order rather
 * than giving a shorter stage, so a stage is always 5 or 10 questions.
 */
export function buildStage(
  topic: TopicId,
  d: AppData,
  n: number = d.settings.stageSize,
  rand: () => number = Math.random,
): Question[] {
  const op = topicById(topic).op;
  if (op) {
    // Sums asked in the last levels are kept out, like the word questions.
    const avoid = new Set(
      d.progress.recent.filter((id) => id.startsWith(`math:${op}:`)).map((id) => id.slice(op.length + 6)),
    );
    return makeStage(op, n, rand, avoid).map((m) => ({
      id: `math:${op}:${expression(m)}`,
      topic,
      q: reading(m),
      keys: String(m.result),
      full: `${expression(m)} = ${m.result}`,
      pic: { kind: "math", text: `${expression(m)} = ?` },
    }));
  }
  const pool = poolFor(topic, d);
  if (pool.length === 0) return [];
  const out: Question[] = [];
  while (out.length < n) {
    // One round of the whole pool, weighted at random: no repeats inside a round.
    const round = shuffle(pool, rand)
      .map((q) => ({ q, k: rand() * weight(q.id, d) }))
      .sort((a, b) => b.k - a.k)
      .map((x) => x.q);
    // Never the same question twice in a row across rounds.
    if (round.length > 1 && round[0]?.id === out[out.length - 1]?.id) round.push(round.shift()!);
    out.push(...round.slice(0, n - out.length));
  }
  return out;
}

/** Share of a word topic's questions answered right at least once (0..1). */
export function mastery(topic: TopicId, d: AppData): number {
  const pool = poolFor(topic, d);
  if (pool.length === 0) return 0;
  return pool.filter((q) => (d.progress.stats[q.id]?.ok ?? 0) > 0).length / pool.length;
}

export function isMath(topic: TopicId) {
  return Boolean(topicById(topic).op);
}

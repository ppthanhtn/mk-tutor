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
  for (const m of d.family.filter((m) => m.name.trim())) {
    out.push({
      id: `self:${m.id}`,
      topic: "self",
      q: `${m.role} của bạn tên gì?`,
      keys: nameKeys(m.name),
      full: `${m.role} của mình tên là ${m.name.trim()}.`,
    });
  }
  return out;
}

function familyQuestions(d: AppData): Question[] {
  return d.family
    .filter((m) => m.name.trim())
    .flatMap((m) => {
      const name = m.name.trim();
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
  if (topic === "self") return [...selfQuestions(d), ...own];
  if (topic === "family") return [...familyQuestions(d), ...own];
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

/** How much a question should come up: not yet learned and often missed ones more. */
function weight(id: string, d: AppData): number {
  const s = d.progress.stats[id];
  if (!s) return 3;
  if (s.bad > s.ok) return 4;
  if (s.ok === 0) return 3;
  return 1;
}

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
    return makeStage(op, n, rand).map((m, i) => ({
      id: `math:${op}:${i}`,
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

// Questions for a topic: the built-in bank, the ones made from Ba's settings (the child's name,
// family members) and Ba's own. Math questions are made fresh for every stage.
import { expression, makeStage, reading } from "../lib/math";
import type { AppData, TopicId } from "../lib/storage";
import { BANK, type Question } from "./bank";
import { photoOf } from "./people";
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
  if (isCousin(role)) return {};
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

/** Cousins ("Em họ", "Anh họ", "Anh em họ"…): a role several people may share. */
function isCousin(role: string): boolean {
  return /(^|\s)họ$/i.test(role.trim().normalize("NFC"));
}

/** Who lives with the child: parents and brothers or sisters (not grandparents, not cousins). */
function isHousehold(role: string): boolean {
  const r = role.trim().toLowerCase().split(" ")[0] ?? "";
  return !isCousin(role) && ["ba", "bố", "cha", "mẹ", "má", "anh", "chị", "em"].includes(r);
}

/** The keywords for a role: "Anh 2" is also just "anh". */
function roleKeys(role: string): string {
  const r = role.trim();
  if (/^anh em họ$/i.test(r)) return `${r} | anh họ | chị họ | em họ`;
  if (isCousin(r)) return r;
  const m = r.match(/^(\S+) \d+$/);
  return m ? `${r} | ${m[1]}` : r;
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
  const named = d.family.filter((m) => m.name.trim() && !isCousin(m.role));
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
      keys: roleKeys(m.role),
      full: `Mình gọi ${m.name.trim()} là ${m.role.toLowerCase()}.`,
    });
  }
  const home = named.filter((m) => isHousehold(m.role));
  if (home.length > 0 && home.length < NUMBER_WORDS.length - 1) {
    const n = home.length + 1;
    out.push({
      id: "self:nha-may-nguoi",
      topic: "self",
      q: "Nhà bạn có mấy người?",
      keys: `${n} | ${NUMBER_WORDS[n]}`,
      full: `Nhà mình có ${n} người: ${home.map((m) => m.role.toLowerCase()).join(", ")} và mình.`,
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
  const people = d.family.filter((m) => m.name.trim() || photoOf(m));
  const roleCount = (role: string) =>
    people.filter((x) => x.role.toLowerCase() === role.toLowerCase()).length;
  const unique = people.filter((m) => m.name.trim() && roleCount(m.role) === 1);
  const perPerson = people.flatMap((m) => {
    const name = m.name.trim();
    const role = m.role.toLowerCase();
    const facts = roleFacts(m.role);
    const photo = photoOf(m);
    // A role several people share (the cousins) does not say who: ask by name or photo instead.
    const alone = roleCount(m.role) === 1;
    const qs: Question[] = [];
    if (name && alone) {
      qs.push(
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
          keys: roleKeys(m.role),
          full: `${m.role} tên là ${name}.`,
        },
        {
          id: `family:${m.id}:chu`,
          topic: "family",
          q: `Tên của ${role} bắt đầu bằng chữ gì?`,
          keys: firstLetter(name),
          full: `${m.role} tên là ${name}, bắt đầu bằng chữ ${firstLetter(name)}.`,
        },
      );
      const i = unique.indexOf(m);
      const other = unique[(i + 1) % unique.length];
      if (other && other !== m && other.role.toLowerCase() !== role) {
        // Alternate which role is said first, so the answer is not always the first word.
        const [a, b] = i % 2 === 0 ? [role, other.role.toLowerCase()] : [other.role.toLowerCase(), role];
        qs.push({
          id: `family:${m.id}:la-ai`,
          topic: "family",
          q: `${name} là ${a} hay ${b}?`,
          keys: roleKeys(m.role),
          full: `${name} là ${role}.`,
        });
      }
    }
    if (name && !alone) {
      qs.push({
        id: `family:${m.id}:la-gi`,
        topic: "family",
        q: `${name} là gì của bạn?`,
        keys: roleKeys(m.role),
        full: `${name} là ${role} của mình.`,
      });
    }
    if (name && isCousin(m.role) && !/^anh em họ$/i.test(m.role.trim())) {
      // "Ben là anh họ hay em họ?": the other choice of the same kind, said first or second in turn.
      const kinds = ["anh họ", "chị họ", "em họ"];
      const mine = role.trim();
      const otherKind = kinds.find(
        (k) =>
          k !== mine && (mine === "em họ" ? k === (m.gender === "gái" ? "chị họ" : "anh họ") : k === "em họ"),
      );
      if (kinds.includes(mine) && otherKind) {
        const [a, b] = name.length % 2 === 0 ? [mine, otherKind] : [otherKind, mine];
        qs.push({
          id: `family:${m.id}:ho`,
          topic: "family",
          q: `${name} là ${a} hay ${b}?`,
          keys: mine,
          full: `${name} là ${mine} của mình.`,
        });
      }
    }
    if (name && m.gender) {
      qs.push({
        id: `family:${m.id}:gioi-ten`,
        topic: "family",
        q: `${name} là con trai hay con gái?`,
        keys: m.gender,
        full: `${name} là con ${m.gender}.`,
        pic: photo ? { kind: "photo", src: photo } : undefined,
      });
    }
    if (alone && facts.gender) {
      qs.push({
        id: `family:${m.id}:gioi`,
        topic: "family",
        q: `${m.role} là con trai hay con gái?`,
        keys: facts.gender,
        full: `${m.role} là con ${facts.gender}.`,
      });
    }
    if (alone && facts.callsYou) {
      qs.push({
        id: `family:${m.id}:goi`,
        topic: "family",
        q: `${m.role} gọi bạn là gì?`,
        keys: facts.callsYou,
        full: `${m.role} gọi mình là ${facts.callsYou}.`,
      });
    }
    if (photo) {
      // The photo questions, the heart of the topic: who is this?
      const who = name
        ? alone
          ? `${roleKeys(m.role)} | ${nameKeys(name)}`
          : nameKeys(name)
        : roleKeys(m.role);
      const full = name
        ? alone
          ? `Đây là ${role}, tên là ${name}.`
          : `Đây là ${name}, ${role} của mình.`
        : `Đây là ${role}.`;
      qs.push({
        id: `family:${m.id}:anh`,
        topic: "family",
        q: "Đây là ai?",
        keys: who,
        full,
        pic: { kind: "photo", src: photo },
      });
      if (name) {
        qs.push({
          id: `family:${m.id}:anh-chu`,
          topic: "family",
          q: "Tên người này bắt đầu bằng chữ gì?",
          keys: firstLetter(name),
          full: `Đây là ${name}, bắt đầu bằng chữ ${firstLetter(name)}.`,
          pic: { kind: "photo", src: photo },
        });
      }
      if (!alone || !name) {
        qs.push({
          id: `family:${m.id}:anh-vai`,
          topic: "family",
          q: "Người này là gì của bạn?",
          keys: roleKeys(m.role),
          full: name ? `Đây là ${name}, ${role} của mình.` : `Đây là ${role} của mình.`,
          pic: { kind: "photo", src: photo },
        });
      }
    }
    return qs;
  });
  // About the cousins as a group: how many, and naming one.
  const cousins = people.filter((m) => m.name.trim() && isCousin(m.role));
  const role = cousins[0]?.role.toLowerCase();
  if (
    role &&
    cousins.length > 1 &&
    cousins.every((m) => m.role.toLowerCase() === role) &&
    cousins.length < NUMBER_WORDS.length
  ) {
    const names = cousins.map((m) => m.name.trim());
    perPerson.push(
      {
        id: "family:ho:may",
        topic: "family",
        q: `Bạn có mấy ${role}?`,
        keys: `${cousins.length} | ${NUMBER_WORDS[cousins.length]}`,
        full: `Mình có ${cousins.length} ${role}: ${names.join(", ")}.`,
      },
      {
        id: "family:ho:ke",
        topic: "family",
        q: `Kể tên một ${role} của bạn.`,
        keys: names.map((n) => nameKeys(n)).join(" | "),
        full: `${names.join(", ")} là ${role} của mình.`,
      },
    );
  }
  return perPerson;
}

/** Người thân: every family photo, one by one, "Người này tên gì?". */
function faceQuestions(d: AppData): Question[] {
  return d.family.flatMap((m) => {
    const photo = photoOf(m);
    if (!photo) return [];
    const name = m.name.trim();
    const role = m.role.toLowerCase();
    const alone = d.family.filter((x) => x.role.toLowerCase() === role).length === 1;
    // The name is the answer; who the person is (ba, mẹ, ông nội) is fine too, unless it is a
    // role several people share (the cousins).
    const keys = name
      ? alone
        ? `${nameKeys(name)} | ${roleKeys(m.role)}`
        : nameKeys(name)
      : roleKeys(m.role);
    const full = name
      ? alone
        ? `Đây là ${role}, tên là ${name}.`
        : `Đây là ${name}, ${role} của mình.`
      : `Đây là ${role}.`;
    return [
      {
        id: `faces:${m.id}`,
        topic: "faces",
        q: "Người này tên gì?",
        keys,
        full,
        pic: { kind: "photo", src: photo },
      },
    ];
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
  if (topic === "faces") return [...faceQuestions(d), ...own];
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

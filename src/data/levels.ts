// The level map: one long road of levels, cut into regions of 6 levels, one topic per region.
// Word and math regions take turns. After the last region the road starts over ("vòng 2") with
// 10 questions a level instead of 5.
import type { AppData, TopicId } from "../lib/storage";
import { poolFor } from "./questions";
import { topicById } from "./topics";

export const REGION_ORDER: TopicId[] = [
  "faces",
  "self",
  "family",
  "animals",
  "add",
  "colors",
  "food",
  "sub",
  "body",
  "counting",
  "mul",
  "objects",
  "vehicles",
  "div",
  "daily",
];
export const PER_REGION = 6;
export const PER_ROUND = REGION_ORDER.length * PER_REGION;

export interface LevelInfo {
  /** 1-based level number on the road. */
  n: number;
  /** 0 for the first time round the road, 1 for "vòng 2"… */
  round: number;
  /** 0-based region number on the whole road (it keeps counting in later rounds). */
  region: number;
  topic: TopicId;
  /** 1..PER_REGION */
  inRegion: number;
  size: 5 | 10;
  label: string;
}

export function levelInfo(n: number): LevelInfo {
  const i = Math.max(1, Math.floor(n)) - 1;
  const round = Math.floor(i / PER_ROUND);
  const inRound = i % PER_ROUND;
  const regionInRound = Math.floor(inRound / PER_REGION);
  const topic = REGION_ORDER[regionInRound] ?? "daily";
  const region = round * REGION_ORDER.length + regionInRound;
  return {
    n: i + 1,
    round,
    region,
    topic,
    inRegion: (inRound % PER_REGION) + 1,
    size: round === 0 ? 5 : 10,
    label: `Vùng ${region + 1} · ${topicById(topic).name}${round > 0 ? ` (vòng ${round + 1})` : ""}`,
  };
}

/**
 * The topic a level actually asks: its region's, unless that has no questions yet (no family
 * names entered), then "Hằng ngày".
 */
export function playTopic(info: LevelInfo, d: AppData): TopicId {
  if (topicById(info.topic).op) return info.topic;
  return poolFor(info.topic, d).length > 0 ? info.topic : "daily";
}

/** 3 stars when every answer was right the first time, 2 when at most a fifth missed, else 1. */
export function starsFor(firstTry: number, size: number): 1 | 2 | 3 {
  if (firstTry >= size) return 3;
  if (firstTry >= size * 0.8) return 2;
  return 1;
}

/** The first level not passed yet: the one the child plays next. */
export function currentLevel(d: AppData): number {
  let n = 1;
  while (d.progress.levels[String(n)]) n++;
  return n;
}

export function totalStars(d: AppData): number {
  return Object.values(d.progress.levels).reduce((s, l) => s + l.stars, 0);
}

/** Levels of the region that holds level n: [first, last]. */
export function regionRange(n: number): [number, number] {
  const first = Math.floor((n - 1) / PER_REGION) * PER_REGION + 1;
  return [first, first + PER_REGION - 1];
}

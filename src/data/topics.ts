import type { Op } from "../lib/math";
import type { TopicId } from "../lib/storage";

export interface Topic {
  id: TopicId;
  name: string;
  /** Line-icon path (24×24 viewBox) for word topics, or the sign for math. */
  icon: string;
  bg: string;
  bar: string;
  op?: Op;
}

export const WORD_TOPICS: Topic[] = [
  {
    id: "faces",
    name: "Người thân",
    icon: "M4 5h16v14H4zM9 11a2 2 0 100-4 2 2 0 000 4zM4 17l5-5 4 4 3-3 4 4",
    bg: "#DDF4F4",
    bar: "#0B7285",
  },
  {
    id: "family",
    name: "Gia đình",
    icon: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6",
    bg: "#FFE3D3",
    bar: "#D9480F",
  },
  {
    id: "self",
    name: "Bản thân",
    icon: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6",
    bg: "#E6F0FF",
    bar: "#2B5BD7",
  },
  {
    id: "animals",
    name: "Con vật",
    icon: "M5 9a2 2 0 100-4 2 2 0 000 4zM19 9a2 2 0 100-4 2 2 0 000 4zM9 6a2 2 0 100-4 2 2 0 000 4zM15 6a2 2 0 100-4 2 2 0 000 4zM12 11c-4 0-6 5-6 7 0 2 2 3 6 3s6-1 6-3c0-2-2-7-6-7z",
    bg: "#FFF0B8",
    bar: "#B7791F",
  },
  {
    id: "colors",
    name: "Màu sắc",
    icon: "M12 3a9 9 0 100 18c1.5 0 2-1 2-2s-1-2 0-3 3 0 4-1 3-3 3-5c0-4-4-7-9-7zM7.5 11.5h.01M10 7.5h.01M15 7.5h.01",
    bg: "#F0E8FF",
    bar: "#7B5CFA",
  },
  {
    id: "food",
    name: "Đồ ăn",
    icon: "M12 7c-3-3-8-1-8 4 0 5 4 10 8 10s8-5 8-10c0-5-5-7-8-4zM12 7c0-2 1-4 3-4",
    bg: "#DDF6E3",
    bar: "#178A52",
  },
  {
    id: "body",
    name: "Cơ thể",
    icon: "M12 7a3 3 0 100-6 3 3 0 000 6zM5 10h14M12 10v6M8 22l4-6 4 6",
    bg: "#FFE0EA",
    bar: "#C2255C",
  },
  {
    id: "counting",
    name: "Số đếm",
    icon: "M4 9h16M4 15h16M10 3L8 21M16 3l-2 18",
    bg: "#E0F7F7",
    bar: "#0B7A75",
  },
  { id: "objects", name: "Đồ vật", icon: "M4 7h16v13H4zM9 7V4h6v3", bg: "#EDEFF5", bar: "#4A5578" },
  {
    id: "vehicles",
    name: "Xe cộ",
    icon: "M3 13l2-6h14l2 6v5H3zM3 13h18M7 18v2M17 18v2M7 15.5h.01M17 15.5h.01",
    bg: "#FFE9D6",
    bar: "#C2410C",
  },
  {
    id: "daily",
    name: "Hằng ngày",
    icon: "M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
    bg: "#F1E4C3",
    bar: "#A16207",
  },
];

export const MATH_TOPICS: Topic[] = [
  { id: "add", name: "Phép cộng", icon: "+", bg: "#DDF6E3", bar: "#178A52", op: "add" },
  { id: "sub", name: "Phép trừ", icon: "−", bg: "#FFE3D3", bar: "#D9480F", op: "sub" },
  { id: "mul", name: "Phép nhân", icon: "×", bg: "#E6F0FF", bar: "#2B5BD7", op: "mul" },
  { id: "div", name: "Phép chia", icon: ":", bg: "#F0E8FF", bar: "#7B5CFA", op: "div" },
];

export const ALL_TOPICS = [...WORD_TOPICS, ...MATH_TOPICS];
export const topicById = (id: TopicId) => ALL_TOPICS.find((t) => t.id === id) ?? WORD_TOPICS[0]!;

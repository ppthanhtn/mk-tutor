export interface Sticker {
  id: string;
  char: string;
  name: string;
  bg: string;
}

const BGS = ["#FFE3D3", "#FFF0B8", "#DDF6E3", "#E6F0FF", "#F0E8FF", "#FFE0EA", "#E0F7F7"];

const LIST: [string, string][] = [
  ["🐶", "Cún con"],
  ["🐱", "Mèo mun"],
  ["🦁", "Sư tử"],
  ["🐼", "Gấu trúc"],
  ["🐯", "Hổ con"],
  ["🦊", "Cáo nhỏ"],
  ["🐨", "Gấu túi"],
  ["🐸", "Ếch xanh"],
  ["🐵", "Khỉ con"],
  ["🐰", "Thỏ trắng"],
  ["🦄", "Kỳ lân"],
  ["🐲", "Rồng con"],
  ["🦖", "Khủng long"],
  ["🐳", "Cá voi"],
  ["🐬", "Cá heo"],
  ["🦈", "Cá mập"],
  ["🐢", "Rùa con"],
  ["🦋", "Bướm xinh"],
  ["🐝", "Ong chăm"],
  ["🦉", "Cú mèo"],
  ["🐧", "Cánh cụt"],
  ["🦒", "Hươu cao cổ"],
  ["🐘", "Voi con"],
  ["🦜", "Vẹt"],
  ["🚀", "Tên lửa"],
  ["🛸", "Đĩa bay"],
  ["🚂", "Tàu hỏa"],
  ["🚒", "Xe cứu hỏa"],
  ["🏎️", "Xe đua"],
  ["🚁", "Trực thăng"],
  ["⛵", "Thuyền buồm"],
  ["🚜", "Máy cày"],
  ["⚽", "Bóng đá"],
  ["🏀", "Bóng rổ"],
  ["🎸", "Đàn ghi-ta"],
  ["🎨", "Bảng màu"],
  ["🪁", "Diều"],
  ["🎈", "Bóng bay"],
  ["🧩", "Xếp hình"],
  ["🤖", "Rô-bốt"],
  ["🌈", "Cầu vồng"],
  ["⭐", "Ngôi sao"],
  ["🌙", "Trăng"],
  ["☀️", "Mặt trời"],
  ["🌻", "Hoa hướng dương"],
  ["🌵", "Xương rồng"],
  ["🍉", "Dưa hấu"],
  ["🍓", "Dâu tây"],
  ["🍩", "Bánh vòng"],
  ["🍦", "Kem"],
  ["🍕", "Pizza"],
  ["🧁", "Bánh cupcake"],
  ["👑", "Vương miện"],
  ["💎", "Kim cương"],
  ["🏆", "Cúp vàng"],
  ["🥇", "Huy chương"],
  ["🦸", "Siêu nhân"],
  ["🧙", "Phù thủy"],
  ["🏰", "Lâu đài"],
  ["🎉", "Pháo hoa giấy"],
];

export const STICKERS: Sticker[] = LIST.map(([char, name], i) => ({
  id: `s${i + 1}`,
  char,
  name,
  bg: BGS[i % BGS.length]!,
}));

export const stickerById = (id: string) => STICKERS.find((s) => s.id === id);

/** A sticker not yet won, or any one once the whole set is won. */
export function pickSticker(owned: string[], rand: () => number = Math.random): Sticker {
  const left = STICKERS.filter((s) => !owned.includes(s.id));
  const from = left.length ? left : STICKERS;
  return from[Math.floor(rand() * from.length)]!;
}

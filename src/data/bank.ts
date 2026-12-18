// The built-in questions. Each has a keyword string: the answer is right when it contains one of
// the "|"-separated keywords as whole words. `full` is the model sentence shown after answering.
import type { TopicId } from "../lib/storage";

export type ShapeName = "ball" | "star" | "heart" | "shirt" | "car" | "flower" | "fish" | "dog";

export type Picture =
  | { kind: "emoji"; char: string }
  | { kind: "count"; char: string; n: number }
  | { kind: "shape"; shape: ShapeName; color: string }
  | { kind: "photo"; src: string }
  | { kind: "math"; text: string };

export interface Question {
  id: string;
  topic: TopicId;
  q: string;
  keys: string;
  full?: string;
  pic?: Picture;
}

const emoji = (char: string): Picture => ({ kind: "emoji", char });

/** [emoji, name shown in the model sentence, keywords] */
type Thing = [string, string, string];

function things(topic: TopicId, ask: string, lead: string, list: Thing[]): Question[] {
  return list.map(([char, name, keys]) => ({
    id: `${topic}:${name}`,
    topic,
    q: ask,
    keys,
    full: `${lead} ${name}.`,
    pic: emoji(char),
  }));
}

/** [id, question, keywords, model sentence, emoji?] */
type Plain = [string, string, string, string, string?];

function plain(topic: TopicId, list: Plain[]): Question[] {
  return list.map(([id, q, keys, full, char]) => ({
    id: `${topic}:${id}`,
    topic,
    q,
    keys,
    full,
    pic: char ? emoji(char) : undefined,
  }));
}

// ---------- Con vật ----------
const animals: Question[] = [
  ...things("animals", "Đây là con gì?", "Đây là con", [
    ["🐶", "chó", "chó | cún"],
    ["🐱", "mèo", "mèo"],
    ["🐔", "gà", "gà"],
    ["🦆", "vịt", "vịt"],
    ["🐷", "heo", "heo | lợn"],
    ["🐮", "bò", "bò"],
    ["🐃", "trâu", "trâu"],
    ["🐴", "ngựa", "ngựa"],
    ["🐐", "dê", "dê"],
    ["🐑", "cừu", "cừu"],
    ["🐰", "thỏ", "thỏ"],
    ["🐭", "chuột", "chuột"],
    ["🐒", "khỉ", "khỉ"],
    ["🐘", "voi", "voi"],
    ["🐯", "hổ", "hổ | cọp"],
    ["🦁", "sư tử", "sư tử"],
    ["🐻", "gấu", "gấu"],
    ["🐼", "gấu trúc", "gấu trúc"],
    ["🐟", "cá", "cá"],
    ["🐬", "cá heo", "cá heo"],
    ["🐦", "chim", "chim"],
    ["🦉", "cú", "cú"],
    ["🦜", "vẹt", "vẹt"],
    ["🐧", "chim cánh cụt", "cánh cụt"],
    ["🐸", "ếch", "ếch"],
    ["🐢", "rùa", "rùa"],
    ["🐍", "rắn", "rắn"],
    ["🦋", "bướm", "bướm"],
    ["🐝", "ong", "ong"],
    ["🐜", "kiến", "kiến"],
    ["🦀", "cua", "cua"],
    ["🐙", "bạch tuộc", "bạch tuộc"],
    ["🦒", "hươu cao cổ", "hươu"],
    ["🦓", "ngựa vằn", "ngựa vằn"],
  ]),
  ...plain("animals", [
    ["chan-meo", "Con mèo có mấy chân?", "4 | bốn", "Con mèo có 4 chân.", "🐱"],
    ["chan-ga", "Con gà có mấy chân?", "2 | hai", "Con gà có 2 chân.", "🐔"],
    ["chan-cho", "Con chó có mấy chân?", "4 | bốn", "Con chó có 4 chân.", "🐶"],
    ["ca-song", "Con cá sống ở đâu?", "nước | sông | biển | hồ | ao", "Con cá sống ở dưới nước.", "🐟"],
    ["chim-bay", "Con chim bay hay bơi?", "bay", "Con chim bay.", "🐦"],
    ["ca-boi", "Con cá bay hay bơi?", "bơi", "Con cá bơi.", "🐟"],
    ["voi-to", "Con voi to hay nhỏ?", "to | lớn", "Con voi to.", "🐘"],
    ["kien-nho", "Con kiến to hay nhỏ?", "nhỏ | bé", "Con kiến nhỏ.", "🐜"],
    ["tho-an", "Con thỏ thích ăn gì?", "cà rốt | rau | cỏ", "Con thỏ thích ăn cà rốt.", "🐰"],
    ["meo-an", "Con mèo thích ăn gì?", "cá | chuột", "Con mèo thích ăn cá.", "🐱"],
    ["ga-de", "Con gà đẻ ra gì?", "trứng", "Con gà đẻ ra trứng.", "🐔"],
    ["bo-sua", "Con bò cho chúng ta uống gì?", "sữa", "Con bò cho chúng ta sữa.", "🐮"],
  ]),
];

// ---------- Đồ ăn ----------
const food: Question[] = [
  ...things("food", "Đây là quả gì?", "Đây là quả", [
    ["🍎", "táo", "táo"],
    ["🍌", "chuối", "chuối"],
    ["🍊", "cam", "cam | quýt"],
    ["🍇", "nho", "nho"],
    ["🍉", "dưa hấu", "dưa hấu | dưa"],
    ["🍓", "dâu", "dâu"],
    ["🥭", "xoài", "xoài"],
    ["🍍", "dứa", "dứa | thơm | khóm"],
    ["🍐", "lê", "lê"],
    ["🍑", "đào", "đào"],
    ["🥥", "dừa", "dừa"],
    ["🍋", "chanh", "chanh"],
    ["🍒", "anh đào", "anh đào | cherry"],
  ]),
  ...things("food", "Đây là gì?", "Đây là", [
    ["🥕", "cà rốt", "cà rốt"],
    ["🌽", "bắp", "bắp | ngô"],
    ["🍅", "cà chua", "cà chua"],
    ["🥔", "khoai tây", "khoai"],
    ["🥒", "dưa leo", "dưa leo | dưa chuột"],
    ["🥚", "trứng", "trứng"],
    ["🍞", "bánh mì", "bánh mì"],
    ["🍚", "cơm", "cơm"],
    ["🍜", "phở", "phở | mì | bún"],
    ["🍦", "kem", "kem"],
    ["🎂", "bánh kem", "bánh"],
    ["🥛", "sữa", "sữa"],
    ["🍬", "kẹo", "kẹo"],
    ["🍕", "pizza", "pizza"],
    ["🍗", "đùi gà", "gà"],
    ["🍪", "bánh quy", "bánh"],
    ["💧", "nước", "nước"],
  ]),
  ...plain("food", [
    ["chuoi-mau", "Quả chuối chín màu gì?", "vàng", "Quả chuối chín màu vàng.", "🍌"],
    ["dau-mau", "Quả dâu màu gì?", "đỏ", "Quả dâu màu đỏ.", "🍓"],
    ["sua-mau", "Sữa màu gì?", "trắng", "Sữa màu trắng.", "🥛"],
    ["kem-lanh", "Kem lạnh hay nóng?", "lạnh", "Kem lạnh.", "🍦"],
    ["chanh-vi", "Quả chanh chua hay ngọt?", "chua", "Quả chanh chua.", "🍋"],
    ["keo-vi", "Kẹo chua hay ngọt?", "ngọt", "Kẹo ngọt.", "🍬"],
  ]),
];

// ---------- Cơ thể ----------
const body: Question[] = [
  ...things("body", "Đây là gì?", "Đây là", [
    ["👁️", "mắt", "mắt"],
    ["👂", "tai", "tai"],
    ["👃", "mũi", "mũi"],
    ["👄", "miệng", "miệng | môi"],
    ["✋", "bàn tay", "tay"],
    ["🦶", "bàn chân", "chân"],
    ["🦷", "răng", "răng"],
    ["👅", "lưỡi", "lưỡi"],
    ["🦵", "cái chân", "chân"],
    ["💪", "cánh tay", "tay"],
    ["🧠", "bộ não", "não | óc"],
    ["🫀", "trái tim", "tim"],
  ]),
  ...plain("body", [
    ["nhin", "Bạn nhìn bằng gì?", "mắt", "Mình nhìn bằng mắt.", "👀"],
    ["ngui", "Bạn ngửi hoa bằng gì?", "mũi", "Mình ngửi bằng mũi.", "🌸"],
    ["an", "Bạn ăn bằng gì?", "miệng", "Mình ăn bằng miệng.", "🍚"],
    ["cam-but", "Bạn cầm bút bằng gì?", "tay", "Mình cầm bút bằng tay.", "✏️"],
    ["di", "Bạn đi bằng gì?", "chân", "Mình đi bằng chân.", "👟"],
    ["may-mat", "Bạn có mấy con mắt?", "2 | hai", "Mình có 2 con mắt.", "👀"],
    ["may-mui", "Bạn có mấy cái mũi?", "1 | một", "Mình có 1 cái mũi.", "👃"],
    ["may-tai", "Bạn có mấy cái tai?", "2 | hai", "Mình có 2 cái tai.", "👂"],
    ["may-tay", "Bạn có mấy bàn tay?", "2 | hai", "Mình có 2 bàn tay.", "🙌"],
    ["ngon-tay", "Một bàn tay có mấy ngón?", "5 | năm", "Một bàn tay có 5 ngón.", "🖐️"],
    ["chai-rang", "Bạn chải gì mỗi sáng?", "răng | tóc", "Mỗi sáng mình chải răng.", "🪥"],
    ["toc", "Tóc mọc ở đâu?", "đầu", "Tóc mọc trên đầu.", "💇"],
    ["may-chan", "Bạn có mấy cái chân?", "2 | hai", "Mình có 2 cái chân.", "🦵"],
    ["may-mieng", "Bạn có mấy cái miệng?", "1 | một", "Mình có 1 cái miệng.", "👄"],
    ["ngon-chan", "Một bàn chân có mấy ngón?", "5 | năm", "Một bàn chân có 5 ngón.", "🦶"],
    ["muoi-ngon", "Hai bàn tay có mấy ngón?", "10 | mười", "Hai bàn tay có 10 ngón.", "🙌"],
    ["nhai", "Bạn nhai cơm bằng gì?", "răng", "Mình nhai cơm bằng răng.", "🦷"],
    ["nem", "Bạn nếm vị ngọt bằng gì?", "lưỡi", "Mình nếm bằng lưỡi.", "🍬"],
    ["vo-tay", "Bạn vỗ tay bằng gì?", "tay", "Mình vỗ tay bằng hai bàn tay.", "👏"],
    ["da-bong", "Bạn đá bóng bằng gì?", "chân", "Mình đá bóng bằng chân.", "⚽"],
    ["kinh", "Kính đeo ở đâu?", "mắt", "Kính đeo ở mắt.", "👓"],
    ["mu", "Mũ đội ở đâu?", "đầu", "Mũ đội trên đầu.", "🧢"],
    ["giay", "Giày mang ở đâu?", "chân", "Giày mang ở chân.", "👟"],
    ["gang-tay", "Găng tay đeo ở đâu?", "tay", "Găng tay đeo ở tay.", "🧤"],
    ["dong-ho", "Đồng hồ đeo ở đâu?", "tay | cổ tay", "Đồng hồ đeo ở tay.", "⌚"],
    ["rua-mat", "Sáng dậy, bạn rửa gì?", "mặt", "Sáng dậy, mình rửa mặt.", "🧼"],
    ["cat-mong", "Móng tay dài thì làm gì?", "cắt", "Móng tay dài thì cắt.", "💅"],
  ]),
];

// ---------- Đồ vật ----------
const objects: Question[] = [
  ...things("objects", "Đây là cái gì?", "Đây là cái", [
    ["✏️", "bút chì", "bút | viết"],
    ["📚", "sách", "sách | vở"],
    ["🪑", "ghế", "ghế"],
    ["🛏️", "giường", "giường"],
    ["⏰", "đồng hồ", "đồng hồ"],
    ["📱", "điện thoại", "điện thoại"],
    ["💻", "máy tính", "máy tính | laptop"],
    ["📺", "tivi", "tivi | ti vi | tv"],
    ["☂️", "ô", "ô | dù"],
    ["✂️", "kéo", "kéo"],
    ["🔑", "chìa khóa", "chìa khóa | chìa"],
    ["🧢", "mũ", "mũ | nón"],
    ["👕", "áo", "áo"],
    ["👖", "quần", "quần"],
    ["👟", "giày", "giày"],
    ["🎒", "cặp", "cặp | ba lô | balo"],
    ["💡", "bóng đèn", "đèn"],
    ["🪥", "bàn chải", "bàn chải"],
    ["🧼", "xà phòng", "xà phòng | xà bông"],
    ["🪞", "gương", "gương | kiếng"],
    ["🧸", "gấu bông", "gấu"],
    ["🎁", "hộp quà", "quà"],
    ["🥄", "thìa", "thìa | muỗng"],
    ["🥢", "đũa", "đũa"],
  ]),
  ...things("objects", "Đây là gì?", "Đây là", [
    ["⚽", "quả bóng", "bóng | banh"],
    ["🏠", "ngôi nhà", "nhà"],
    ["🌳", "cái cây", "cây"],
    ["🌸", "bông hoa", "hoa"],
    ["☀️", "mặt trời", "mặt trời"],
    ["🌙", "mặt trăng", "trăng"],
    ["⭐", "ngôi sao", "sao"],
    ["☁️", "đám mây", "mây"],
    ["🌧️", "trời mưa", "mưa"],
  ]),
];

// ---------- Xe cộ ----------
const vehicles: Question[] = [
  ...things("vehicles", "Đây là xe gì?", "Đây là", [
    ["🚗", "xe ô tô", "ô tô | oto | xe hơi"],
    ["🚌", "xe buýt", "buýt | bus | buyt"],
    ["🛵", "xe máy", "xe máy"],
    ["🚲", "xe đạp", "xe đạp"],
    ["🚑", "xe cứu thương", "cứu thương"],
    ["🚒", "xe cứu hỏa", "cứu hỏa"],
    ["🚓", "xe cảnh sát", "cảnh sát | công an"],
    ["🚚", "xe tải", "tải"],
  ]),
  ...things("vehicles", "Đây là gì?", "Đây là", [
    ["✈️", "máy bay", "máy bay"],
    ["🚆", "tàu hỏa", "tàu"],
    ["⛵", "thuyền", "thuyền | ghe"],
    ["🚁", "trực thăng", "trực thăng"],
    ["🚀", "tên lửa", "tên lửa"],
    ["🚢", "tàu thủy", "tàu"],
    ["🛴", "xe trượt", "xe trượt | xe scooter"],
    ["🚜", "máy cày", "máy cày"],
    ["🚕", "xe taxi", "taxi | tắc xi"],
    ["🛶", "cái xuồng", "xuồng | thuyền | ghe"],
  ]),
  ...plain("vehicles", [
    ["may-bay-o-dau", "Máy bay bay ở đâu?", "trời | trên cao", "Máy bay bay trên trời.", "✈️"],
    ["thuyen-o-dau", "Thuyền đi trên gì?", "nước | sông | biển", "Thuyền đi trên nước.", "⛵"],
    ["xe-dap-banh", "Xe đạp có mấy bánh?", "2 | hai", "Xe đạp có 2 bánh.", "🚲"],
    ["oto-banh", "Xe ô tô có mấy bánh?", "4 | bốn", "Xe ô tô có 4 bánh.", "🚗"],
    ["den-do", "Đèn đỏ thì xe phải làm gì?", "dừng | đứng | đợi | chờ", "Đèn đỏ thì xe phải dừng lại.", "🚦"],
    ["den-xanh", "Đèn xanh thì xe làm gì?", "đi | chạy", "Đèn xanh thì xe được đi.", "🚦"],
    ["xe-may-banh", "Xe máy có mấy bánh?", "2 | hai", "Xe máy có 2 bánh.", "🛵"],
    [
      "mu-bao-hiem",
      "Đi xe máy phải đội gì?",
      "mũ bảo hiểm | nón bảo hiểm | mũ | nón",
      "Đi xe máy phải đội mũ bảo hiểm.",
      "⛑️",
    ],
    ["chay-xang", "Xe máy chạy bằng gì?", "xăng | điện", "Xe máy chạy bằng xăng.", "⛽"],
    ["dap", "Xe đạp chạy khi mình làm gì?", "đạp", "Mình đạp thì xe đạp chạy.", "🚲"],
    ["chua-chay", "Xe nào đi dập lửa?", "cứu hỏa", "Xe cứu hỏa đi dập lửa.", "🔥"],
    ["benh-vien", "Người bệnh đi viện bằng xe gì?", "cứu thương", "Người bệnh đi bằng xe cứu thương.", "🏥"],
    ["phi-cong", "Ai lái máy bay?", "phi công", "Phi công lái máy bay.", "👨‍✈️"],
    ["tai-xe", "Ai lái xe buýt?", "tài xế | bác tài | chú tài xế", "Tài xế lái xe buýt.", "🚌"],
    ["duong-ray", "Tàu hỏa chạy trên gì?", "đường ray | ray", "Tàu hỏa chạy trên đường ray.", "🛤️"],
    [
      "qua-duong",
      "Qua đường, bạn đi ở đâu?",
      "vạch | vạch kẻ | vạch trắng",
      "Qua đường, mình đi trên vạch trắng.",
      "🚸",
    ],
  ]),
];

// ---------- Hằng ngày ----------
const daily: Question[] = plain("daily", [
  ["doi", "Khi đói, bạn làm gì?", "ăn", "Khi đói, mình ăn cơm.", "🍚"],
  ["khat", "Khi khát, bạn làm gì?", "uống", "Khi khát, mình uống nước.", "💧"],
  ["buon-ngu", "Khi buồn ngủ, bạn làm gì?", "ngủ", "Khi buồn ngủ, mình đi ngủ.", "😴"],
  ["danh-rang", "Bạn đánh răng bằng gì?", "bàn chải", "Mình đánh răng bằng bàn chải.", "🪥"],
  ["rua-tay", "Bạn rửa tay bằng gì?", "xà phòng | xà bông | nước", "Mình rửa tay bằng xà phòng.", "🧼"],
  ["mua", "Trời mưa, bạn cần mang gì?", "ô | dù | áo mưa", "Trời mưa, mình mang áo mưa.", "🌧️"],
  ["toi", "Trời tối, bạn bật gì?", "đèn", "Trời tối, mình bật đèn.", "🌙"],
  ["nong", "Trời nóng, bạn bật gì?", "quạt | máy lạnh | điều hòa", "Trời nóng, mình bật quạt.", "☀️"],
  ["hoc", "Bạn đi học ở đâu?", "trường", "Mình đi học ở trường.", "🏫"],
  ["ngu", "Bạn ngủ ở đâu?", "giường | phòng | nhà", "Mình ngủ trên giường.", "🛏️"],
  ["an-com", "Bạn ăn cơm bằng gì?", "đũa | thìa | muỗng", "Mình ăn cơm bằng đũa.", "🥢"],
  ["uong", "Bạn uống nước bằng gì?", "ly | cốc", "Mình uống nước bằng ly.", "🥤"],
  ["viet", "Bạn viết chữ bằng gì?", "bút | viết", "Mình viết chữ bằng bút.", "✏️"],
  ["doc", "Bạn đọc gì?", "sách | truyện | báo", "Mình đọc sách.", "📚"],
  [
    "chao",
    "Gặp người lớn, bạn làm gì?",
    "chào | khoanh tay | dạ",
    "Gặp người lớn, mình khoanh tay chào.",
    "🙇",
  ],
  ["cam-on", "Được tặng quà, bạn nói gì?", "cảm ơn | cám ơn", "Được tặng quà, mình nói cảm ơn.", "🎁"],
  ["xin-loi", "Khi làm sai, bạn nói gì?", "xin lỗi", "Khi làm sai, mình nói xin lỗi.", "🙏"],
  ["dem", "Ban đêm, trên trời có gì?", "trăng | sao", "Ban đêm có mặt trăng và ngôi sao.", "🌙"],
  ["ngay", "Ban ngày, trên trời có gì?", "mặt trời | mây", "Ban ngày có mặt trời.", "☀️"],
  ["giay", "Bạn mang giày vào tay hay chân?", "chân", "Mình mang giày vào chân.", "👟"],
  ["mu", "Bạn đội mũ lên đâu?", "đầu", "Mình đội mũ lên đầu.", "🧢"],
  ["da", "Nước đá lạnh hay nóng?", "lạnh", "Nước đá lạnh.", "🧊"],
  ["lua", "Lửa lạnh hay nóng?", "nóng", "Lửa nóng.", "🔥"],
  ["tuan", "Một tuần có mấy ngày?", "7 | bảy", "Một tuần có 7 ngày.", "📅"],
  ["vui", "Hôm nay bạn vui hay buồn?", "vui | buồn", "Hôm nay mình vui.", "🙂"],
  ["tam", "Bạn tắm bằng gì?", "nước | xà phòng | xà bông", "Mình tắm bằng nước và xà phòng.", "🛁"],
  ["sang", "Buổi sáng, bạn chào ba mẹ thế nào?", "chào", "Con chào ba mẹ ạ.", "🌅"],
  ["rac", "Rác bỏ vào đâu?", "thùng rác | thùng", "Rác bỏ vào thùng rác.", "🗑️"],
  ["lanh", "Trời lạnh, bạn mặc gì?", "áo ấm | áo khoác | áo len", "Trời lạnh, mình mặc áo ấm.", "🧥"],
  ["dong-ho", "Cái gì cho biết mấy giờ?", "đồng hồ", "Đồng hồ cho biết mấy giờ.", "⏰"],
]);

// ---------- Màu sắc ----------
/** [name, hex, keywords] */
const COLORS: [string, string, string][] = [
  ["đỏ", "#E03131", "đỏ"],
  ["vàng", "#FCC419", "vàng"],
  ["cam", "#FD7E14", "cam"],
  ["xanh lá", "#2F9E44", "xanh lá | xanh lá cây | xanh"],
  ["xanh dương", "#1C7ED6", "xanh dương | xanh da trời | xanh nước biển | xanh"],
  ["tím", "#7048E8", "tím"],
  ["hồng", "#F783AC", "hồng"],
  ["nâu", "#8B4A1F", "nâu"],
  ["đen", "#212529", "đen"],
  ["trắng", "#FFFFFF", "trắng"],
  ["xám", "#868E96", "xám | ghi"],
];
export const COLOR_SWATCHES: { name: string; hex: string }[] = COLORS.map(([name, hex]) => ({ name, hex }));

const SHAPES: [ShapeName, string][] = [
  ["ball", "Quả bóng"],
  ["star", "Ngôi sao"],
  ["heart", "Trái tim"],
  ["shirt", "Cái áo"],
  ["car", "Chiếc xe"],
  ["flower", "Bông hoa"],
  ["fish", "Con cá"],
];
const DOG_COLORS = ["nâu", "đen", "trắng", "vàng", "xám"];

const colors: Question[] = [
  ...SHAPES.flatMap(([shape, label]) =>
    COLORS.map(([name, hex, keys]) => ({
      id: `colors:${shape}:${name}`,
      topic: "colors" as const,
      q: `${label} này màu gì?`,
      keys,
      full: `${label} này màu ${name}.`,
      pic: { kind: "shape" as const, shape, color: hex },
    })),
  ),
  ...COLORS.filter(([name]) => DOG_COLORS.includes(name)).map(([name, hex, keys]) => ({
    id: `colors:dog:${name}`,
    topic: "colors" as const,
    q: "Con chó này màu gì?",
    keys,
    full: `Con chó này màu ${name}.`,
    pic: { kind: "shape" as const, shape: "dog" as const, color: hex },
  })),
  ...plain("colors", [
    ["la-cay", "Lá cây màu gì?", "xanh", "Lá cây màu xanh.", "🍃"],
    ["bau-troi", "Bầu trời màu gì?", "xanh", "Bầu trời màu xanh.", "🌤️"],
    ["mat-troi", "Mặt trời màu gì?", "vàng | đỏ | cam", "Mặt trời màu vàng.", "☀️"],
    ["qua-cam", "Quả cam màu gì?", "cam", "Quả cam màu cam.", "🍊"],
    ["ca-chua", "Quả cà chua màu gì?", "đỏ", "Quả cà chua màu đỏ.", "🍅"],
    ["than-toi", "Ban đêm, trời màu gì?", "đen | tối", "Ban đêm, trời màu đen.", "🌃"],
  ]),
];

// ---------- Số đếm ----------
const NUMBER_WORDS = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín", "mười"];
const COUNT_ITEMS: [string, string][] = [
  ["🍎", "quả táo"],
  ["🐟", "con cá"],
  ["⭐", "ngôi sao"],
  ["🚗", "chiếc xe"],
  ["🌸", "bông hoa"],
  ["⚽", "quả bóng"],
  ["🐥", "con gà con"],
];
const counting: Question[] = COUNT_ITEMS.flatMap(([char, name]) =>
  Array.from({ length: 10 }, (_, i) => {
    const n = i + 1;
    return {
      id: `counting:${name}:${n}`,
      topic: "counting" as const,
      q: `Có mấy ${name}?`,
      keys: `${n} | ${NUMBER_WORDS[n]}`,
      full: `Có ${n} ${name}.`,
      pic: { kind: "count" as const, char, n },
    };
  }),
);

// ---------- Bản thân (chung, không cần thông tin của bé): thêm vào câu tạo từ thông tin ba nhập ----------
const self: Question[] = plain("self", [
  ["nguoi", "Bạn là người hay con mèo?", "người", "Mình là người.", "🧒"],
  ["o-dau", "Bạn ngủ ở đâu?", "nhà | giường", "Mình ngủ ở nhà.", "🛏️"],
  ["hoc-o-dau", "Bạn đi học ở đâu?", "trường", "Mình đi học ở trường.", "🏫"],
  ["hoc-sinh", "Đi học, bạn là học sinh hay cô giáo?", "học sinh", "Mình là học sinh.", "🎒"],
  [
    "co-giao",
    "Ai dạy bạn ở trường?",
    "cô | thầy | cô giáo | thầy giáo",
    "Cô giáo dạy mình ở trường.",
    "👩‍🏫",
  ],
  ["ban", "Bạn chơi với ai ở trường?", "bạn", "Mình chơi với các bạn.", "🧑‍🤝‍🧑"],
  ["vui", "Khi được quà, bạn thấy vui hay buồn?", "vui", "Khi được quà, mình thấy vui.", "🎁"],
  ["buon", "Khi bị ngã đau, bạn thấy vui hay buồn?", "buồn | đau", "Khi bị ngã, mình thấy buồn.", "🤕"],
  ["cap", "Đi học, bạn mang gì trên lưng?", "cặp | balo | ba lô", "Mình mang cặp đi học.", "🎒"],
  ["viet", "Bạn viết chữ bằng gì?", "bút | viết", "Mình viết bằng bút.", "✏️"],
  ["chao-co", "Gặp cô giáo, bạn làm gì?", "chào", "Gặp cô, mình chào cô.", "🙋"],
  ["cam-on", "Được cho quà, bạn nói gì?", "cảm ơn | cám ơn", "Mình nói: cảm ơn.", "🙏"],
]);

// ---------- Gia đình (chung, không cần tên): thêm vào câu tạo từ tên người trong nhà ----------
const family: Question[] = plain("family", [
  ["ong", "Đây là ông hay bà?", "ông", "Đây là ông.", "👴"],
  ["ba-gia", "Đây là ông hay bà?", "bà", "Đây là bà.", "👵"],
  ["em-be", "Đây là ai?", "em bé | bé", "Đây là em bé.", "👶"],
  ["gia-dinh", "Đây là gì?", "gia đình", "Đây là một gia đình.", "👨‍👩‍👦"],
  ["ong-noi", "Ba của ba gọi là gì?", "ông nội", "Ba của ba là ông nội.", "👴"],
  ["ba-noi", "Mẹ của ba gọi là gì?", "bà nội", "Mẹ của ba là bà nội.", "👵"],
  ["ong-ngoai", "Ba của mẹ gọi là gì?", "ông ngoại", "Ba của mẹ là ông ngoại.", "👴"],
  ["ba-ngoai", "Mẹ của mẹ gọi là gì?", "bà ngoại", "Mẹ của mẹ là bà ngoại.", "👵"],
  ["sinh-ra", "Ai sinh ra bạn?", "mẹ", "Mẹ sinh ra mình.", "🤱"],
  ["nau-com", "Ai nấu cơm cho bạn ăn?", "mẹ | ba | bà | ông | anh | chị", "Mẹ nấu cơm cho mình ăn.", "🍲"],
  ["nha", "Cả nhà sống trong cái gì?", "nhà", "Cả nhà mình sống trong ngôi nhà.", "🏠"],
  ["yeu", "Bạn yêu ai?", "ba | mẹ | anh | chị | em | ông | bà | gia đình", "Mình yêu ba mẹ.", "❤️"],
  [
    "chao",
    "Sáng ngủ dậy, bạn chào ai?",
    "ba | mẹ | anh | chị | ông | bà",
    "Sáng dậy, mình chào ba mẹ.",
    "🌅",
  ],
  ["di-lam", "Ai đi làm?", "ba | mẹ", "Ba mẹ đi làm.", "💼"],
  ["dua-di-hoc", "Ai đưa bạn đi học?", "ba | mẹ | anh | chị | ông | bà", "Ba đưa mình đi học.", "🏫"],
  ["chi", "Chị là con trai hay con gái?", "gái", "Chị là con gái.", "👧"],
  ["ong-trai", "Ông là con trai hay con gái?", "trai", "Ông là con trai.", "👴"],
  ["com-toi", "Buổi tối, cả nhà cùng ăn gì?", "cơm", "Buổi tối, cả nhà cùng ăn cơm.", "🍚"],
  ["om", "Khi vui, bạn ôm ai?", "ba | mẹ | anh | chị | em | ông | bà", "Khi vui, mình ôm mẹ.", "🤗"],
  ["em-gai", "Em gái là con trai hay con gái?", "gái", "Em gái là con gái.", "👧"],
]);

export const BANK: Question[] = [
  ...self,
  ...family,
  ...animals,
  ...food,
  ...body,
  ...objects,
  ...vehicles,
  ...daily,
  ...colors,
  ...counting,
];

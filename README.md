# MK Tutor – Cùng học vui

Web học chữ và làm toán cho trẻ: mỗi màn hình là một câu hỏi đơn giản có hình, bé **gõ** câu
trả lời. Câu trả lời đúng khi có **từ khóa** của câu (vd "nâu" trong "con chó màu nâu"). Đúng hết một
chặng (5 hoặc 10 câu) thì được mở quà là một sticker cho tủ sticker.

Chạy hoàn toàn offline: không có server, không gọi API. Mọi dữ liệu nằm trong trình duyệt
(localStorage, một object JSON), và xuất/nhập được ra file `.json` trong **Góc của ba**.

## Dùng

- **Laptop:** `pnpm build`, rồi mở `dist/index.html` bằng double-click (một file duy nhất, đã nhúng
  sẵn font và hình).
- **iPad:** mỗi lần code vào `main`, workflow `pages` build và đưa web lên GitHub Pages
  (https://ppthanhtn.github.io/mk-tutor/). Mở địa chỉ đó trong Safari → Chia sẻ → **Thêm vào MH
  chính**. Sau lần mở đầu tiên, app chạy offline (nhờ `sw.js`). Trang có `robots.txt` chặn Google.
- Dữ liệu của laptop và iPad là riêng: dùng **Xuất file JSON / Nhập file JSON** để chuyển, và nên
  xuất sao lưu định kỳ.

## Nội dung

- Chủ đề chữ: Gia đình, Bản thân (tạo từ thông tin ba nhập), Con vật, Màu sắc, Đồ ăn, Cơ thể, Số đếm,
  Đồ vật, Xe cộ, Hằng ngày: hơn 300 câu có sẵn trong `src/data/bank.ts`, cộng các câu ba tự thêm.
- Làm toán: cộng, trừ, nhân, chia trong phạm vi 50, sinh ngẫu nhiên mỗi chặng (`src/lib/math.ts`).
- Góc của ba (có phép nhân để bé không vào nhầm): thông tin bé, gia đình (kèm ảnh), luật chơi
  (5/10 câu, gõ không dấu, gợi ý, quà chỉ khi đúng ngay lần đầu), thêm câu hỏi, báo cáo câu bé hay
  sai, xuất/nhập/xóa dữ liệu.

## Phát triển

```sh
corepack pnpm install
corepack pnpm dev        # http://localhost:5173
scripts/ci.sh            # typecheck, Biome, Vitest, build
```

Từ khóa: nhiều từ khóa cách nhau bằng `|` ("hai | 2"); so khớp theo **nguyên từ** (gõ "bạn" không
khớp "ba"), không phân biệt hoa thường, và mặc định chấp nhận gõ không dấu.

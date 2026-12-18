# MK Tutor – Cùng học vui

Web học chữ và làm toán cho trẻ, chơi theo **bản đồ màn chơi**: một con đường nhiều màn, chia thành
vùng 6 màn theo chủ đề (vùng đầu Người thân 3 màn; chữ và toán xen kẽ, 87 màn một vòng). Mỗi màn có 5 câu hỏi ngẫu nhiên có
hình, bé **gõ** câu trả lời. Câu trả lời đúng khi có **từ khóa** của câu (vd "nâu" trong "con chó màu
nâu"). Xong màn thì mở màn sau, được 1–3 sao (theo số câu đúng ngay lần đầu) và một sticker mới cho
lần qua màn đầu tiên. Từ vòng 2 mỗi màn có 10 câu.

Chạy hoàn toàn offline: không có server, không gọi API. Mọi dữ liệu nằm trong trình duyệt
(localStorage, một object JSON), và xuất/nhập được ra file `.json` trong **Góc của ba**.

## Dùng

- **Laptop:** `pnpm build`, rồi mở `dist/index.html` bằng double-click (một file duy nhất, đã nhúng
  sẵn font và hình).
- **Tablet Android:** mỗi lần code vào `main`, workflow `pages` build và đưa web lên GitHub Pages
  (https://ppthanhtn.github.io/mk-tutor/). Mở địa chỉ đó trong Chrome → menu ⋮ → **Cài đặt ứng
  dụng** (Install app). Sau lần mở đầu tiên, app chạy offline (nhờ `sw.js`). Trang có `robots.txt`
  chặn Google.
- **Tự cập nhật:** mỗi bản build gắn mã phiên bản vào `sw.js`. App đã cài tự kiểm tra bản mới khi mở,
  khi quay lại màn hình và mỗi 30 phút; có bản mới thì tự tải lại lúc bé đang ở bản đồ (không bao giờ
  giữa màn), rồi về thẳng bản đồ (`src/lib/update.ts`). Dữ liệu nằm trong localStorage của cùng địa
  chỉ nên không mất khi cập nhật; dữ liệu cũ thiếu mục mới thì được điền mặc định (có test).
- Dữ liệu của laptop và tablet là riêng: dùng **Xuất file JSON / Nhập file JSON** để chuyển, và nên
  xuất sao lưu định kỳ. Đừng xóa dữ liệu trang web của Chrome trên tablet.

## Nội dung

- Chủ đề chữ: Người thân (ảnh từng người, hỏi tên), Gia đình, Bản thân (tạo từ thông tin ba nhập), Con vật, Màu sắc, Đồ ăn, Cơ thể, Số đếm,
  Đồ vật, Xe cộ, Hằng ngày: hơn 300 câu có sẵn trong `src/data/bank.ts`, cộng các câu ba tự thêm.
- Làm toán: cộng, trừ, nhân, chia trong phạm vi 50, sinh ngẫu nhiên mỗi màn (`src/lib/math.ts`).
- Thứ tự vùng và cách tính sao: `src/data/levels.ts`; vị trí các màn trên đường đi: `src/lib/saga.ts`.
- Góc của ba (có phép nhân để bé không vào nhầm): thông tin bé, gia đình (kèm ảnh), luật chơi
  (5/10 câu, gõ không dấu, gợi ý, chỉ qua màn khi đúng ngay lần đầu), thêm câu hỏi, báo cáo câu bé hay
  sai, xuất/nhập/xóa dữ liệu.

## Phát triển

```sh
corepack pnpm install
corepack pnpm dev        # http://localhost:5173
scripts/ci.sh            # typecheck, Biome, Vitest, build
```

Từ khóa: nhiều từ khóa cách nhau bằng `|` ("hai | 2"); so khớp theo **nguyên từ** (gõ "bạn" không
khớp "ba"), không phân biệt hoa thường, và mặc định chấp nhận gõ không dấu.

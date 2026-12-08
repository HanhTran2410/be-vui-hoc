# Bé Vui Học 🦉

App cho bé **3–5 tuổi** vui học **Toán, Tư duy và Chữ cái tiếng Việt** cùng **bạn Cú**. Chạy trên iPad / điện thoại dưới dạng PWA ("Thêm vào Màn hình chính"), **chơi được khi không có mạng**. Miễn phí, không quảng cáo, không tài khoản, dữ liệu chỉ nằm trong máy.

- Link app: https://hanhtran2410.github.io/be-vui-hoc/
- Thiết kế chi tiết: [SPEC.md](SPEC.md)

## Có gì trong app (bản 1.0)
- **🔢 Toán (7 trò):** Đếm · Lấy cho đủ · Nhiều hơn – ít hơn · Chữ số · To – nhỏ · Hình khối · Thêm – bớt
- **🧩 Tư duy (7 trò):** Tìm bạn khác · Quy luật · Ghép đôi · Phân loại · Tìm bóng · Sắp thứ tự · Nhớ hình
- **🔤 Chữ (4 trò):** Làm quen chữ · Tìm chữ · Chữ đầu tiên · Chữ hoa – chữ thường (29 chữ, 12 nhóm học dần, đọc theo tên chữ)
- Mỗi lượt 5 câu; sai thì Cú gợi ý dần rồi làm cùng bé — không điểm, không "sai rồi". Độ khó tự tăng / giảm theo bé trong mức tuổi bố mẹ chọn.
- **🎁 Album sticker:** mỗi lượt xong được 1 sticker (5 bộ × 12).
- **Góc bố mẹ:** tuổi của bé, tiến độ từng trò, điều bé hay nhầm, nhóm chữ, nhắc nghỉ 10 / 15 / 20 phút, giọng Cú.

## Cài lên iPad / iPhone
1. Mở link app bằng **Safari** khi có Wi-Fi, chờ một lúc để app tải hết (Góc bố mẹ → "Chơi không cần mạng" báo ✅).
2. Bấm nút Chia sẻ → **Thêm vào Màn hình chính**. Luôn mở app từ biểu tượng 🦉 trên Màn hình chính.
3. Vào **Góc bố mẹ** (nhấn giữ nút 🔒 3 giây + trả lời phép nhân) → chọn **tuổi của bé** (3 / 4 / 5).

## Chạy thử trên máy tính
Cần Node.js 20 trở lên.

```bash
npm install        # chỉ cần cho test
npm run serve      # mở http://localhost:8080/be-vui-hoc/
npm test           # test unit
npm run test:ui    # test giao diện (Playwright, cổng 4176)
```

## Khi sửa code
- Tăng số phiên bản ở **ba chỗ**: `APP_VERSION` trong [app/js/app.js](app/js/app.js), `VERSION` trong [app/sw.js](app/sw.js), `version` trong [package.json](package.json). Test báo lỗi nếu không khớp.
- Thêm / bớt file trong `app/` thì cập nhật danh sách `ASSETS` trong `app/sw.js` (test báo nếu thiếu).
- **Thêm hình:** thêm dòng vào [app/js/items.js](app/js/items.js) (tên thư mục trong [Fluent Emoji](https://github.com/microsoft/fluentui-emoji)), rồi `npm run images` — script tải bản 3D, thu nhỏ 192 px, đổi sang WebP và cập nhật `sw.js`.
- **Thêm câu nói:** thêm vào [app/js/lines.js](app/js/lines.js) (tiếng Việt) và [app/js/lines.en.js](app/js/lines.en.js) (tiếng Anh, cùng mã câu; tab Chữ chỉ có tiếng Việt), rồi chạy `python scripts/gen-audio.py --engine edge` và `python scripts/gen-audio.py --engine edge --lang en` (cần `pip install edge-tts lameenc` và mạng). Script tạo MP3 (giọng HoaiMy / Ana), cắt khoảng lặng và cập nhật `sw.js` kèm mã băm.
- **Chữ giao diện:** [app/js/i18n.js](app/js/i18n.js) (hai thứ tiếng; test báo nếu thiếu).
- **Đổi hình / tiếng tay:** chạy `node scripts/sw-media.mjs` để cập nhật mã băm trong `sw.js` (test báo nếu quên).
- Đẩy code lên nhánh `main`: GitHub Actions chạy test rồi đưa thư mục `app/` lên GitHub Pages.

## Giấy phép
Mã nguồn: MIT. Hình: Fluent Emoji (Microsoft, MIT). Font Nunito (OFL). Giọng đọc: Microsoft Edge vi-VN-HoaiMyNeural (tiếng Việt), en-US-AnaNeural (tiếng Anh), qua edge-tts. Chi tiết ở [CREDITS.md](CREDITS.md).

# Bé Vui Học 🦉

App cho bé **3–5 tuổi** vui học **Toán, Tư duy và Chữ cái tiếng Việt** cùng **bạn Cú**. Chạy trên iPad / điện thoại dưới dạng PWA ("Thêm vào Màn hình chính"), **chơi được khi không có mạng**. Miễn phí, không quảng cáo, không tài khoản, dữ liệu chỉ nằm trong máy.

- Link app: https://hanhtran2410.github.io/be-vui-hoc/
- Thiết kế chi tiết: [SPEC.md](SPEC.md)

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
- **Thêm câu nói:** thêm vào [app/js/lines.js](app/js/lines.js), rồi `python scripts/gen-audio.py --engine piper` (cần `pip install piper-tts lameenc`) — tạo MP3 giọng Cú và cập nhật `sw.js`.
- Đẩy code lên nhánh `main`: GitHub Actions chạy test rồi đưa thư mục `app/` lên GitHub Pages.

## Giấy phép
Mã nguồn: MIT. Hình: Fluent Emoji (Microsoft, MIT). Font Nunito (OFL). Giọng đọc tạo bằng Piper (dữ liệu VAIS-1000, CC BY 4.0). Chi tiết ở [CREDITS.md](CREDITS.md).

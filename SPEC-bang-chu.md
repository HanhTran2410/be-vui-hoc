# SPEC — 🔤 Bảng chữ cái (v1.2)

Bổ sung cho `SPEC.md` mục 4.3. Bố mẹ yêu cầu (2026-12-04): trong tab Chữ có **một bảng chữ cái**, bé **chọn học chữ bất kỳ**, có **hướng dẫn cách viết**, có **chữ thường và chữ hoa**, và **các từ liên quan** đến chữ đó.

v1.1 cập nhật theo góp ý duyệt spec: nguồn tên chữ, dữ liệu nét (thứ tự / điểm đầu / điểm cuối / hướng), ngưỡng "tô xong", tốc độ hoạt ảnh, quy tắc chọn từ, lúc ghi "đã xem", ◀ ▶ không quay vòng, kiểm tra offline, người xem lại 58 mẫu chữ.

## 1. Vị trí
- Thẻ đầu tiên của tab 🔤 Chữ: **"Bảng chữ cái"**, hiện ở mọi tuổi, luôn mở.
- Đây là màn **khám phá**, không phải trò có câu hỏi:
  - không có đúng / sai, không có 5 câu, không tính bậc;
  - không cho sticker (sticker chỉ cho lượt chơi).

## 2. Màn bảng chữ cái
- Lưới **29 ô chữ** theo thứ tự a ă â b c d đ e ê g h i k l m n o ô ơ p q r s t u ư v x y.
  - Mỗi ô có chữ thường to, chữ hoa nhỏ ở góc.
  - Màu ô theo **12 nhóm chữ** (SPEC 4.3) để bố mẹ dễ nhìn.
- **Mọi chữ đều chọn được.** Bảng không khoá theo nhóm; việc mở nhóm chỉ áp dụng cho các trò C1–C4.
- Chữ bé đã xem có dấu ✓ nhỏ ở góc ô.
- Mở màn, Cú nói: "Con chọn một chữ để học nhé!". Chạm ô thì mở màn học chữ đó.

## 3. Màn học một chữ

### 3.1 Tên chữ
- **Một nguồn duy nhất**: `LETTER_INFO` trong `app/js/letters.js` (tên chữ bê, xê, dê… như SPEC 4.3). Bảng chữ, các trò C1–C4 và tệp tiếng đọc đều lấy từ đây; không gõ tên chữ ở chỗ khác.
- Mở chữ: Cú nói "Đây là chữ **bê**, như trong **bóng bay**".
- Chạm chữ thường: "Đây là chữ **bê** thường". Chạm chữ hoa: "Đây là chữ **Bê** hoa".
- **Chữ thường và chữ hoa** đứng cạnh nhau, to rõ, font Andika (a, g một tầng).

### 3.2 ✏️ Cách viết (hoạt ảnh)
- Nút chọn viết **chữ thường** hoặc **chữ hoa**.
- Có 4 đường kẻ ô li mờ: dòng trên, dòng giữa, dòng kẻ chân, dòng dưới.
- Vẽ **lần lượt từng nét**, theo đúng hướng. Đầu nét có **chấm tròn + số thứ tự nét**.
- **Tốc độ**: mỗi nét vẽ trong **1,3 giây**. Cú đếm "Nét một… nét hai…" **cùng lúc** với nét đang vẽ. Nét sau chỉ bắt đầu khi **cả** câu đếm **và** nét trước đã xong, nên tiếng và hình luôn khớp.
- Nút **🔁 Xem lại**: xem lại **không giới hạn** số lần.
- **Không có nút tạm dừng**: chữ dài nhất chỉ 5 nét (khoảng 7 giây). Chạm chữ khác, chạm hình hay chuyển thường / hoa thì hoạt ảnh dừng ngay.
- Dấu phụ (mũ ^ của â ê ô, dấu trăng của ă, râu của ơ ư, gạch ngang của đ) **luôn là nét cuối**, ở cả chữ thường và chữ hoa.

### 3.3 👆 Con tập viết (kiểu vở tập tô — v1.2)
- Chữ mẫu hiện bằng **nét đứt** mờ, giống vở tập tô. Cả màn "Cách viết" cũng có nét đứt bên dưới, Cú tô màu đè lên.
- Bé tô **lần lượt từng nét**, theo thứ tự:
  - nét đang tô có chấm đầu **sáng và nhấp nháy**; các nét sau mờ;
  - ngón tay đi dọc nét tới đâu thì **nét đứt được tô màu tới đó**, chỉ theo hướng viết;
  - mỗi lần chỉ tô tiếp tối đa khoảng 16 đơn vị khung; "chạm trúng" là cách điểm mẫu ≤ 10 đơn vị khung;
  - nhấc tay giữa chừng thì phần đã tô giữ nguyên, bé tô tiếp được;
  - xong một nét: tiếng "ting", Cú nói "Nét hai…", chấm của nét sau sáng lên.
- Tô nét sau trước nét đang sáng thì nét đó **không được tô màu** (không báo sai).
- Vệt ngón tay chỉ hiện mảnh và mờ, để bé thấy mình đang vẽ ở đâu.
- **Không chấm điểm, không bao giờ báo "sai"**.
- Xong mọi nét: tiếng ⭐, Cú khen "Con tô đẹp quá!".
- Nút **🧽 Xoá**: tô lại từ nét 1.

### 3.4 Các từ có chữ này
- **4 hình + từ**; chữ đó trong từ được tô màu. Chạm hình: Cú đọc tên.
- Quy tắc chọn từ, theo thứ tự ưu tiên:
  1. **Từ ví dụ chính** của chữ (bảng SPEC 4.3) luôn đứng đầu.
  2. Từ **bắt đầu** bằng chữ đó (so sau khi bỏ dấu thanh, giữ dấu mũ / trăng / râu: "ấm" là chữ â, không phải a). Với ă, i, ư, không có từ nào bắt đầu bằng chữ đó, nên lấy từ **có chữ đó ở giữa** (mặt trăng, voi, trứng…).
  3. Chữ phải **đứng riêng**, không nằm trong chữ ghép ch, gh, gi, kh, ng, ngh, nh, ph, th, tr (tránh dạy "g" bằng "ngựa").
  4. **Không lấy hai từ trùng ý**: một từ là đầu của từ kia (gà / gà trống, táo / táo xanh), hoặc hai hình gần giống nhau.
  5. Chỉ khi không đủ 4 từ mới nới dần quy tắc 4, rồi đến quy tắc 3.
- Không dùng hình người (nhóm `people`).

### 3.5 Chuyển chữ
- Nút **◀ ▶** sang chữ trước / sau, **không quay vòng**: ở chữ **a** nút ◀ bị tắt, ở chữ **y** nút ▶ bị tắt.
- Nút ⬅ về bảng chữ cái.

## 4. Nét chữ — dữ liệu
- Dạng **chữ in** (giống chữ trong sách mẫu giáo và font Andika), không phải chữ viết thường nét nối của lớp 1.
- Khung 100 × 130:
  - dòng trên y = 15, dòng giữa y = 55, dòng kẻ chân y = 100, dòng dưới y = 125;
  - chữ hoa cao từ y = 25 đến y = 100.
- `app/js/strokes.js`: `LOWER` / `UPPER` cho mỗi chữ một **danh sách nét, xếp theo thứ tự viết**. Mỗi nét là một đường SVG, đi **từ điểm đầu tới điểm cuối**, nên hướng viết nằm sẵn trong đường nét (một nguồn dữ liệu, không lưu hướng riêng).
- `strokeInfo(ch, case)` trả về từng nét `{ order, path, start, end }`:
  - chấm + số đặt tại `start`;
  - hoạt ảnh vẽ từ `start` tới `end`;
  - test hướng viết dùng `start` / `end`.
- Quy ước hướng:
  - nét thẳng đứng viết từ trên xuống; nét ngang từ trái sang phải;
  - vòng tròn của a, ă, â, c, d, đ, g, o, ô, ơ, q bắt đầu ở phía trên bên phải, đi **sang trái** (ngược chiều kim đồng hồ);
  - chữ hoa M, N viết **một nét liền** từ chân trái đi lên (cách dạy phổ biến cho trẻ nhỏ);
  - h, m, n, r: nét sau bắt đầu trên thân nét trước, đi lên rồi vòng sang phải.
- Đủ **29 chữ thường + 29 chữ hoa**.

## 5. Dữ liệu lưu
- `letters.seen`: danh sách chữ đã xem. Dữ liệu cũ không có trường này thì coi là rỗng; chữ lạ bị bỏ khi đọc.
- Một chữ được ghi là đã xem **ngay khi mở màn chữ đó** (không cần xem hết hoạt ảnh).

## 6. Kiểm tra

### Unit
- đủ 58 bộ nét; đường nét hợp lệ, nằm trong khung;
- chữ có dấu phụ = nét chữ gốc + đúng 1 nét dấu ở **cuối** (thường và hoa);
- chữ thường nằm trong khung chữ thường; g p q y có đuôi; chữ hoa bắt đầu từ dòng chữ hoa;
- **hướng**: mọi nét thẳng đứng đi xuống, nét ngang đi sang phải; vòng tròn bắt đầu phía trên rồi đi sang trái;
- `strokeInfo` có thứ tự, điểm đầu, điểm cuối;
- từ liên quan: từ ví dụ đứng đầu, có chữ đó, không trùng từ, chữ đứng riêng, không có cặp trùng ý (trừ khi thiếu từ).

### UI
- thẻ Bảng chữ cái ở đầu tab Chữ (mọi tuổi); bảng 29 ô, mọi chữ mở được;
- mở chữ: Cú đọc tên + từ ví dụ, tự vẽ từng nét kèm câu đếm; ✓ đã xem được nhớ ngay khi mở;
- cách viết: đúng số nét, chuyển được thường / hoa;
- tập viết:
  - chữ mẫu nét đứt; tô ra ngoài chữ → có mực, nét không được tô, không có câu "sai";
  - tô nửa nét → nét được tô khoảng một nửa; tô tiếp → kín nét, Cú khen;
  - tô nét 2 trước nét 1 → chưa tô màu; xong nét 1 → Cú nói "Nét hai", chấm 2 sáng;
  - Xoá → hết mực, hết trạng thái "tô xong";
- từ liên quan: chạm thì Cú đọc;
- ◀ ▶ chuyển chữ; ở a nút ◀ tắt, ở y nút ▶ tắt;
- **offline**: đã tải app một lần, tắt mạng vẫn mở được bảng, học chữ, đủ hình các từ;
- điện thoại / iPad dọc / iPad ngang không tràn màn hình, ô chữ ≥ 64 px.

### Người xem lại (bắt buộc trước khi coi là xong)
- `node scripts/stroke-sheet.mjs <ảnh.png>` vẽ cả 58 mẫu chữ lên một ảnh. Mỗi nét một màu, có chấm + số ở điểm đầu và mũi tên ở điểm cuối.
- Bố mẹ / giáo viên xem ảnh, kiểm tra hình chữ, thứ tự và hướng nét. Chữ nào cần sửa thì báo lại, chỉ cần sửa `strokes.js`.

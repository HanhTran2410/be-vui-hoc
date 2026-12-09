# SPEC — 🎵 Bảng dấu thanh (v0.3 — ĐÃ LÀM, bản 1.8.0)

> **Chốt 2026-12-09** (bố mẹ: "tiếp đi làm bảng dấu thanh" — dùng các phương án đề xuất đã được review đồng ý; bố mẹ đổi được sau):
> 1. Bé 4–5 tuổi thấy thẻ; bé 3 tuổi mặc định ẩn, bố mẹ bật trong Góc bố mẹ (mục Chữ cái).
> 2. Giữ ô **thanh ngang** (có nghe, không tô).
> 3. Hướng viết: **huyền** trên trái → dưới phải; **sắc** trên phải → dưới trái (sửa nhanh trong app/js/tones.js nếu cô dạy khác).
> 4. Bỏ hàng ma / ba; dùng **hàng từ thật có hình** (voi · gà · cá · thỏ · sữa · vịt) + **be · bè · bé · bẻ · bẽ · bẹ**. Giọng HoaiMy.
> Hình dấu to vẽ bằng đúng nét viết; dấu nặng chạm một lần; engine tô dùng chung với Bảng chữ cái (alphabet.js traceStrokes).


Bổ sung cho `SPEC.md` mục 4.3 và `SPEC-bang-chu.md`. Bố mẹ yêu cầu (2026-12-04): có **một bảng các dấu**: huyền, sắc, hỏi, ngã, nặng.

v0.2 cập nhật theo góp ý duyệt spec:
- đổi tên ô đầu thành "thanh ngang";
- quy định rõ bé 3 tuổi mặc định ẩn, bố mẹ bật được;
- thứ tự nội dung trong màn học một dấu;
- quy tắc nghe 6 thanh (không tự phát cả 6 tiếng, chạm tiếng mới thì tiếng cũ dừng);
- chỉ tô dấu, chữ a làm nền; dấu nặng chỉ cần chạm;
- dữ liệu có ID cố định;
- thêm từ cho dấu ngã;
- bổ sung test.

Ghi chú: góp ý cho rằng "mũ" mang dấu sắc là **nhầm**. "Mũ" mang **dấu ngã** (ũ = u + ~); "mú" mới là dấu sắc. Spec giữ "mũ".

## 1. Mục tiêu
- Bé **nhận ra hình** 5 dấu thanh, biết **tên** dấu và **nghe** được sự khác nhau khi thêm dấu (ma → mà → má…).
- Bé **tập tô** từng dấu theo nét đứt, giống phần tập viết chữ cái.
- Đây là màn **khám phá**, như Bảng chữ cái:
  - không đúng / sai, không tính bậc, không sticker;
  - không ảnh hưởng việc mở nhóm chữ của các trò C1–C4;
  - không dạy quy tắc đặt dấu (chỉ cho bé thấy dấu nằm trên hay dưới chữ).

## 2. Vị trí và tuổi
- Thẻ **"Bảng dấu thanh"** trong tab 🔤 Chữ, đứng **ngay sau** "Bảng chữ cái".
- **Bé 4 và 5 tuổi**: mặc định thấy thẻ.
- **Bé 3 tuổi**: mặc định **ẩn**. Góc bố mẹ có công tắc "Hiện Bảng dấu thanh cho bé 3 tuổi".
- Đã thấy thẻ thì mọi dấu đều mở, không khoá theo tiến độ hay nhóm chữ.

## 3. Dữ liệu 6 ô (ID cố định)
`app/js/tones.js`:

| id | Tên Cú đọc | Hình | Tiếng ví dụ* | Dấu trên chữ a | Tập tô |
|---|---|---|---|---|---|
| `ngang` | "thanh ngang" (ghi nhỏ: không dấu) | a | ma | a | ✗ |
| `huyen` | "dấu huyền" | ` | mà | à | ✓ |
| `sac` | "dấu sắc" | ´ | má | á | ✓ |
| `hoi` | "dấu hỏi" | ̉ | mả | ả | ✓ |
| `nga` | "dấu ngã" | ~ | mã | ã | ✓ |
| `nang` | "dấu nặng" | . (dưới chữ) | mạ | ạ | ✓ |

\* Bộ tiếng ví dụ là **ma** hoặc **ba**: chốt sau khi bố mẹ nghe thử (mục 7). Dữ liệu chỉ ghi phụ âm đầu (`m` hoặc `b`), nên đổi bộ không phải sửa chỗ khác.

- Mỗi ô có `{ id, name, mark, onA, traceable, combining }`. `combining` là mã Unicode của dấu (U+0300 huyền, U+0301 sắc, U+0309 hỏi, U+0303 ngã, U+0323 nặng); thanh ngang không có. Mã này dùng để **nhận dấu của tiếng** và để test.
- Dấu thanh **khác** dấu mũ / trăng / râu (^ ˘ ʼ): khi nhận dấu chỉ xét 5 mã trên.

## 4. Màn bảng dấu
- 6 ô to theo thứ tự trên. Mỗi ô có hình dấu thật to, dưới là tên và chữ ví dụ nhỏ ("mà").
- Ô thanh ngang hiện chữ **a** và "thanh ngang · không dấu".
- Dấu đã xem có ✓, **kể cả thanh ngang**. Mở màn, Cú nói: "Con chọn một dấu để học nhé!".

## 5. Màn học một dấu
Nội dung theo thứ tự từ trên xuống:
1. **Dấu to + tên**. Mở màn, Cú nói "Đây là **dấu huyền**". Chạm dấu thì Cú đọc lại.
2. **Dấu nằm ở đâu**: hiện chữ **a** trơn, rồi dấu "bay" vào đúng chỗ thành **à** (trên chữ; dấu nặng thì dưới chữ). Cú đọc "a… à".
   - Với **thanh ngang**: chữ a đứng yên, Cú nói "Chữ này không có dấu nhé!".
3. **Nghe 6 thanh**: hàng 6 ô ma · mà · má · mả · mã · mạ, ô của dấu đang học được tô màu.
   - **Không** tự phát cả 6 tiếng khi mở màn.
   - Chạm ô nào Cú đọc **đúng một tiếng** đó, không kèm câu dài. Nghe lại bao nhiêu lần cũng được.
   - Đang đọc mà chạm ô khác: tiếng cũ **dừng ngay**, đọc tiếng mới, không phát chồng. Quy tắc này áp dụng cho mọi lần chạm trong màn.
   - Cả 6 tiếng cùng giọng, cùng tốc độ, cùng âm lượng.
4. **👆 Con tô dấu** (không có ở thanh ngang):
   - chữ **a** in đậm sẵn làm nền, **không** phải tô; chỉ dấu hiện bằng **nét đứt**, có chấm xanh ở điểm đặt bút;
   - dùng chung engine tô với Bảng chữ cái (SPEC-bang-chu 3.3): tô tới đâu nét đứt được tô màu tới đó, theo hướng viết;
   - **dấu nặng**: bé chỉ cần **chạm một lần** vào chấm mẫu, không phải vẽ vòng tròn;
   - nút 🔁 **Xem Cú tô** (hoạt ảnh mẫu), nút 🧽 **Xoá**. Tô xong Cú khen; không báo sai.
5. **Từ có dấu này**: 2–5 hình, chọn tự động trong kho hình, theo dấu ở **tiếng đầu** của từ. Tiếng mang dấu được tô màu. Chạm hình thì Cú đọc.

   | Dấu | Từ (ưu tiên theo thứ tự) |
   |---|---|
   | thanh ngang | voi, ong, dê, cua |
   | huyền | mèo, bò, gà, rùa |
   | sắc | cá, chó, gấu, bướm |
   | hỏi | thỏ, hổ, khỉ, vỏ ốc |
   | ngã | sữa, mũ, **đũa**, **ngỗng**, **gỗ** |
   | nặng | vịt, lợn, ngựa, vẹt |

   - Thêm 3 hình mới vào kho từ Fluent Emoji (đã kiểm tra có hình 3D): đũa 🥢 (Chopsticks), ngỗng 🪿 (Goose), gỗ 🪵 (Wood). Khi duyệt, kiểm tra hình có dễ nhận ra không (nhất là "gỗ").
   - "Võng" không có emoji nên không dùng.
   - Không lấy hai từ trùng ý (gà / gà trống), không dùng hình người.
6. Nút **◀ ▶** sang dấu trước / sau, không quay vòng: ở thanh ngang nút ◀ tắt, ở dấu nặng nút ▶ tắt. ⬅ về bảng dấu.

## 6. Nét dấu (hướng viết)
- Khung tô giống Bảng chữ cái (100 × 130), chữ **a** thường làm nền.
- Dấu là **nét độc lập**, không gộp vào nét chữ a. Dấu nằm trên dòng giữa (trên chữ a), dấu nặng nằm dưới dòng kẻ chân.

| Dấu | Hình | Hướng viết đề xuất |
|---|---|---|
| huyền | nét xiên ngắn | từ **trên trái** xuống **dưới phải** — *chờ xác nhận* |
| sắc | nét xiên ngắn | từ **trên phải** xuống **dưới trái** — *chờ xác nhận* |
| hỏi | như dấu ? không có chấm | đặt bút bên trái, cong lên sang phải rồi vòng xuống |
| ngã | nét lượn sóng | từ **trái** sang **phải**: lên, xuống, lên |
| nặng | chấm tròn | chạm một lần dưới chữ |

Hướng viết dấu huyền và dấu sắc phải được bố mẹ / cô giáo **xác nhận theo mẫu tập viết bé đang dùng** trước khi code. Chỉ cần sửa đường nét trong `strokes.js`.

## 7. Âm thanh
- **Giọng đã chốt (2026-12-07): Edge vi-VN-HoaiMyNeural.** Bố mẹ nghe thử, thấy giọng Piper đọc tiếng rời "chán", nên đổi giọng cho **cả app**.
- Đề xuất sau khi nghe thử (chờ bố mẹ chốt): bỏ hàng ma / ba, thay bằng 2 hàng:
  - **từ thật có hình**: voi · gà · cá · thỏ · sữa · vịt;
  - **be · bè · bé · bẻ · bẽ · bẹ**, như sách Tiếng Việt 1.
  Hàng "ma" có "mả" (mồ mả), không hợp với bé.
- Câu mới đọc cùng giọng Cú:
  - "Con chọn một dấu để học nhé!";
  - tên 6 ô;
  - 6 tiếng của bộ ví dụ;
  - 6 tiếng a, à, á, ả, ã, ạ;
  - "Chữ này không có dấu nhé!";
  - "Con tô dấu theo nét đứt nhé!";
  - tên 3 hình mới (đũa, ngỗng, gỗ).
- **Nghe thử trước khi chốt**: đã tạo sẵn cả bộ **ma** và bộ **ba** (cùng bộ **a**) bằng đúng giọng Cú. Bố mẹ nghe, chọn bộ rõ hơn, nhất là phân biệt **hỏi / ngã**.
- Nếu cả hai bộ đều không phân biệt rõ hỏi / ngã thì dùng **bản ghi âm đã kiểm duyệt** cho các tiếng đó (bố mẹ tự thu, hoặc giọng khác được bố mẹ duyệt), thay vì cố dùng TTS.

## 8. Dữ liệu lưu
- `tones.seen`: danh sách ID đã xem (gồm cả `ngang`), ghi ngay khi mở màn dấu. Dữ liệu cũ không có trường này thì coi là rỗng; ID lạ bị bỏ.
- `settings.tonesFor3`: bố mẹ bật thẻ cho bé 3 tuổi (mặc định `false`).

## 9. Kiểm tra
### Unit
- đủ 6 ô, đúng thứ tự ID; chỉ `ngang` có `traceable: false`;
- 5 dấu có nét hợp lệ, nằm trong khung; dấu nặng dưới dòng kẻ chân, 4 dấu kia trên chữ a (trên dòng giữa);
- nhận dấu của tiếng đúng: mèo → huyền, cá → sắc, thỏ → hỏi, sữa / mũ / đũa → ngã, vịt → nặng, voi → ngang;
- **không nhầm** dấu mũ / trăng / râu thành dấu thanh: "ô", "ă", "ơ" → ngang; "ấm" → sắc;
- mọi từ minh hoạ có đúng dấu ở tiếng đầu, không trùng từ trong một nhóm; mỗi dấu có ≥ 2 từ;
- đủ câu đọc và file tiếng cho mọi câu mới.

### UI
- bé 3 tuổi: mặc định không thấy thẻ; bật trong Góc bố mẹ thì thấy;
- bé 4 và 5 tuổi: thấy thẻ ngay sau Bảng chữ cái;
- bảng 6 ô; chạm ô thì mở dấu, Cú đọc tên;
- thanh ngang: không có phần tô, Cú nói "Chữ này không có dấu nhé!";
- 5 dấu còn lại: có Xem Cú tô, tô được (nét đứt → tô màu → khen), Xoá được;
- dấu nặng: chạm một lần vào chấm là xong;
- chạm 6 ô ma…: mỗi lần chỉ đọc một tiếng; chạm ô khác khi đang đọc thì tiếng cũ dừng;
- ✓ đã xem vẫn còn sau khi tải lại app;
- ◀ tắt ở thanh ngang, ▶ tắt ở dấu nặng;
- chạy được offline; điện thoại / iPad dọc / iPad ngang không tràn màn hình.

### Người kiểm tra
- Bố mẹ nghe bộ ma / ba / a, chọn bộ ví dụ.
- Bố mẹ / cô giáo xác nhận hướng viết dấu huyền, dấu sắc.
- Bố mẹ xem 3 hình mới.

## 10. Ngoài phạm vi (làm sau nếu bố mẹ muốn)
- Trò chơi có câu hỏi "Nghe tiếng, chọn dấu", tính bậc như các trò C1–C4.
- Dấu mũ / trăng / râu đã có ở Bảng chữ cái (chữ ă â ê ô ơ ư).

## 11. Cần bố mẹ chốt trước khi code
1. Đồng ý **bé 3 tuổi mặc định ẩn**, bố mẹ bật được trong Góc bố mẹ?
2. **Giữ ô thanh ngang** làm ô so sánh (có nghe, không tô)?
3. Hướng viết **dấu huyền** và **dấu sắc** theo mẫu nào?
4. Sau khi nghe thử: dùng bộ **ma** hay **ba**? Dấu hỏi và dấu ngã nghe có đủ rõ không?

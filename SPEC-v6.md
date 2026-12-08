# SPEC — Mốc V-6: Hình khối nâng cao · Cái cân · Cao – thấp · Tiếng Anh (v0.3 — ĐÃ DUYỆT 2026-12-08)

> Bố mẹ duyệt v0.2 (2026-12-08), chọn **làm tiếng Anh (V-6d) trước**, giọng tiếng Anh **Ana**. Thứ tự làm mới: V-6d → V-6a → V-6b → V-6c.

Bổ sung cho `SPEC.md`. Bố mẹ yêu cầu (2026-12-08):
1. **Hình khối** khó hơn: thêm sao, thang….
2. Bài **nặng – nhẹ trên cái cân**.
3. Bài **cao – thấp**.
4. Hướng dẫn bằng **tiếng Anh hoặc tiếng Việt**, đổi bằng **nút trên màn hình**.

v0.2 cập nhật theo góp ý duyệt spec:
- tuổi và bậc không bỏ qua bậc cơ bản;
- quy tắc vẽ hình thoi, hình thang, ngũ giác, lục giác;
- màu theo từng bậc;
- tranh ghép tách 2 mức đếm (1–3, rồi 1–5);
- chuẩn hoá `weight`, khối gỗ và quy tắc cái cân;
- quy tắc hình cho cao – thấp; bậc 4 tách đếm khối / sắp xếp; sai không xoá phần đúng;
- tiếng Anh: xử lý tiếng khi đổi giữa chừng, tên số ít / số nhiều, câu theo mẫu riêng, nút ẩn trong Góc bố mẹ, kiểm tra MP3 khớp nội dung câu, offline, không tải lại toàn bộ tiếng mỗi lần cập nhật.

**Nguyên tắc chung** (giữ như SPEC.md): 5 câu một lượt; sai không trừ điểm, Cú hướng dẫn lại; gợi ý dần theo lần thử; chơi offline; Cú đọc mọi câu hỏi.

**Cách hiểu "tuổi"** (như các trò hiện có): `3 tuổi: b1→b2` nghĩa là bé 3 tuổi **bắt đầu ở b1** và lên **tối đa b2**. Bé chỉ lên bậc khi làm tốt lượt trước (tự điều chỉnh như SPEC mục 2), không mở bậc chỉ vì tuổi.

---

## A. T6 Hình khối — nâng cấp (mốc V-6a)

### A.1 Vấn đề hiện tại
- Bé 3–4 tuổi chỉ gặp tròn, vuông, tam giác, chữ nhật. Sao, tim, bầu dục chỉ có ở b4, chỉ bé 5 tuổi lên tới.
- **Mỗi hình luôn một màu** (tròn luôn đỏ, vuông luôn xanh…), nên bé có thể **chọn theo màu** mà không nhận ra hình. Đây là lỗi thiết kế, cần sửa.

### A.2 Hình mới (tổng 12 hình)
Thêm 5 hình vẽ SVG phẳng (không phối cảnh 3D, không méo):

| Mã | Tên Cú đọc | Quy tắc vẽ |
|---|---|---|
| `trapezoid` | hình thang | thang cân: **hai đáy song song**, đáy dưới dài hơn rõ (khoảng 1,8 lần đáy trên). Không dùng hình bình hành |
| `rhombus` | hình thoi | 4 cạnh bằng nhau, **2 góc nhọn + 2 góc tù rõ** (đường chéo đứng dài khoảng 1,6 lần đường chéo ngang). **Không** vẽ hình vuông xoay 45° |
| `pentagon` | hình ngũ giác | ngũ giác **đều**, đứng trên một cạnh, dễ đếm 5 cạnh |
| `hexagon` | hình lục giác | lục giác **đều**, dễ đếm 6 cạnh |
| `semicircle` | nửa hình tròn | nửa tròn, cạnh thẳng nằm dưới |

12 hình: tròn, vuông, tam giác, chữ nhật, sao, tim, bầu dục, thang, thoi, ngũ giác, lục giác, nửa tròn.

### A.3 Màu không còn là gợi ý

| Bậc | Màu |
|---|---|
| b1 | màu cố định (bé 3 tuổi làm quen) |
| b2, b3 | màu ngẫu nhiên từ bảng màu tươi, **không trùng** trong một câu |
| b4, b5 | mọi hình trong câu **cùng một màu** |
| b6, b7 | mọi hình trong tranh cùng màu, hoặc màu ngẫu nhiên **không liên quan** đến loại hình |

- Từ b2: màu, độ to, độ nổi, vị trí của hình đúng **không khác** các hình còn lại (trừ khác biệt cố ý ở b5, áp dụng cho mọi hình).

### A.4 Bậc mới (7 bậc, trước đây 4)

| Bậc | Nội dung | Lựa chọn |
|---|---|---|
| b1 | tròn / vuông (giữ nguyên) | 2 thẻ |
| b2 | + tam giác, chữ nhật | 3 thẻ |
| b3 | tìm **đồ vật** có dạng hình (A.5) | 3 thẻ |
| b4 | + sao, tim, bầu dục | 4 thẻ |
| b5 | + thang, thoi, ngũ giác, lục giác, nửa tròn. Luôn có **đúng một cặp dễ nhầm** trong các cặp: vuông–thoi, chữ nhật–thang, tròn–bầu dục, ngũ giác–lục giác, tròn–nửa tròn. Hình có thể to nhỏ khác nhau (mọi thẻ); riêng tam giác có thể xoay | 4 thẻ |
| b6 | **Tranh ghép hình, đếm 1–3**: tranh vẽ bằng hình (ngôi nhà, tên lửa, con cá, ô tô, người tuyết, thuyền…). "Trong tranh có mấy hình tam giác?" | 3 số (1–3) |
| b7 | **Tranh ghép hình, đếm 1–5** | 4 số (1–5) |

- **Tuổi:** 3 tuổi: b1→b2 · 4 tuổi: b1→b4 · 5 tuổi: b2→b7.
- Vuông và chữ nhật **không xoay** (vuông xoay 45° trông như hình thoi).
- **Quy tắc tranh ghép (b6, b7):**
  - các hình **không chồng lên nhau**, có khe hở hoặc viền rõ;
  - hai hình đặt cạnh nhau **không tạo ra hình mới** (ví dụ hai tam giác ghép thành hình vuông);
  - mỗi tranh được vẽ tay sẵn, ghi rõ số hình từng loại; test đối chiếu số này với số hình thật trong SVG;
  - hình được hỏi có ít nhất 1 cái trong tranh.
- **Gợi ý b6, b7:** lần 2, các hình cần đếm **sáng lần lượt từng cái**, cách nhau khoảng 0,8 giây; Cú đếm theo "một… hai…". Không sáng tất cả cùng lúc. Lần 3: sáng lần lượt lại và để lại dấu số trên từng hình.

### A.5 Đồ vật có dạng hình (b3)
- Hình Fluent mới (đã kiểm tra có bản 3D): **đồng xu** (tròn), **cửa sổ** (vuông), **cờ tam giác** (tam giác), **cửa ra vào** (chữ nhật).
- Có sẵn trong kho: **diều** (thoi), **quả trứng** (bầu dục), **miếng dưa hấu** (nửa tròn), **ngôi sao** (sao).
- Chỉ dùng đồ vật có dạng hình **thật rõ**. Bố mẹ xem bảng ảnh trước khi phát hành.

---

## B. T8 Nặng – nhẹ: cái cân (mốc V-6b) — trò mới, tab Toán

### B.1 Cái cân
- Cân hai đĩa vẽ SVG: **hai đĩa cùng kích thước**, có trục và kim giữa.
- Bên **nặng hơn hạ xuống**; nặng bằng nhau thì **thanh cân nằm ngang**, kim đứng giữa.
- Nghiêng từ từ khoảng 0,8 giây, tiếng "cạch" nhẹ, không làm bé giật mình.
- Đồ trên đĩa **giữ nguyên kích thước** khi cân nghiêng, chỉ đi lên / xuống theo đĩa.
- Chiều nghiêng **chỉ tính từ dữ liệu** `weight` (B.2). Test bảo đảm không bao giờ nghiêng sai chiều.

### B.2 Dữ liệu trọng lượng
- `weight` là **mức nặng tương đối trong trò chơi (1–5)**, không phải kg. Mỗi đồ có ghi chú cách hiểu:

| Mức | Đồ vật | Cách hiểu |
|---|---|---|
| 5 | voi, hà mã, ô tô, bò, ngựa | con vật thật, **ô tô thật** (không phải đồ chơi) |
| 4 | dưa hấu, hòn đá, chó, bí ngô | dưa hấu nguyên quả; **hòn đá cỡ hai bàn tay** |
| 3 | quả táo, quyển sách, quả bóng rổ | sách dày; bóng rổ thật |
| 2 | chiếc lá… | |
| 1 | lông vũ, **bóng bay đã bơm khí**, con kiến, bươm bướm | |

- Chỉ khoảng 30 đồ có `weight`, được bố mẹ duyệt trong bảng. Đồ không có `weight` không được dùng.
- Hai đồ trong một câu chênh nhau **≥ 2 mức**.
- **Hình không tiết lộ đáp án:** ở b1, b2, hai đồ hiện **cùng cỡ** trên màn và vị trí trái / phải ngẫu nhiên. Riêng b3 cố ý để đồ to mà nhẹ.
- Hình mới cần tải: **cái cân** (icon trò), **hòn đá**, **lông vũ**.

### B.3 Bậc

| Bậc | Nội dung |
|---|---|
| b1 | 2 đồ chênh rất rõ (voi – kiến). "Cái nào **nặng hơn**?" Bé chạm một đồ → **cả hai lên cân**, cân nghiêng để bé tự thấy. Sai: "Con nhìn cân nhé, bên nào thấp xuống là bên nặng hơn" |
| b2 | **Đọc cân**: cân **nghiêng sẵn trước khi Cú hỏi**. Hai đĩa có **2 hộp quà giống hệt nhau** (cùng hình, cùng cỡ, chỉ khác màu; màu chọn ngẫu nhiên, không liên quan đến nặng nhẹ). "Hộp nào nặng hơn?" hoặc "Hộp nào **nhẹ hơn**?" |
| b3 | **To chưa chắc đã nặng**: bóng bay to – hòn đá nhỏ, lông vũ to – quả táo… Bé chọn → cân xác nhận → Cú chốt "Bóng bay to nhưng nhẹ lắm!" |
| b4 | **Cân bằng khối**: một đĩa có một đồ vật, đĩa kia có các **khối gỗ**, cân **thăng bằng**. "Quả táo nặng bằng mấy khối?" Bé chọn số |

- **Quy tắc khối gỗ (b4):**
  - các khối giống hệt nhau, **mỗi khối = 1 đơn vị**;
  - mỗi đồ dùng ở b4 có thêm trường `blocks` (1–6), chỉ cho khoảng 10 **đồ nhỏ trong nhà** (táo, cam, sách, gấu bông…), không dùng voi, ô tô;
  - số khối trên đĩa **đúng bằng** `blocks`, cân **luôn thăng bằng** chính xác;
  - khối xếp thành hàng rõ ràng, không chồng che nhau; bé chỉ cần đếm, không phải tính;
  - lựa chọn: 3 số gần đáp án (ví dụ 2, 3, 4).
- **Tuổi:** 3 tuổi: b1→b2 · 4 tuổi: b1→b3 · 5 tuổi: b1→b4.
- Ngoài phạm vi: so 3 đồ qua 2 lần cân (suy luận bắc cầu), vì quá trừu tượng.

---

## C. T9 Cao – thấp (mốc V-6c) — trò mới, tab Toán

### C.1 Vì sao tách bài riêng
T5 chỉ có cao / thấp bằng chồng sách, ở b3. Bài mới có nhiều kiểu hơn và có cho bé 3 tuổi. T5 giữ nguyên.

### C.2 Quy tắc hình
- Mọi đồ vật **đứng trên cùng một đường đất** (vạch ngang rõ).
- **Không** dùng phối cảnh gần – xa; **không** để đồ nghiêng, đổ hay đứng trên bề mặt khác nhau.
- **Không kéo giãn** hình theo chiều dọc. Cao / thấp thể hiện bằng:
  - **tháp khối** xếp chồng;
  - **cây** vẽ SVG (thân dài ngắn khác nhau);
  - đồ vật / con vật theo **chiều cao thật tương đối**, cùng một tỉ lệ trong cả câu.
- **Đỉnh luôn nhìn thấy rõ**, không bị cắt khỏi màn (khung tự thu nhỏ cả câu cho vừa).
- Đúng với thực tế: hươu cao cổ cao hơn voi; người lớn cao hơn trẻ nhỏ; cây cau cao hơn bụi cây.
- Chênh lệch ≥ **30%**, tính trên chiều cao **hiển thị**: `(cao − thấp) / cao ≥ 0,3` cho mọi cặp lựa chọn trong câu.

### C.3 Bậc

| Bậc | Nội dung |
|---|---|
| b1 | 2 tháp khối hoặc 2 cây. "Cái nào **cao hơn**?" / "Cái nào **thấp hơn**?" |
| b2 | 3 thứ: "cao nhất" / "thấp nhất" (tháp; cây; người lớn – bạn nhỏ – em bé) |
| b3 | **Cao khác to**: hươu cao cổ – voi, cây cau – bụi cây… "Con nào cao hơn?" |
| b4 | Hai dạng, **mỗi câu một dạng**, không trộn:<br>• **Đếm khối**: "Tháp này cao mấy khối?" (1–6)<br>• **Sắp xếp**: "Con chạm lần lượt từ thấp đến cao" (3 thứ) |

- **Tuổi:** 3 tuổi: b1→b2 · 4 tuổi: b1→b3 · 5 tuổi: b1→b4.
- **Gợi ý:**
  - lần 2: kẻ vạch gạch ngang ở đỉnh cái cao nhất / thấp nhất;
  - bài sắp xếp: lần 2 đánh dấu cái **thấp nhất** trước, bé làm tiếp.
- **Sắp xếp: chạm sai không xoá các bước đúng trước đó.** Cái chạm sai lắc nhẹ, Cú gợi ý cái tiếp theo, bé chọn lại.

---

## D. Tiếng Anh / tiếng Việt (mốc V-6d)

### D.1 Nút đổi tiếng
- Nút **`VI | EN`** ở thanh trên cùng, **mọi màn**, vùng chạm ≥ 48 × 48 px. Tiếng đang chọn được tô nổi.
- Đổi tiếng **không** reset câu hỏi, lượt 5 câu hay tiến độ. Chữ trên màn đổi ngay.
- **Xử lý tiếng nói khi đổi:**
  1. Luôn **dừng ngay** tiếng đang phát; không bao giờ phát hai giọng cùng lúc.
  2. Đang đọc **câu hỏi**, hoặc đang chờ bé trả lời → Cú đọc lại câu hỏi hiện tại bằng tiếng mới.
  3. Đang **khen / động viên** sau khi bé trả lời → chỉ dừng tiếng và đổi chữ trong bong bóng, **không** đọc lại; câu tiếp theo đọc bằng tiếng mới.
  4. Đang ở màn không có câu hỏi (trang chủ, album…) → đổi chữ, đọc lời chào ngắn bằng tiếng mới.
  5. Bấm đổi liên tục nhiều lần: chỉ lần cuối có hiệu lực (chờ khoảng 300 ms rồi mới đọc).
- Lựa chọn được lưu (`settings.lang`, mặc định `vi`).
- Góc bố mẹ:
  - chọn tiếng;
  - công tắc **"Hiển thị nút đổi tiếng cho bé"** (mặc định **bật**). Tắt thì bé không thấy nút, bố mẹ vẫn đổi được trong Góc bố mẹ.

### D.2 Phạm vi
- **Toán, Tư duy, trang chủ, Album, nhắc nghỉ, Góc bố mẹ**: có bản tiếng Anh đầy đủ (chữ + giọng).
- **Tab Chữ** (chữ cái, Bảng chữ cái, dấu thanh): **giữ tiếng Việt**, vì đây là bài học tiếng Việt. Khi chọn EN, thẻ tab vẫn ghi "Chữ", thêm một dòng nhỏ "Vietnamese letters".
- Bản tiếng Anh **không được làm thay đổi** nội dung tiếng Việt. Toàn bộ test tiếng Việt cũ phải đạt.

### D.3 Câu và tên đồ vật
- `app/js/lines.en.js` có **cùng mã câu** với `lines.js`.
- Mỗi đồ vật có `name` (Việt) + `en` (số ít) + `enPlural` (số nhiều), ví dụ apple / apples, mouse / mice, sheep / sheep, ball / balls.
- **Câu ghép theo mẫu riêng của từng tiếng**, không dịch từng mảnh:
  - VI: "Con cho" + "bốn" + "quả táo" + "vào giỏ nhé!"
  - EN: mẫu `Put {n} {plural} in the basket!` → "Put four apples in the basket!"; n = 1 dùng số ít ("Put one apple…").
  - Mảnh ghép tiếng Anh là MP3 riêng (số, tên số ít, tên số nhiều).
- Số đếm 0–20 bằng tiếng Anh, có MP3 (Cú đếm khi bé chơi).
- Câu ngắn, tự nhiên, đúng mức 3–5 tuổi:

| Tiếng Việt | Tiếng Anh |
|---|---|
| Cái nào to hơn? | Which one is bigger? |
| Cái nào nặng hơn? | Which one is heavier? |
| Cái nào nhẹ hơn? | Which one is lighter? |
| Cái nào cao hơn? | Which one is taller? |
| Cái nào thấp nhất? | Which one is the shortest? |
| Có mấy hình tam giác? | How many triangles can you see? |
| Giỏi quá! | Great job! |

### D.4 Giọng tiếng Anh
- Giọng Edge, cùng kiểu giọng Việt (HoaiMy). **File nghe thử đã tạo**, cùng một nội dung cho cả hai giọng: **Ana** (en-US-AnaNeural, giọng bé gái) và **Jenny** (en-US-JennyNeural, giọng cô giáo). Bố mẹ nghe rồi chọn; góp ý nghiêng về Ana.
- Tiêu chí: phát âm rõ, đọc chậm, dễ nghe, không cao hoặc chói.

### D.5 MP3, offline, cập nhật
- MP3 **tạo sẵn**, nằm trong app. Khi bé chơi **không gọi dịch vụ online** nào.
- Có mạng hay không đều chơi đủ tiếng Anh.
- File MP3 hỏng hoặc thiếu:
  - dùng giọng có sẵn của máy (đúng tiếng) nếu có;
  - nếu không, bỏ qua tiếng sau tối đa 3 giây; màn chơi **không bao giờ bị treo**.
- **Kiểm tra MP3 khớp nội dung câu:** mỗi MP3 ghi kèm mã băm của câu chữ đã dùng để tạo nó (file `.audio-cache.json` đã có cơ chế này). Test so mã băm với câu hiện tại, **cho cả hai tiếng**. Sửa câu mà quên tạo lại tiếng thì test báo lỗi.
- **Không tải lại toàn bộ tiếng mỗi lần cập nhật:**
  - hiện tại mỗi bản mới tải lại toàn bộ hình và tiếng;
  - V-6d tách thành 2 kho: **code** (tải lại theo phiên bản) và **hình + tiếng** (theo tên file có mã băm nội dung, chỉ tải file mới hoặc đã đổi).
- Đo và ghi vào báo cáo:
  - tổng dung lượng tiếng (ước tính khoảng 2 MB tiếng Việt + 3 MB tiếng Anh);
  - thời gian tải lần đầu trên iPad.

---

## E. Kiểm tra
Mỗi bộ sinh câu hỏi được chạy **nhiều lần ngẫu nhiên** (≥ 200 seed mỗi bậc) để chắc không vi phạm quy tắc.

### E.1 T6 Hình khối
- đủ 12 hình; hình thoi không phải vuông xoay (2 đường chéo khác nhau); hình thang có 2 đáy song song, đáy dưới dài hơn;
- b2, b3: không trùng màu; b4, b5: cùng màu;
- b5: có **đúng một** cặp dễ nhầm theo danh sách;
- b6 / b7: số hình mỗi tranh khớp SVG; đáp án trong 1–3 / 1–5; không hình nào chồng nhau;
- gợi ý b6 / b7: chỉ sáng **lần lượt** các hình được hỏi.

### E.2 T8 Cái cân
- cân nghiêng đúng phía `weight` lớn hơn; bằng nhau thì nằm ngang;
- không câu nào chênh < 2 mức;
- b1, b2: hai đồ hiện cùng cỡ; b2 hai hộp chỉ khác màu;
- b3: luôn có cặp "to mà nhẹ";
- b4: số khối = `blocks`, cân thăng bằng.

### E.3 T9 Cao – thấp
- cùng đường đất; không kéo méo (tỉ lệ ảnh giữ nguyên); không cắt mất đỉnh;
- chênh ≥ 30%;
- b4: mỗi câu đúng một dạng; thứ tự thấp → cao đúng cả dữ liệu lẫn hình;
- chạm sai khi sắp xếp: các bước đúng vẫn giữ.

### E.4 Tiếng Anh
| Kiểm tra | Mong đợi |
|---|---|
| `lines.js` ↔ `lines.en.js` | cùng bộ mã câu |
| MP3 VI / EN | đủ file, mã băm khớp câu chữ hiện tại |
| đồ vật | có `en` + `enPlural` |
| câu ghép | đúng số ít / số nhiều ("one apple", "four apples") |
| đổi VI → EN giữa câu hỏi | không mất câu, Cú đọc lại bằng tiếng Anh |
| đổi khi đang khen | dừng tiếng, không đọc lại câu hỏi |
| đổi liên tục nhiều lần | không phát chồng giọng |
| tải lại app | nhớ tiếng đã chọn |
| offline | mọi câu có tiếng |
| tab Chữ | vẫn tiếng Việt |
| tắt nút trong Góc bố mẹ | bé không thấy nút, bố mẹ vẫn đổi được |
| cập nhật bản mới | chỉ tải file hình / tiếng đã đổi |

Trước mỗi lần đẩy lên web: chạy **toàn bộ** test cũ (hồi quy).

## F. Thứ tự làm
Thứ tự đã đổi theo bố mẹ (làm tiếng Anh trước):
1. **V-6d** Tiếng Anh ✅ (1.4.0)
2. **V-6a** Hình khối nâng cấp ✅ (1.5.0) — kiểm tra hình bằng `node scripts/shape-sheet.mjs`; trong tranh, hình lấp đầy hộp nên tỉ lệ hộp quyết định hình (test kiểm tra).
3. **V-6b** Cái cân ✅ (1.6.0) — bảng nặng – nhẹ và khối gỗ bố mẹ duyệt 2026-12-08 (WEIGHT, BLOCKS trong app/js/games/t8.js).
4. **V-6c** Cao – thấp ✅ (1.7.0) — so người bằng 3 hình **người đứng cả thân** (Fluent: Man / Woman / Person standing) cao khác nhau, vì hình người lớn / bạn nhỏ / em bé trong kho chỉ là khuôn mặt (không so được chiều cao); câu hỏi "Bạn nào cao nhất?".

Mỗi mốc một commit và một phiên bản riêng: code → test (cả hồi quy) → đẩy lên web → báo bố mẹ.

## G. Đã chốt theo góp ý · còn chờ bố mẹ
**Đã chốt:**
- tuổi và bậc như trên;
- b6 / b7 đếm 1–3 rồi 1–5;
- giữ b4 cân bằng khối;
- tab Chữ giữ tiếng Việt;
- có công tắc ẩn nút đổi tiếng (mặc định bật).

**Còn chờ bố mẹ:**
1. Duyệt spec v0.2 để bắt đầu code V-6a.
2. Nghe 2 file giọng tiếng Anh, chọn **Ana** hay **Jenny** (chỉ cần trước V-6d).
3. Duyệt bảng `weight` (B.2) khi tôi gửi danh sách đầy đủ ở V-6b.

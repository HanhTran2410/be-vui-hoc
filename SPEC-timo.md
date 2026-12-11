# SPEC — Mốc O: Toán tư duy kiểu TIMO (v0.2 — ĐÃ DUYỆT 2026-12-10)

Bổ sung cho `SPEC.md`. Bố mẹ yêu cầu (2026-12-10): thêm các bài **theo hướng toán TIMO**, tham khảo octokidsmath.com.

**v0.2 sửa theo review v0.1:**

| Trò / phần | Thay đổi |
|---|---|
| O1 | luôn 5 toa; mỗi bậc **một** quy luật; vị trí ô "?" có quy định |
| O2 | tách **phép đúng** (b4) và **toán lời** (b5); cách vẽ phần chưa biết |
| O3 | quy định **tập số**; mỗi lượt một dạng; phản hồi khi chọn nhiều số |
| O4 | **dữ liệu toạ độ + thuật toán đếm**; bảng hình mẫu kèm đáp án; tách đếm cạnh (b4) và khối (b5); **duyệt hình trước khi làm trò** |
| O5 | tách cân lệch (bắc cầu) và cân thăng bằng (thay thế); dùng **khối hình trung tính** |
| O6 | tách **thứ tự** và **thời gian**; luôn có mũi tên hướng đếm |
| O7 | sửa đáp án ví dụ (= 3); quy tắc kéo thả; có màn mẫu |
| O8 | hiện **đủ mọi tổ hợp**; chủ đề thay thế |
| O9 | tỉ lệ 5 mảng, trường `category`, điều kiện mở, thẻ đáp án to có hình |
| Chung | mở bậc theo năng lực; nhóm trò trong tab; bảng kiểm tra (QA) đầy đủ, có âm thanh |

## 0. Tìm hiểu (tóm tắt)

**TIMO** (Thailand International Mathematical Olympiad) có **khối Mầm non** (khoảng 5 tuổi):
- 25 câu, trắc nghiệm A–B–C–D (vòng quốc gia có câu điền đáp án);
- song ngữ Việt – Anh;
- 5 mảng:

| Mảng | Đề mầm non hỏi gì (ví dụ thật, đã đọc 2 đề 2020–2021) |
|---|---|
| **Tư duy logic** | quy luật hình; "hôm nay thứ Hai, hôm qua thứ mấy?"; **2 cái cân → vật nào nhẹ nhất**; "1 hộp bánh như hình trái, hình phải có mấy hộp?" |
| **Số học / đại số** | dãy 1, 2, 3, 4, ?, 0, 2, 4, 6, ?; 5+5, 9−4, 4−3+2; "tìm A biết …"; "phép tính nào đúng?"; toán lời ("Harry có 6 bánh, nhiều hơn Diane 4 cái…", "chia 6 cam thành 2 phần bằng nhau", "cho bao nhiêu để bằng nhau?") |
| **Lý thuyết số** | số lớn nhất có 1 chữ số; "có bao nhiêu số có một chữ số trong 20, 4, 19, 9…"; số lớn thứ hai; chẵn – lẻ |
| **Hình học** | đếm tam giác / chữ nhật / đoạn thẳng **trong hình ghép**; đếm cạnh đa giác; đếm hình lập phương |
| **Tổ hợp** | số nhỏ nhất có 2 chữ số tạo từ 1, 2, 3 (không lặp); đổi tiền |

**OctoKids:** luyện đề theo 5 mảng, 10 / 20 câu ngẫu nhiên, thử thách hằng ngày, làm lại câu sai. Bé phải tự đọc.

**Hướng của Bé Vui Học:**
- Giữ **nội dung tư duy** TIMO và **cách chơi** của app:
  - Cú đọc mọi câu;
  - hình động, chạm hoặc kéo;
  - gợi ý dần;
  - 5 câu một lượt;
  - không tính giờ.
- **Không chép câu đề thật.** App tự sinh câu cùng dạng.
- Ưu tiên **câu đúng, chỉ một cách hiểu** hơn số lượng câu.

**Đã có trong app, không làm lại:** quy luật hình (L2), đếm hình trong tranh (T6 b6–b7), so nặng nhẹ 1 cân (T8).

---

## A. Tab "🏅 Thử thách" và mở bậc

**Tab:**
- Tab thứ 4: 🔢 Toán · 🧩 Tư duy · 🔤 Chữ · **🏅 Thử thách**.
- **Không** dùng chữ "TIMO" / "Olympic" trên giao diện bé. Chỉ ghi "các dạng toán tư duy kiểu TIMO" trong Góc bố mẹ.
- **Tuổi:**
  - bé 3 tuổi ẩn tab;
  - bé 4–5 tuổi thấy tab;
  - Góc bố mẹ có công tắc **"Hiện tab Thử thách"**, bật / tắt cho mọi tuổi. Bé 3 tuổi chỉ thấy tab khi bố mẹ bật.
- **Trong tab, thẻ chia 3 nhóm có tiêu đề + icon**, để bé không bị ngợp:
  - 🔢 **Số và phép tính:** O1, O2, O3;
  - 🔺 **Hình và suy luận:** O4, O5, O6;
  - 🍰 **Chia và tìm cách:** O7, O8, O9.
- Có tiếng Anh (VI|EN). Câu mới có MP3 HoaiMy + Ana. Chạy được offline.

**Bậc theo năng lực:**
- **Mọi tuổi bắt đầu ở b1.**
- Lên bậc theo kết quả lượt (SPEC mục 2): lượt tốt thì lên, chật vật thì xuống.
- Cột tuổi trong bảng dưới là **bậc cao nhất** được lên.
- Góc bố mẹ có tuỳ chọn **"Mở mọi bậc Thử thách"**. Khi bật:
  - bỏ giới hạn tuổi;
  - mỗi trò hiện nút chọn bậc nhỏ ở góc màn chơi.

| Mã | Trò | Mảng TIMO | 4t (tối đa) | 5t (tối đa) |
|---|---|---|---|---|
| O1 | **Dãy số bí ẩn** | Số học | b2 | b4 |
| O2 | **Ô số bí ẩn** | Số học / đại số | b2 | b5 |
| O3 | **Số nào đây?** | Lý thuyết số | b2 | b4 |
| O4 | **Đếm hình ẩn** | Hình học | b2 | b5 |
| O5 | **Hai cái cân** | Tư duy logic | b1 | b3 |
| O6 | **Thứ mấy?** | Tư duy logic | b2 | b3 |
| O7 | **Chia đều** | Số học | b1 | b3 |
| O8 | **Có mấy cách?** | Tổ hợp | ẩn | b3 |
| O9 | **Đề luyện** | trộn | ẩn | mở khi đủ điều kiện (mục H) |

**Quy tắc chung khi sinh câu:**
- Đáp án và mọi số xuất hiện đều **trong phạm vi của bậc**.
- **Đúng một** đáp án đúng.
- Thẻ nhiễu **không trùng nhau và không trùng đáp án**.
- **Một lượt 5 câu chỉ một dạng câu hỏi** (không trộn dạng trong lượt).

---

## B. O1 Dãy số bí ẩn

- **Luôn 5 toa tàu**, mỗi toa một số, đúng một toa "?".
- Bé chọn 1 trong 3 (b1–b2) hoặc 4 (b3–b4) **thẻ số**.

| Bậc | Quy luật (một loại duy nhất) | Phạm vi | Vị trí "?" |
|---|---|---|---|
| b1 | tăng 1 (3, 4, 5, 6, ?) | 1–10 | toa 5 |
| b2 | giảm 1 (9, 8, 7, 6, ?) | 1–10 | toa 5, hoặc toa 3 (đúng giữa) |
| b3 | tăng 2: số chẵn (0, 2, 4, …) **hoặc** số lẻ (1, 3, 5, …) | 0–20 | toa 2–5 |
| b4 | tăng 5 (5, 10, 15, …) **hoặc** tăng 10 (10, 20, 30, …); số đầu là bội của bước | 0–50 | toa 2–5 |

- Chưa có bước 3, chưa có "giảm" ngoài b2.
- "?" không đặt ở toa 1: luôn có ít nhất 2 toa liền nhau trước "?" để bé thấy bước.

**Thẻ nhiễu theo bậc:**
- b1–b2: đáp án ± 1 (rõ ràng sai).
- b3: đáp án ± 1 (sai bước) và ± 2 (lệch một toa).
- b4: đáp án ± 1 và ± bước.

**Gợi ý:**
- Sai lần 2: giữa các toa hiện **mũi tên ghi bước** ("+1", "−1", "+2", "+5", "+10"). Cú: "Mỗi toa thêm 5".
- Sai lần 3:
  - b1–b3: mỗi toa hiện **hàng chấm** đúng số đó (≤ 20, 2 hàng 10);
  - b4: mỗi toa hiện **bó que** (bó 10 que và que lẻ 5).
  - Ở toa "?", hàng chấm hoặc bó que hiện dần.

## C. O2 Ô số bí ẩn

| Bậc | Dạng | Cách vẽ |
|---|---|---|
| b1 | cộng, phạm vi 5: 2 + 1 = ? | dưới mỗi số có hình đồ vật đúng số lượng |
| b2 | cộng **hoặc** trừ (mỗi lượt một phép), phạm vi 10 | cộng: 2 nhóm hình; trừ: hình bị gạch, bay đi |
| b3 | **tìm số chưa biết**: 3 + ? = 7 (về sau ? − 2 = 4) | xem dưới bảng |
| b4 | **"Phép tính nào đúng?"**: 3 thẻ phép tính, đúng 1 thẻ, phạm vi 10, kiểu 4 − 3 + 2 = 3 | Cú đọc từng thẻ khi bé chạm |
| b5 (5t) | **toán lời một bước**, phạm vi 10, có tranh | theo mẫu câu cố định, bên dưới |

**Cách vẽ ở b3** (không dùng hình mờ):
- Một **khay có viền** chứa đủ tổng, ví dụ 7 ô.
- **3 ô** đã có táo thật (phần đã biết).
- **4 ô còn lại** là ô trống viền nét đứt, có dấu "?" (phần cần tìm).
- Cú: "Có 3 quả rồi, cần đủ 7 quả. Còn thiếu mấy quả?"

**Mẫu câu toán lời b5** (chỉ dùng các mẫu này, đã thử đọc không có hai cách hiểu):
1. *Thêm:* "Thỏ có 3 cà rốt. Mẹ cho thêm 2 cà rốt. Thỏ có tất cả mấy cà rốt?"
2. *Bớt:* "Sóc có 7 hạt dẻ. Sóc ăn 3 hạt. Sóc còn mấy hạt?"
3. *Nhiều hơn:* "Thỏ có 6 cà rốt. Thỏ có **nhiều hơn** Sóc 4 cà rốt. Sóc có mấy cà rốt?"
   - Tranh vẽ 2 hàng **đối diện từng cái** như T3.
   - Hàng của Sóc che bằng tấm vải "?".
   - Sau câu hỏi, Cú **nói lại bằng hình**: "Thỏ nhiều hơn 4 cái, nghĩa là bỏ 4 cái của Thỏ ra thì bằng Sóc". 4 cà rốt cuối hàng Thỏ sáng lên.

**Gợi ý:**
- Sai lần 2: hình đồ vật hiện đủ để đếm (b3: ô "?" hiện chấm mờ để đếm).
- Sai lần 3: Cú làm mẫu từng bước, đồ vật chạy vào hoặc ra như T7.

## D. O3 Số nào đây?

Một hàng **thẻ số**. Tập số sinh theo bậc, **không có số trùng**.

| Bậc | Dạng câu (mỗi lượt một dạng) | Tập số |
|---|---|---|
| b1 | "Số nào **lớn nhất**?" / "**bé nhất**?" | 3–4 thẻ trong 0–10 |
| b2 | (a) lớn / bé nhất, 4 thẻ trong 0–20 · (b) "**Chạm vào các số có một chữ số**" | (b): 5–6 thẻ trong 0–20, có 2–4 số một chữ số và ít nhất 2 số hai chữ số |
| b3 | (a) "Số **lớn thứ hai**?" · (b) **chẵn / lẻ**: "Chạm vào số chẵn" (1 số chẵn giữa 3 số lẻ, hoặc ngược lại) | (a): 4–5 thẻ trong 0–20 · (b): 1–10 |
| b4 | (a) khái niệm: "**Số lớn nhất có một chữ số**?" / "**Số bé nhất có hai chữ số**?" · (b) **xếp 3–5 thẻ từ bé đến lớn** | (a): thẻ cố định 1, 9, 10, 11 (thứ tự ngẫu nhiên) · (b): 0–20 |

**Phản hồi cho câu chọn nhiều số** (b2b):
- Chạm thẻ thì thẻ sáng, chạm lại thì bỏ chọn. Bấm **✔ Xong** khi xong.
- Chọn nhầm số hai chữ số: thẻ đó **lắc**. Cú: "Số 19 có hai chữ số: số 1 và số 9". Thẻ tự bỏ chọn.
- Còn thiếu: Cú: "Còn số có một chữ số nữa đó!". Lần sai thứ 2, các thẻ còn thiếu **nhấp nháy viền**.
- Tính là một lần thử mỗi khi bấm ✔ sai.

**Xếp thứ tự** (b4b):
- Chạm lần lượt từ bé đến lớn, giống L6.
- Thẻ đúng bay vào ô 1, 2, 3…; thẻ sai lắc, không làm mất phần đúng.

**Chẵn – lẻ:**
- Cú đọc: "Số chẵn là chia đôi vừa đủ!"
- Gợi ý: thẻ bung thành chấm **xếp đôi**. Số lẻ thừa một chấm đứng một mình.

**Gợi ý chung:**
- Sai lần 2: thẻ **xếp lên tia số** 0 → 20.
- Sai lần 3: thẻ đúng nhấp nháy.

## E. O4 Đếm hình ẩn

### E.1 Dữ liệu và thuật toán (bắt buộc)

**Dữ liệu:** mỗi hình là:
- `points`: toạ độ đỉnh và giao điểm, có tên;
- `segments`: các đoạn thẳng đã vẽ, mỗi đoạn có điểm đầu và điểm cuối.

App vẽ **chỉ từ dữ liệu này**.

**Thuật toán** (`countFigures`, chạy trong test, **không** dùng số ghi tay):
1. Gộp các đoạn thẳng thẳng hàng nối nhau thành **đường**. Hai điểm "nối được" khi cả đoạn giữa chúng nằm trọn trên các đoạn đã vẽ.
2. **Tam giác:** bộ 3 điểm không thẳng hàng, từng cặp nối được.
3. **Hình chữ nhật:** bộ 4 điểm tạo hình chữ nhật có cạnh song song trục, 4 cạnh nối được.
4. Tam giác **nhỏ** là tam giác không chứa điểm nào hay đoạn nào khác bên trong.

**Quy tắc:**
- Câu hỏi luôn là "**tất cả** bao nhiêu hình tam giác / hình chữ nhật" (gồm cả hình to). Không hỏi "nhỏ" để tránh hai cách hiểu.
- Hình vuông **được tính** là hình chữ nhật. Ở bậc hỏi chữ nhật, không dùng hình có ô vuông, để bé không băn khoăn.
- Không hỏi hình bị che.
- Mỗi hình mẫu có test riêng: thuật toán ra **đúng** số trong bảng E.2. Lệch thì test fail.

### E.2 Bảng hình mẫu (bản đầu, số đã đếm tay, sẽ được thuật toán kiểm lại)

| Mã | Hình | Hỏi | Đáp án |
|---|---|---|---|
| F1 | tam giác + 1 đoạn từ đỉnh xuống giữa đáy | tam giác | 3 (2 nhỏ + 1 to) |
| F2 | tam giác + 2 đoạn từ đỉnh xuống đáy | tam giác | 6 (đáy có 4 điểm → chọn 2 = 6) |
| F3 | hình chữ nhật chia đôi bằng 1 đoạn dọc | chữ nhật | 3 |
| F4 | hình chữ nhật chia 3 dải dọc | chữ nhật | 6 (3 + 2 + 1) |
| F5 | hình vuông + 1 đường chéo | tam giác | 2 |
| F6 | hình vuông + 2 đường chéo | tam giác | 8 (4 nhỏ quanh tâm + 4 to nửa hình vuông) |
| F7 | ngôi nhà: hình vuông + mái tam giác | tam giác | 1 |
| F8 | ngôi nhà có cửa sổ chia 4 ô (2 × 2) | chữ nhật | không dùng (có ô vuông, đáp án 9 quá lớn) |

**Trước khi làm trò** (mốc O-2a):
- Xuất **tờ duyệt hình** `scripts/figure-sheet.mjs` (như tờ hình T6): 8–10 hình vẽ thật, kèm số thuật toán đếm và danh sách từng hình được đếm.
- Bố mẹ duyệt hình và đáp án xong mới làm màn chơi.

### E.3 Bậc

| Bậc | Nội dung | Đáp án |
|---|---|---|
| b1 | hình **rời nhau**, xen hình khác loại (đếm tam giác giữa tròn, vuông) | 2–5 |
| b2 | ghép đơn giản: F1, F3, F5, F7 | 1–3 |
| b3 | nhiều đường chia: F2, F4, F6 | 6–8 |
| b4 | **đếm cạnh** một đa giác (4–8 cạnh, không đều cũng được, mỗi cạnh một màu khi gợi ý) | 4–8 |
| b5 (5t) | **đếm khối lập phương** xếp chồng, mọi khối đều thấy (3–6 khối, không có khối khuất) | 3–6 |

**Gợi ý:**
- Sai lần 2: Cú **tô sáng LẦN LƯỢT từng hình**, nhỏ trước rồi to: "một… hai… và hình to bao ngoài là ba!". Hình đã đếm để lại viền màu.
- Sai lần 3: số ghi vào từng cạnh, từng khối, từng hình rời. Hình ghép: hiện hàng hình nhỏ bên dưới, mỗi hình nhỏ tô một hình được đếm, có số thứ tự (ghi số ở tâm hình dễ chồng nhau — chỉnh khi làm O-2).

## F. O5 Hai cái cân

**Đồ trên cân là khối hình màu trung tính** (khối tròn đỏ, khối vuông xanh, khối tam giác vàng, khối sao tím). Không dùng trái cây hay con vật thật, để bé **phải suy luận** chứ không đoán theo hiểu biết, và không mâu thuẫn với T8.

### b1 — cân lệch, so sánh bắc cầu
- 2 cân **lệch rõ** (đĩa nặng chìm xuống, như T8):
  - cân 1: ● nặng hơn ■;
  - cân 2: ■ nặng hơn ▲.
- Hỏi: "Khối nào **nhẹ nhất**?" hoặc "**nặng nhất**?". Chọn 1 trong 3 khối.
- Mỗi khối xuất hiện đúng như đề, chỉ một thứ tự khớp.
- Gợi ý (chỉnh khi làm O-3): sai lần 2, Cú **đọc từng cân** (cân đang đọc sáng lên): "Khối sao nặng hơn khối tam giác." Sai lần 3, 3 khối **xếp hàng theo thứ tự** từ nặng đến nhẹ, có mũi tên "nặng hơn" nối từng cặp.

### b2 — cân thăng bằng, gấp lên
- 1 cân **thăng bằng**, hai đĩa **ngang nhau tuyệt đối**: 1 ● = 3 ■ (tỉ lệ 2–3).
- Hỏi: "**2 ●** bằng mấy ■?" (đáp án ≤ 8). Cân thứ hai là **cân hỏi**: m ● trên đĩa trái, đĩa phải là ô "?", vẽ thăng bằng (câu hỏi là "bằng mấy"). Gợi ý thay từng ● trên cân hỏi bằng k ■.

### b3 — 2 cân thăng bằng, thay thế
- 1 ● = 2 ▲ và 1 ▲ = 2 ■.
- Hỏi: "1 ● bằng mấy ■?" Đáp án = tích ≤ 8; dùng tỉ lệ 2 × 2 hoặc 2 × 3.

**Gợi ý b2–b3: thay từng bước**
- Sai lần 2:
  - Cú lấy **từng** ▲ trên cân 1 ra.
  - Thay mỗi ▲ bằng 2 ■ bay từ cân 2 sang ("một ▲ đổi thành hai ■").
  - Cân vẫn **thăng bằng** sau mỗi lần thay.
- Sai lần 3: đếm số ■ trên đĩa: "một, hai, ba, bốn".

**Quy tắc vẽ:**
- Cân thăng bằng: hai đĩa cùng độ cao, đòn ngang.
- Cân lệch: góc như T8.
- Không bao giờ vẽ cân lệch cho quan hệ "bằng".

## G. O6 Thứ mấy? · O7 Chia đều · O8 Có mấy cách?

### O6 Thứ mấy?
Hai phần tách riêng, không trộn trong một lượt.

**Thứ tự (b1–b2):**
- 5 bạn xếp hàng chạy về **cờ đích** bên phải.
- Có **mũi tên to** chỉ hướng đếm, bắt đầu từ bạn **gần cờ nhất** (về nhất).
- b1:
  - "Bạn thỏ về **thứ mấy**?" Chọn trong 5 thẻ "thứ nhất … thứ năm"; Cú đọc thẻ khi chạm; trên thẻ có số 1–5.
  - "Bạn nào về **thứ ba**?" Chạm vào bạn đó.
- b2:
  - "Bạn nào đứng **ngay trước** / **ngay sau** bạn mèo?"
  - Hàng người xếp ở bến xe buýt, mũi tên chỉ hướng xe tới: "**trước**" là phía mũi tên.
  - Cú nói rõ: "Đếm theo mũi tên nhé".
- **Gợi ý:** sai lần 2, Cú đếm lần lượt theo mũi tên và bạn nào được đếm thì có số trên đầu.

**Thời gian (b3):**
- **Lịch tuần cố định** 7 ô, từ **Thứ Hai đến Chủ Nhật**, xếp trái sang phải.
- Ô "**hôm nay**" có mặt trời và viền sáng.
- Hỏi: "Hôm nay là thứ Tư. **Hôm qua** là thứ mấy?" / "**Ngày mai**?"
- Bé chạm ô lịch; Cú đọc tên ô khi chạm.
- Điện thoại dọc: lịch xếp **dọc** (Thứ Hai trên cùng) để mỗi ô đủ to; mũi tên thành "↑ hôm qua" / "↓ ngày mai". Lời Cú không nói "bên trái / phải".
- **Gợi ý:** mũi tên "hôm qua ←" và "→ ngày mai" quanh ô hôm nay.
- Câu hỏi không hỏi qua cuối tuần (Chủ Nhật → Thứ Hai) ở lượt đầu. Từ lượt 2 trở đi mới có.

### O7 Chia đều

**Thao tác kéo thả:**
- Mỗi đồ vật **chỉ ở một chỗ**: khay chung **hoặc** một đĩa.
- Thả ra ngoài đĩa thì đồ vật **về khay**.
- Chạm đồ vật trên đĩa để đưa về khay.
- Nút **✔ Xong** chỉ sáng khi khay đã hết.
- Ngoài kéo thả, bé có thể **chạm quả trong khay rồi chạm đĩa** (thêm khi làm O-4, cho bé chưa kéo được). b3: chạm một viên của Gấu là chuyển sang Thỏ; viên đã cho có viền tím, chạm lại thì về Gấu.

| Bậc | Nội dung |
|---|---|
| b1 | 4 / 6 / 8 quả, **2 đĩa** cho 2 bạn |
| b2 | 3 bạn, 6 / 9 / 12 quả (phạm vi 12) |
| b3 | **cho để bằng nhau**: "Gấu có 8 kẹo, Thỏ có 2 kẹo. Gấu cho Thỏ mấy kẹo để hai bạn **bằng nhau**?" Đáp án **3** (Gấu 5, Thỏ 5) |

**Kiểm tra khi bấm ✔:**
- Đĩa lệch thì đĩa nhiều hơn **nghiêng**. Cú: "Đĩa này nhiều hơn rồi". Không chỉ đáp án.
- Lần sai 2: hiện số đếm trên mỗi đĩa.
- Lần sai 3: Cú gom lại và chia lần lượt "mỗi bạn một cái", rồi để bé bấm ✔.

**b3:**
- **Màn mẫu** ở câu đầu tiên: Cú tự chuyển từng viên, đếm "một, hai, ba" và hai bên **bằng nhau**.
- Từ câu 2, bé **kéo từng viên** từ Gấu sang Thỏ. Dưới mỗi bạn có số đếm, cập nhật theo từng viên.
- Bấm ✔ rồi chọn số viên đã cho. App ghi sẵn số lần chuyển: các viên đã cho có viền tím; chọn số sai thì Cú đếm các viên có viền.
- Màn mẫu là câu đầu của **mỗi lượt** b3.
- **Tổng chẵn, chênh lệch chẵn**: (8, 2), (7, 3), (9, 1), (6, 2), (10, 4).

### O8 Có mấy cách? (5 tuổi)

| Bậc | Nội dung |
|---|---|
| b1 | 2 × 2 = 4 |
| b2 | 3 × 2 = 6 |
| b3 | **lập số có hai chữ số** từ 3 thẻ (ví dụ 1, 2, 3), không lặp |

**b1–b2:** mỗi lượt chọn **một** chủ đề (thay thế cho nhau, cùng cấu trúc):
- áo × quần cho gấu;
- vị kem × ốc quế.

Cách chơi:
- **Bảng ô lưới**: hàng = áo, cột = quần. Mỗi ô là một bộ.
- Bé chọn 1 áo + 1 quần. Gấu mặc vào, ảnh bộ đó **điền vào đúng ô lưới**.
- Bộ trùng: ô đó lắc nhẹ, Cú: "Bộ này có rồi!".
- Khi bé đã thử **2 bộ**, Cú hỏi "Có tất cả mấy bộ khác nhau?". Bé chọn số; được thử tiếp trước khi trả lời.
- Gợi ý sai lần 2: Cú lấp **từng hàng** ("áo đỏ với quần xanh, áo đỏ với quần vàng…"). Lưới đầy thì đếm ô.

**b3:**
- Bé ghép từng số **vào "bảng số đã ghép"** (6 ô trống: 12, 13, 21, 23, 31, 32).
- Số trùng lắc. Số có chữ lặp thì không ghép được: chỉ có 3 thẻ, mỗi thẻ dùng một lần.
- Khi bảng **đầy 6 số**, Cú mới hỏi "Số nào **bé nhất**?" / "**lớn nhất**?". Bé chạm số trong bảng.
- Gợi ý: Cú xếp gọn các số theo chữ số đầu: 12, 13 | 21, 23 | 31, 32.
- Từ lượt 2, bộ 3 thẻ có thể có số 0 (ví dụ 0, 4, 7):
  - bảng chỉ có **4 ô** (40, 47, 70, 74);
  - "07" **không** phải số có hai chữ số, Cú giải thích khi bé ghép 0 đứng đầu.
- Số ô của bảng luôn lấy từ thuật toán liệt kê, không ghi tay.
- Bảng điền theo thứ tự bé ghép; gợi ý mới xếp lại theo chữ số đầu. Từ lượt 2, khoảng 4/10 câu có thẻ 0.
- O8 vẫn ẩn với bé 4 tuổi kể cả khi bật "Mở mọi bậc" (công tắc đó chỉ mở bậc, không mở trò).

## H. O9 Đề luyện (5 tuổi)

**Điều kiện mở:** bé đã chơi xong ít nhất 1 lượt ở **5 trò**, có đủ cả 3 nhóm. Trước khi đủ, thẻ có ổ khoá và Cú nói còn thiếu trò nào.

**Đề 10 câu:**
- Mỗi câu có trường `category`: `arith | number | geometry | logic | combi`.
- **Tỉ lệ của app** (không phải tỉ lệ chính thức TIMO): số học 3 · lý thuyết số 1 · hình học 2 · logic 2 · tổ hợp 2.
- Chỉ lấy câu từ **bậc bé đã mở**.
- Mảng nào chưa có trò đã mở thì phần câu của mảng đó chuyển sang số học.
- **Không có 2 câu cùng dạng liền nhau.**

**Đáp án:**
- **4 thẻ to** có hình hoặc số. Góc mỗi thẻ có chữ A, B, C, D nhỏ để làm quen hình thức đề.
- Chạm 1 lần: Cú đọc lựa chọn, thẻ sáng. Chạm lại hoặc bấm ✔: chọn.
- Câu thao tác (kéo, chọn nhiều) được **đổi thành dạng 4 lựa chọn**: hỏi kết quả, kèm hình.

**Làm và xem lại:**
- **Không tính giờ.** Chọn xong sang câu kế, **không báo đúng / sai từng câu**.
- Cuối đề:
  - "Con đúng 8/10 câu!" với ⭐ (8–10: 3⭐, 5–7: 2⭐, dưới 5: 1⭐ — luôn có sao);
  - nút **"Làm lại câu sai"**: chơi lại từng câu sai, có gợi ý từng bước như trong trò.
- **Mỗi ngày 1 đề** (hạt giống theo ngày). Làm lại đề hôm nay được.

**Chi tiết khi làm O-5:**
- "Bậc đã mở" của một trò = bậc 1 đến bậc bé đang ở; trò đã mở = đã chơi xong ít nhất 1 lượt.
- Đổi câu thao tác sang 4 lựa chọn: O3 "chạm các số có một chữ số" → "Có mấy số có một chữ số?"; O7 chia đều → "Mỗi bạn được mấy cái?"; O7 cho để bằng nhau → chọn số viên; O8 lưới → "Có tất cả mấy bộ?"; O8 lập số → "Số bé nhất / lớn nhất ghép được?" (4 lựa chọn đều là số ghép được). Không đưa vào đề: O2 "phép tính nào đúng" (chỉ có 3 thẻ) và O3 xếp thứ tự.
- O3 chọn một thẻ: các thẻ chính là 4 lựa chọn (bớt / thêm thẻ mà không đổi đáp án).
- Hình của câu (cân, tàu, lịch…) vẽ lại đúng như trong trò nhưng không chạm được; nút chọn của trò được ẩn.
- "Làm lại câu sai" chơi lại từng câu gốc bằng khung lượt thường của trò đó (gợi ý từng bước).
- Thẻ Đề luyện ghi "Đề hôm nay" hoặc "Hôm nay: 7/10"; Góc bố mẹ ghi kết quả đề gần nhất.

## I. Kỹ thuật, kiểm tra, kế hoạch

**Kỹ thuật:**
- Mỗi trò một file `app/js/games/oN.js`.
- O4 có thêm `app/js/figures.js` (dữ liệu hình + `countFigures`).
- Dùng lại `round.js`, `misses.js`, `lines.js`, `lines.en.js`.
- Mỗi câu sinh ra mang `category` và `kind`.

**Bảng kiểm tra:**

| Hạng mục | Kiểm tra |
|---|---|
| Sinh câu | 2 000 câu / bậc theo hạt giống: mọi số trong phạm vi bậc; đúng một đáp án; thẻ không trùng |
| O1 | dãy đúng một quy luật; "?" không ở toa 1 |
| O3 | tập số đúng điều kiện (số lượng số một chữ số, chẵn lẻ…) |
| O4 | `countFigures` khớp bảng E.2 cho từng hình; vẽ chỉ từ dữ liệu |
| O5 | quan hệ cân khớp đáp án; tích ≤ 8; cân thăng bằng vẽ ngang |
| O7 | tổng đồ vật trước = sau mọi lần kéo; không đồ nào ở hai chỗ; ✔ chỉ bật khi khay trống |
| O8 | không trùng tổ hợp; lưới đủ m × n ô; số ghép không có chữ số 0 đứng đầu |
| O9 | đúng tỉ lệ 5 mảng; không 2 câu cùng dạng liền nhau; chỉ bậc đã mở |
| VI / EN | câu hỏi, lựa chọn, gợi ý, tổng kết đều có đủ hai tiếng; đổi tiếng giữa lượt không mất tiến trình |
| Âm thanh | phép tính đọc đúng ("bốn trừ ba cộng hai" / "four minus three plus two"); số thứ tự (thứ nhất / first…); tên 7 ngày; câu tiếng Anh ngắn, tự nhiên; MP3 khớp chữ |
| Offline | tắt mạng vẫn chơi được cả tab (hình, tiếng, dữ liệu) |
| Màn hình | điện thoại 390 × 844, iPad dọc / ngang: không tràn, nút ≥ 56 px |

**Kế hoạch** (mỗi mốc: code → test → commit → tăng phiên bản → kiểm tra web):

| Mốc | Nội dung | Phiên bản |
|---|---|---|
| O-1 | Tab 🏅 (3 nhóm, công tắc Góc bố mẹ) + O1 + O2 | 1.9.0 ✅ |
| O-2a | `figures.js` + thuật toán + **tờ duyệt hình O4**, gửi bố mẹ duyệt | (không phát hành) ✅ |
| O-2 | O3 + O4 (sau khi hình được duyệt) | 1.10.0 ✅ |
| O-3 | O5 + O6 | 1.11.0 ✅ |
| O-4 | O7 + O8 | 1.12.0 ✅ |
| O-5 | O9 Đề luyện (sau khi O1–O8 ổn định) | 1.13.0 ✅ |

## J. Quyết định (bố mẹ duyệt 2026-12-10)

| Câu hỏi | Đề xuất |
|---|---|
| Tên tab | **🏅 Thử thách** |
| Bé 4 tuổi thấy tab? | **Có**, bắt đầu b1; O8, O9 ẩn |
| Đồng hồ trong Đề luyện | **Không** |
| Thứ tự làm | **O-1 → O-5**, có bước duyệt hình O-2a |

# SPEC — Bé Vui Học 🦉 (v0.2.1, ĐÃ CHỐT)

App miễn phí, chạy offline (PWA) cho bé **3–5 tuổi** **khám phá và vui học** Toán, Tư duy và Chữ cái tiếng Việt cùng **bạn Cú**. Làm theo cùng cách với Bé Học Cờ / kid-english: không server, không tài khoản, không quảng cáo, dữ liệu chỉ nằm trong máy.

> **Định hướng:** app giúp bé **tự khám phá và vui vẻ học**, **không phải bài kiểm tra** xem bé giỏi đến đâu. Không điểm số, không xếp hạng, không hiện số câu sai cho bé.

**Đã chốt:**
- Tên **Bé Vui Học**, nhân vật **bạn Cú** (dùng lại hình Cú của Bé Học Cờ).
- Hình **Fluent Emoji 3D** (MIT), đóng gói sẵn.
- Phần chữ: **29 chữ cái** tiếng Việt.
- Độ khó theo tuổi 3 / 4 / 5: **bắt đầu rất dễ, tăng dần theo khả năng**.
- **Album sticker** làm phần thưởng (mốc V-5).
- **Đọc chữ theo tên chữ** (bê, xê, dê…) trong **mọi** trò. Phiên bản này không dạy âm vị.
- **Thứ tự phát triển:** Toán → Tư duy → Chữ.

**v0.2.1:** cập nhật theo 4 quyết định trên.
- Bỏ cách đọc "bờ, cờ" và tuỳ chọn đổi cách đọc.
- C3 chỉ đọc tên đồ vật.
- Kế hoạch theo thứ tự Toán → Tư duy → Chữ; sticker tách ra mốc V-5.

**Thay đổi so với v0.1 (theo review):**
- Hạ độ khó cho 3 tuổi; thêm tầng Làm quen → Thành thạo.
- Sai lần 3 thì Cú **làm cùng bé**, bé vẫn phải tự hoàn thành câu (không còn "chạm đáp án nhấp nháy là qua").
- Bỏ sao theo số câu đúng; mỗi lượt xong **luôn** được sticker.
- Sticker theo **bộ sưu tập**, biết trước sticker tiếp theo.
- Có màn hướng dẫn mẫu lần đầu mỗi trò.
- Chốt **12 nhóm chữ** theo chương trình mầm non, **bảng đọc 29 chữ** và **29 từ ví dụ**.
- Thêm các mục mới:
  - quy tắc chạm / kéo;
  - quy tắc âm thanh;
  - quy tắc sinh câu;
  - giao diện chung của trò;
  - cấu trúc dữ liệu + migration;
  - offline;
  - nghiệm thu + thử với bé.
- Tách kế hoạch thành V-0 → V-5; album sticker có mốc riêng V-5.

## 1. Mục tiêu và nguyên tắc
- **Chơi mà học:** mỗi lượt là một trò ngắn (5 câu, 2–4 phút), hình to, nhiều màu, hoạt ảnh vui khi đúng.
- **Không làm bé buồn:**
  - không trừ điểm;
  - không âm thanh tiêu cực;
  - không chữ "sai";
  - sai chỉ làm hình lắc nhẹ, Cú động viên và gợi ý.
- **Nghe là hiểu:** bé chưa đọc được, nên **mọi yêu cầu đều do Cú nói**. Chữ trên màn chỉ dành cho bố mẹ, hoặc là chữ / số bé đang học.
- **Chạm là chính, kéo-thả là phụ:** trò nào có kéo-thả thì **chạm cũng làm được** (chạm đồ rồi chạm chỗ đặt). Vùng chạm ≥ 64 px, cách nhau ≥ 12 px.
- **Máy chính:** iPad / máy tính bảng (ngang và dọc). Điện thoại vẫn chơi được.
- **Ngắn và đều:** gợi ý 10–15 phút mỗi ngày; bố mẹ bật được nhắc nghỉ.

## 2. Độ khó: theo tuổi + tăng dần theo bé

### 2.1 Mức tuổi
- Bố mẹ chọn **3 / 4 / 5 tuổi** ở Góc bố mẹ (mặc định 4). Bé không phải chọn.
- Mức tuổi quyết định **trò nào hiện** và **khoảng bậc** của từng trò (bảng mục 4).
- Đổi mức tuổi không mất tiến độ hay sticker.

### 2.2 Bậc trong mỗi trò
- Mỗi trò có các **bậc** từ dễ đến khó (ví dụ trò Đếm: bậc 1 = 1–3, bậc 2 = 1–5, bậc 3 = 1–10, bậc 4 = 1–20).
- Mức tuổi cho **bậc đầu** và **bậc cao nhất** (ví dụ 3 tuổi: bậc 1 → 2).
- Bé luôn **bắt đầu ở bậc đầu** của tuổi mình, gọi là tầng **Làm quen**:
  - chỉ 2 lựa chọn;
  - hình tương phản rõ;
  - lượt đầu tiên có hướng dẫn mẫu (mục 3.2).
- **Lên bậc:** 2 lượt liền đúng ngay lần đầu ≥ 4/5 câu.
- **Xuống bậc:** một lượt đúng ngay ≤ 2/5.
- Lên / xuống bậc diễn ra **âm thầm**, bé không thấy "lên cấp" hay "xuống cấp".
- Bố mẹ xem bậc hiện tại của từng trò ở Góc bố mẹ, và có thể đặt lại về bậc đầu.

## 3. Màn hình

### 3.1 Trang chủ
- Bạn Cú ở góc, có bong bóng thoại. Lần đầu mở app có nút ▶ to (để mở khoá âm thanh trên iPad).
- **3 tab to có hình:** 🔢 **Toán** · 🧩 **Tư duy** · 🔤 **Chữ**. Mỗi tab một màu nền nhạt riêng.
- Mỗi tab là lưới **thẻ trò** (hình 3D to + tên). Thẻ có **chấm nhỏ** đếm số lượt đã chơi (tối đa 5 chấm). Không có sao, không có điểm.
- Trò chưa hợp tuổi thì không hiện.
- Góc dưới: 🎁 **Album sticker** · 🔒 **Góc bố mẹ** (nhấn giữ 3 giây + câu hỏi phép nhân, như Bé Học Cờ).

### 3.2 Hướng dẫn mẫu (lần đầu mỗi trò)
- Lần đầu vào một trò (và mỗi khi bé chưa chơi trò đó quá 14 ngày): Cú làm mẫu **một câu** có hoạt ảnh.
  - Ví dụ trò Đếm: "Chúng mình cùng đếm nhé!" → 3 quả táo lần lượt sáng lên "một – hai – ba" → Cú chạm số 3.
- Có nút **⏭ Bỏ qua** cho bố mẹ, hiện sau 2 giây.
- Từ lần sau vào thẳng lượt chơi. Nút 🔊 luôn nghe lại được câu hỏi.

### 3.3 Màn chơi (chung cho mọi trò)
- Trên cùng: **5 chấm tiến độ** (câu đã xong sáng lên, không phân biệt đúng hay sai) · 🔊 nghe lại · 🏠.
- Giữa: vùng chơi.
- **Đúng:** hình nảy lên + lấp lánh + tiếng "ting" + Cú khen ngắn (nhiều câu khen khác nhau), ~1 giây sau sang câu tiếp.
- **Chưa đúng** (gợi ý tăng dần, **không bao giờ tự chuyển câu** khi bé chưa làm xong):

| Lần | Cú làm gì | Ví dụ (trò Đếm) |
|---|---|---|
| 1 | Hình lắc nhẹ, động viên | "Con đếm lại nhé!" |
| 2 | **Gợi ý trực quan** riêng của trò | Từng quả lần lượt sáng lên, Cú chờ bé chạm từng quả và đếm cùng |
| 3 | **Làm cùng bé** | Cú đếm hết "một… hai… ba… bốn", quả cuối sáng lâu, rồi nói "Có bốn quả. Con chạm số bốn nhé!" (chưa chỉ sẵn đáp án) |
| 4+ | Đáp án đúng **sáng viền**, Cú nhắc lại; **bé phải tự chạm** mới qua câu | — |

- Câu nào phải tới lần 2 trở lên thì không tính "đúng ngay" (chỉ dùng để tăng / giảm bậc, bé không thấy).
- **Không chạm gì 15 giây:** Cú nhắc lại câu hỏi. Sau 2 lần nhắc thì im lặng chờ, không làm phiền.

### 3.4 Hết lượt
- Pháo giấy + Cú khen cả lượt. Từ mốc V-5: bé **luôn nhận 1 sticker** (mục 3.5), sticker bay vào album. Trước V-5 chỉ có pháo giấy + lời khen.
- Nút to: **🔁 Chơi tiếp** · **🎮 Trò khác** · **🏠**.

### 3.5 Album sticker 🎁
- **5 bộ sưu tập × 12 sticker = 60:** 🐾 Con vật · 🍓 Trái cây · 🚗 Xe cộ · 🧸 Đồ chơi · 🐠 Biển xanh.
- Bé nhận sticker **theo thứ tự** trong bộ đang sưu tập. Ô sticker **tiếp theo** hiện bóng mờ có dấu "?", để bé biết sắp nhận được gì. Không có ngẫu nhiên, không có sticker hiếm.
- Xong một bộ: pháo giấy, bộ đó có huy hiệu ✨, sang bộ kế tiếp. Bé chạm vào bộ nào thì xem bộ đó. Ở bộ chưa xong, bé có thể **chọn bộ muốn sưu tập tiếp**.
- Chạm sticker đã có: nghe tên ("con hươu cao cổ").
- Sticker không bao giờ mất, trừ khi bố mẹ chủ động "Xoá toàn bộ dữ liệu".

## 4. Các trò chơi
- Câu hỏi sinh **ngẫu nhiên có hạt giống** (mục 8).
- Cột "Bậc" ghi từ dễ đến khó. Cột tuổi ghi **bậc đầu → bậc cao nhất** của tuổi đó; "—" là trò không hiện ở tuổi đó.

### 4.1 🔢 Toán

| Mã | Trò | Cách chơi | Bậc | 3t | 4t | 5t |
|---|---|---|---|---|---|---|
| T1 | **Đếm** | Một nhóm đồ hiện ra. Bé chạm từng cái: Cú đếm, đồ đã đếm có ✓, **chạm lại không đếm lặp**. Rồi bé chọn số | b1: 1–3, 2 nút · b2: 1–5, 3 nút · b3: 1–10, 3 nút · b4: 1–20 (khung 10 ô), 4 nút | b1→b2 | b2→b3 | b3→b4 |
| T2 | **Lấy cho đủ** | "Con cho 4 quả táo vào giỏ nhé!" Bé chạm hoặc kéo đồ vào giỏ; giỏ hiện chấm theo số đồ; chạm đồ trong giỏ để lấy ra; bấm **✔ Xong** | b1: 1–3 · b2: 1–5 · b3: 1–10 · b4: 1–10, Cú chỉ nói "lấy số này" + hiện chữ số | b1→b2 | b2→b3 | b3→b4 |
| T3 | **Nhiều hơn – ít hơn** | Hai nhóm cùng loại đồ; Cú hỏi "Bên nào nhiều hơn?" (bậc cao: "ít hơn?", "bằng nhau?") | b1: 1 vs 3, xếp thành hai hàng thẳng **đối diện từng cái** · b2: ≤ 5, chênh ≥ 2, hai hàng · b3: ≤ 7, chênh ≥ 1, nhiều / ít, rải trong ô cùng cỡ · b4: thêm "bằng nhau" (nút =) | b1→b2 | b2→b3 | b3→b4 |
| T4 | **Chữ số** | (a) Cú nói số, bé chạm chữ số; (b) chạm chữ số rồi chạm nhóm có đúng số lượng | b1: 1–3, 2 thẻ, kiểu (a) · b2: 1–5, 3 thẻ · b3: 0–10, thêm kiểu (b) · b4: 0–20 | b1→b2 | b2→b3 | b3→b4 |
| T5 | **To – nhỏ, cao – thấp, dài – ngắn** | 2–3 đồ cùng loại khác kích thước; chạm theo yêu cầu | b1: 2 đồ, to / nhỏ · b2: 3 đồ, to nhất / nhỏ nhất · b3: + cao / thấp · b4: + dài / ngắn, "xếp từ nhỏ đến to" | b1→b2 | b1→b3 | b2→b4 |
| T6 | **Hình khối** | Nhận hình (vẽ SVG màu tươi) → tìm đồ vật có dạng hình đó (bánh xe = tròn) | b1: tròn / vuông, 2 thẻ · b2: + tam giác, chữ nhật · b3: tìm đồ vật · b4: + sao, trái tim, bầu dục | b1→b2 | b2→b3 | b2→b4 |
| T7 | **Thêm – bớt** | Truyện tranh ngắn, hình chuyển động **từng bước theo lời**: "Có 2 con vịt" (2 vịt hiện) → "1 con nữa bơi tới" (1 vịt bơi vào) → "Bây giờ có mấy con?" | b1: thêm, phạm vi 5 · b2: bớt ("1 con bay đi"), phạm vi 5 · b3: thêm / bớt, phạm vi 10 | — | b1→b2 | b1→b3 |

**Quy định riêng của T3:**
- Hai nhóm dùng **cùng một loại đồ, cùng cỡ**.
- Đặt trong **hai ô bằng nhau, cùng mật độ ô lưới**, để diện tích hay khoảng trống không gợi ý đáp án.
- Bậc 1–2 xếp hàng đối diện từng cái để bé so "một – một".

### 4.2 🧩 Tư duy

| Mã | Trò | Cách chơi | Bậc | 3t | 4t | 5t |
|---|---|---|---|---|---|---|
| L1 | **Tìm bạn khác** | 3–4 hình; chạm hình khác | b1: 3 hình, khác hẳn loại (2 táo + 1 xe) · b2: 4 hình, khác nhóm (3 con vật + 1 quả) · b3: khác **một** thuộc tính (màu; bay / bơi) | b1 | b1→b2 | b2→b3 |
| L2 | **Quy luật** | Dãy hình, ô cuối "?"; chọn hình đúng | b1: AB AB, 2 lựa chọn, hai hình rất khác · b2: AB, 3 lựa chọn · b3: AAB, ABC · b4: ABB, ABCD, dãy lớn dần (1–2–3 chấm) | b1 | b1→b3 | b2→b4 |
| L3 | **Ghép đôi** | Nối hai cột (chạm trái rồi chạm phải, hoặc kéo) | b1: 2 cặp giống hệt · b2: 3 cặp giống hệt · b3: 3 cặp theo nghĩa (con vật – thức ăn, mẹ – con) · b4: 4 cặp theo nghĩa | b1→b2 | b2→b3 | b3→b4 |
| L4 | **Phân loại** | Đưa đồ vào 2 giỏ; giỏ có hình mẫu | b1: 4 đồ, 2 màu tương phản (đỏ / xanh dương) · b2: 6 đồ, nhóm (con vật / đồ ăn) · b3: 8 đồ, luật Cú nói ("con nào biết bay") | b1 | b1→b2 | b2→b3 |
| L5 | **Tìm bóng** | Một hình màu, các bóng đen; chọn bóng đúng | b1: 2 bóng khác hẳn · b2: 3 bóng khác hẳn · b3: 3 bóng cùng nhóm (3 con vật) · b4: 4 bóng, có bóng lật ngang | b1→b2 | b2→b3 | b3→b4 |
| L6 | **Sắp thứ tự** | Chạm lần lượt (hoặc kéo) 3–4 tranh vào 3–4 ô có số 1–2–3 | b1: kích thước nhỏ → to (3 tranh) · b2: chuyện lớn lên (trứng → gà con → gà) · b3: 4 tranh, buổi trong ngày | — | b1→b2 | b1→b3 |
| L7 | **Nhớ hình** | Lật thẻ tìm cặp; tối đa 2 thẻ mở cùng lúc, úp lại sau 1,2 giây | b1: 2 thẻ (1 cặp), cho xem trước 3 giây · b2: 4 thẻ, xem trước 3 giây · b3: 6 thẻ · b4: 8 thẻ | b1→b2 | b2→b3 | b3→b4 |

**Quy định riêng:**
- **L1:** trong một câu chỉ khác theo **một** tiêu chí. Hình "khác" phải khác đúng tiêu chí đó và giống các hình kia ở các tiêu chí còn lại mà app biết (nhóm, màu chính).
- **L2:**
  - Các lựa chọn chỉ gồm hình **có trong dãy** + tối đa 1 hình lạ.
  - Dãy hiện **ít nhất 2 chu kỳ đầy đủ**.
  - Test bảo đảm chỉ **một** lựa chọn nối tiếp đúng chu kỳ ngắn nhất.
- **L4:** mỗi câu chỉ **một** tiêu chí phân loại, không trộn.
- **L5:** bóng là chính hình đó lọc thành màu đen (cùng tỉ lệ, không méo). Bóng nhiễu lấy từ hình cùng cỡ.
- **L6:** tách hai loại: **thứ tự kích thước** và **thứ tự thời gian / câu chuyện**. Không trộn trong một lượt.

### 4.3 🔤 Chữ — 29 chữ cái

> Thẻ **Bảng chữ cái** (học chữ bất kỳ, cách viết, tập tô, từ liên quan) đứng đầu tab Chữ — xem [SPEC-bang-chu.md](SPEC-bang-chu.md).

**12 nhóm học dần** (theo thứ tự "làm quen chữ cái" của chương trình mầm non):

| Nhóm | Chữ | Nhóm | Chữ |
|---|---|---|---|
| 1 | o ô ơ | 7 | l m n |
| 2 | a ă â | 8 | h k |
| 3 | e ê | 9 | p q |
| 4 | u ư | 10 | g y |
| 5 | i t c | 11 | s x |
| 6 | b d đ | 12 | v r |

**Mở nhóm:**
- Mỗi tuổi có số nhóm mở sẵn: 3t nhóm 1–2, 4t nhóm 1–6, 5t cả 12 nhóm.
- Bé chơi C1 và C2 đủ 3 lượt với một nhóm thì nhóm tiếp theo tự mở. Bố mẹ có thể mở tất cả.

**Cách đọc:** Cú đọc **tên chữ** trong **mọi** trò ("a", "bê", "xê", "dê"…, bảng dưới). Phiên bản này không dạy âm vị ("bờ, cờ").
- **C3 Chữ đầu tiên:** Cú chỉ đọc **tên đồ vật** ("con cá"), bé chọn chữ cái đầu tiên của từ ("c" — Cú khen "Đúng rồi, chữ **xê**!").
- Giọng chuẩn phổ thông (giọng miền Bắc). Mỗi tên chữ là **file riêng** để sau này thay được bằng giọng khác.

| Chữ | Tên chữ (Cú đọc) | Từ ví dụ | Hình | Ghi chú |
|---|---|---|---|---|
| a | a | cái **á**o | 👕 | |
| ă | á | mặt tr**ă**ng | 🌙 | chữ ở giữa từ |
| â | ớ | cái **ấ**m | 🫖 | |
| b | bê | **b**óng bay | 🎈 | |
| c | xê | con **c**á | 🐟 | |
| d | dê | con **d**ê | 🐐 | |
| đ | đê | **đ**ồng hồ | ⏰ | |
| e | e | **e**m bé | 👶 | |
| ê | ê | con **ế**ch | 🐸 | |
| g | giê | con **g**à | 🐔 | |
| h | hát | bông **h**oa | 🌸 | |
| i | i | con kh**ỉ** | 🐒 | chữ ở giữa từ |
| k | ca | cái **k**ẹo | 🍬 | |
| l | e-lờ | chiếc **l**á | 🍃 | |
| m | em-mờ | con **m**èo | 🐱 | |
| n | en-nờ | quả **n**ho | 🍇 | |
| o | o | con **o**ng | 🐝 | |
| ô | ô | cái **ô** | ☂️ | |
| ơ | ơ | quả **ớ**t | 🌶️ | |
| p | pê | cục **p**in | 🔋 | |
| q | quy | hộp **q**uà | 🎁 | |
| r | e-rờ | con **r**ùa | 🐢 | |
| s | ét-sì | ngôi **s**ao | ⭐ | |
| t | tê | quả **t**áo | 🍎 | |
| u | u | đôi **ủ**ng | 👢 | |
| ư | ư | quả tr**ứ**ng | 🥚 | chữ ở giữa từ |
| v | vê | con **v**ịt | 🦆 | |
| x | ích-xì | **x**e ô tô | 🚗 | |
| y | i dài | **y** tá | 🧑‍⚕️ | |

- Bảng này là **bản duyệt tay**: bố mẹ / người review xác nhận rồi mới thu âm.
- Ba chữ ă, i, ư có chữ **ở giữa từ**. Khi Cú đọc, chữ đó trong từ **sáng màu và nhún lên**, và Cú nói "chữ á **ở trong** chữ trăng". Ba chữ này **không dùng trong C3**.
- **C3 chỉ dùng từ có chữ đầu rõ ràng:** không dùng từ bắt đầu bằng ghép chữ (ch, gh, gi, kh, ng, ngh, nh, ph, qu, th, tr). Riêng "quà" là từ ví dụ của q: được dùng ở C1, nhưng không dùng ở C3. Đồ vật trong C3 lấy từ kho hình có trường "chữ đầu" đã duyệt tay.

| Mã | Trò | Cách chơi | Bậc | 3t | 4t | 5t |
|---|---|---|---|---|---|---|
| C1 | **Làm quen chữ** | Chữ thường to giữa màn. Chạm vào: Cú đọc chữ + từ ví dụ có hình, chữ trong từ sáng lên. Vuốt / nút ▶ sang chữ tiếp theo trong nhóm. Không có đúng / sai | (theo nhóm mở) | ✓ | ✓ | ✓ |
| C2 | **Tìm chữ** | "Chữ **bê** đâu nhỉ?" — chọn thẻ chữ (lượt thứ 2 trở đi có khi là "bắt bóng bay có chữ…", bóng bay chậm) | b1: 2 thẻ, chữ khác hình dạng hẳn (o – t) · b2: 3 thẻ · b3: 4 thẻ, có cặp dễ nhầm (o – ô – ơ, b – d, p – q, m – n) · b4: 6 thẻ, có cả chữ hoa | b1→b2 | b2→b3 | b3→b4 |
| C3 | **Chữ đầu tiên** | Hình đồ vật + chữ của từ hiện dưới hình (chữ đầu để trống "_á"); Cú đọc tên đồ vật; bé chọn chữ điền vào chỗ trống | b1: 2 thẻ · b2: 3 thẻ · b3: 4 thẻ | — | b1→b2 | b2→b3 |
| C4 | **Chữ hoa – chữ thường** | Ghép đôi A – a (chạm hai thẻ) | b1: 2 cặp · b2: 3 cặp · b3: 4 cặp | — | — | b1→b3 |

**Quy định riêng của C2:**
- Cặp dễ nhầm (b – d, p – q, o – ô – ơ, m – n) **chỉ** xuất hiện cùng nhau từ bậc 3, và chỉ khi **cả hai chữ** đã nằm trong nhóm bé học.
- Chữ hoa chỉ xuất hiện từ bậc 4, và chỉ ở tuổi 5.

## 5. Hình ảnh — Fluent Emoji 3D
- **Nguồn:** `microsoft/fluentui-emoji` (giấy phép MIT), ghi trong `CREDITS.md` và trang Thông tin.
- **Chuẩn bị ảnh:** script `scripts/get-images.mjs` tải **đúng danh sách** hình bản 3D (PNG 256 px), thu nhỏ còn 192 px, đổi sang **WebP** vào `app/img/`. Khoảng 160 hình, tổng ~2 MB.
- **Kho hình** `app/js/items.js`: mỗi hình có
  - mã;
  - tên đọc ("quả táo");
  - nhóm (con vật / quả / xe / đồ chơi / đồ ăn / đồ dùng / biển);
  - màu chính;
  - thuộc tính (bay / bơi / chạy / ăn được…);
  - kích thước thật (để T5, L6 hợp lý);
  - chữ cái đầu.
- **Kiểm tra sau khi tải:** test bảo đảm mọi mã hình có file, mọi hình dùng trong cùng một câu **phân biệt được** (không dùng 2 hình gần giống nhau làm 2 lựa chọn khác nhau, ví dụ 🍎 / 🍏).
- **Bóng đen, to – nhỏ:** làm bằng CSS (`filter: brightness(0)`, `transform: scale`) từ chính hình đó.
- **Hình khối, chữ cái, chữ số:** SVG / font tròn dễ đọc (Nunito), màu tươi; chữ dùng kiểu **chữ in thường mẫu giáo** (a, g một tầng).
- Chuyển động mềm (nảy, lắc, bay); tắt bớt khi máy bật "giảm chuyển động".

## 6. Âm thanh và giọng bạn Cú
- **Giọng:** MP3 tạo sẵn bằng giọng **Edge vi-VN-HoaiMyNeural** (bố mẹ chọn 2026-12-07 sau khi nghe thử, thay Piper). Lưu ý: Microsoft chưa có giấy phép phát lại rõ ràng cho giọng này; Piper (CC BY 4.0) vẫn là giọng dự phòng, đổi lại bằng một lệnh. Bố mẹ có thể chọn giọng tiếng Việt của máy. **Tốc độ đọc:** tốc độ thường (bố mẹ báo đọc chậm, 2026-12-08). MP3 tạo ở -15% nên khi phát được tăng 1,18 lần, giữ nguyên cao độ; giọng máy tốc độ 1.
- **Câu ghép từ mảnh:** ví dụ "Con cho" + "bốn" + "quả táo" + "vào giỏ nhé!". Cần sẵn các mảnh câu, số 0–20, tên ~160 đồ, 29 tên chữ, từ ví dụ. Khoảng 650 file, ~8 MB.
- **Quy tắc phát:**
  1. Mỗi lúc chỉ phát **một** câu; câu mới **dừng** câu cũ. Chuyển màn hoặc bấm 🏠 thì dừng ngay.
  2. Giữa các mảnh có **khoảng nghỉ** cấu hình được (mặc định 120 ms; khi đếm 450 ms để có nhịp "một… hai… ba…").
  3. **Tải trước** các mảnh của câu tiếp theo khi bé đang làm câu hiện tại.
  4. Thiếu MP3 → dùng giọng máy; không có giọng máy → chỉ hiện bong bóng chữ, trò vẫn chơi được.
  5. Nút 🔊 bấm liên tục: chỉ phát lại từ đầu, không chồng tiếng (chống bấm 400 ms).
  6. Bố mẹ tắt được giọng nói (vẫn có tiếng hiệu ứng nhỏ) hoặc tắt hết âm thanh. Trò vẫn chơi được nhờ hình và hoạt ảnh.
  7. Mọi mảnh dùng **cùng một giọng, cùng âm lượng** (gen-audio chuẩn hoá âm lượng).

## 7. Chạm, kéo-thả, lỗi thao tác
- **Chạm nhầm** (vào chỗ trống, vào hình không phải lựa chọn): không tính lần thử, không có tiếng.
- **Kéo-thả:**
  - thả ngoài chỗ hợp lệ → đồ **bay về chỗ cũ**, không tính sai;
  - thả vào chỗ sai → tính một lần thử, đồ bay về.
- **Chạm thay kéo:** chạm đồ (đồ phóng to + viền) → chạm chỗ đặt. Chạm lại đồ đang chọn để bỏ chọn.
- **Chống chạm đúp:** sau mỗi lần chạm đáp án, khoá 400 ms. Trong lúc hoạt ảnh "đúng" (~1 giây) khoá hẳn.
- **Đa điểm chạm:** chỉ nhận ngón đầu tiên.
- **Không tự chuyển câu** khi bé chưa hoàn thành; không có giới hạn thời gian.
- **Ra giữa chừng** (🏠, tắt app): lượt dở không tính, không mất gì. Lần sau vào lại bắt đầu lượt mới.

## 8. Quy tắc sinh câu hỏi
- Mỗi trò có **bộ sinh câu** thuần (không đụng giao diện), hạt giống cố định → cùng hạt giống ra cùng bộ câu.
- Một lượt 5 câu, **không lặp** câu giống nhau. Trong 3 lượt gần nhất, cùng một đáp án không xuất hiện quá 2 lần liền.
- Vị trí đáp án đúng trong các lựa chọn **xáo đều**.
- Mỗi câu có đủ:
  - lời hỏi (các mảnh âm thanh);
  - gợi ý lần 2;
  - hướng dẫn lần 3.
- Không bao giờ sinh câu **vượt bậc** đang chơi, **vượt tuổi**, hay dùng chữ **chưa mở**.

## 9. Kiến trúc
- Cấu trúc giống Bé Học Cờ: `app/` (HTML + CSS + ES modules, không build), `sw.js`, `manifest.webmanifest`, `tests/unit` (node --test), `tests/ui` (Playwright, cổng **4176**).
- Repo **`HanhTran2410/be-vui-hoc`**, nhánh `main`; GitHub Actions chạy test rồi đưa `app/` lên Pages → `https://hanhtran2410.github.io/be-vui-hoc/`.
- Dùng lại từ Bé Học Cờ:
  - khung điều hướng, pháo giấy, Góc bố mẹ + cổng phép nhân;
  - `speech.js` + `gen-audio.py`;
  - `sw.js` + kiểm tra bản mới;
  - hình bạn Cú.
- **Giao diện chung của một trò** (`app/js/games/<mã>.js`):

```js
export const meta = { id: 'T1', tab: 'math', name: 'Đếm', icon: 'apple', levels: [...], ages: { 3: [1, 2], 4: [2, 3], 5: [3, 4] } };
export function generate({ level, seed, count, letters }) { /* → [question] — hàm thuần */ }
export function check(question, answer) { /* → true / false */ }
export function demo(question) { /* kịch bản hướng dẫn mẫu */ }
export function render(root, question, api) { /* vẽ + nhận chạm; báo api.answer(x), api.hint(lần) */ }
```

- **Khung chung** (`app/js/round.js`) lo:
  - 5 câu;
  - lần thử / gợi ý (mục 3.3);
  - khoá chạm;
  - âm thanh;
  - lên / xuống bậc;
  - sticker;
  - lưu.

## 10. Dữ liệu và nâng cấp
Lưu trong `localStorage` (khoá `beVuiHoc`):

```js
{
  schemaVersion: 1,
  settings: { age: 4, voice: 'device' | 'files', speech: true, sound: true, breakMinutes: 0 },
  games: { T1: { level: 2, rounds: 7, recent: [4, 5] /* số câu đúng ngay của 2 lượt gần nhất */, lastPlayed: '2027-01-05', demoSeen: true } },
  letters: { open: 6, practiced: { 1: 3, 2: 1 } /* số lượt C1–C2 theo nhóm */ },
  stickers: { have: ['animal-1', ...], current: 'animals' },
  stats: { T1: { misses: { '7': 3 } }, C2: { confused: { 'b-d': 2 } } } // cho Góc bố mẹ
}
```

- **Migration:** có `schemaVersion`. Đọc dữ liệu lạ hoặc hỏng → về mặc định, không treo app. Bản mới đọc được dữ liệu bản cũ (có test). Cập nhật app không làm mất tiến độ.
- Không ghi được (ẩn danh / đầy bộ nhớ): vẫn chơi được, Góc bố mẹ báo.

## 11. Offline và cập nhật
- Lần mở đầu tiên (có mạng): service worker tải **toàn bộ** JS, CSS, hình, MP3, font. Xong thì chơi hoàn toàn không cần mạng. Khi chơi không gọi server nào.
- Lần đầu mở mà **không có mạng**: trình duyệt không tải được app (giới hạn của web). README hướng dẫn bố mẹ mở một lần khi có Wi-Fi.
- Bản mới tải ngầm, áp dụng lần mở sau. Nếu tải bản mới lỗi giữa chừng thì **bản cũ vẫn dùng được** (chỉ chuyển sang bản mới khi đã tải đủ).
- Góc bố mẹ có "Kiểm tra bản mới" như Bé Học Cờ.

## 12. Góc bố mẹ
- **Tuổi của bé** (3 / 4 / 5).
- **Từng trò:** bậc hiện tại, số lượt, nút đặt lại bậc.
- **Điều bé hay nhầm** (chỉ bố mẹ xem): ví dụ "hay nhầm b – d", "đếm tới 7 hay sai".
- **Chữ cái:** nhóm đã mở, mở nhóm tiếp / mở tất cả.
- **Nhắc nghỉ:** tắt / 10 / 15 / 20 phút. Hết giờ, Cú nói "Mình nghỉ mắt một chút nhé!" và hiện màn nghỉ; bố mẹ nhấn giữ 3 giây để mở lại.
- Giọng Cú; tắt giọng / tắt âm thanh; trạng thái offline; kiểm tra bản mới; xoá dữ liệu; thông tin & giấy phép.

## 13. Kiểm tra

**Unit**

| Nhóm | Kiểm tra |
|---|---|
| Sinh câu | Mỗi trò × mỗi bậc × 1.000 hạt giống: đáp án đúng có trong lựa chọn, **chỉ một** đáp án đúng, lựa chọn không trùng, không câu vô nghĩa (ví dụ L2 có ≥ 2 chu kỳ, L1 khác đúng một tiêu chí, T3 hai nhóm cùng loại đồ cùng cỡ) |
| Độ khó | Không sinh câu vượt bậc / tuổi; chữ chưa mở không xuất hiện; cặp dễ nhầm chỉ từ bậc 3 |
| Hạt giống | Cùng hạt giống → cùng bộ câu; khác hạt giống → khác; phân bố đáp án đều (không đáp án nào > 40% ở 1.000 lượt) |
| Nội dung | Mọi hình có file + tên đọc; mọi câu nói có MP3; bảng 29 chữ đủ, từ ví dụ có hình; 3 chữ "ở giữa từ" không có trong C3 |
| Bậc | Lên / xuống bậc đúng luật mục 2.2 |
| Dữ liệu | Migration, dữ liệu hỏng, không ghi được |

**Giao diện (Playwright)**

| Nhóm | Kiểm tra |
|---|---|
| Trang chủ | 3 tab; đổi tuổi thì thẻ ẩn / hiện đúng |
| Mỗi trò | Hướng dẫn mẫu lần đầu, lần sau không có; chơi hết một lượt → sticker; sai 1 / 2 / 3 / 4 lần đúng hành vi mục 3.3, không tự qua câu |
| Thao tác | Chạm nhanh liên tiếp không tính 2 lần; kéo thả ra ngoài thì đồ bay về; chạm thay kéo |
| Âm thanh | Bấm 🔊 liên tục không chồng tiếng; 🏠 giữa câu nói thì im ngay; tắt giọng vẫn chơi được |
| Lưu | Tiến độ, bậc, sticker còn sau khi tải lại |
| Offline | Tải app một lần, tắt mạng, tải lại → chơi đủ các trò, không request lỗi |
| Màn hình | iPad ngang / dọc, điện thoại: không tràn, vùng chạm ≥ 64 px |
| Giảm chuyển động | Hoạt ảnh tắt bớt, trò vẫn chơi được |

## 14. Nghiệm thu và thử với bé
Sau **mỗi mốc**, bố mẹ cho bé chơi thử 2–3 buổi và ghi lại:
- Bé có **tự chơi** được không (không cần người lớn giải thích)?
- Trò nào bé **bỏ giữa chừng** hoặc **chán**?
- Câu Cú nói nào bé **không hiểu**?
- Bậc nào **quá dễ / quá khó**?

Kết quả dùng để chỉnh bậc và lời nói trước mốc sau. Các con số (số câu, ngưỡng lên bậc, thời gian chờ) nằm trong code, chỉnh dễ.

## 15. Kế hoạch

| Mốc | Nội dung | Điều kiện qua mốc |
|---|---|---|
| V-0 ✅ | Repo + khung app + kho hình (~160) + giọng Cú + trang chủ 3 tab + Góc bố mẹ (tuổi, âm thanh) + dữ liệu + offline | Trang chủ chạy offline trên Pages; test dữ liệu, nội dung |
| V-1 ✅ | **Toán:** T1 Đếm, T2 Lấy cho đủ, T3 Nhiều – ít, T4 Chữ số + khung lượt (gợi ý 4 lần, hướng dẫn mẫu, bậc tăng / giảm) | Test + **bé thử** |
| V-2 ✅ | **Tư duy:** L1 Tìm bạn khác, L2 Quy luật, L3 Ghép đôi, L4 Phân loại, L5 Tìm bóng | Test + bé thử |
| V-3 ✅ | **Chữ:** C1 Làm quen, C2 Tìm chữ, C3 Chữ đầu, C4 Hoa – thường | Test + bé thử |
| V-4 ✅ | Toán, tư duy nâng cao: T5 To – nhỏ, T6 Hình khối, T7 Thêm – bớt, L6 Sắp thứ tự, L7 Nhớ hình | Test + bé thử |
| V-5 ✅ | Album sticker (5 bộ), nhắc nghỉ, "điều bé hay nhầm", hoàn thiện UX | Test + bé thử |

- Mỗi mốc: unit test + UI test đạt → nâng phiên bản → commit & đẩy lên → báo bạn để cho bé thử, rồi mới sang mốc sau.
- Trong lúc chưa có mốc nào ở tab Tư duy / Chữ, tab đó vẫn hiện nhưng có thẻ "Sắp có" (như Bé Học Cờ).

## 16. Đã chốt
| Nội dung | Quyết định |
|---|---|
| Cách đọc chữ | Tên chữ (bê, xê, dê…) trong mọi trò |
| Album sticker | Có — mốc V-5 |
| Thứ tự phát triển | Toán → Tư duy → Chữ |
| Độ khó | Bắt đầu dễ, tăng / giảm dần theo bé trong mức tuổi bố mẹ chọn |

Bảng 29 tên chữ + từ ví dụ (mục 4.3) và 12 nhóm chữ sẽ được duyệt lại trước khi thu âm ở mốc V-3. Nếu cần đổi từ ví dụ thì chỉ sửa dữ liệu, không ảnh hưởng code.

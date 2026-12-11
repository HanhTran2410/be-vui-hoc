// Danh sách trò chơi (SPEC mục 4). ages[tuổi] = [bậc đầu, bậc cao nhất], hoặc null nếu trò không hiện ở tuổi đó.
// ready: false = "Sắp có" (mỗi mốc mở thêm trò: V-1 Toán, V-2 Tư duy, V-3 Chữ, V-4 nâng cao).

const G = (id, tab, name, icon, levels, ages, ready = false, screen = null, group = null) => ({ id, tab, name, icon, levels, ages, ready, screen, group });

export const GAMES = [
  // 🔢 Toán
  G('T1', 'math', 'Đếm', 'apple', 4, { 3: [1, 2], 4: [2, 3], 5: [3, 4] }, true),
  G('T2', 'math', 'Lấy cho đủ', 'basket', 4, { 3: [1, 2], 4: [2, 3], 5: [3, 4] }, true),
  G('T3', 'math', 'Nhiều hơn – ít hơn', 'cherries', 4, { 3: [1, 2], 4: [2, 3], 5: [3, 4] }, true),
  G('T4', 'math', 'Chữ số', 'balloon', 4, { 3: [1, 2], 4: [2, 3], 5: [3, 4] }, true),
  G('T5', 'math', 'To – nhỏ', 'elephant', 4, { 3: [1, 2], 4: [1, 3], 5: [2, 4] }, true),
  G('T6', 'math', 'Hình khối', 'gift', 7, { 3: [1, 2], 4: [1, 4], 5: [2, 7] }, true),
  G('T7', 'math', 'Thêm – bớt', 'duck', 3, { 3: null, 4: [1, 2], 5: [1, 3] }, true),
  G('T8', 'math', 'Nặng – nhẹ', 'scale', 4, { 3: [1, 2], 4: [1, 3], 5: [1, 4] }, true),
  G('T9', 'math', 'Cao – thấp', 'giraffe', 4, { 3: [1, 2], 4: [1, 3], 5: [1, 4] }, true),
  // 🧩 Tư duy
  G('L1', 'logic', 'Tìm bạn khác', 'owl', 3, { 3: [1, 1], 4: [1, 2], 5: [2, 3] }, true),
  G('L2', 'logic', 'Quy luật', 'butterfly', 4, { 3: [1, 1], 4: [1, 3], 5: [2, 4] }, true),
  G('L3', 'logic', 'Ghép đôi', 'bone', 4, { 3: [1, 2], 4: [2, 3], 5: [3, 4] }, true),
  G('L4', 'logic', 'Phân loại', 'bucket', 3, { 3: [1, 1], 4: [1, 2], 5: [2, 3] }, true),
  G('L5', 'logic', 'Tìm bóng', 'cat', 4, { 3: [1, 2], 4: [2, 3], 5: [3, 4] }, true),
  G('L6', 'logic', 'Sắp thứ tự', 'hatching', 3, { 3: null, 4: [1, 2], 5: [1, 3] }, true),
  G('L7', 'logic', 'Nhớ hình', 'puzzle', 4, { 3: [1, 2], 4: [2, 3], 5: [3, 4] }, true),
  // 🔤 Chữ — C0 là màn khám phá (screen), không phải trò có câu hỏi (SPEC-bang-chu)
  G('C0', 'letters', 'Bảng chữ cái', 'pencil', 1, { 3: [1, 1], 4: [1, 1], 5: [1, 1] }, true, 'alphabet'),
  // Bảng dấu thanh (SPEC-dau-thanh): 4–5 tuổi; bé 3 tuổi mặc định ẩn — bố mẹ bật trong Góc bố mẹ (app thêm vào khi bật)
  G('C5', 'letters', 'Bảng dấu thanh', 'bell', 1, { 3: null, 4: [1, 1], 5: [1, 1] }, true, 'tones'),
  G('C1', 'letters', 'Làm quen chữ', 'book', 1, { 3: [1, 1], 4: [1, 1], 5: [1, 1] }, true),
  G('C2', 'letters', 'Tìm chữ', 'kite', 4, { 3: [1, 2], 4: [2, 3], 5: [3, 4] }, true),
  G('C3', 'letters', 'Chữ đầu tiên', 'fish', 3, { 3: null, 4: [1, 2], 5: [2, 3] }, true),
  G('C4', 'letters', 'Chữ hoa – chữ thường', 'pencil', 3, { 3: null, 4: null, 5: [1, 3] }, true),
  // 🏅 Thử thách — toán tư duy kiểu TIMO (SPEC-timo). Mọi tuổi bắt đầu b1; cột tuổi là bậc cao nhất.
  // Bé 3 tuổi: tab ẩn, bố mẹ bật thì chơi theo khoảng của bé 4 tuổi (rangeFor).
  G('O1', 'challenge', 'Dãy số bí ẩn', 'train', 4, { 3: null, 4: [1, 2], 5: [1, 4] }, true, null, 'num'),
  G('O2', 'challenge', 'Ô số bí ẩn', 'gift', 5, { 3: null, 4: [1, 2], 5: [1, 5] }, true, null, 'num'),
  G('O3', 'challenge', 'Số nào đây?', 'flag', 4, { 3: null, 4: [1, 2], 5: [1, 4] }, true, null, 'num'),
  G('O4', 'challenge', 'Đếm hình ẩn', 'house', 5, { 3: null, 4: [1, 2], 5: [1, 5] }, true, null, 'shape'),
  G('O5', 'challenge', 'Hai cái cân', 'scale', 3, { 3: null, 4: [1, 1], 5: [1, 3] }, true, null, 'shape'),
  G('O6', 'challenge', 'Thứ mấy?', 'sunrise', 3, { 3: null, 4: [1, 2], 5: [1, 3] }, true, null, 'shape'),
  G('O7', 'challenge', 'Chia đều', 'cake', 3, { 3: null, 4: [1, 1], 5: [1, 3] }, true, null, 'share'),
  G('O8', 'challenge', 'Có mấy cách?', 'ice-cream', 3, { 3: null, 4: null, 5: [1, 3] }, true, null, 'share'),
  // O9 Đề luyện: màn riêng (không theo khung 5 câu), mở khi đủ điều kiện (SPEC-timo H)
  G('O9', 'challenge', 'Đề luyện', 'star', 1, { 3: null, 4: null, 5: [1, 1] }, true, 'exam', 'share'),
];

/** Nhóm thẻ trong tab Thử thách (SPEC-timo A). */
export const GROUPS = [
  { id: 'num', icon: '🔢' },
  { id: 'shape', icon: '🔺' },
  { id: 'share', icon: '🍰' },
];

export const TABS = [
  { id: 'math', name: 'Toán', icon: '🔢' },
  { id: 'logic', name: 'Tư duy', icon: '🧩' },
  { id: 'letters', name: 'Chữ', icon: '🔤' },
  { id: 'challenge', name: 'Thử thách', icon: '🏅' },
];

/** Các trò hiện ở một tab với một tuổi (trò có ages[tuổi] = null thì ẩn). */
export const gamesFor = (tab, age) => GAMES.filter((g) => g.tab === tab && g.ages[age]);
export const gameById = (id) => GAMES.find((g) => g.id === id);

/** Tab Thử thách có hiện không: bố mẹ chọn (true / false), chưa chọn thì theo tuổi (4–5 tuổi). */
export const challengeShown = (age, setting) => (typeof setting === 'boolean' ? setting : age >= 4);

/**
 * Khoảng bậc [bắt đầu, cao nhất] của một trò với tuổi đang chọn.
 * Thử thách: bé 3 tuổi (bố mẹ bật tab) dùng khoảng của 4 tuổi; "Mở mọi bậc" → [1, số bậc].
 */
export function rangeFor(g, age, { challengeAll = false } = {}) {
  if (g.tab === 'challenge') {
    if (challengeAll) return [1, g.levels];
    return g.ages[age] ?? g.ages[4];
  }
  return g.ages[age] ?? g.ages[5];
}

/** Thẻ trò của tab Thử thách theo tuổi (bé 3 tuổi thấy như bé 4 tuổi). */
export const challengeGames = (age) => GAMES.filter((g) => g.tab === 'challenge' && (g.ages[age] ?? (age === 3 ? g.ages[4] : null)));

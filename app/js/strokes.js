// NÉT CHỮ (SPEC-bang-chu mục 4): chữ in kiểu mẫu giáo, mỗi chữ là danh sách nét theo đúng THỨ TỰ và HƯỚNG viết.
// Khung 100 × 130. Chữ thường: dòng trên y = 15, dòng giữa (chiều cao chữ x) y = 55, dòng kẻ chân y = 100, đuôi xuống tới y = 125.
// Chữ hoa: cao từ y = 25 đến y = 100. Dấu phụ (mũ, trăng, râu, gạch) là nét CUỐI, nằm phía trên.
// Nét cong của o, c, a, d, g, q bắt đầu ở phía phải trên, đi ngược chiều kim đồng hồ (cách viết thông thường).

export const VIEW = { w: 100, h: 130, top: 15, mid: 55, base: 100, low: 125, cap: 25 };

// ---------- Nét dùng chung ----------
const BOWL_L = 'M72 66 C66 55 52 54 44 56 C32 60 28 72 28 78 C28 90 36 100 48 100 C60 100 70 92 72 82'; // vòng tròn của a, d, g, q (mở bên phải)
const BOWL_R = 'M30 70 C38 56 70 54 72 76 C74 96 50 104 30 94'; // vòng của b, p (mở bên trái)
const O_LOW = 'M50 55 C34 55 28 68 28 78 C28 90 36 100 50 100 C64 100 72 90 72 78 C72 66 64 55 50 55';
const E_LOW = 'M30 78 L72 78 C72 62 62 55 50 55 C36 55 28 66 28 78 C28 92 38 100 52 100 C62 100 68 96 72 90';
const U_LOW = 'M30 55 L30 84 C30 96 38 100 48 100 C60 100 70 92 70 80';
const HUMP = 'M30 72 C36 58 50 55 58 55 C68 55 72 62 72 72 L72 100';
const O_CAP = 'M50 25 C34 25 26 44 26 62 C26 82 36 100 50 100 C64 100 74 82 74 62 C74 44 66 25 50 25';
// Dấu phụ
const HAT_LOW = 'M38 46 L50 34 L62 46';       // mũ ^ (â, ê, ô)
const BREVE_LOW = 'M38 36 C42 47 58 47 62 36'; // trăng (ă)
const HAT_CAP = 'M38 18 L50 7 L62 18';
const BREVE_CAP = 'M38 8 C42 19 58 19 62 8';

export const LOWER = {
  a: [BOWL_L, 'M72 55 L72 100'],
  ă: [BOWL_L, 'M72 55 L72 100', BREVE_LOW],
  â: [BOWL_L, 'M72 55 L72 100', HAT_LOW],
  b: ['M30 15 L30 100', BOWL_R],
  c: ['M72 64 C64 54 46 54 38 60 C28 68 28 90 40 97 C50 103 64 101 72 92'],
  d: [BOWL_L, 'M72 15 L72 100'],
  đ: [BOWL_L, 'M72 15 L72 100', 'M58 32 L86 32'],
  e: [E_LOW],
  ê: [E_LOW, HAT_LOW],
  g: [BOWL_L, 'M72 55 L72 108 C72 122 56 126 44 122 C38 120 34 116 32 112'],
  h: ['M30 15 L30 100', HUMP],
  i: ['M50 55 L50 100', 'M50 37 L50 39'],
  k: ['M32 15 L32 100', 'M70 55 L32 82', 'M45 73 L72 100'],
  l: ['M50 15 L50 100'],
  m: ['M22 55 L22 100', 'M22 70 C26 58 34 55 40 55 C48 55 50 62 50 70 L50 100', 'M50 70 C54 58 62 55 68 55 C76 55 78 62 78 70 L78 100'],
  n: ['M30 55 L30 100', HUMP],
  o: [O_LOW],
  ô: [O_LOW, HAT_LOW],
  ơ: [O_LOW, 'M70 62 C78 60 82 54 80 47'],
  p: ['M30 55 L30 125', BOWL_R],
  q: [BOWL_L, 'M72 55 L72 125'],
  r: ['M34 55 L34 100', 'M34 74 C38 60 48 55 58 55 C64 55 68 57 70 60'],
  s: ['M70 62 C64 55 54 54 46 55 C34 57 32 70 42 75 L58 81 C70 85 70 98 56 100 C46 102 36 99 30 92'],
  t: ['M46 30 L46 92 C46 99 52 101 62 100', 'M32 55 L64 55'],
  u: [U_LOW, 'M70 55 L70 100'],
  ư: [U_LOW, 'M70 55 L70 100', 'M70 60 C78 58 84 52 82 45'],
  v: ['M28 55 L50 100 L72 55'],
  x: ['M30 55 L70 100', 'M70 55 L30 100'],
  y: ['M28 55 L50 100', 'M72 55 L50 100 L40 124'],
};

const A_CAP = ['M50 25 L26 100', 'M50 25 L74 100', 'M35 74 L65 74'];
const D_CAP = ['M30 25 L30 100', 'M30 25 L48 25 C68 25 74 44 74 62 C74 82 66 100 48 100 L30 100'];
const E_CAP = ['M32 25 L32 100', 'M32 25 L70 25', 'M32 62 L64 62', 'M32 100 L70 100'];
const P_CAP = ['M32 25 L32 100', 'M32 25 L54 25 C76 25 76 64 54 64 L32 64'];
const U_CAP = 'M28 25 L28 76 C28 92 38 100 50 100 C62 100 72 92 72 76 L72 25';

export const UPPER = {
  a: A_CAP,
  ă: [...A_CAP, BREVE_CAP],
  â: [...A_CAP, HAT_CAP],
  b: ['M32 25 L32 100', 'M32 25 L54 25 C70 25 72 48 54 60 L32 60', 'M54 60 C76 60 76 100 54 100 L32 100'],
  c: ['M74 36 C66 26 56 25 50 25 C34 25 26 44 26 62 C26 82 36 100 52 100 C62 100 70 96 74 88'],
  d: D_CAP,
  đ: [...D_CAP, 'M20 62 L44 62'],
  e: E_CAP,
  ê: [...E_CAP, HAT_CAP],
  g: ['M74 36 C66 26 56 25 50 25 C34 25 26 44 26 62 C26 82 36 100 52 100 C64 100 74 92 74 80 L74 66 L56 66'],
  h: ['M28 25 L28 100', 'M72 25 L72 100', 'M28 62 L72 62'],
  i: ['M50 25 L50 100'],
  k: ['M30 25 L30 100', 'M72 25 L30 70', 'M46 54 L74 100'],
  l: ['M32 25 L32 100 L70 100'],
  m: ['M22 100 L22 25 L50 72 L78 25 L78 100'],
  n: ['M28 100 L28 25 L72 100 L72 25'],
  o: [O_CAP],
  ô: [O_CAP, HAT_CAP],
  ơ: [O_CAP, 'M70 32 C80 30 86 22 84 14'],
  p: P_CAP,
  q: [O_CAP, 'M56 84 L76 104'],
  r: [...P_CAP, 'M50 64 L74 100'],
  s: ['M72 34 C66 27 58 25 50 25 C36 25 28 34 30 46 C32 56 44 59 54 62 C68 66 74 74 72 86 C70 96 60 100 50 100 C40 100 32 96 28 90'],
  t: ['M24 25 L76 25', 'M50 25 L50 100'],
  u: [U_CAP],
  ư: [U_CAP, 'M72 30 C80 28 86 20 84 12'],
  v: ['M24 25 L50 100 L76 25'],
  x: ['M28 25 L72 100', 'M72 25 L28 100'],
  y: ['M26 25 L50 62', 'M74 25 L50 62 L50 100'],
};

/** Các nét của một chữ: case = 'lower' | 'upper'. */
export const strokesOf = (ch, kase = 'lower') => (kase === 'upper' ? UPPER : LOWER)[ch] ?? [];

/** Toạ độ điểm đầu của một nét (chữ "M x y" đầu tiên) — để đặt chấm + số thứ tự nét. */
export function startPoint(d) {
  const m = /^M\s*(-?[\d.]+)\s+(-?[\d.]+)/.exec(d);
  return m ? { x: Number(m[1]), y: Number(m[2]) } : { x: 0, y: 0 };
}

/** Toạ độ điểm cuối của một nét (cặp số cuối cùng). */
export function endPoint(d) {
  const c = (d.match(/-?[\d.]+/g) ?? []).map(Number);
  return { x: c[c.length - 2], y: c[c.length - 1] };
}

/**
 * Thông tin đầy đủ từng nét (SPEC-bang-chu 4): thứ tự, đường vẽ, điểm đầu (có chấm + số), điểm cuối.
 * Hướng viết = từ điểm đầu tới điểm cuối, nằm sẵn trong đường vẽ (một nguồn dữ liệu duy nhất).
 */
export const strokeInfo = (ch, kase = 'lower') => strokesOf(ch, kase).map((path, k) => ({ order: k + 1, path, start: startPoint(path), end: endPoint(path) }));

/** Mọi số toạ độ trong các nét (để test chữ nằm trong khung). */
export const coords = (d) => (d.match(/-?[\d.]+/g) ?? []).map(Number);

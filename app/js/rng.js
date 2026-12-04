// Số ngẫu nhiên có hạt giống (SPEC mục 8): cùng hạt giống → cùng bộ câu (test được).

/** Bộ sinh số ngẫu nhiên mulberry32: trả về hàm () → [0, 1). */
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Số nguyên trong [lo, hi]. */
export const int = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
/** Một phần tử ngẫu nhiên. */
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
/** Bản xáo trộn (Fisher–Yates), không sửa mảng gốc. */
export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
/** k phần tử khác nhau. */
export const sample = (rng, arr, k) => shuffle(rng, arr).slice(0, k);

/**
 * Chọn đáp án + các lựa chọn số: `count` số khác nhau trong [lo, hi], có `answer`, vị trí đáp án xáo đều.
 * Lựa chọn nhiễu ưu tiên số gần đáp án (±1, ±2) để câu có ý nghĩa.
 */
export function numberChoices(rng, answer, count, lo, hi) {
  const near = shuffle(rng, [answer - 1, answer + 1, answer - 2, answer + 2, answer + 3, answer - 3]).filter((x) => x >= lo && x <= hi);
  const rest = shuffle(rng, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).filter((x) => x !== answer && !near.includes(x));
  const pool = [...near, ...rest].slice(0, count - 1);
  return shuffle(rng, [answer, ...pool]);
}

/**
 * Sinh `count` câu không trùng (theo key) bằng hàm make(rng); thử lại tối đa vài lần nếu trùng.
 * Đáp án (answerKey) không lặp quá 2 lần liền.
 */
export function uniqueQuestions(rng, count, make, key = (q) => JSON.stringify(q), answerKey = (q) => q.answer) {
  const out = [];
  const seen = new Set();
  for (let tries = 0; out.length < count && tries < count * 60; tries++) {
    const q = make(rng);
    const k = key(q);
    const n = out.length;
    const threeInRow = n >= 2 && answerKey(out[n - 1]) === answerKey(q) && answerKey(out[n - 2]) === answerKey(q);
    if (seen.has(k) || threeInRow) continue;
    seen.add(k);
    out.push(q);
  }
  while (out.length < count) out.push(make(rng)); // phạm vi quá hẹp (hiếm): chấp nhận trùng
  return out;
}

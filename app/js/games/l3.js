// L3 Ghép đôi (SPEC 4.2): nối hai cột — chạm một hình bên trái rồi chạm hình bên phải (hoặc ngược lại).
// Bậc: b1 2 cặp giống hệt · b2 3 cặp giống hệt · b3 3 cặp theo nghĩa · b4 4 cặp theo nghĩa.
// Nối đúng một cặp: hai hình cùng màu, khoá lại. Nối sai: tính một lần thử (gợi ý tăng dần như mọi trò).
// Nối đủ các cặp → api.submit('complete').
// Cặp theo nghĩa: mỗi hình bên trái chỉ hợp với ĐÚNG MỘT hình bên phải (test kiểm tra).

import { makeRng, pick, shuffle, sample, uniqueQuestions } from '../rng.js';
import { itemImg, lookAlike } from '../items.js';
import { COUNTABLE, flashEl } from './common.js';

export const PAIRS = {
  food: [['dog', 'bone'], ['cat', 'fish'], ['monkey', 'banana'], ['rabbit', 'carrot'], ['bee', 'flower'], ['mouse', 'cheese'], ['bear', 'honey'], ['chicken', 'corn'], ['cow', 'greens']],
  together: [['pencil', 'book'], ['socks', 'shoe'], ['spoon', 'rice'], ['umbrella', 'cloud'], ['key', 'house'], ['milk', 'cookie'], ['toothbrush', 'soap'], ['bucket', 'shell']],
};
export const LEVELS = { 1: { kind: 'same', n: 2 }, 2: { kind: 'same', n: 3 }, 3: { kind: 'meaning', n: 3 }, 4: { kind: 'meaning', n: 4 } };
export const PAIR_COLORS = ['#ff6b6b', '#4c9be8', '#2fb36b', '#f4a024'];

function makeQuestion(r, L) {
  let kind = L.kind, pairs;
  if (kind === 'same') {
    let ids;
    do { ids = sample(r, COUNTABLE, L.n); } while (ids.some((a, i) => ids.some((b, j) => i !== j && lookAlike(a, b))));
    pairs = ids.map((id) => [id, id]);
  } else {
    kind = pick(r, ['food', 'together']);
    pairs = sample(r, PAIRS[kind], L.n);
  }
  return { kind, left: pairs.map((p) => p[0]), right: shuffle(r, pairs.map((p) => p[1])), pairs, answer: 'complete' };
}

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  return uniqueQuestions(makeRng(seed), count, (r) => ({ level, ...makeQuestion(r, L) }), (q) => q.left.join(), () => 'complete');
}

/** Hình bên phải ghép đúng với hình bên trái thứ k. */
export const partnerOf = (q, k) => q.pairs[k][1];
export const check = (q, a) => a === 'complete';
export const ask = (q) => ({ ids: [`l3.${q.kind}`] });
export const missKey = (q) => q.kind;

export function render(root, q, api) {
  root.innerHTML = `
    <div class="l3">
      <div class="col left">${q.left.map((id, k) => `<button type="button" class="card-pic" data-side="L" data-k="${k}" aria-label="${id}">${itemImg(id)}</button>`).join('')}</div>
      <div class="col right">${q.right.map((id, k) => `<button type="button" class="card-pic" data-side="R" data-k="${k}" aria-label="${id}">${itemImg(id)}</button>`).join('')}</div>
    </div>`;
  const L = [...root.querySelectorAll('[data-side=L]')];
  const R = [...root.querySelectorAll('[data-side=R]')];
  let sel = null; // nút đang chọn
  let matched = 0;
  const rightFor = (k) => R.find((b) => !b.dataset.done && q.right[Number(b.dataset.k)] === partnerOf(q, k));

  function link(lb, rb) {
    const color = PAIR_COLORS[matched % PAIR_COLORS.length];
    for (const b of [lb, rb]) { b.dataset.done = '1'; b.style.setProperty('--pc', color); b.classList.add('matched'); b.classList.remove('selected', 'glow'); flashEl(b, 'pop'); }
    matched++;
    api.sound.click();
    if (matched === q.pairs.length) api.submit('complete');
  }

  function tap(b) {
    if (api.isDemo() || b.dataset.done) return;
    if (!sel || sel.dataset.side === b.dataset.side) {
      sel?.classList.remove('selected');
      sel = b;
      b.classList.add('selected');
      return;
    }
    const lb = sel.dataset.side === 'L' ? sel : b;
    const rb = sel.dataset.side === 'L' ? b : sel;
    sel.classList.remove('selected');
    sel = null;
    if (q.right[Number(rb.dataset.k)] === partnerOf(q, Number(lb.dataset.k))) link(lb, rb);
    else { flashEl(lb, 'shake'); flashEl(rb, 'shake'); api.submit({ wrong: [lb.dataset.k, rb.dataset.k] }); }
  }
  [...L, ...R].forEach((b) => b.addEventListener('click', () => tap(b)));

  async function linkOne() {
    const k = L.findIndex((b) => !b.dataset.done);
    if (k < 0) return;
    const rb = rightFor(k);
    L[k].classList.add('selected');
    await api.say(q.kind === 'food' ? [`item.${q.left[k]}`, 'l3.likes', `item.${partnerOf(q, k)}`] : [`item.${q.left[k]}`, 'l3.with', `item.${partnerOf(q, k)}`]);
    link(L[k], rb);
  }

  return {
    async hint(n) {
      if (n === 2) await api.say(`l3.hint2.${q.kind}`);
      else if (n === 3) { await linkOne(); if (matched < q.pairs.length) await api.say('l3.goOn'); }
      else {
        const k = L.findIndex((b) => !b.dataset.done);
        if (k >= 0) { L[k].classList.add('glow'); rightFor(k).classList.add('glow'); }
        await api.say('round.look');
      }
    },
    async demo() {
      while (matched < q.pairs.length && !api.gone()) { await linkOne(); await api.wait(300); }
      await api.wait(800);
    },
    shake() {},
  };
}

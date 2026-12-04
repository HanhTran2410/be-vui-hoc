// L7 Nhớ hình (SPEC 4.2): lật thẻ tìm cặp giống nhau. Tối đa 2 thẻ mở cùng lúc, úp lại sau 1,2 giây.
// Bậc: b1 2 thẻ (1 cặp), xem trước 3 giây · b2 4 thẻ, xem trước 3 giây · b3 6 thẻ · b4 8 thẻ.
// Lật sai là chuyện bình thường của trò nhớ → KHÔNG tính "sai", không gợi ý. Lật sai nhiều (> số cặp + 1) thì
// câu đó không tính "đúng ngay" (để bậc không tăng quá nhanh). Lật hết các cặp → 'complete'.

import { makeRng, shuffle, sample, uniqueQuestions } from '../rng.js';
import { itemImg, lookAlike } from '../items.js';
import { COUNTABLE, flashEl } from './common.js';

export const LEVELS = { 1: { pairs: 1, preview: 3000 }, 2: { pairs: 2, preview: 3000 }, 3: { pairs: 3, preview: 0 }, 4: { pairs: 4, preview: 0 } };
export const FLIP_BACK = 1200;

function makeQuestion(r, L) {
  let ids;
  do { ids = sample(r, COUNTABLE, L.pairs); } while (ids.some((a, i) => ids.some((b, j) => i !== j && lookAlike(a, b))));
  return { cards: shuffle(r, [...ids, ...ids]), preview: L.preview, answer: 'complete' };
}

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  return uniqueQuestions(makeRng(seed), count, (r) => ({ level, ...makeQuestion(r, L) }), (q) => q.cards.join(), () => 'complete');
}

export const check = (q, a) => a === 'complete';
export const ask = (q) => ({ ids: [q.preview ? 'l7.look' : 'l7.ask'] });
export const missKey = (q) => `${q.cards.length}`;

export function render(root, q, api) {
  root.innerHTML = `<div class="l7 n${q.cards.length}">${q.cards.map((id, k) => `<button type="button" class="mem-card" data-k="${k}" data-id="${id}" aria-label="thẻ ${k + 1}"><span class="face">${itemImg(id)}</span><span class="back">?</span></button>`).join('')}</div>`;
  const cards = [...root.querySelectorAll('.mem-card')];
  let open = [], found = 0, misses = 0, lock = false, peeking = !!q.preview;

  if (q.preview) {
    cards.forEach((c) => c.classList.add('up'));
    api.wait(q.preview).then(() => { cards.forEach((c) => c.classList.remove('up')); peeking = false; if (!api.isDemo()) api.say('l7.ask'); });
  }

  async function flip(c) {
    if (lock || peeking || c.classList.contains('up')) return;
    c.classList.add('up');
    api.sound.click();
    open.push(c);
    if (open.length < 2) return;
    const [a, b] = open;
    open = [];
    if (a.dataset.id === b.dataset.id) {
      a.classList.add('found'); b.classList.add('found');
      flashEl(a, 'pop'); flashEl(b, 'pop');
      found++;
      if (found * 2 === cards.length) api.submit('complete');
      else api.say('l7.pair');
      return;
    }
    misses++;
    if (misses > q.cards.length / 2 + 1) api.noteMiss();
    lock = true;
    await api.wait(FLIP_BACK);
    a.classList.remove('up'); b.classList.remove('up');
    lock = false;
  }
  cards.forEach((c) => c.addEventListener('click', () => { if (!api.isDemo()) flip(c); }));

  return {
    async hint() {},
    async demo() {
      if (q.preview) await api.wait(q.preview + 200);
      peeking = false;
      const ids = [...new Set(q.cards)];
      for (const id of ids) {
        for (const c of cards.filter((x) => x.dataset.id === id)) { await api.wait(400); await flip(c); }
      }
      await api.wait(900);
    },
  };
}

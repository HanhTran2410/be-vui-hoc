// T3 Nhiều hơn – ít hơn (SPEC 4.1): hai nhóm cùng loại đồ, cùng cỡ; bé chạm bên nhiều hơn / ít hơn,
// bậc 4 có nút "=" khi hai bên bằng nhau.
// Bậc: b1 1 vs 3, hai hàng đối diện · b2 ≤ 5, chênh ≥ 2, hai hàng · b3 ≤ 7, chênh ≥ 1, nhiều / ít, rải trong ô cùng cỡ
//      · b4 ≤ 9, thêm "bằng nhau" (≈ 1/3 số câu).
// Hai nhóm đặt trong hai ô BẰNG NHAU, cùng lưới ô, để khoảng trống không gợi ý đáp án.

import { makeRng, int, pick, shuffle, uniqueQuestions } from '../rng.js';
import { num } from '../lines.js';
import { itemImg } from '../items.js';
import { COUNTABLE, countAloud, flashEl } from './common.js';

export const LEVELS = {
  1: { max: 3, minDiff: 2, asks: ['more'], layout: 'rows', fixed: [1, 3] },
  2: { max: 5, minDiff: 2, asks: ['more'], layout: 'rows' },
  3: { max: 7, minDiff: 1, asks: ['more', 'fewer'], layout: 'boxes' },
  4: { max: 9, minDiff: 1, asks: ['more', 'fewer'], layout: 'boxes', equal: true },
};
export const GRID = 12; // số ô của mỗi bên khi rải (4 × 3)

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  const rng = makeRng(seed);
  return uniqueQuestions(rng, count, (r) => {
    const askKind = pick(r, L.asks);
    let a, b;
    if (L.fixed) [a, b] = shuffle(r, L.fixed);
    else if (L.equal && r() < 0.34) { a = b = int(r, 2, L.max); }
    else {
      do { a = int(r, 1, L.max); b = int(r, 1, L.max); } while (Math.abs(a - b) < L.minDiff);
    }
    const answer = a === b ? 'same' : (askKind === 'more') === (a > b) ? 'A' : 'B';
    const spots = (n) => shuffle(r, Array.from({ length: GRID }, (_, k) => k)).slice(0, n).sort((x, y) => x - y);
    return { level, item: pick(r, COUNTABLE), a, b, ask: askKind, layout: L.layout, hasEqual: !!L.equal, spotsA: spots(a), spotsB: spots(b), answer };
  }, (q) => `${q.a}-${q.b}-${q.ask}`);
}

export const check = (q, a) => a === q.answer;
export const ask = (q) => ({ ids: [`t3.${q.ask}`, q.hasEqual ? 't3.orSame' : 't3.ask2'] });
export const missKey = (q) => (q.answer === 'same' ? 'same' : q.ask);

export function render(root, q, api) {
  const side = (key, n, spots) => {
    const cells = q.layout === 'rows'
      ? Array.from({ length: n }, (_, k) => `<span class="cell">${itemImg(q.item)}</span>`).join('')
      : Array.from({ length: GRID }, (_, k) => `<span class="cell">${spots.includes(k) ? itemImg(q.item) : ''}</span>`).join('');
    return `<button type="button" class="side-box ${q.layout}" data-side="${key}" aria-label="Bên ${key === 'A' ? 'trên' : 'dưới'}">${cells}<span class="side-count"></span></button>`;
  };
  root.innerHTML = `
    <div class="t3 ${q.layout}">
      ${side('A', q.a, q.spotsA)}
      ${q.hasEqual ? '<button type="button" class="eq-btn" data-side="same" aria-label="Bằng nhau">=</button>' : '<div class="eq-gap"></div>'}
      ${side('B', q.b, q.spotsB)}
    </div>`;
  const boxes = [...root.querySelectorAll('[data-side]')];
  const box = (k) => boxes.find((b) => b.dataset.side === k);
  boxes.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(b.dataset.side); }));
  const imgs = (k) => [...box(k).querySelectorAll('img')];

  /** Gợi ý 2: xếp lại thành hai hàng đối diện từng cái; cái thừa sáng lên. */
  function pairUp() {
    for (const k of ['A', 'B']) {
      const n = k === 'A' ? q.a : q.b;
      const el = box(k);
      el.classList.remove('boxes');
      el.classList.add('rows');
      el.innerHTML = Array.from({ length: n }, () => `<span class="cell">${itemImg(q.item)}</span>`).join('') + '<span class="side-count"></span>';
    }
    root.querySelector('.t3').classList.replace('boxes', 'rows');
    const m = Math.min(q.a, q.b);
    for (const k of ['A', 'B']) [...box(k).querySelectorAll('.cell')].forEach((c, j) => c.classList.add(j < m ? 'paired' : 'extra'));
  }
  async function countSide(k) {
    const list = imgs(k);
    const label = box(k).querySelector('.side-count');
    await countAloud(api, list.length, (j) => { flashEl(list[j - 1].parentElement, 'pop'); label.textContent = String(j); });
  }

  return {
    async hint(n) {
      if (n === 2) { pairUp(); await api.say('t3.hint2'); }
      else if (n === 3) {
        await countSide('A');
        await countSide('B');
        await api.say(['t3.thisSide', num(q.a), 't3.otherSide', num(q.b)]);
        const a = ask(q);
        await api.say(a.ids);
      } else {
        box(q.answer).classList.add('glow');
        await api.say('round.look');
      }
    },
    async demo() {
      await countSide('A');
      await countSide('B');
      await api.say(q.answer === 'same' ? ['t3.thisSide', num(q.a), 't3.otherSide', num(q.b), 't3.sameSay'] : ['t3.thisSide', num(q.a), 't3.otherSide', num(q.b)]);
      box(q.answer).classList.add('glow');
      await api.wait(600);
      flashEl(box(q.answer), 'press');
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) { box(a)?.classList.add('is-right'); },
    shake(a) { flashEl(box(a), 'shake'); },
  };
}

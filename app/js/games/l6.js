// L6 Sắp thứ tự (SPEC 4.2): chạm lần lượt các tranh để xếp vào ô 1 – 2 – 3 (– 4).
// Bậc: b1 kích thước nhỏ → to (3 tranh) · b2 chuyện lớn lên (3 tranh) · b3 4 tranh (lớn lên, buổi trong ngày).
// SPEC: tách hai loại — thứ tự KÍCH THƯỚC và thứ tự THỜI GIAN / câu chuyện — không trộn trong một lượt.
// Chạm đúng tranh tiếp theo: tranh vào ô. Chạm sai: tranh lắc, tính một lần thử. Xếp đủ → 'complete'.

import { makeRng, pick, shuffle, uniqueQuestions } from '../rng.js';
import { itemImg } from '../items.js';
import { COUNTABLE, flashEl } from './common.js';

export const STORIES = {
  chicken: ['egg', 'hatching', 'chick', 'chicken'],
  plant: ['seedling', 'potted', 'tulip'],
  person: ['baby', 'child', 'adult', 'elder'],
  day: ['sunrise', 'sun', 'sunset', 'night'],
};
/** Bản 3 tranh của câu chuyện (bỏ bớt một bước ở giữa, vẫn đúng thứ tự). */
const THREE = { chicken: ['egg', 'chick', 'chicken'], plant: ['seedling', 'potted', 'tulip'], person: ['baby', 'child', 'adult'] };
export const LEVELS = { 1: { kind: 'size', n: 3 }, 2: { kind: 'story', n: 3 }, 3: { kind: 'story', n: 4 } };
const SCALES = { 3: [0.45, 0.72, 1], 4: [0.4, 0.6, 0.8, 1] };

function makeQuestion(r, L) {
  if (L.kind === 'size') {
    const item = pick(r, COUNTABLE);
    const seq = SCALES[L.n].map((s) => ({ item, scale: s }));
    return { kind: 'size', story: null, seq, order: shuffle(r, seq.map((_, k) => k)), answer: 'complete' };
  }
  const pool = L.n === 3 ? THREE : Object.fromEntries(Object.entries(STORIES).filter(([, v]) => v.length === 4));
  const story = pick(r, Object.keys(pool));
  const seq = pool[story].map((item) => ({ item, scale: 1 }));
  let order;
  do { order = shuffle(r, seq.map((_, k) => k)); } while (order.every((v, k) => v === k)); // không bày sẵn đúng thứ tự
  return { kind: 'story', story, seq, order, answer: 'complete' };
}

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  return uniqueQuestions(makeRng(seed), count, (r) => ({ level, ...makeQuestion(r, L) }), (q) => (q.story ?? q.seq[0].item) + q.order.join(), () => 'complete');
}

export const check = (q, a) => a === 'complete';
export const ask = (q) => ({ ids: [q.kind === 'size' ? 'l6.size' : 'l6.story'] });
export const missKey = (q) => q.story ?? 'size';

export function render(root, q, api) {
  const n = q.seq.length;
  root.innerHTML = `
    <div class="l6 n${n}">
      <div class="slots">${q.seq.map((_, k) => `<span class="slot" data-slot="${k}"><b>${k + 1}</b></span>`).join('')}</div>
      <div class="tray">${q.order.map((step) => `<button type="button" class="card-pic" data-step="${step}" aria-label="tranh">${q.kind === 'size'
        ? `<span class="sized" style="--s:${q.seq[step].scale}">${itemImg(q.seq[step].item)}</span>` : itemImg(q.seq[step].item)}</button>`).join('')}</div>
    </div>`;
  const cards = [...root.querySelectorAll('.tray .card-pic')];
  const slots = [...root.querySelectorAll('.slot')];
  let placed = 0;
  const cardOf = (step) => cards.find((c) => Number(c.dataset.step) === step);

  function place(c) {
    slots[placed].appendChild(c);
    c.dataset.done = '1';
    c.classList.remove('glow');
    flashEl(c, 'pop');
    api.sound.click();
    placed++;
    if (placed === n) api.submit('complete');
  }
  cards.forEach((c) => c.addEventListener('click', () => {
    if (api.isDemo() || c.dataset.done) return;
    if (Number(c.dataset.step) === placed) place(c);
    else { flashEl(c, 'shake'); api.submit({ wrong: c.dataset.step }); }
  }));

  async function placeNext() {
    const c = cardOf(placed);
    if (!c) return;
    c.classList.add('glow');
    if (q.kind === 'story') await api.say([placed === 0 ? 'l6.first' : 'l6.then', `item.${q.seq[placed].item}`]);
    else await api.wait(500);
    place(c);
  }

  return {
    async hint(k) {
      if (k === 2) await api.say(`l6.hint.${q.story ?? 'size'}`);
      else if (k === 3) { await placeNext(); if (placed < n) await api.say('l6.goOn'); }
      else { cardOf(placed)?.classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      while (placed < n && !api.gone()) { await placeNext(); await api.wait(250); }
      await api.wait(800);
    },
    shake() {},
  };
}

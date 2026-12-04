// T1 Đếm (SPEC 4.1): bé chạm từng đồ để đếm (Cú đếm theo, chạm lại không đếm lặp), rồi chọn số.
// Bậc: b1 1–3 (2 nút) · b2 1–5 (3 nút) · b3 1–10 (3 nút) · b4 1–20 xếp khung 10 ô (4 nút).

import { makeRng, int, pick, numberChoices, uniqueQuestions } from '../rng.js';
import { num } from '../lines.js';
import { COUNTABLE, thingHtml, numBtnHtml, countAloud, flashEl } from './common.js';

export const LEVELS = {
  1: { lo: 1, hi: 3, choices: 2 },
  2: { lo: 1, hi: 5, choices: 3 },
  3: { lo: 1, hi: 10, choices: 3 },
  4: { lo: 3, hi: 20, choices: 4, frames: true },
};

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  const rng = makeRng(seed);
  return uniqueQuestions(rng, count, (r) => {
    const n = int(r, L.lo, L.hi);
    return { level, item: pick(r, COUNTABLE), n, choices: numberChoices(r, n, L.choices, level === 4 ? 1 : L.lo, L.hi), frames: !!L.frames, answer: n };
  }, (q) => `${q.n}`);
}

export const check = (q, a) => Number(a) === q.answer;
export const ask = (q) => ({ ids: ['t1.ask', `item.${q.item}`, 't1.ask2'] });
export const missKey = (q) => q.n;

export function render(root, q, api) {
  const things = Array.from({ length: q.n }, (_, k) => thingHtml(q.item, k)).join('');
  root.innerHTML = `
    <div class="t1">
      <div class="things ${q.frames ? 'frames' : ''} n${Math.min(q.n, 12)}">${things}</div>
      <div class="choices">${q.choices.map((n) => numBtnHtml(n)).join('')}</div>
    </div>`;
  const items = [...root.querySelectorAll('.thing')];
  const btns = [...root.querySelectorAll('.num-btn')];
  let counted = 0;
  let guided = false; // gợi ý lần 2: chỉ đồ đang sáng mới đếm được

  function mark(el) {
    counted++;
    el.classList.add('counted');
    el.dataset.c = String(counted);
    el.classList.remove('glow');
  }
  function reset() {
    counted = 0;
    items.forEach((el) => { el.classList.remove('counted', 'glow'); delete el.dataset.c; });
  }

  items.forEach((el) => el.addEventListener('click', () => {
    if (api.isDemo() || el.classList.contains('counted')) { flashEl(el, 'nudge'); return; }
    if (guided && !el.classList.contains('glow')) return;
    mark(el);
    api.sound.click();
    api.say(num(counted), { gap: 0 });
    if (guided) {
      const nextEl = items.find((x) => !x.classList.contains('counted'));
      if (nextEl) nextEl.classList.add('glow');
      else { guided = false; api.say(['t1.there', num(q.n), `item.${q.item}`]); }
    }
  }));
  btns.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(Number(b.dataset.n)); }));

  async function countAll() {
    reset();
    await countAloud(api, q.n, (k) => { mark(items[k - 1]); flashEl(items[k - 1]); });
  }

  return {
    async hint(n) {
      if (n === 2) {
        reset();
        guided = true;
        items[0].classList.add('glow');
        await api.say('t1.hint2');
      } else if (n === 3) {
        guided = false;
        await countAll();
        await api.say(['t1.there', num(q.n), `item.${q.item}`, 't1.tap', num(q.n), 't1.tapEnd']);
      } else {
        btns.find((b) => Number(b.dataset.n) === q.answer)?.classList.add('glow');
        await api.say('round.look');
      }
    },
    async demo() {
      await countAll();
      await api.say(['t1.there', num(q.n), `item.${q.item}`]);
      const b = btns.find((x) => Number(x.dataset.n) === q.answer);
      b.classList.add('glow');
      await api.wait(700);
      flashEl(b, 'press');
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) { btns.find((b) => Number(b.dataset.n) === Number(a))?.classList.add('is-right'); },
    shake(a) { flashEl(btns.find((b) => Number(b.dataset.n) === Number(a)), 'shake'); },
  };
}

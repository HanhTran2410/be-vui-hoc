// T2 Lấy cho đủ (SPEC 4.1): "Con cho 4 quả táo vào giỏ nhé!" — chạm đồ trên khay để cho vào giỏ,
// chạm đồ trong giỏ để lấy ra, bấm ✔ Xong. Giỏ hiện chấm theo số đồ đang có.
// Bậc: b1 1–3 · b2 1–5 · b3 1–10 · b4 1–10, Cú chỉ hiện chữ số.

import { makeRng, int, pick, uniqueQuestions } from '../rng.js';
import { num } from '../lines.js';
import { itemImg } from '../items.js';
import { t } from '../i18n.js';
import { COUNTABLE, pipsHtml, numColor, countAloud, flashEl } from './common.js';

export const LEVELS = {
  1: { lo: 1, hi: 3, extra: 2 },
  2: { lo: 1, hi: 5, extra: 2 },
  3: { lo: 2, hi: 10, extra: 2 },
  4: { lo: 2, hi: 10, extra: 2, numeral: true },
};

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  const rng = makeRng(seed);
  return uniqueQuestions(rng, count, (r) => {
    const n = int(r, L.lo, L.hi);
    return { level, item: pick(r, COUNTABLE), n, tray: n + L.extra, numeral: !!L.numeral, answer: n };
  }, (q) => `${q.n}`);
}

export const check = (q, a) => Number(a) === q.answer;
export const ask = (q) => ({ ids: q.numeral ? ['t2.askNum'] : ['t2.ask', num(q.n), `item.${q.item}`, 't2.ask2'] });
export const missKey = (q) => q.n;

export function render(root, q, api) {
  root.innerHTML = `
    <div class="t2">
      ${q.numeral ? `<div class="target-num" style="--c:${numColor(q.n)}">${q.n}</div>` : ''}
      <div class="tray">${Array.from({ length: q.tray }, (_, k) => `<button type="button" class="thing" data-k="${k}" aria-label="${q.item}">${itemImg(q.item)}</button>`).join('')}</div>
      <div class="basket-row">
        <div class="basket" aria-label="Giỏ">
          <div class="in"></div>
          <div class="basket-pic">${itemImg('basket')}</div>
          <div class="pips"></div>
        </div>
        <button type="button" class="btn primary big done-btn" data-t="t2.done">${t('t2.done')}</button>
      </div>
    </div>`;
  const tray = root.querySelector('.tray');
  const inBox = root.querySelector('.basket .in');
  const pips = root.querySelector('.basket .pips');
  const doneBtn = root.querySelector('.done-btn');
  const things = [...root.querySelectorAll('.thing')];
  let filling = false; // Cú đang cho đồ vào giỏ cùng bé
  const inBasket = () => things.filter((t) => t.parentElement === inBox);

  function update() {
    const c = inBasket().length;
    pips.innerHTML = pipsHtml(c);
    root.querySelector('.t2').dataset.count = String(c);
    return c;
  }
  function put(t, toBasket) {
    (toBasket ? inBox : tray).appendChild(t);
    flashEl(t, 'pop');
    api.sound.click();
    return update();
  }
  things.forEach((t) => t.addEventListener('click', () => {
    if (api.isDemo() || filling) return;
    const c = put(t, t.parentElement === tray);
    api.say(num(c), { gap: 0 });
  }));
  doneBtn.addEventListener('click', () => {
    if (api.isDemo() || filling) return;
    const c = update();
    if (c === 0) { api.say('t2.empty'); flashEl(tray, 'nudge'); return; }
    api.submit(c);
  });

  async function fillTogether() {
    filling = true;
    inBasket().forEach((t) => tray.appendChild(t));
    update();
    await countAloud(api, q.n, () => { put(things.find((t) => t.parentElement === tray), true); });
    filling = false;
  }

  return {
    async hint(n) {
      const c = update();
      if (n === 2) {
        await api.say(['t2.inBasket', num(c), 't2.need', num(q.n), c < q.n ? 't2.more' : 't2.less']);
      } else if (n === 3) {
        await api.say('common.letsCount');
        await fillTogether();
        doneBtn.classList.add('glow');
        await api.say('t2.pressDone');
      } else {
        if (c !== q.n) await fillTogether();
        doneBtn.classList.add('glow');
        await api.say('t2.pressDone');
      }
    },
    async demo() {
      await fillTogether();
      doneBtn.classList.add('glow');
      await api.wait(600);
      flashEl(doneBtn, 'press');
      api.submit(q.n);
      await api.wait(900);
    },
    correct() { doneBtn.classList.add('is-right'); flashEl(root.querySelector('.basket'), 'pop', 700); },
    shake() { flashEl(root.querySelector('.basket'), 'shake'); },
  };
}

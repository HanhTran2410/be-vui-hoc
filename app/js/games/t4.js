// T4 Chữ số (SPEC 4.1): (a) Cú nói số, bé chạm chữ số; (b) một chữ số to, bé chạm nhóm có đúng số đồ vật.
// Bậc: b1 1–3, 2 thẻ, (a) · b2 1–5, 3 thẻ, (a) · b3 0–10, 3 lựa chọn, (a) hoặc (b) · b4 0–20, 4 lựa chọn, (a) hoặc (b ≤ 10).

import { makeRng, int, pick, numberChoices, uniqueQuestions } from '../rng.js';
import { num } from '../lines.js';
import { itemImg } from '../items.js';
import { COUNTABLE, numBtnHtml, numColor, pipsHtml, countAloud, flashEl } from './common.js';

export const LEVELS = {
  1: { lo: 1, hi: 3, choices: 2, kinds: ['say'] },
  2: { lo: 1, hi: 5, choices: 3, kinds: ['say'] },
  3: { lo: 0, hi: 10, choices: 3, kinds: ['say', 'group'] },
  4: { lo: 0, hi: 20, choices: 4, kinds: ['say', 'group'] },
};

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  const rng = makeRng(seed);
  return uniqueQuestions(rng, count, (r) => {
    const kind = pick(r, L.kinds);
    if (kind === 'group') {
      const n = int(r, 1, 10);
      return { level, kind, n, item: pick(r, COUNTABLE), choices: numberChoices(r, n, L.choices, 1, 10), answer: n };
    }
    const n = int(r, L.lo, L.hi);
    return { level, kind, n, choices: numberChoices(r, n, L.choices, L.lo, L.hi), answer: n };
  }, (q) => `${q.kind}${q.n}`);
}

export const check = (q, a) => Number(a) === q.answer;
export const ask = (q) => ({ ids: q.kind === 'group' ? ['t4.group'] : ['t4.find', num(q.n), 't4.find2', num(q.n)] });
export const missKey = (q) => q.n;

export function render(root, q, api) {
  if (q.kind === 'group') {
    root.innerHTML = `
      <div class="t4 group">
        <div class="target-num" style="--c:${numColor(q.n)}">${q.n}</div>
        <div class="groups">${q.choices.map((c) => `<button type="button" class="group-box" data-n="${c}" aria-label="nhóm">${Array.from({ length: c }, () => `<span class="cell">${itemImg(q.item)}</span>`).join('')}<span class="side-count"></span></button>`).join('')}</div>
      </div>`;
  } else {
    root.innerHTML = `
      <div class="t4 say">
        <div class="model" hidden></div>
        <div class="choices big">${q.choices.map((n) => numBtnHtml(n)).join('')}</div>
      </div>`;
  }
  const opts = [...root.querySelectorAll('[data-n]')];
  const opt = (n) => opts.find((b) => Number(b.dataset.n) === Number(n));
  opts.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(Number(b.dataset.n)); }));

  async function countGroups() {
    for (const b of opts) {
      const cells = [...b.querySelectorAll('.cell')];
      const label = b.querySelector('.side-count');
      await countAloud(api, cells.length, (j) => { flashEl(cells[j - 1], 'pop'); label.textContent = String(j); });
      await api.wait(250);
    }
  }
  async function showModel() {
    const m = root.querySelector('.model');
    m.hidden = false;
    m.innerHTML = `<span class="digit" style="--c:${numColor(q.n)}">${q.n}</span><span class="pips">${pipsHtml(q.n)}</span>`;
    const pips = [...m.querySelectorAll('.pips i')];
    pips.forEach((p) => p.classList.add('off'));
    await countAloud(api, q.n, (k) => pips[k - 1].classList.remove('off'));
    await api.say(['t4.find', num(q.n), 't4.looksLike']);
  }

  return {
    async hint(n) {
      if (q.kind === 'group') {
        if (n === 2) { await api.say('t4.countGroups'); opts.forEach((b) => b.querySelectorAll('.cell').forEach((c, j) => { c.dataset.c = String(j + 1); c.classList.add('numbered'); })); }
        else if (n === 3) { await countGroups(); await api.say(['t4.find', num(q.n), 't4.looksLike']); }
        else { opt(q.answer).classList.add('glow'); await api.say('round.look'); }
        return;
      }
      if (n === 2) { opts.forEach((b) => { b.querySelector('.pips').innerHTML = pipsHtml(Number(b.dataset.n)); b.classList.add('show-pips'); }); await api.say('t4.hint2'); }
      else if (n === 3) await showModel();
      else { opt(q.answer).classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      if (q.kind === 'group') await countGroups(); else await showModel();
      const b = opt(q.answer);
      b.classList.add('glow');
      await api.wait(600);
      flashEl(b, 'press');
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) { opt(a)?.classList.add('is-right'); },
    shake(a) { flashEl(opt(a), 'shake'); },
  };
}

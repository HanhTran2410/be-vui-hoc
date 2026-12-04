// C4 Chữ hoa – chữ thường (SPEC 4.3): nối chữ hoa (trái) với chữ thường (phải). Chỉ tuổi 5.
// Bậc: b1 2 cặp · b2 3 cặp · b3 4 cặp. Bậc 1–2 không để hai chữ dễ nhầm trong cùng một câu.
// Nối đúng một cặp: cùng màu, khoá lại; nối sai: một lần thử. Nối hết → 'complete'.

import { makeRng, shuffle, uniqueQuestions } from '../rng.js';
import { letterLine, openLetters, confusable, upper } from '../letters.js';
import { flashEl } from './common.js';
import { PAIR_COLORS } from './l3.js';

export const LEVELS = { 1: { n: 2 }, 2: { n: 3 }, 3: { n: 4, confusable: true } };

function makeQuestion(r, L, pool) {
  const picks = [];
  for (const c of shuffle(r, pool)) {
    if (picks.length >= L.n) break;
    if (!L.confusable && picks.some((p) => confusable(p, c))) continue;
    picks.push(c);
  }
  return { left: picks, right: shuffle(r, picks), answer: 'complete' };
}

export function generate({ level, seed, count, letters = 12 }) {
  const L = LEVELS[level] ?? LEVELS[1];
  const pool = openLetters(letters);
  return uniqueQuestions(makeRng(seed), count, (r) => ({ level, ...makeQuestion(r, L, pool) }), (q) => q.left.join(), () => 'complete');
}

export const check = (q, a) => a === 'complete';
export const ask = () => ({ ids: ['c4.ask'] });
export const missKey = () => 'pair';

export function render(root, q, api) {
  root.innerHTML = `
    <div class="l3 c4">
      <div class="col left">${q.left.map((ch, k) => `<button type="button" class="letter-card letter-font" data-side="L" data-ch="${ch}" data-k="${k}">${upper(ch)}</button>`).join('')}</div>
      <div class="col right">${q.right.map((ch, k) => `<button type="button" class="letter-card letter-font" data-side="R" data-ch="${ch}" data-k="${k}">${ch}</button>`).join('')}</div>
    </div>`;
  const L = [...root.querySelectorAll('[data-side=L]')];
  const R = [...root.querySelectorAll('[data-side=R]')];
  let sel = null, matched = 0;

  function link(lb, rb) {
    const color = PAIR_COLORS[matched % PAIR_COLORS.length];
    for (const b of [lb, rb]) { b.dataset.done = '1'; b.style.setProperty('--pc', color); b.classList.add('matched'); b.classList.remove('selected', 'glow'); flashEl(b, 'pop'); }
    matched++;
    api.sound.click();
    if (matched === q.left.length) api.submit('complete');
  }
  function tap(b) {
    if (api.isDemo() || b.dataset.done) return;
    if (!sel || sel.dataset.side === b.dataset.side) { sel?.classList.remove('selected'); sel = b; b.classList.add('selected'); return; }
    const lb = sel.dataset.side === 'L' ? sel : b;
    const rb = sel.dataset.side === 'L' ? b : sel;
    sel.classList.remove('selected');
    sel = null;
    if (lb.dataset.ch === rb.dataset.ch) link(lb, rb);
    else { flashEl(lb, 'shake'); flashEl(rb, 'shake'); api.submit({ wrong: [lb.dataset.ch, rb.dataset.ch] }); }
  }
  [...L, ...R].forEach((b) => b.addEventListener('click', () => tap(b)));

  async function linkOne() {
    const lb = L.find((b) => !b.dataset.done);
    if (!lb) return;
    const rb = R.find((b) => !b.dataset.done && b.dataset.ch === lb.dataset.ch);
    lb.classList.add('selected');
    await api.say([letterLine(lb.dataset.ch), 'c4.pair', letterLine(lb.dataset.ch)]);
    link(lb, rb);
  }

  return {
    async hint(n) {
      if (n === 2) await api.say('c4.hint2');
      else if (n === 3) { await linkOne(); if (matched < q.left.length) await api.say('c4.goOn'); }
      else {
        const lb = L.find((b) => !b.dataset.done);
        if (lb) { lb.classList.add('glow'); R.find((b) => !b.dataset.done && b.dataset.ch === lb.dataset.ch).classList.add('glow'); }
        await api.say('round.look');
      }
    },
    async demo() {
      while (matched < q.left.length && !api.gone()) { await linkOne(); await api.wait(300); }
      await api.wait(800);
    },
    shake() {},
  };
}

// O3 Số nào đây? (SPEC-timo D): một hàng thẻ số không trùng; mỗi lượt một dạng câu.
// b1 lớn nhất / bé nhất (3–4 thẻ, 0–10) · b2 lớn / bé nhất (4 thẻ, 0–20) hoặc "chạm các số có một chữ số" (chọn nhiều, ✔ Xong)
// b3 lớn thứ hai (4–5 thẻ, 0–20) hoặc chẵn / lẻ (1 số khác loại giữa 3 số, 1–10)
// b4 khái niệm (thẻ 1, 9, 10, 11: lớn nhất có một chữ số / bé nhất có hai chữ số) hoặc xếp 3–5 thẻ từ bé đến lớn.

import { makeRng, int, pick, shuffle, sample, uniqueQuestions } from '../rng.js';
import { num } from '../lines.js';
import { t } from '../i18n.js';
import { numColor, flashEl } from './common.js';

/** Các dạng câu của từng bậc (một lượt chọn một dạng). */
export const LEVELS = {
  1: ['max', 'min'],
  2: ['max', 'min', 'oneDigit'],
  3: ['second', 'even', 'odd'],
  4: ['concept', 'sort'],
};
const MULTI = new Set(['oneDigit']);
const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

function makeQuestion(r, level, kind) {
  if (kind === 'max' || kind === 'min') {
    const hi = level === 1 ? 10 : 20;
    const cards = sample(r, range(0, hi), level === 1 ? int(r, 3, 4) : 4);
    return { kind, cards, answer: kind === 'max' ? Math.max(...cards) : Math.min(...cards) };
  }
  if (kind === 'oneDigit') {
    const k1 = int(r, 2, 4), k2 = int(r, Math.max(2, 5 - k1), 6 - k1); // 5–6 thẻ, có 2–4 số một chữ số, ≥ 2 số hai chữ số
    const cards = shuffle(r, [...sample(r, range(0, 9), k1), ...sample(r, range(10, 20), k2)]);
    return { kind, cards, answer: cards.filter((n) => n < 10).sort((a, b) => a - b) };
  }
  if (kind === 'second') {
    const cards = sample(r, range(0, 20), int(r, 4, 5));
    return { kind, cards, answer: [...cards].sort((a, b) => b - a)[1] };
  }
  if (kind === 'even' || kind === 'odd') {
    const evens = [2, 4, 6, 8, 10], odds = [1, 3, 5, 7, 9];
    const [one, many] = kind === 'even' ? [evens, odds] : [odds, evens];
    const answer = pick(r, one);
    return { kind, cards: shuffle(r, [answer, ...sample(r, many, 3)]), answer };
  }
  if (kind === 'concept') {
    const ask = pick(r, ['maxOne', 'minTwo']);
    return { kind, ask, cards: shuffle(r, [1, 9, 10, 11]), answer: ask === 'maxOne' ? 9 : 10 };
  }
  // sort
  const cards = sample(r, range(0, 20), int(r, 3, 5));
  return { kind, cards, order: [...cards].sort((a, b) => a - b), answer: 'complete' };
}

export function generate({ level, seed, count }) {
  const lv = LEVELS[level] ? level : 1;
  const rng = makeRng(seed);
  const kind = pick(rng, LEVELS[lv]); // một lượt một dạng
  // Lớn nhất / bé nhất: một lượt một dạng "so sánh", hỏi lớn hoặc bé đổi theo từng câu.
  const kinds = kind === 'max' || kind === 'min' ? ['max', 'min'] : [kind];
  return uniqueQuestions(rng, count, (r) => ({ level: lv, ...makeQuestion(r, lv, pick(r, kinds)) }),
    (q) => q.cards.join() + (q.ask ?? q.kind), (q) => JSON.stringify(q.answer));
}

export function check(q, a) {
  if (q.kind === 'sort') return a === 'complete';
  if (MULTI.has(q.kind)) return Array.isArray(a) && a.length === q.answer.length && [...a].sort((x, y) => x - y).every((n, i) => n === q.answer[i]);
  return Number(a) === q.answer;
}
const ASK = { max: 'o3.max', min: 'o3.min', oneDigit: 'o3.oneDigit', second: 'o3.second', even: 'o3.even', odd: 'o3.odd', sort: 'o3.sort' };
export const ask = (q) => ({ ids: [q.kind === 'concept' ? `o3.${q.ask}` : ASK[q.kind]] });
export const missKey = (q) => (q.kind === 'concept' ? q.ask : q.kind);

/** Các số được chọn nhầm (có hai chữ số) và các số còn thiếu — cho câu chọn nhiều. */
export function multiFeedback(q, picked) {
  const want = new Set(q.answer);
  return { wrong: picked.filter((n) => !want.has(n)), missing: q.answer.filter((n) => !picked.includes(n)) };
}
/** "Số 19 có hai chữ số: số 1 và số 9." */
export const twoDigitLine = (n) => ['o3.two1', num(n), 'o3.two2', num(Math.floor(n / 10)), 'o3.two3', num(n % 10)];

const pairsHtml = (n) => `<span class="pairs">${Array.from({ length: Math.ceil(n / 2) }, (_, k) => `<span class="pair${2 * k + 1 === n ? ' lone' : ''}"><i></i>${2 * k + 1 < n ? '<i></i>' : ''}</span>`).join('')}</span>`;

export function render(root, q, api) {
  const multi = MULTI.has(q.kind), sorting = q.kind === 'sort';
  const lineMax = Math.max(10, ...q.cards) > 10 ? 20 : 10;
  root.innerHTML = `
    <div class="o3 n${q.cards.length}">
      ${sorting ? `<div class="o3-slots">${q.cards.map((_, k) => `<span class="o3-slot" data-slot="${k}"><b>${k + 1}</b></span>`).join('')}</div>` : ''}
      <div class="o3-cards">${q.cards.map((n) => `<button type="button" class="o3-card" data-n="${n}" style="--c:${numColor(n)}" aria-label="số ${n}"><span class="digit">${n}</span>${q.kind === 'even' || q.kind === 'odd' ? pairsHtml(n) : ''}</button>`).join('')}</div>
      ${multi ? `<button type="button" class="btn primary big o3-done" data-t="o3.done">✔ ${t('o3.done')}</button>` : ''}
      <div class="nline" hidden><div class="nl-bar">${Array.from({ length: lineMax + 1 }, (_, k) => `<span class="tick${k % 5 === 0 ? ' major' : ''}" style="left:${(k / lineMax) * 100}%"><b>${k % 5 === 0 || q.cards.includes(k) ? k : ''}</b></span>`).join('')}</div>
        ${q.cards.map((n) => `<span class="nl-mark" data-n="${n}" style="left:${(n / lineMax) * 100}%;--c:${numColor(n)}">${n}</span>`).join('')}</div>
    </div>`;
  const cards = [...root.querySelectorAll('.o3-card')];
  const card = (n) => cards.find((c) => Number(c.dataset.n) === Number(n));
  const slots = [...root.querySelectorAll('.o3-slot')];
  const nline = root.querySelector('.nline');
  const picked = () => cards.filter((c) => c.classList.contains('picked')).map((c) => Number(c.dataset.n));
  let placed = 0, wrongTimes = 0;

  function place(c) { // xếp thứ tự (b4b): thẻ đúng bay vào ô
    slots[placed].appendChild(c);
    c.dataset.done = '1';
    c.classList.remove('glow');
    flashEl(c, 'pop');
    api.sound.click();
    placed++;
    if (placed === q.cards.length) api.submit('complete');
  }
  cards.forEach((c) => c.addEventListener('click', () => {
    if (api.isDemo() || api.locked() || c.dataset.done) return;
    const n = Number(c.dataset.n);
    if (sorting) {
      if (n === q.order[placed]) place(c);
      else { flashEl(c, 'shake'); api.submit({ wrong: n }); }
    } else if (multi) { c.classList.toggle('picked'); api.sound.click(); }
    else api.submit(n);
  }));
  root.querySelector('.o3-done')?.addEventListener('click', () => { if (!api.isDemo()) api.submit(picked()); });

  /** Phản hồi câu chọn nhiều (SPEC D): số hai chữ số chọn nhầm thì lắc + Cú giải thích + tự bỏ chọn; còn thiếu thì nhắc. */
  function multiSay(a, blink) {
    const { wrong, missing } = multiFeedback(q, Array.isArray(a) ? a : []);
    wrong.forEach((n) => { flashEl(card(n), 'shake'); setTimeout(() => card(n)?.classList.remove('picked'), 450); });
    if (blink) missing.forEach((n) => card(n)?.classList.add('blink'));
    if (wrong.length) return api.say(twoDigitLine(wrong[0]));
    return api.say(missing.length ? 'o3.more' : 'o3.oneDigitRule');
  }
  let lastMulti = [];

  const showLine = async () => {
    nline.hidden = false;
    flashEl(nline, 'pop');
    await api.say('o3.line');
  };
  /** Cú đọc các số từ bé đến lớn, số đang đọc sáng trên tia số. */
  async function readUp() {
    await api.say('o3.read');
    for (const n of [...q.cards].sort((a, b) => a - b)) {
      if (api.gone()) return;
      const m = nline.querySelector(`.nl-mark[data-n="${n}"]`);
      m?.classList.add('lit'); card(n)?.classList.add('lit');
      api.sound.click();
      await api.say(num(n), { gap: 0 });
      await api.wait(150);
      m?.classList.remove('lit'); card(n)?.classList.remove('lit');
    }
  }
  const showPairs = async () => { root.querySelector('.o3').classList.add('show-pairs'); await api.say('o3.pairs'); };
  const glowAnswer = () => {
    if (sorting) card(q.order[placed])?.classList.add('glow');
    else if (multi) q.answer.forEach((n) => card(n)?.classList.add('glow'));
    else card(q.answer)?.classList.add('glow');
  };
  async function placeNext() { const c = card(q.order[placed]); if (!c) return; c.classList.add('glow'); await api.wait(450); place(c); }

  return {
    async hint(n) {
      if (multi && n === 2) { await multiSay(lastMulti, true); return; }
      if (n === 2) {
        if (q.kind === 'even' || q.kind === 'odd') await showPairs();
        else if (multi) await api.say('o3.oneDigitRule');
        else await showLine();
      } else if (n === 3) {
        if (q.kind === 'even' || q.kind === 'odd') { root.querySelector('.o3').classList.add('show-pairs'); await api.say('o3.pairs'); glowAnswer(); }
        else if (multi) { await api.say('o3.oneDigitRule'); glowAnswer(); }
        else if (sorting) { nline.hidden = false; await readUp(); await placeNext(); if (placed < q.cards.length) await api.say('l6.goOn'); }
        else { nline.hidden = false; await readUp(); glowAnswer(); }
      } else { glowAnswer(); await api.say('round.look'); }
    },
    async demo() {
      if (q.kind === 'even' || q.kind === 'odd') await showPairs();
      else if (multi) await api.say('o3.oneDigitRule');
      else { nline.hidden = false; await readUp(); }
      if (sorting) { while (placed < q.cards.length && !api.gone()) { await placeNext(); await api.wait(200); } await api.wait(800); return; }
      const ans = multi ? q.answer : [q.answer];
      for (const n of ans) { const c = card(n); c?.classList.add('glow'); await api.wait(450); flashEl(c, 'press'); if (multi) c?.classList.add('picked'); }
      await api.wait(400);
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) {
      if (sorting) return;
      if (multi) q.answer.forEach((n) => { const c = card(n); c?.classList.remove('blink', 'glow'); c?.classList.add('is-right'); });
      else card(a)?.classList.add('is-right');
    },
    shake(a) {
      if (sorting) return;
      if (multi) {
        lastMulti = Array.isArray(a) ? a : [];
        wrongTimes++;
        if (wrongTimes === 1) api.wait(60).then(() => multiSay(lastMulti, false)); // thay lời "thử lại" bằng lời giải thích
        return;
      }
      flashEl(card(a), 'shake');
    },
  };
}

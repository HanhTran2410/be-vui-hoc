// C2 Tìm chữ (SPEC 4.3): "Chữ bê đâu nhỉ?" — chọn thẻ chữ (từ bậc 2 có khi là "bóng bay có chữ…").
// Bậc: b1 2 thẻ, chữ khác hình dạng hẳn · b2 3 thẻ · b3 4 thẻ, có cặp dễ nhầm (chỉ khi cả hai chữ đã học)
//      · b4 6 thẻ, có cả chữ hoa (chỉ tuổi 5).
// Chỉ dùng chữ thuộc các nhóm đã mở.

import { makeRng, pick, shuffle, uniqueQuestions } from '../rng.js';
import { itemImg } from '../items.js';
import { letterInfo, letterLine, openLetters, confusable, upper } from '../letters.js';
import { phraseHtml } from './c1.js';
import { flashEl } from './common.js';

export const LEVELS = { 1: { n: 2 }, 2: { n: 3, balloons: true }, 3: { n: 4, balloons: true, confusable: true }, 4: { n: 6, balloons: true, confusable: true, upper: true } };

function makeQuestion(r, L, pool) {
  const target = pick(r, pool);
  const others = shuffle(r, pool.filter((c) => c !== target));
  let picks = [];
  if (L.confusable) {
    const twin = others.find((c) => confusable(c, target));
    if (twin) picks.push(twin);
  }
  for (const c of others) {
    if (picks.length >= L.n - 1) break;
    if (picks.includes(c)) continue;
    if (!L.confusable && confusable(c, target)) continue; // bậc 1–2: không có chữ dễ nhầm với chữ cần tìm
    picks.push(c);
  }
  const cards = shuffle(r, [target, ...picks]).map((ch) => ({ ch, up: !!L.upper && r() < 0.4 }));
  return { target, cards, balloon: !!L.balloons && r() < 0.4, answer: cards.findIndex((c) => c.ch === target) };
}

export function generate({ level, seed, count, letters = 12 }) {
  const L = LEVELS[level] ?? LEVELS[1];
  const pool = openLetters(letters);
  return uniqueQuestions(makeRng(seed), count, (r) => ({ level, ...makeQuestion(r, L, pool) }), (q) => q.target);
}

export const check = (q, a) => Number(a) === q.answer;
export const ask = (q) => ({ ids: q.balloon ? ['c2.balloon', letterLine(q.target), 'c2.balloon2'] : ['c2.find', letterLine(q.target), 'c2.find2'] });
export const missKey = (q, a) => (q.cards[Number(a)] ? `${q.target}-${q.cards[Number(a)].ch}` : q.target); // 'b-d' = cần tìm b mà chạm d
export const onRoundEnd = (store) => store.practiceLetters();

const COLORS = ['#ff6b6b', '#4c9be8', '#2fb36b', '#f4a024', '#a66cff', '#ff8fb1'];

export function render(root, q, api) {
  root.innerHTML = `
    <div class="c2 ${q.balloon ? 'balloons' : ''} n${q.cards.length}">
      <div class="hint-box" hidden></div>
      <div class="cards">${q.cards.map((c, k) => `<button type="button" class="letter-card letter-font" data-k="${k}" style="--c:${COLORS[k % COLORS.length]}" aria-label="thẻ ${k + 1}">${c.up ? upper(c.ch) : c.ch}</button>`).join('')}</div>
    </div>`;
  const cards = [...root.querySelectorAll('.letter-card')];
  const box = root.querySelector('.hint-box');
  cards.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(Number(b.dataset.k)); }));
  const info = letterInfo(q.target);

  async function showModel() {
    box.hidden = false;
    box.innerHTML = `<span class="model-letter letter-font">${q.target}</span>`;
    await api.say(['c2.find', letterLine(q.target), 'c2.looks']);
  }

  return {
    async hint(n) {
      if (n === 2) {
        box.hidden = false;
        box.innerHTML = `${itemImg(info.item)}<span class="phrase letter-font">${phraseHtml(q.target)}</span>`;
        await api.say(['c2.hint2', `item.${info.item}`]);
      } else if (n === 3) await showModel();
      else { cards[q.answer].classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      await showModel();
      cards[q.answer].classList.add('glow');
      await api.wait(500);
      flashEl(cards[q.answer], 'press');
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) { cards[Number(a)]?.classList.add('is-right'); },
    shake(a) { flashEl(cards[Number(a)], 'shake'); },
  };
}

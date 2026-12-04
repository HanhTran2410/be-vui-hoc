// C3 Chữ đầu tiên (SPEC 4.3): hình đồ vật + chữ của từ, chữ đầu để trống ("_á"); Cú đọc tên đồ vật; bé chọn chữ điền vào.
// Bậc: b1 2 thẻ · b2 3 thẻ · b3 4 thẻ.
// Chỉ dùng từ có chữ đầu rõ ràng (không bắt đầu bằng ch, gh, gi, kh, ng, nh, ph, qu, th, tr…), chữ đầu thuộc nhóm đã mở,
// không dùng ba chữ "ở giữa từ" (ă, i, ư).

import { makeRng, pick, shuffle, uniqueQuestions } from '../rng.js';
import { ITEMS, itemImg, firstLetter } from '../items.js';
import { letterInfo, letterLine, openLetters } from '../letters.js';
import { flashEl } from './common.js';

export const LEVELS = { 1: { n: 2 }, 2: { n: 3 }, 3: { n: 4 } };
export const WORDS = ITEMS.filter((x) => firstLetter(x.word) && !letterInfo(firstLetter(x.word)).inside && x.group !== 'people')
  .map((x) => ({ id: x.id, word: x.word, ch: firstLetter(x.word) }));

function makeQuestion(r, L, open) {
  // Chọn chữ trước (đều giữa các chữ), rồi mới chọn từ — tránh lặp mãi chữ có nhiều từ (b, c…).
  const words = WORDS.filter((x) => open.includes(x.ch));
  const ch = pick(r, [...new Set(words.map((x) => x.ch))]);
  const w = pick(r, words.filter((x) => x.ch === ch));
  const others = shuffle(r, open.filter((c) => c !== w.ch && !letterInfo(c).inside));
  const choices = shuffle(r, [w.ch, ...others.slice(0, L.n - 1)]);
  return { item: w.id, word: w.word, ch: w.ch, choices, answer: choices.indexOf(w.ch) };
}

export function generate({ level, seed, count, letters = 12 }) {
  const L = LEVELS[level] ?? LEVELS[1];
  const open = openLetters(Math.max(letters, 2));
  return uniqueQuestions(makeRng(seed), count, (r) => ({ level, ...makeQuestion(r, L, open) }), (q) => q.item, (q) => q.ch);
}

export const check = (q, a) => Number(a) === q.answer;
export const ask = (q) => ({ ids: ['c3.ask', `item.${q.item}`, 'c3.ask2'] });
export const missKey = (q) => q.ch;

export function render(root, q, api) {
  const rest = [...q.word].slice(1).join('');
  root.innerHTML = `
    <div class="c3">
      <div class="pic">${itemImg(q.item)}</div>
      <div class="word letter-font"><span class="blank">_</span>${rest}</div>
      <div class="cards">${q.choices.map((ch, k) => `<button type="button" class="letter-card letter-font" data-k="${k}" aria-label="thẻ ${k + 1}">${ch}</button>`).join('')}</div>
    </div>`;
  const cards = [...root.querySelectorAll('.letter-card')];
  const blank = root.querySelector('.blank');
  cards.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(Number(b.dataset.k)); }));

  async function showModel() {
    blank.textContent = q.ch;
    blank.classList.add('ghost-letter');
    await api.say('c3.looks');
    await api.wait(1200);
    blank.textContent = '_';
    blank.classList.remove('ghost-letter');
  }

  return {
    async hint(n) {
      if (n === 2) { flashEl(blank, 'pop', 700); await api.say(['c3.hint2', 'c3.ask', `item.${q.item}`]); }
      else if (n === 3) await showModel();
      else { cards[q.answer].classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      await showModel();
      cards[q.answer].classList.add('glow');
      await api.wait(500);
      flashEl(cards[q.answer], 'press');
      api.submit(q.answer);
      await api.wait(1500);
    },
    correct(a) {
      cards[Number(a)]?.classList.add('is-right');
      blank.textContent = [...q.word][0];
      blank.classList.add('filled', 'pop');
      return ['c3.yes', letterLine(q.ch)];
    },
    shake(a) { flashEl(cards[Number(a)], 'shake'); },
  };
}

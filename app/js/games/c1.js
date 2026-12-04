// C1 Làm quen chữ (SPEC 4.3): chữ thường to giữa màn (chữ hoa nhỏ bên cạnh). Chạm vào: Cú đọc tên chữ + từ ví dụ,
// chữ trong từ sáng lên. Không có đúng / sai: nghe xong bấm ▶ sang chữ tiếp theo.
// Một lượt 5 chữ: các chữ của nhóm mới nhất trước, rồi ôn chữ các nhóm đã học. Xong lượt → tính vào việc mở nhóm tiếp theo.

import { makeRng, shuffle } from '../rng.js';
import { itemImg } from '../items.js';
import { LETTER_GROUPS, letterInfo, letterLine, openLetters, upper } from '../letters.js';
import { flashEl } from './common.js';

export const LEVELS = { 1: {} };

export function generate({ seed, count, letters = 1 }) {
  const rng = makeRng(seed);
  const newest = LETTER_GROUPS[Math.max(1, letters) - 1];
  const older = shuffle(rng, openLetters(letters).filter((ch) => !newest.includes(ch)));
  const list = [...newest, ...older];
  while (list.length < count) list.push(...shuffle(rng, newest));
  return list.slice(0, count).map((ch) => ({ level: 1, ch, answer: 'seen' }));
}

export const check = (q, a) => a === 'seen';
export const ask = () => ({ ids: ['c1.ask'] });
export const onRoundEnd = (store) => store.practiceLetters();

/** Từ ví dụ với chữ được tô sáng. */
export function phraseHtml(ch) {
  const { phrase, hi } = letterInfo(ch);
  return `${phrase.slice(0, hi)}<b class="hl">${phrase[hi]}</b>${phrase.slice(hi + 1)}`;
}
export const readLine = (ch) => ['c1.this', letterLine(ch), 'c1.in', `item.${letterInfo(ch).item}`];

export function render(root, q, api) {
  const info = letterInfo(q.ch);
  root.innerHTML = `
    <div class="c1">
      <button type="button" class="big-letter letter-font" aria-label="chữ ${info.name}"><span class="lower">${q.ch}</span><span class="upper">${upper(q.ch)}</span></button>
      <button type="button" class="example" aria-label="${info.phrase}">${itemImg(info.item)}<span class="phrase letter-font">${phraseHtml(q.ch)}</span></button>
      <button type="button" class="btn primary big next-btn" hidden aria-label="Chữ tiếp theo">▶</button>
    </div>`;
  const big = root.querySelector('.big-letter');
  const ex = root.querySelector('.example');
  const next = root.querySelector('.next-btn');
  let heard = false;

  async function read() {
    flashEl(big, 'pop');
    ex.classList.add('lit');
    await api.say(readLine(q.ch));
    heard = true;
    next.hidden = false;
  }
  big.addEventListener('click', () => { if (!api.isDemo()) read(); });
  ex.addEventListener('click', () => { if (!api.isDemo()) read(); });
  next.addEventListener('click', () => { if (!api.isDemo()) api.submit('seen'); });

  return {
    async hint() {
      if (heard) { next.classList.add('glow'); await api.say('c1.next'); }
      else { big.classList.add('glow'); await api.say('c1.ask'); }
    },
    async demo() {
      big.classList.add('glow');
      await api.wait(500);
      big.classList.remove('glow');
      await read();
      next.classList.add('glow');
      await api.wait(600);
      flashEl(next, 'press');
      api.submit('seen');
      await api.wait(900);
    },
  };
}

// T7 Thêm – bớt (SPEC 4.1): truyện tranh ngắn, hình chuyển động TỪNG BƯỚC theo lời Cú:
// "Có 2 con vịt." (2 vịt hiện) → "1 con nữa bơi tới." (1 vịt bơi vào) → "Bây giờ có mấy con?" → bé chọn số.
// Bậc: b1 thêm, phạm vi 5 · b2 bớt, phạm vi 5 · b3 thêm hoặc bớt, phạm vi 10.

import { makeRng, int, pick, numberChoices, uniqueQuestions } from '../rng.js';
import { num } from '../lines.js';
import { itemImg } from '../items.js';
import { numBtnHtml, countAloud, flashEl } from './common.js';

export const ACTORS = [
  { id: 'duck', move: 'swim' }, { id: 'fish', move: 'swim' }, { id: 'swan', move: 'swim' },
  { id: 'bird', move: 'fly' }, { id: 'butterfly', move: 'fly' }, { id: 'bee', move: 'fly' },
  { id: 'rabbit', move: 'walk' }, { id: 'chick', move: 'walk' }, { id: 'dog', move: 'walk' }, { id: 'cat', move: 'walk' },
];
export const LEVELS = { 1: { ops: ['+'], max: 5 }, 2: { ops: ['-'], max: 5 }, 3: { ops: ['+', '-'], max: 10 } };

function makeQuestion(r, L) {
  const op = pick(r, L.ops);
  const actor = pick(r, ACTORS);
  let a, b;
  if (op === '+') { a = int(r, 1, L.max - 1); b = int(r, 1, Math.min(L.max - a, 3)); }
  else { a = int(r, 2, L.max); b = int(r, 1, Math.min(a - 1, 3)); }
  const answer = op === '+' ? a + b : a - b;
  return { op, item: actor.id, move: actor.move, a, b, choices: numberChoices(r, answer, 3, 0, L.max), answer };
}

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  return uniqueQuestions(makeRng(seed), count, (r) => ({ level, ...makeQuestion(r, L) }), (q) => `${q.op}${q.a}${q.b}`);
}

export const check = (q, a) => Number(a) === q.answer;
const part1 = (q) => ['t7.have', num(q.a), `item.${q.item}`];
const part2 = (q) => ['t7.then', num(q.b), q.op === '+' ? 't7.more' : 't7.leave', `move.${q.move}.${q.op === '+' ? 'in' : 'out'}`];
export const ask = (q) => ({ ids: [...part1(q), ...part2(q), 't7.now'] });
export const missKey = (q) => q.op;

export function render(root, q, api) {
  root.innerHTML = `
    <div class="t7 move-${q.move}">
      <div class="scene">${Array.from({ length: q.a + (q.op === '+' ? q.b : 0) }, (_, k) => `<span class="actor ${k >= q.a ? 'incoming' : ''}" data-k="${k}">${itemImg(q.item)}</span>`).join('')}</div>
      <div class="choices">${q.choices.map((n) => numBtnHtml(n)).join('')}</div>
    </div>`;
  const actors = [...root.querySelectorAll('.actor')];
  const btns = [...root.querySelectorAll('.num-btn')];
  const scene = root.querySelector('.t7');
  btns.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(Number(b.dataset.n)); }));

  /** Kể chuyện + hoạt ảnh từng bước. */
  async function story() {
    actors.forEach((el) => el.classList.remove('arrived', 'gone'));
    scene.classList.add('telling');
    await api.say(part1(q));
    if (q.op === '+') actors.slice(q.a).forEach((el) => el.classList.add('arrived'));
    else actors.slice(q.a - q.b).forEach((el) => el.classList.add('gone'));
    await api.say(part2(q));
    await api.wait(400);
    scene.classList.remove('telling');
    await api.say('t7.now');
  }
  const present = () => actors.filter((el) => (q.op === '+' ? true : !el.classList.contains('gone')));

  return {
    intro: story,
    async hint(n) {
      if (n === 2) { present().forEach((el) => el.classList.add('glow')); await api.say('t7.hint2'); }
      else if (n === 3) {
        present().forEach((el) => el.classList.remove('glow'));
        await countAloud(api, present().length, (k) => flashEl(present()[k - 1], 'pop'));
        await api.say('t7.now');
      } else { btns.find((b) => Number(b.dataset.n) === q.answer)?.classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      await story();
      await countAloud(api, present().length, (k) => flashEl(present()[k - 1], 'pop'));
      const b = btns.find((x) => Number(x.dataset.n) === q.answer);
      b.classList.add('glow');
      await api.wait(500);
      flashEl(b, 'press');
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) { btns.find((b) => Number(b.dataset.n) === Number(a))?.classList.add('is-right'); },
    shake(a) { flashEl(btns.find((b) => Number(b.dataset.n) === Number(a)), 'shake'); },
  };
}

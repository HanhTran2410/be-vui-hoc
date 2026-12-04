// L5 Tìm bóng (SPEC 4.2): một hình màu, các bóng đen; bé chọn bóng đúng.
// Bậc: b1 2 bóng khác hẳn (khác nhóm) · b2 3 bóng khác nhóm · b3 3 bóng cùng nhóm (3 con vật) · b4 4 bóng, có bóng lật ngang.
// Bóng = chính hình đó lọc thành màu đen (CSS), cùng tỉ lệ, không méo. Không dùng hình gần giống nhau.

import { makeRng, pick, shuffle, uniqueQuestions } from '../rng.js';
import { ITEMS, item, itemImg, lookAlike } from '../items.js';
import { flashEl } from './common.js';

export const LEVELS = { 1: { n: 2, same: false }, 2: { n: 3, same: false }, 3: { n: 3, same: true }, 4: { n: 4, same: true, flip: true } };
// Hình có dáng rõ (bóng đen nhận ra được): con vật, xe, đồ chơi, quả có dáng riêng.
const SHAPELY = ITEMS.filter((x) => ['animal', 'vehicle', 'toy', 'fruit', 'veg', 'thing', 'clothes'].includes(x.group) && x.id !== 'hatching').map((x) => x.id);

// Hình nhìn nghiêng rõ (lật ngang thì khác hẳn): chỉ những hình này mới có bóng lật ở bậc 4,
// tránh câu có hai đáp án với hình đối xứng (quả bóng, quả táo, mặt gấu…).
export const ASYMMETRIC = ['dog', 'cat', 'mouse', 'rabbit', 'tiger', 'elephant', 'giraffe', 'zebra', 'horse', 'cow', 'pig', 'sheep', 'goat',
  'chicken', 'rooster', 'chick', 'duck', 'swan', 'eagle', 'parrot', 'bird', 'flamingo', 'peacock', 'snail', 'ant', 'turtle', 'snake',
  'crocodile', 'fish', 'tropical-fish', 'dolphin', 'whale', 'shark', 'shrimp', 'seal', 'monkey', 'hedgehog', 'camel', 'kangaroo',
  'dinosaur', 'hippo', 'car', 'bus', 'scooter', 'fire-engine', 'ambulance', 'police-car', 'taxi', 'truck', 'tractor',
  'train', 'airplane', 'helicopter', 'ship'];

function makeQuestion(r, L) {
  for (let t = 0; t < 200; t++) {
    const target = pick(r, L.flip ? ASYMMETRIC : SHAPELY);
    const g = item(target).group;
    const pool = SHAPELY.filter((id) => id !== target && !lookAlike(id, target) && (L.same ? item(id).group === g : item(id).group !== g));
    const others = [];
    for (const id of shuffle(r, pool)) {
      if (others.length >= L.n - (L.flip ? 2 : 1)) break;
      if (others.some((o) => lookAlike(o, id) || (!L.same && item(o).group === item(id).group))) continue;
      others.push(id);
    }
    if (others.length < L.n - (L.flip ? 2 : 1)) continue;
    const opts = [{ id: target, flip: false }, ...others.map((id) => ({ id, flip: false }))];
    if (L.flip) opts.push({ id: target, flip: true });
    const shuffled = shuffle(r, opts);
    return { target, opts: shuffled, answer: shuffled.findIndex((o) => o.id === target && !o.flip) };
  }
  throw new Error('L5: không tạo được câu');
}

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  return uniqueQuestions(makeRng(seed), count, (r) => ({ level, ...makeQuestion(r, L) }), (q) => q.target);
}

export const check = (q, a) => Number(a) === q.answer;
export const ask = (q) => ({ ids: ['l5.ask', `item.${q.target}`, 'l5.ask2'] });
export const missKey = (q) => item(q.target).group;

export function render(root, q, api) {
  root.innerHTML = `
    <div class="l5">
      <div class="target">${itemImg(q.target)}</div>
      <div class="opts n${q.opts.length}">${q.opts.map((o, k) => `<button type="button" class="card-pic shadow-card" data-k="${k}" aria-label="bóng ${k + 1}"><span class="sil ${o.flip ? 'flip' : ''}">${itemImg(o.id, 'shadow')}</span><span class="try">${itemImg(q.target)}</span></button>`).join('')}</div>
    </div>`;
  const opts = [...root.querySelectorAll('.shadow-card')];
  opts.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(Number(b.dataset.k)); }));

  /** Cú đặt thử hình màu lên từng cái bóng. */
  async function tryAll() {
    await api.say('l5.try');
    for (const [k, b] of opts.entries()) {
      b.classList.add('trying');
      await api.wait(900);
      if (k === q.answer) { b.classList.add('fits'); await api.say('l5.fits'); await api.wait(300); }
      b.classList.remove('trying');
    }
    opts[q.answer].classList.remove('fits');
  }

  return {
    async hint(n) {
      if (n === 2) { flashEl(root.querySelector('.target'), 'pop', 700); await api.say('l5.hint2'); }
      else if (n === 3) await tryAll();
      else { opts[q.answer].classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      await tryAll();
      opts[q.answer].classList.add('glow');
      await api.wait(500);
      flashEl(opts[q.answer], 'press');
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) { const b = opts[Number(a)]; b?.classList.add('is-right', 'fits'); },
    shake(a) { flashEl(opts[Number(a)], 'shake'); },
  };
}

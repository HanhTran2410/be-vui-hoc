// T6 Hình khối (SPEC 4.1): nhận hình (SVG màu tươi) → tìm đồ vật có dạng hình đó.
// Bậc: b1 tròn / vuông, 2 thẻ · b2 + tam giác, chữ nhật, 3 thẻ · b3 tìm đồ vật có dạng hình (3 đồ) · b4 + sao, trái tim, bầu dục (4 thẻ).

import { makeRng, pick, shuffle, sample, uniqueQuestions } from '../rng.js';
import { itemImg } from '../items.js';
import { flashEl } from './common.js';

export const SHAPES = ['circle', 'square', 'triangle', 'rect', 'star', 'heart', 'oval'];
/** Đồ vật có dạng hình rõ ràng (cho bậc 3). */
export const SHAPE_ITEMS = {
  circle: ['ball', 'basketball', 'cookie', 'orange', 'coconut'],
  square: ['gift'],
  triangle: ['pizza', 'cheese'],
  rect: ['book', 'battery', 'bread'],
};
export const LEVELS = {
  1: { mode: 'shape', shapes: ['circle', 'square'], n: 2 },
  2: { mode: 'shape', shapes: ['circle', 'square', 'triangle', 'rect'], n: 3 },
  3: { mode: 'item', shapes: ['circle', 'square', 'triangle', 'rect'], n: 3 },
  4: { mode: 'shape', shapes: SHAPES, n: 4 },
};
const COLORS = { circle: '#ff6b6b', square: '#4c9be8', triangle: '#2fb36b', rect: '#f4a024', star: '#ffc83d', heart: '#ff8fb1', oval: '#a66cff' };

export function shapeSvg(s, cls = '') {
  const c = COLORS[s];
  const body = {
    circle: '<circle cx="50" cy="50" r="40"/>',
    square: '<rect x="12" y="12" width="76" height="76" rx="6"/>',
    triangle: '<path d="M50 10 L92 86 L8 86 Z" stroke-linejoin="round"/>',
    rect: '<rect x="4" y="24" width="92" height="52" rx="6"/>',
    star: '<path d="M50 6 L61 38 L95 38 L67 58 L78 92 L50 71 L22 92 L33 58 L5 38 L39 38 Z" stroke-linejoin="round"/>',
    heart: '<path d="M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C40 8 46 14 50 22 C54 14 60 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88 Z"/>',
    oval: '<ellipse cx="50" cy="50" rx="44" ry="30"/>',
  }[s];
  return `<svg class="shape ${cls}" viewBox="0 0 100 100" aria-hidden="true"><g fill="${c}" stroke="#2d3142" stroke-width="4">${body}</g></svg>`;
}

function makeQuestion(r, L) {
  if (L.mode === 'item') {
    const shapes = sample(r, L.shapes.filter((s) => SHAPE_ITEMS[s]), L.n);
    const target = shapes[0];
    const opts = shuffle(r, shapes.map((s) => ({ shape: s, item: pick(r, SHAPE_ITEMS[s]) })));
    return { mode: 'item', target, opts, answer: opts.findIndex((o) => o.shape === target) };
  }
  const shapes = sample(r, L.shapes, L.n);
  const target = pick(r, shapes);
  const opts = shuffle(r, shapes).map((s) => ({ shape: s }));
  return { mode: 'shape', target, opts, answer: opts.findIndex((o) => o.shape === target) };
}

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  return uniqueQuestions(makeRng(seed), count, (r) => ({ level, ...makeQuestion(r, L) }), (q) => q.target + q.opts.map((o) => o.shape + (o.item ?? '')).join(), (q) => q.target);
}

export const check = (q, a) => Number(a) === q.answer;
export const ask = (q) => ({ ids: q.mode === 'item' ? ['t6.item', `shape.${q.target}`, 't6.item2'] : ['t6.find', `shape.${q.target}`, 't6.find2'] });
export const missKey = (q) => q.target;

export function render(root, q, api) {
  root.innerHTML = `
    <div class="t6">
      <div class="hint-box" hidden></div>
      <div class="opts">${q.opts.map((o, k) => `<button type="button" class="card-pic" data-k="${k}" aria-label="lựa chọn ${k + 1}">${o.item ? itemImg(o.item) : shapeSvg(o.shape)}</button>`).join('')}</div>
    </div>`;
  const opts = [...root.querySelectorAll('.card-pic')];
  const box = root.querySelector('.hint-box');
  opts.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(Number(b.dataset.k)); }));

  async function showModel() {
    box.hidden = false;
    box.innerHTML = shapeSvg(q.target, 'model');
    flashEl(box, 'pop');
    await api.say([`shape.${q.target}`, 't6.looks']);
  }

  return {
    async hint(n) {
      if (n === 2) await api.say(`t6.desc.${q.target}`);
      else if (n === 3) await showModel();
      else { opts[q.answer].classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      await showModel();
      opts[q.answer].classList.add('glow');
      await api.wait(600);
      flashEl(opts[q.answer], 'press');
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) { opts[Number(a)]?.classList.add('is-right'); },
    shake(a) { flashEl(opts[Number(a)], 'shake'); },
  };
}

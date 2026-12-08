// T6 Hình khối (SPEC 4.1, SPEC-v6 mục A): nhận hình (SVG phẳng) → tìm đồ vật có dạng hình → đếm hình trong tranh ghép.
// Bậc (SPEC-v6 A.4):
//  b1 tròn / vuông, 2 thẻ, màu cố định · b2 + tam giác, chữ nhật, 3 thẻ · b3 tìm đồ vật có dạng hình, 3 đồ
//  b4 + sao, tim, bầu dục, 4 thẻ cùng màu · b5 + thang, thoi, ngũ giác, lục giác, nửa tròn; luôn có ĐÚNG MỘT cặp dễ nhầm
//  b6 tranh ghép hình, đếm 1–3 · b7 tranh ghép hình, đếm 1–5.
// Màu KHÔNG được là gợi ý (A.3): b1 màu cố định; b2–b3 màu ngẫu nhiên không trùng; b4–b7 mọi hình cùng màu.

import { makeRng, pick, shuffle, sample, uniqueQuestions } from '../rng.js';
import { itemImg } from '../items.js';
import { flashEl, numBtnHtml, countAloud } from './common.js';

export const BASIC = ['circle', 'square', 'triangle', 'rect'];
export const SHAPES = [...BASIC, 'star', 'heart', 'oval', 'trapezoid', 'rhombus', 'pentagon', 'hexagon', 'semicircle'];
/** Cặp hình dễ nhầm (b5 luôn có đúng một cặp trong câu). */
export const CONFUSABLE = [['square', 'rhombus'], ['rect', 'trapezoid'], ['circle', 'oval'], ['pentagon', 'hexagon'], ['circle', 'semicircle']];
export const confusable = (a, b) => CONFUSABLE.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

/** Đồ vật có dạng hình THẬT RÕ (b3; b5 thỉnh thoảng). */
export const SHAPE_ITEMS = {
  circle: ['ball', 'basketball', 'cookie', 'orange', 'coconut', 'coin'],
  square: ['gift', 'window'],
  triangle: ['pizza', 'cheese', 'flag'],
  rect: ['book', 'battery', 'bread', 'door'],
  star: ['star'],
  oval: ['egg'],
  rhombus: ['kite'],
  semicircle: ['watermelon'],
};

export const LEVELS = {
  1: { mode: 'shape', shapes: ['circle', 'square'], n: 2, color: 'fixed' },
  2: { mode: 'shape', shapes: BASIC, n: 3, color: 'random' },
  3: { mode: 'item', shapes: BASIC, n: 3, color: 'random' },
  4: { mode: 'shape', shapes: [...BASIC, 'star', 'heart', 'oval'], n: 4, color: 'same' },
  5: { mode: 'shape', shapes: SHAPES, n: 4, color: 'same', confuse: true },
  6: { mode: 'count', max: 3 },
  7: { mode: 'count', max: 5 },
};

const FIXED = { circle: '#ff6b6b', square: '#4c9be8', triangle: '#2fb36b', rect: '#f4a024', star: '#ffc83d', heart: '#ff8fb1', oval: '#a66cff',
  trapezoid: '#22b8cf', rhombus: '#f76707', pentagon: '#8bc34a', hexagon: '#5c7cfa', semicircle: '#e64980' };
export const PALETTE = ['#ff6b6b', '#4c9be8', '#2fb36b', '#f4a024', '#a66cff', '#ff8fb1', '#22b8cf', '#f76707'];

/**
 * Hình vẽ trong khung 100 × 100 (A.2): phẳng, không phối cảnh.
 * - thang: thang CÂN, 2 đáy song song, đáy dưới 88 ≈ 1,8 × đáy trên 48
 * - thoi: 4 cạnh bằng nhau, đường chéo đứng 88 = 1,6 × đường chéo ngang 55 (2 góc nhọn + 2 góc tù, KHÔNG phải vuông xoay)
 * - ngũ giác, lục giác: ĐỀU
 */
export const SHAPE_PATHS = {
  circle: '<circle cx="50" cy="50" r="40"/>',
  square: '<rect x="12" y="12" width="76" height="76" rx="4"/>',
  triangle: '<path d="M50 10 L92 86 L8 86 Z" stroke-linejoin="round"/>',
  rect: '<rect x="4" y="24" width="92" height="52" rx="4"/>',
  star: '<path d="M50 6 L61 38 L95 38 L67 58 L78 92 L50 71 L22 92 L33 58 L5 38 L39 38 Z" stroke-linejoin="round"/>',
  heart: '<path d="M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C40 8 46 14 50 22 C54 14 60 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88 Z"/>',
  oval: '<ellipse cx="50" cy="50" rx="44" ry="30"/>',
  trapezoid: '<path d="M26 22 L74 22 L94 78 L6 78 Z" stroke-linejoin="round"/>',
  rhombus: '<path d="M50 6 L77.5 50 L50 94 L22.5 50 Z" stroke-linejoin="round"/>',
  pentagon: '<path d="M50 5 L95.6 38.2 L78.2 91.8 L21.8 91.8 L4.4 38.2 Z" stroke-linejoin="round"/>',
  hexagon: '<path d="M27 10.2 L73 10.2 L96 50 L73 89.8 L27 89.8 L4 50 Z" stroke-linejoin="round"/>',
  semicircle: '<path d="M6 72 A44 44 0 0 1 94 72 Z" stroke-linejoin="round"/>',
};

/** Một hình trên thẻ. opts: { color, scale (0–1, b5), rot (độ, chỉ tam giác) }. */
export function shapeSvg(s, cls = '', { color = FIXED[s], scale = 1, rot = 0 } = {}) {
  const tf = scale !== 1 || rot ? ` transform="${rot ? `rotate(${rot} 50 50) ` : ''}translate(${50 - 50 * scale} ${50 - 50 * scale}) scale(${scale})"` : '';
  return `<svg class="shape ${cls}" viewBox="0 0 100 100" aria-hidden="true" data-shape="${s}"><g fill="${color}" stroke="#2d3142" stroke-width="${(4 / scale).toFixed(2)}"${tf}>${SHAPE_PATHS[s]}</g></svg>`;
}

// ---------- Tranh ghép hình (b6, b7) ----------
// Khung 240 × 180. Mỗi hình: loại, hộp (x, y, w, h) theo hướng đã xoay, góc xoay quanh tâm hộp.
// Các hình KHÔNG chồng nhau (khe ≥ 3, test kiểm tra), không ghép thành hình mới.
// Số hình mỗi loại tính thẳng từ dữ liệu này (một nguồn duy nhất).
const S = (s, x, y, w, h, rot = 0) => ({ s, x, y, w, h, rot });
export const SCENES = {
  house: [S('triangle', 20, 34, 90, 50), S('square', 30, 88, 70, 70), S('triangle', 150, 30, 60, 46), S('triangle', 142, 80, 76, 50), S('rect', 172, 134, 16, 36), S('circle', 112, 2, 26, 26)],
  rocket: [S('triangle', 95, 8, 50, 40), S('rect', 100, 52, 40, 76), S('triangle', 62, 100, 30, 36), S('triangle', 148, 100, 30, 36), S('star', 14, 14, 26, 26), S('star', 196, 34, 26, 26), S('star', 26, 132, 22, 22), S('semicircle', 182, 140, 48, 24)],
  fish: [S('oval', 40, 56, 116, 70), S('triangle', 160, 62, 56, 58, 270), S('circle', 18, 14, 16, 16), S('circle', 42, 26, 12, 12), S('circle', 22, 38, 10, 10), S('rect', 196, 132, 10, 44), S('rect', 214, 140, 10, 36)],
  car: [S('trapezoid', 66, 36, 100, 40), S('rect', 30, 80, 172, 42), S('circle', 46, 126, 40, 40), S('circle', 146, 126, 40, 40), S('circle', 204, 4, 30, 30), S('oval', 14, 8, 50, 24), S('oval', 88, 2, 44, 22)],
  snowman: [S('rect', 106, 2, 34, 18), S('circle', 107, 24, 32, 32), S('circle', 101, 60, 44, 44), S('circle', 93, 108, 60, 60), S('hexagon', 18, 20, 22, 20), S('hexagon', 200, 26, 22, 20), S('hexagon', 30, 96, 22, 20), S('hexagon', 192, 108, 22, 20)],
  boat: [S('triangle', 56, 28, 54, 80), S('triangle', 128, 44, 44, 64), S('rect', 114, 20, 10, 92), S('trapezoid', 46, 116, 146, 40, 180), S('circle', 196, 6, 30, 30), S('semicircle', 2, 156, 40, 20), S('semicircle', 200, 158, 36, 18)],
  party: [S('circle', 14, 10, 34, 34), S('circle', 56, 22, 30, 30), S('circle', 150, 8, 34, 34), S('circle', 196, 24, 32, 32), S('circle', 104, 2, 30, 30), S('square', 40, 118, 50, 50), S('square', 150, 118, 50, 50), S('heart', 100, 80, 36, 32), S('heart', 104, 128, 30, 28)],
  train: [S('rect', 176, 46, 16, 28), S('rect', 118, 80, 80, 48), S('square', 62, 80, 48, 48), S('square', 6, 80, 48, 48), S('circle', 14, 136, 24, 24), S('circle', 68, 136, 24, 24), S('circle', 128, 136, 26, 26), S('circle', 166, 136, 26, 26), S('oval', 180, 12, 38, 22), S('oval', 136, 6, 30, 18)],
  sky: [S('rhombus', 22, 20, 40, 64), S('rhombus', 104, 10, 36, 58), S('rhombus', 180, 40, 40, 64), S('circle', 196, 2, 30, 30), S('oval', 60, 110, 56, 26), S('oval', 150, 120, 50, 24), S('triangle', 16, 140, 44, 34), S('triangle', 66, 146, 36, 28)],
  night: [S('star', 12, 10, 24, 24), S('star', 58, 30, 22, 22), S('star', 110, 8, 24, 24), S('star', 196, 12, 26, 26), S('star', 160, 52, 20, 20), S('semicircle', 18, 68, 52, 26), S('pentagon', 96, 92, 76, 74), S('rect', 196, 110, 30, 60)],
};
export const countIn = (scene, s) => SCENES[scene].filter((x) => x.s === s).length;

/**
 * Hình trong tranh LẤP ĐẦY hộp 100 × 100 (không có lề) → hình dạng do kích thước hộp quyết định:
 * hộp vuông → hình vuông / tròn; hộp dài → chữ nhật / bầu dục; nửa tròn: hộp 2 : 1. Test kiểm tra tỉ lệ hộp từng loại.
 */
export const SCENE_PATHS = {
  circle: '<ellipse cx="50" cy="50" rx="50" ry="50"/>',
  oval: '<ellipse cx="50" cy="50" rx="50" ry="50"/>',
  square: '<rect x="0" y="0" width="100" height="100" rx="3"/>',
  rect: '<rect x="0" y="0" width="100" height="100" rx="3"/>',
  triangle: '<path d="M50 0 L100 100 L0 100 Z" stroke-linejoin="round"/>',
  star: '<path d="M50 0 L62.2 37.2 L100 37.2 L68.9 60.5 L81.1 100 L50 75.6 L18.9 100 L31.1 60.5 L0 37.2 L37.8 37.2 Z" stroke-linejoin="round"/>',
  heart: '<path d="M50 100 C15.9 72.5 0 52.5 0 30 C0 12.5 12.5 0 27.3 0 C38.6 0 45.5 7.5 50 17.5 C54.5 7.5 61.4 0 72.7 0 C87.5 0 100 12.5 100 30 C100 52.5 84.1 72.5 50 100 Z"/>',
  trapezoid: '<path d="M25 0 L75 0 L100 100 L0 100 Z" stroke-linejoin="round"/>',
  rhombus: '<path d="M50 0 L100 50 L50 100 L0 50 Z" stroke-linejoin="round"/>',
  pentagon: '<path d="M50 0 L100 38.2 L80.9 100 L19.1 100 L0 38.2 Z" stroke-linejoin="round"/>',
  hexagon: '<path d="M25 0 L75 0 L100 50 L75 100 L25 100 L0 50 Z" stroke-linejoin="round"/>',
  semicircle: '<path d="M0 100 A50 100 0 0 1 100 100 Z" stroke-linejoin="round"/>',
};

/** Một hình trong tranh: hình lấp đầy hộp (x, y, w, h), xoay quanh tâm; nét viền đều (không bị kéo theo tỉ lệ). */
function sceneShape(p, k, color) {
  const tf = `translate(${p.x} ${p.y}) scale(${p.w / 100} ${p.h / 100})${p.rot ? ` rotate(${p.rot} 50 50)` : ''}`;
  const body = SCENE_PATHS[p.s].replace('/>', ' vector-effect="non-scaling-stroke"/>');
  return `<g class="sc-shape" data-k="${k}" data-shape="${p.s}" transform="${tf}"><g fill="${color}" stroke="#2d3142" stroke-width="2.5">${body}</g></g>`;
}
export const sceneSvg = (scene, color) => `<svg class="scene-svg" viewBox="0 0 240 180" aria-hidden="true">${SCENES[scene].map((p, k) => sceneShape(p, k, color)).join('')}</svg>`;

// ---------- Sinh câu hỏi ----------
function colorsFor(r, L, n) {
  if (L.color === 'same') { const c = pick(r, PALETTE); return Array.from({ length: n }, () => c); }
  return sample(r, PALETTE, n); // không trùng màu
}

function makeQuestion(r, L) {
  if (L.mode === 'count') {
    for (;;) {
      const scene = pick(r, Object.keys(SCENES));
      const kinds = [...new Set(SCENES[scene].map((x) => x.s))].filter((s) => countIn(scene, s) <= L.max);
      if (!kinds.length) continue;
      const target = pick(r, kinds);
      const answer = countIn(scene, target);
      const nums = L.max <= 3 ? [1, 2, 3] : [answer, ...sample(r, [1, 2, 3, 4, 5].filter((n) => n !== answer), 3)].sort((a, b) => a - b);
      return { mode: 'count', scene, target, nums, color: pick(r, PALETTE), answer };
    }
  }
  // b5: thỉnh thoảng tìm đồ vật cho cả các hình mới (diều = thoi, trứng = bầu dục, miếng dưa hấu = nửa tròn)
  const mode = L.confuse && r() < 0.25 ? 'item' : L.mode;
  if (mode === 'item') {
    const pool = (L.confuse ? SHAPES : L.shapes).filter((s) => SHAPE_ITEMS[s]);
    const shapes = sample(r, pool, 3);
    const target = shapes[0];
    const opts = shuffle(r, shapes.map((s) => ({ shape: s, item: pick(r, SHAPE_ITEMS[s]) })));
    return { mode: 'item', target, opts, answer: opts.findIndex((o) => o.shape === target) };
  }
  let shapes, target;
  if (L.confuse) {
    // ĐÚNG MỘT cặp dễ nhầm; hình cần tìm là một trong hai hình của cặp
    const pair = pick(r, CONFUSABLE);
    const others = [];
    for (const s of shuffle(r, SHAPES.filter((x) => !pair.includes(x)))) {
      if (others.length >= L.n - 2) break;
      if ([...pair, ...others].some((x) => confusable(x, s))) continue;
      others.push(s);
    }
    target = pick(r, pair);
    shapes = shuffle(r, [...pair, ...others]);
  } else {
    shapes = sample(r, L.shapes, L.n);
    target = pick(r, shapes);
  }
  const colors = L.color === 'fixed' ? shapes.map((s) => FIXED[s]) : colorsFor(r, L, shapes.length);
  const opts = shapes.map((s, k) => ({
    shape: s, color: colors[k],
    ...(L.confuse ? { scale: pick(r, [1, 0.85, 0.7]), rot: s === 'triangle' ? pick(r, [0, 90, 180, 270]) : 0 } : {}),
  }));
  return { mode: 'shape', target, opts, answer: opts.findIndex((o) => o.shape === target) };
}

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  return uniqueQuestions(makeRng(seed), count, (r) => ({ level, ...makeQuestion(r, L) }),
    (q) => (q.mode === 'count' ? `${q.scene}:${q.target}` : q.target + q.opts.map((o) => o.shape + (o.item ?? '')).join()),
    (q) => (q.mode === 'count' ? q.scene : q.target));
}

export const check = (q, a) => Number(a) === q.answer;
export const ask = (q) => ({
  ids: q.mode === 'item' ? ['t6.item', `shape.${q.target}`, 't6.item2']
    : q.mode === 'count' ? ['t6.count', `shape.${q.target}`, 't6.count2']
      : ['t6.find', `shape.${q.target}`, 't6.find2'],
});
export const missKey = (q) => (q.mode === 'count' ? `count-${q.target}` : q.target);

export function render(root, q, api) {
  if (q.mode === 'count') return renderCount(root, q, api);
  root.innerHTML = `
    <div class="t6">
      <div class="hint-box" hidden></div>
      <div class="opts">${q.opts.map((o, k) => `<button type="button" class="card-pic" data-k="${k}" aria-label="${k + 1}">${o.item ? itemImg(o.item) : shapeSvg(o.shape, '', { color: o.color, scale: o.scale, rot: o.rot })}</button>`).join('')}</div>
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

/** b6, b7: tranh ghép hình — "Trong tranh có mấy hình …?" Gợi ý: hình được hỏi sáng LẦN LƯỢT từng cái, Cú đếm theo. */
function renderCount(root, q, api) {
  root.innerHTML = `
    <div class="t6 t6-count">
      <div class="scene-box">${sceneSvg(q.scene, q.color)}</div>
      <div class="nums">${q.nums.map((n) => numBtnHtml(n)).join('')}</div>
    </div>`;
  const svg = root.querySelector('.scene-svg');
  const btns = [...root.querySelectorAll('.num-btn')];
  const targets = [...root.querySelectorAll(`.sc-shape[data-shape="${q.target}"]`)];
  btns.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(Number(b.dataset.n)); }));
  const btnFor = (n) => btns.find((b) => Number(b.dataset.n) === n);

  /** Sáng lần lượt từng hình được hỏi (mỗi hình một nhịp đếm), keep = để lại số trên từng hình. */
  async function countTargets(keep) {
    targets.forEach((g) => g.classList.remove('lit'));
    svg.querySelectorAll('.sc-num').forEach((t) => t.remove());
    await countAloud(api, targets.length, (k) => {
      const g = targets[k - 1];
      g.classList.add('lit');
      if (!keep) return;
      const p = SCENES[q.scene][Number(g.dataset.k)];
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('class', 'sc-num');
      t.setAttribute('x', String(p.x + p.w / 2));
      t.setAttribute('y', String(p.y + p.h / 2 + 6));
      t.textContent = String(k);
      svg.appendChild(t);
    });
    await api.wait(800);
  }

  return {
    async hint(n) {
      if (n === 2) await countTargets(false);
      else if (n === 3) await countTargets(true);
      else { btnFor(q.answer)?.classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      await countTargets(true);
      btnFor(q.answer)?.classList.add('glow');
      await api.wait(500);
      flashEl(btnFor(q.answer), 'press');
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) { btnFor(Number(a))?.classList.add('is-right'); },
    shake(a) { flashEl(btnFor(Number(a)), 'shake'); },
  };
}

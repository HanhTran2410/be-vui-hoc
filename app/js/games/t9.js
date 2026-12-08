// T9 Cao – thấp (SPEC-v6 mục C).
// Bậc: b1 2 tháp khối / 2 cây — "cao hơn / thấp hơn" · b2 3 thứ (tháp, cây, người) — "cao nhất / thấp nhất"
//      b3 CAO KHÁC TO: hươu cao cổ – voi / hà mã, cây cau – bụi cây (đồ to mà thấp)
//      b4 mỗi câu MỘT dạng: đếm khối "Tháp này cao mấy khối?" hoặc xếp "từ thấp đến cao" (chạm sai không xoá bước đúng).
// Quy tắc hình (C.2): mọi thứ đứng trên CÙNG một đường đất; không phối cảnh; KHÔNG kéo giãn hình (chỉ phóng to / thu nhỏ
// đều cả câu cho vừa khung); đỉnh luôn thấy rõ; chênh lệch chiều cao hiển thị ≥ 30% giữa mọi cặp lựa chọn.

import { makeRng, pick, shuffle, sample, uniqueQuestions } from '../rng.js';
import { flashEl, numBtnHtml, countAloud } from './common.js';

export const MIN_DIFF = 0.3;
/** (cao − thấp) / cao của hai chiều cao. */
export const diff = (a, b) => (Math.max(a, b) - Math.min(a, b)) / Math.max(a, b);
export const allApart = (hs) => hs.every((a, i) => hs.every((b, j) => i === j || diff(a, b) >= MIN_DIFF - 1e-9));

const BLOCK = 30; // cạnh một khối (đơn vị khung, trước khi thu phóng cả câu)
/**
 * Hình Fluent: phần có hình trong ảnh (đo bằng kênh alpha): [trên, dưới] theo tỉ lệ cạnh ảnh.
 * Chiều cao hiển thị = chiều cao phần có hình; ảnh đặt sao cho chân (dưới) chạm đường đất.
 */
export const IMG_BOUNDS = { giraffe: [0.063, 0.932], elephant: [0.219, 0.932], hippo: [0.375, 0.932], man: [0.063, 0.932], woman: [0.063, 0.932], person: [0.063, 0.932] };
/** Chiều cao THẬT tương đối (m) — cùng một tỉ lệ trong cả câu (C.2). */
const REAL = { giraffe: 5.5, elephant: 3.2, hippo: 1.5 };

/** Một lựa chọn: { type, h (chiều cao hiển thị trước thu phóng), … }. */
const tower = (n) => ({ type: 'tower', n, h: n * BLOCK });
const tree = (h) => ({ type: 'tree', h });
const animal = (id) => ({ type: 'img', id, h: REAL[id] * 36, cat: 'animal' });
const human = (id, h) => ({ type: 'img', id, h, cat: 'person' });

// Bộ chiều cao đã kiểm tra chênh ≥ 30% (test kiểm tra lại cho mọi câu)
const TOWER_PAIRS = [[1, 2], [2, 3], [2, 4], [3, 5], [2, 5], [4, 6], [3, 6], [1, 3]];
const TOWER_TRIPLES = [[1, 2, 3], [1, 2, 4], [2, 3, 5], [2, 4, 6], [1, 3, 5], [2, 3, 6], [1, 2, 5]];
const TREE_H = [60, 90, 130, 190];
const PEOPLE_H = [195, 135, 90];
/** b3: đồ TO mà THẤP ↔ đồ CAO (hươu cao cổ cao hơn voi; cây cau cao hơn bụi cây). */
export const BIG_NOT_TALL = [
  [animal('giraffe'), animal('elephant')],
  [animal('giraffe'), animal('hippo')],
  [{ type: 'palm', h: 190 }, { type: 'bush', h: 92 }],
];

export const LEVELS = {
  1: { kind: 'compare', n: 2, asks: ['taller', 'shorter'] },
  2: { kind: 'compare', n: 3, asks: ['tallest', 'shortest'] },
  3: { kind: 'bigNotTall', n: 2, asks: ['taller', 'shorter'] },
  4: { kind: 'b4' },
};

const catOf = (opts) => opts.find((o) => o.cat)?.cat ?? 'thing';

function pickSet(r, n, types) {
  const type = pick(r, types);
  if (type === 'tower') return shuffle(r, pick(r, n === 2 ? TOWER_PAIRS : TOWER_TRIPLES).map(tower));
  if (type === 'tree') return shuffle(r, sample(r, TREE_H, n).map(tree));
  const ids = shuffle(r, ['man', 'woman', 'person']);
  return shuffle(r, sample(r, PEOPLE_H, n).map((h, k) => human(ids[k], h)));
}

function makeQuestion(r, L) {
  if (L.kind === 'b4') {
    if (r() < 0.5) {
      const n = 1 + Math.floor(r() * 6);
      const lo = Math.min(Math.max(n - 1, 1), 4);
      return { kind: 'count', opts: [tower(n)], nums: [lo, lo + 1, lo + 2], answer: n };
    }
    for (;;) {
      const opts = pickSet(r, 3, ['tower', 'tree', 'people']);
      if (!allApart(opts.map((o) => o.h))) continue;
      return { kind: 'order', opts, cat: catOf(opts), answer: 'complete' };
    }
  }
  const ask = pick(r, L.asks);
  for (;;) {
    const opts = L.kind === 'bigNotTall' ? shuffle(r, [...pick(r, BIG_NOT_TALL)]) : pickSet(r, L.n, L.n === 2 ? ['tower', 'tree'] : ['tower', 'tree', 'people']);
    const hs = opts.map((o) => o.h);
    if (!allApart(hs)) continue;
    const want = ask === 'taller' || ask === 'tallest' ? Math.max(...hs) : Math.min(...hs);
    return { kind: L.kind, ask, opts, cat: catOf(opts), answer: hs.indexOf(want) };
  }
}

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  const key = (q) => q.kind + (q.ask ?? '') + q.opts.map((o) => o.type + (o.id ?? '') + o.h).join();
  return uniqueQuestions(makeRng(seed), count, (r) => ({ level, ...makeQuestion(r, L) }), key, (q) => q.kind + (q.ask ?? ''));
}

/** Thứ tự đúng khi xếp từ thấp đến cao. */
export const orderOf = (q) => [...q.opts.keys()].sort((a, b) => q.opts[a].h - q.opts[b].h);
export const check = (q, a) => (q.kind === 'order' ? a === 'complete' : Number(a) === q.answer);
export const ask = (q) => ({
  ids: q.kind === 'count' ? ['t9.count'] : q.kind === 'order' ? ['t9.order'] : [`t9.${q.ask}.${q.cat}`],
});
export const missKey = (q) => (q.kind === 'count' || q.kind === 'order' ? q.kind : q.kind === 'bigNotTall' ? 'bigNotTall' : q.ask);

// ---------- Vẽ: một khung chung, một đường đất ----------
const H = 230, GROUND = 214, TOP = 22, COL = 120;
const TOWER_COLORS = ['#ff6b6b', '#4c9be8', '#2fb36b', '#f4a024', '#a66cff'];

function optionSvg(o, k, cx, s) {
  const hh = o.h * s;
  if (o.type === 'tower') {
    const b = BLOCK * s;
    const color = TOWER_COLORS[k % TOWER_COLORS.length];
    return Array.from({ length: o.n }, (_, i) => `<rect class="block" data-i="${i}" x="${cx - b / 2}" y="${GROUND - (i + 1) * b}" width="${b}" height="${b}" rx="${3 * s}" fill="${color}" stroke="#2d3142" stroke-width="2.5"/>`).join('');
  }
  if (o.type === 'tree') {
    const r = hh * 0.28, trunkH = hh - 2 * r;
    return `<rect x="${cx - hh * 0.05}" y="${GROUND - trunkH}" width="${hh * 0.1}" height="${trunkH}" fill="#8a5a36" stroke="#2d3142" stroke-width="2.5"/>
      <circle cx="${cx}" cy="${GROUND - hh + r}" r="${r}" fill="#2fb36b" stroke="#2d3142" stroke-width="2.5"/>`;
  }
  if (o.type === 'palm') {
    const top = GROUND - hh, w = hh * 0.05;
    return `<path d="M${cx - w} ${GROUND} Q${cx - w * 2} ${top + hh * 0.5} ${cx - w / 2} ${top + 14 * s} L${cx + w / 2} ${top + 14 * s} Q${cx} ${top + hh * 0.5} ${cx + w} ${GROUND} Z" fill="#b07a4f" stroke="#2d3142" stroke-width="2.5"/>
      ${[-60, -25, 25, 60].map((d) => `<path d="M${cx} ${top + 14 * s} Q${cx + d * s * 0.6} ${top - 4 * s} ${cx + d * s} ${top + 22 * s}" fill="none" stroke="#2fb36b" stroke-width="${7 * s}" stroke-linecap="round"/>`).join('')}`;
  }
  if (o.type === 'bush') {
    return `<ellipse cx="${cx}" cy="${GROUND - hh / 2}" rx="${hh * 0.95}" ry="${hh / 2}" fill="#40c057" stroke="#2d3142" stroke-width="2.5"/>`;
  }
  // Hình Fluent: thu phóng đều (không kéo giãn), chân chạm đường đất
  const [bt, bb] = IMG_BOUNDS[o.id];
  const size = hh / (bb - bt);
  return `<image href="img/${o.id}.webp" x="${cx - size / 2}" y="${GROUND - size * bb}" width="${size}" height="${size}"/>`;
}
/** Bề rộng cột cho từng lựa chọn (hình to cần cột rộng hơn). */
const widthOf = (o, s) => (o.type === 'img' ? Math.max(COL, (o.h * s) / (IMG_BOUNDS[o.id][1] - IMG_BOUNDS[o.id][0]) + 10) : o.type === 'bush' ? Math.max(COL, o.h * s * 2 + 16) : COL);

/** Toạ độ đỉnh (y) của một lựa chọn sau thu phóng — để kẻ vạch so. */
const topY = (o, s) => GROUND - o.h * s;

export function stageSvg(q) {
  const maxH = Math.max(...q.opts.map((o) => o.h));
  const s = Math.min(1, (GROUND - TOP) / maxH); // thu phóng ĐỀU cả câu: cái cao nhất vừa khung, đỉnh không bị cắt
  const ws = q.opts.map((o) => widthOf(o, s));
  const W = ws.reduce((a, b) => a + b, 0) + 20;
  let x = 10;
  const cols = q.opts.map((o, k) => {
    const cx = x + ws[k] / 2;
    x += ws[k];
    return `<g class="opt" data-k="${k}" data-top="${topY(o, s).toFixed(1)}"><rect class="opt-hit" x="${cx - ws[k] / 2 + 4}" y="4" width="${ws[k] - 8}" height="${GROUND + 12}" rx="14" fill="transparent"/>${optionSvg(o, k, cx, s)}<text class="order-no" x="${cx}" y="${H - 2}"></text></g>`;
  }).join('');
  return `<svg class="stage-svg" viewBox="0 0 ${W} ${H + 8}" aria-hidden="true" data-scale="${s.toFixed(3)}">
      <line class="ground" x1="4" x2="${W - 4}" y1="${GROUND}" y2="${GROUND}" stroke="#8a6a4a" stroke-width="5" stroke-linecap="round"/>
      ${cols}<g class="top-lines"></g></svg>`;
}

export function render(root, q, api) {
  root.innerHTML = `
    <div class="t9 t9-${q.kind}">
      <div class="stage-box">${stageSvg(q)}</div>
      ${q.kind === 'count' ? `<div class="nums">${q.nums.map((n) => numBtnHtml(n)).join('')}</div>` : ''}
    </div>`;
  const svg = root.querySelector('.stage-svg');
  const W = Number(svg.getAttribute('viewBox').split(' ')[2]);
  const opts = [...svg.querySelectorAll('.opt')];
  const btns = [...root.querySelectorAll('.num-btn')];
  const btnFor = (n) => btns.find((b) => Number(b.dataset.n) === n);
  const order = orderOf(q);
  let placed = 0;

  /** Kẻ vạch gạch ngang ở đỉnh các lựa chọn (gợi ý so đỉnh). */
  function topLine(k) {
    const y = opts[k].dataset.top;
    svg.querySelector('.top-lines').insertAdjacentHTML('beforeend', `<line class="top-line" data-k="${k}" x1="4" x2="${W - 4}" y1="${y}" y2="${y}"/>`);
  }

  function tapOrder(k) {
    if (opts[k].dataset.done) return;
    if (k !== order[placed]) { flashEl(opts[k], 'shake'); api.submit({ wrong: k }); return; } // sai: KHÔNG xoá bước đúng
    opts[k].dataset.done = '1';
    opts[k].classList.add('placed');
    opts[k].querySelector('.order-no').textContent = String(placed + 1);
    flashEl(opts[k], 'pop');
    api.sound.click();
    placed++;
    if (placed === opts.length) api.submit('complete');
  }
  if (q.kind === 'count') btns.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(Number(b.dataset.n)); }));
  else opts.forEach((g, k) => g.addEventListener('click', () => { if (api.isDemo()) return; if (q.kind === 'order') tapOrder(k); else api.submit(k); }));

  async function countBlocks(keep) {
    const blocks = [...svg.querySelectorAll('.block')];
    blocks.forEach((b) => b.classList.remove('lit'));
    await countAloud(api, blocks.length, (k) => { blocks[k - 1].classList.add('lit'); if (keep) blocks[k - 1].dataset.n = String(k); });
  }
  const target = () => (q.kind === 'order' ? order[placed] : q.answer);

  return {
    async hint(n) {
      if (q.kind === 'count') {
        if (n === 2) await countBlocks(false);
        else if (n === 3) await countBlocks(true);
        else { btnFor(q.answer)?.classList.add('glow'); await api.say('round.look'); }
        return;
      }
      if (q.kind === 'order') {
        if (n === 2) { opts[target()].classList.add('glow'); await api.say('t9.lowestFirst'); } // đánh dấu cái thấp nhất (còn lại) trước
        else if (n === 3) { opts.forEach((_, k) => topLine(k)); await api.say('t9.lineUp'); }
        else { opts[target()].classList.add('glow'); await api.say('round.look'); }
        return;
      }
      if (n === 2) await api.say(/short/.test(q.ask) ? 't9.hint2low' : 't9.hint2');
      else if (n === 3) { topLine(q.answer); await api.say('t9.lineUp'); } // vạch gạch ngang ở đỉnh cái cao nhất / thấp nhất
      else { opts[q.answer].classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      if (q.kind === 'count') {
        await countBlocks(true);
        btnFor(q.answer)?.classList.add('glow');
        await api.wait(500);
        flashEl(btnFor(q.answer), 'press');
        api.submit(q.answer);
      } else if (q.kind === 'order') {
        opts.forEach((_, k) => topLine(k));
        await api.say('t9.lineUp');
        for (const k of order) { opts[k].classList.add('glow'); await api.wait(500); tapOrder(k); opts[k].classList.remove('glow'); }
      } else {
        topLine(q.answer);
        opts[q.answer].classList.add('glow');
        await api.say('t9.lineUp');
        flashEl(opts[q.answer], 'press');
        api.submit(q.answer);
      }
      await api.wait(900);
    },
    /** b3: Cú chốt "Cao không phải là to đâu…". */
    correct(a) {
      if (q.kind === 'count') btnFor(Number(a))?.classList.add('is-right');
      else if (q.kind !== 'order') opts[Number(a)]?.classList.add('is-right');
      return q.kind === 'bigNotTall' ? ['t9.notBig'] : undefined;
    },
    shake(a) { if (q.kind === 'count') flashEl(btnFor(Number(a)), 'shake'); else if (q.kind !== 'order') flashEl(opts[Number(a)], 'shake'); },
  };
}

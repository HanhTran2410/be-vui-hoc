// O4 Đếm hình ẩn (SPEC-timo E): hình vẽ CHỈ từ dữ liệu app/js/figures.js; đáp án do countFigures tính.
// b1 hình rời nhau (đếm tam giác / chữ nhật giữa các hình khác) · b2 hình ghép F1 F3 F5 F7 · b3 F2 F4 F6
// b4 đếm cạnh đa giác · b5 đếm khối lập phương (mọi khối đều thấy).
// Gợi ý: lần 2 Cú tô LẦN LƯỢT từng hình (nhỏ trước, to sau) và đếm; lần 3 ghi số vào từng hình; lần 4 đáp án sáng.

import { makeRng, int, pick, shuffle, sample, uniqueQuestions } from '../rng.js';
import { num } from '../lines.js';
import { numBtnHtml, flashEl } from './common.js';
import { FIGURES, FIGURE_LEVELS, POLYGONS, CUBE_STACKS, cubeCount, countFigures, figureSvg, polygonSvg, cubesSvg, HI_COLORS } from '../figures.js';

export const LEVELS = { 1: 'loose', 2: 'fig', 3: 'fig', 4: 'edges', 5: 'cubes' };

/** Bậc 1: các hình rời nhau trong lưới 4 × 3 ô; đếm loại `target`, xen các loại khác. */
const SEP_KINDS = ['tri', 'rect', 'circle'];
function makeLoose(r) {
  const target = pick(r, ['tri', 'rect']);
  const answer = int(r, 2, 5);
  const others = SEP_KINDS.filter((k) => k !== target);
  const extra = int(r, 2, 4);
  const kinds = shuffle(r, [...Array(answer).fill(target), ...Array.from({ length: extra }, () => pick(r, others))]);
  const cells = sample(r, Array.from({ length: 12 }, (_, i) => i), kinds.length);
  const shapes = kinds.map((k, i) => ({ k, cell: cells[i], rot: k === 'circle' ? 0 : pick(r, [0, 0, 90, 180, 270, 30]), c: int(r, 0, 5) }));
  return { kind: 'loose', target, shapes, answer };
}

/** Lựa chọn số: đáp án + số gần (≥ 1), không trùng. */
function choicesFor(r, answer, n) {
  const near = shuffle(r, [answer - 1, answer + 1]).concat(shuffle(r, [answer - 2, answer + 2]));
  return shuffle(r, [answer, ...near.filter((x) => x >= 1).slice(0, n - 1)]);
}

export function generate({ level, seed, count }) {
  const lv = LEVELS[level] ? level : 1;
  const kind = LEVELS[lv];
  return uniqueQuestions(makeRng(seed), count, (r) => {
    let q;
    if (kind === 'loose') q = makeLoose(r);
    else if (kind === 'fig') {
      const fig = pick(r, FIGURE_LEVELS[lv]);
      q = { kind, fig, ask: FIGURES[fig].ask, flip: r() < 0.5, answer: countFigures(FIGURES[fig]).length };
    } else if (kind === 'edges') {
      const poly = pick(r, Object.keys(POLYGONS));
      q = { kind, poly, answer: POLYGONS[poly].length };
    } else {
      const stack = pick(r, CUBE_STACKS);
      q = { kind, stack, answer: cubeCount(stack) };
    }
    return { level: lv, ...q, choices: choicesFor(r, q.answer, lv === 3 ? 4 : 3) };
  }, (q) => q.fig ? q.fig + q.flip : q.poly ?? (q.stack ? q.stack.join() : JSON.stringify(q.shapes)));
}

export const check = (q, a) => Number(a) === q.answer;
export function ask(q) {
  if (q.kind === 'loose') return { ids: [q.target === 'tri' ? 'o4.triSep' : 'o4.rectSep'] };
  if (q.kind === 'fig') return { ids: [q.ask === 'tri' ? 'o4.tri' : 'o4.rect'] };
  return { ids: [q.kind === 'edges' ? 'o4.edges' : 'o4.cubes'] };
}
export const missKey = (q) => (q.kind === 'fig' ? q.fig : q.kind === 'loose' ? `loose-${q.target}` : q.kind);

// ---------- vẽ bậc 1 ----------
const SEP_COLORS = ['#ff6b6b', '#4dabf7', '#51cf66', '#fcc419', '#cc5de8', '#ff922b'];
function looseSvg(q) {
  const parts = q.shapes.map((s, i) => {
    const cx = 50 + (s.cell % 4) * 100, cy = 50 + Math.floor(s.cell / 4) * 100;
    const col = SEP_COLORS[s.c];
    const body = s.k === 'circle' ? '<circle r="32"/>'
      : s.k === 'rect' ? '<rect x="-38" y="-24" width="76" height="48" rx="3"/>'
        : '<polygon points="0,-36 36,28 -36,28"/>';
    const isT = s.k === q.target;
    return `<g class="sep${isT ? ' target' : ''}" data-i="${i}" transform="translate(${cx} ${cy}) rotate(${s.rot})" fill="${col}" stroke="#3a3a5a" stroke-width="3" stroke-linejoin="round">${body}</g>`;
  }).join('');
  const labels = q.shapes.map((s, i) => s.k === q.target ? `<text class="fig-n" data-i="${i}" x="${50 + (s.cell % 4) * 100}" y="${50 + Math.floor(s.cell / 4) * 100}" text-anchor="middle" dominant-baseline="central">?</text>` : '').join('');
  return `<svg class="figure loose" viewBox="0 0 400 300" aria-hidden="true">${parts}${labels}</svg>`;
}


export function render(root, q, api) {
  let svg, items, parts = ''; // items: danh sách phần tử cần đếm theo thứ tự (để tô / ghi số)
  if (q.kind === 'loose') svg = looseSvg(q);
  else if (q.kind === 'fig') {
    const fig = FIGURES[q.fig];
    items = countFigures(fig);
    svg = figureSvg(fig, { hi: items, flip: q.flip });
    // gợi ý lần 3: hàng hình nhỏ bên dưới, mỗi hình nhỏ tô một hình được đếm + số thứ tự (ghi số ở tâm hình dễ chồng nhau)
    parts = items.map((f, i) => `<span class="o4-part" data-i="${i}" hidden>${figureSvg(fig, { hi: [f], flip: q.flip })}<b>${i + 1}</b></span>`).join('');
  } else if (q.kind === 'edges') svg = polygonSvg(POLYGONS[q.poly], { numbers: true });
  else svg = cubesSvg(q.stack, { numbers: true });

  root.innerHTML = `
    <div class="o4 k-${q.kind}">
      <div class="o4-pic">${svg}</div>
      ${parts ? `<div class="o4-parts">${parts}</div>` : ''}
      <div class="choices">${q.choices.map((n) => numBtnHtml(n)).join('')}</div>
    </div>`;
  const box = root.querySelector('.o4');
  const btns = [...root.querySelectorAll('.num-btn')];
  const btn = (n) => btns.find((b) => Number(b.dataset.n) === Number(n));
  btns.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(Number(b.dataset.n)); }));

  /** Phần tử thứ i cần đếm. */
  const targets = () => {
    if (q.kind === 'loose') return [...box.querySelectorAll('.sep.target')];
    if (q.kind === 'fig') return [...box.querySelectorAll('.o4-pic .fig-hi')];
    if (q.kind === 'edges') return [...box.querySelectorAll('.edge')];
    return [...box.querySelectorAll('.cube')];
  };
  const labelOf = (el, i) => {
    if (q.kind === 'loose') return box.querySelector(`.fig-n[data-i="${el.dataset.i}"]`);
    if (q.kind === 'fig') return box.querySelector(`.o4-part[data-i="${i}"]`);
    if (q.kind === 'edges') return box.querySelectorAll('.edge-n')[i];
    return el.querySelector('text');
  };

  /** Cú tô lần lượt từng hình và đếm to (SPEC E.3). Hình to: "Còn hình to nữa:" trước khi đếm tiếp. withNumbers: ghi số vào hình. */
  let run = 0; // lần đếm mới (bé chạm sai tiếp khi Cú đang đếm) thì lần cũ dừng
  async function countThrough(withNumbers) {
    const my = ++run;
    box.classList.add('counting');
    box.classList.toggle('numbers', withNumbers);
    const els = targets();
    els.forEach((el) => el.classList.remove('on', 'done'));
    box.querySelectorAll('.o4-part').forEach((x) => { x.hidden = true; });
    await api.say('o4.countWith');
    let saidBig = false;
    for (const [i, el] of els.entries()) {
      if (api.gone() || my !== run) return;
      if (q.kind === 'fig' && !items[i].small && !saidBig && i > 0) { saidBig = true; await api.say('o4.bigToo'); }
      els.forEach((e) => e.classList.remove('on'));
      el.classList.add('on', 'done');
      const lab = labelOf(el, i);
      if (q.kind === 'fig') { if (withNumbers && lab) { lab.hidden = false; flashEl(lab, 'pop'); } }
      else if (lab) { lab.textContent = String(i + 1); if (withNumbers) lab.classList.add('show'); }
      if (q.kind === 'edges') { const c = HI_COLORS[i % HI_COLORS.length]; el.style.stroke = c; lab?.setAttribute('stroke', c); } // mỗi cạnh một màu
      api.sound.click();
      await api.say(num(i + 1), { gap: 0 });
      await api.wait(q.kind === 'fig' ? 450 : 200);
    }
    if (my !== run) return;
    els.forEach((e) => e.classList.remove('on'));
    await api.say(['o4.total', num(els.length), q.kind === 'edges' ? 'o4.total.edges' : q.kind === 'cubes' ? 'o4.total.cubes' : 'o4.total.fig']);
  }

  return {
    async hint(n) {
      if (n === 2) await countThrough(false);
      else if (n === 3) await countThrough(true);
      else { btn(q.answer)?.classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      await countThrough(true);
      const b = btn(q.answer);
      b?.classList.add('glow');
      await api.wait(500);
      flashEl(b, 'press');
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) { btn(a)?.classList.add('is-right'); box.classList.add('solved'); },
    shake(a) { flashEl(btn(a), 'shake'); },
  };
}

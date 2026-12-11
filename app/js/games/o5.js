// O5 Hai cái cân (SPEC-timo F): đồ trên cân là KHỐI HÌNH màu trung tính (tròn đỏ, vuông xanh, tam giác vàng, sao tím)
// để bé phải suy luận, không đoán theo hiểu biết.
// b1 hai cân LỆCH, so sánh bắc cầu: "Khối nào nặng nhất / nhẹ nhất?" (chọn 1 trong 3 khối)
// b2 một cân THĂNG BẰNG 1 A = k B; cân hỏi m A = ? B (gấp lên, đáp án ≤ 8)
// b3 hai cân thăng bằng 1 A = p C, 1 C = q B: "1 A bằng mấy B?" (thay thế, đáp án = p × q ≤ 8)
// Gợi ý b2–b3: thay TỪNG khối bằng nhóm khối tương đương, cân vẫn thăng bằng; rồi đếm.

import { makeRng, pick, shuffle, sample, uniqueQuestions } from '../rng.js';
import { num } from '../lines.js';
import { t } from '../i18n.js';
import { numBtnHtml, flashEl } from './common.js';

export const SHAPES = ['circle', 'square', 'tri', 'star'];
export const SHAPE_COLORS = { circle: '#ff6b6b', square: '#4c9be8', tri: '#fcc419', star: '#a66cff' };
export const LEVELS = { 1: 'order', 2: 'times', 3: 'swap' };
/** b2: [m, k] — 1 A = k B, hỏi m A. b3: [p, q] — 1 A = p C, 1 C = q B. Tích ≤ 8. */
export const TIMES = [[2, 2], [2, 3], [3, 2], [4, 2]];
export const SWAPS = [[2, 2], [2, 3], [3, 2]];

const fill = (n, s) => Array(n).fill(s);

/** Lựa chọn số: đáp án + lỗi hay gặp (đọc thẳng số trên cân, cộng thay vì nhân) + số gần; không trùng, ≥ 1. */
function numChoices(r, answer, naive) {
  const near = shuffle(r, [answer - 1, answer + 1, answer - 2, answer + 2]);
  const out = [answer];
  for (const x of [...shuffle(r, naive), ...near]) if (x >= 1 && !out.includes(x) && out.length < 3) out.push(x);
  return shuffle(r, out);
}

function makeQuestion(r, kind) {
  if (kind === 'order') {
    const chain = sample(r, SHAPES, 3); // nặng → nhẹ
    const ask = pick(r, ['heavy', 'light']);
    // mỗi cân: hai khối, bên nặng do dữ liệu chain quyết định; đặt trái / phải ngẫu nhiên
    const scales = shuffle(r, [[chain[0], chain[1]], [chain[1], chain[2]]]).map(([h, l]) => (r() < 0.5 ? { L: [h], R: [l] } : { L: [l], R: [h] }));
    return { kind, chain, ask, scales, answer: ask === 'heavy' ? chain[0] : chain[2], choices: shuffle(r, [...chain]) };
  }
  if (kind === 'times') {
    const [a, b] = sample(r, SHAPES, 2);
    const [m, k] = pick(r, TIMES);
    const answer = m * k;
    return { kind, a, b, m, k, scales: [{ L: [a], R: fill(k, b) }, { L: fill(m, a), R: '?' }], answer, choices: numChoices(r, answer, [k, m + k]) };
  }
  const [a, c, b] = sample(r, SHAPES, 3);
  const [p, qq] = pick(r, SWAPS);
  const answer = p * qq;
  return { kind: 'swap', a, c, b, p, q: qq, scales: [{ L: [a], R: fill(p, c) }, { L: [c], R: fill(qq, b) }], answer, choices: numChoices(r, answer, [p, qq, p + qq]) };
}

export function generate({ level, seed, count }) {
  const lv = LEVELS[level] ? level : 1;
  return uniqueQuestions(makeRng(seed), count, (r) => ({ level: lv, ...makeQuestion(r, LEVELS[lv]) }),
    (q) => JSON.stringify([q.scales, q.ask ?? '']));
}

/** Mức nặng của khối trong câu (để vẽ cân): b1 theo thứ tự chain; b2–b3 theo quan hệ "bằng". Hàm thuần. */
export function weights(q) {
  if (q.kind === 'order') return { [q.chain[0]]: 4, [q.chain[1]]: 2, [q.chain[2]]: 1 };
  if (q.kind === 'times') return { [q.a]: q.k, [q.b]: 1 };
  return { [q.a]: q.p * q.q, [q.c]: q.q, [q.b]: 1 };
}
/** Bên thấp xuống của một cân: 'L' | 'R' | '0'. Cân hỏi (đĩa "?") luôn vẽ thăng bằng: câu hỏi là "bằng mấy". */
export function tiltOf(q, scale) {
  if (scale.R === '?') return '0';
  const w = weights(q);
  const sum = (side) => side.reduce((s, x) => s + w[x], 0);
  const l = sum(scale.L), rr = sum(scale.R);
  return l === rr ? '0' : l > rr ? 'L' : 'R';
}

export const check = (q, a) => (q.kind === 'order' ? a === q.answer : Number(a) === q.answer);
export function ask(q) {
  if (q.kind === 'order') return { ids: [q.ask === 'heavy' ? 'o5.heaviest' : 'o5.lightest'] };
  if (q.kind === 'times') return { ids: [num(q.m), `o5.p.${q.a}`, 'o5.eqHow', `o5.q.${q.b}`] };
  return { ids: [num(1), `o5.p.${q.a}`, 'o5.eqHow', `o5.q.${q.b}`] };
}
export const missKey = (q) => (q.kind === 'order' ? `order-${q.ask}` : q.kind);

/** "Khối tròn nặng hơn khối vuông." */
export const heavierLine = (h, l) => [`o5.n.${h}`, 'o5.heavier', `o5.end.${l}`];
/** "Một khối tròn nặng bằng ba khối vuông." */
export const equalLine = (x, n, y) => [num(1), `o5.p.${x}`, 'o5.eq', num(n), `o5.e.${y}`];
/** "Một khối tam giác đổi thành hai khối vuông." */
export const swapLine = (x, n, y) => [num(1), `o5.p.${x}`, 'o5.swapTo', num(n), `o5.e.${y}`];

// ---------- vẽ ----------
/** Một khối hình, tâm (0, 0), cạnh khoảng s. */
export function shapeSvg(s, size = 22) {
  const h = size / 2, col = SHAPE_COLORS[s];
  const st = `fill="${col}" stroke="#2d3142" stroke-width="2.5" stroke-linejoin="round"`;
  if (s === 'circle') return `<circle r="${h}" ${st}/>`;
  if (s === 'square') return `<rect x="${-h}" y="${-h}" width="${size}" height="${size}" rx="3" ${st}/>`;
  if (s === 'tri') return `<polygon points="0,${-h - 1} ${h + 1},${h} ${-h - 1},${h}" ${st}/>`;
  const pts = Array.from({ length: 10 }, (_, i) => {
    const rad = i % 2 ? h * 0.48 : h * 1.12, t = -Math.PI / 2 + (i * Math.PI) / 5;
    return `${(rad * Math.cos(t)).toFixed(1)},${(rad * Math.sin(t) + 1).toFixed(1)}`;
  }).join(' ');
  return `<polygon points="${pts}" ${st}/>`;
}
const iconSvg = (s) => `<svg class="o5-ic" viewBox="-15 -15 30 30" aria-hidden="true">${shapeSvg(s, 24)}</svg>`;

const W = 340, H = 196, PX = 170, PY = 40, ARM = 106, DROP = 92, TILT = 12, BS = 26, PAN = 62;
/** Khối trên đĩa: tối đa 4 khối một hàng, xếp từ đáy đĩa lên. */
function pileSvg(items) {
  if (items === '?') return '<g class="qbox"><rect x="-24" y="-46" width="48" height="44" rx="10" fill="#f6f0ff" stroke="#8f5cf0" stroke-width="3" stroke-dasharray="6 4"/><text x="0" y="-15" text-anchor="middle" font-size="30" font-weight="800" fill="#8f5cf0">?</text></g>';
  return items.map((s, k) => {
    const row = Math.floor(k / 4), col = k % 4, inRow = Math.min(4, items.length - row * 4);
    const x = (col - (inRow - 1) / 2) * (BS + 4), y = -BS / 2 - 2 - row * (BS + 4);
    return `<g transform="translate(${x} ${y})"><g class="blk" data-s="${s}" data-k="${k}">${shapeSvg(s, BS)}<text class="blk-n" y="1" text-anchor="middle" dominant-baseline="central"></text></g></g>`;
  }).join('');
}
function panSvg(side, items, dy) {
  const x = side === 'L' ? PX - ARM : PX + ARM, y = PY + DROP;
  return `<g class="pan" data-side="${side}" transform="translate(0 ${dy})">
      <line x1="${x}" y1="${PY}" x2="${x - PAN + 8}" y2="${y}" stroke="#8a94a6" stroke-width="2"/>
      <line x1="${x}" y1="${PY}" x2="${x + PAN - 8}" y2="${y}" stroke="#8a94a6" stroke-width="2"/>
      <path d="M${x - PAN} ${y} H${x + PAN} Q${x + PAN - 8} ${y + 15} ${x} ${y + 15} Q${x - PAN + 8} ${y + 15} ${x - PAN} ${y} Z" fill="#ffd166" stroke="#2d3142" stroke-width="3"/>
      <g class="pan-load" transform="translate(${x} ${y})">${pileSvg(items)}</g>
    </g>`;
}
/** Một cái cân; tilt quyết định góc đòn cân (thăng bằng: đòn ngang, hai đĩa cùng độ cao). */
export function scaleSvg(scale, tilt) {
  const deg = tilt === 'L' ? -TILT : tilt === 'R' ? TILT : 0;
  const dy = Math.sin((deg * Math.PI) / 180) * ARM;
  return `<svg class="o5-scale-svg" viewBox="0 0 ${W} ${H}" data-tilt="${tilt}" aria-hidden="true">
      <path d="M${PX - 50} ${H - 4} H${PX + 50} L${PX + 34} ${H - 18} H${PX - 34} Z" fill="#b07a4f" stroke="#2d3142" stroke-width="3"/>
      <rect x="${PX - 6}" y="${PY}" width="12" height="${H - 18 - PY}" rx="5" fill="#c99566" stroke="#2d3142" stroke-width="3"/>
      <g class="beam" transform="rotate(${deg} ${PX} ${PY})"><rect x="${PX - ARM - 6}" y="${PY - 5}" width="${2 * ARM + 12}" height="10" rx="5" fill="#8a5a36" stroke="#2d3142" stroke-width="3"/>
        <path d="M${PX} ${PY} L${PX} ${PY - 30}" stroke="#e63946" stroke-width="5" stroke-linecap="round"/></g>
      <circle cx="${PX}" cy="${PY}" r="8" fill="#ffd166" stroke="#2d3142" stroke-width="3"/>
      ${panSvg('L', scale.L, -dy)}${panSvg('R', scale.R, dy)}
    </svg>`;
}

export function render(root, q, api) {
  const order = q.kind === 'order';
  const strip = q.kind === 'swap' ? `<div class="o5-ask">${iconSvg(q.a)}<b>=</b><b class="qm">?</b>${iconSvg(q.b)}</div>` : '';
  const orderRow = order ? `<div class="o5-order" hidden>${q.chain.map((s, i) => `${i ? `<span class="gt" aria-hidden="true"><small>${t('o5.l.heavier')}</small>›</span>` : ''}<span class="o5-o" data-s="${s}">${iconSvg(s)}</span>`).join('')}</div>` : '';
  root.innerHTML = `
    <div class="o5 k-${q.kind}">
      <div class="o5-scales">${q.scales.map((sc, i) => `<div class="o5-scale" data-i="${i}">${scaleSvg(sc, tiltOf(q, sc))}</div>`).join('')}</div>
      ${strip}${orderRow}
      <div class="choices">${order ? q.choices.map((s) => `<button type="button" class="o5-pick" data-s="${s}" aria-label="${s}">${iconSvg(s)}</button>`).join('')
        : q.choices.map((n) => numBtnHtml(n)).join('')}</div>
    </div>`;
  const box = root.querySelector('.o5');
  const scaleEls = [...root.querySelectorAll('.o5-scale')];
  const btns = [...root.querySelectorAll(order ? '.o5-pick' : '.num-btn')];
  const btn = (a) => btns.find((b) => (order ? b.dataset.s === a : Number(b.dataset.n) === Number(a)));
  btns.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(order ? b.dataset.s : Number(b.dataset.n)); }));

  // b2–b3: cân được thay khối là cân hỏi (b2) / cân 1 (b3); khối được thay là A (b2) / C (b3), thay bằng nhóm B.
  const swapIdx = q.kind === 'times' ? 1 : 0;
  const src = q.kind === 'times' ? q.a : q.c, per = q.kind === 'times' ? q.k : q.q;
  const srcCount = q.kind === 'times' ? q.m : q.p;
  const load = () => scaleEls[swapIdx]?.querySelector(q.kind === 'times' ? '.pan[data-side=L] .pan-load' : '.pan[data-side=R] .pan-load');
  let swapped = 0; // số khối đã thay
  const pileNow = () => [...fill(srcCount - swapped, src), ...fill(swapped * per, q.b)];
  function drawPile(fresh) {
    const g = load();
    g.innerHTML = pileSvg(pileNow());
    const blks = [...g.querySelectorAll('.blk')];
    blks.slice(blks.length - fresh).forEach((b) => b.classList.add('new'));
  }

  let run = 0; // lần gợi ý mới thì lần cũ dừng
  /** Thay từng khối (SPEC F): "một khối tam giác đổi thành hai khối vuông"; cân vẫn thăng bằng. */
  async function swapAll(talk) {
    const my = ++run;
    const rule = scaleEls[q.kind === 'times' ? 0 : 1];
    if (talk) { rule.classList.add('lit'); await api.say(equalLine(src, per, q.b)); rule.classList.remove('lit'); }
    while (swapped < srcCount) {
      if (api.gone() || my !== run) return false;
      const g = load(), first = g.querySelector(`.blk[data-s="${src}"]`);
      first?.classList.add('out');
      await api.wait(talk ? 350 : 120);
      swapped++;
      drawPile(per);
      api.sound.click();
      if (talk) await api.say(swapLine(src, per, q.b));
      else await api.wait(150);
    }
    return my === run;
  }
  /** Đếm các khối B trên đĩa, số ghi lên từng khối. */
  async function countB() {
    const my = run;
    const blks = [...load().querySelectorAll('.blk')];
    for (const [i, b] of blks.entries()) {
      if (api.gone() || my !== run) return;
      b.classList.add('lit');
      b.querySelector('.blk-n').textContent = String(i + 1);
      api.sound.click();
      await api.say(num(i + 1), { gap: 0 });
      await api.wait(150);
    }
    if (my === run) await api.say(['o4.total', num(blks.length), `o5.e.${q.b}`]);
  }

  /** b1: Cú đọc từng cân (cân đang đọc sáng lên). */
  async function readScales() {
    for (const [i, sc] of q.scales.entries()) {
      if (api.gone()) return;
      const t = tiltOf(q, sc);
      const [h, l] = t === 'L' ? [sc.L[0], sc.R[0]] : [sc.R[0], sc.L[0]];
      scaleEls.forEach((e, j) => e.classList.toggle('lit', j === i));
      await api.say(heavierLine(h, l));
    }
    scaleEls.forEach((e) => e.classList.remove('lit'));
  }
  /** b1: ba khối xếp hàng từ nặng đến nhẹ. */
  async function showOrder() {
    const row = box.querySelector('.o5-order');
    row.hidden = false;
    flashEl(row, 'pop');
    await api.say('o5.orderRow');
    const end = q.ask === 'heavy' ? q.chain[0] : q.chain[2];
    row.querySelector(`.o5-o[data-s="${end}"]`)?.classList.add('lit');
    await api.say([`o5.n.${end}`, q.ask === 'heavy' ? 'o5.isHeaviest' : 'o5.isLightest']);
  }

  return {
    async hint(n) {
      if (n >= 4) { btn(q.answer)?.classList.add('glow'); await api.say('round.look'); return; }
      if (order) { if (n === 2) await readScales(); else await showOrder(); return; }
      if (n === 2) await swapAll(true);
      else { if (swapped < srcCount && !(await swapAll(false))) return; await countB(); }
    },
    async demo() {
      if (order) { await readScales(); await showOrder(); }
      else { await swapAll(true); await countB(); }
      const b = btn(q.answer);
      b?.classList.add('glow');
      await api.wait(500);
      flashEl(b, 'press');
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) { btn(a)?.classList.add('is-right'); },
    shake(a) { flashEl(btn(a), 'shake'); },
  };
}

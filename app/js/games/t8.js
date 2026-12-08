// T8 Nặng – nhẹ: cái cân (SPEC-v6 mục B).
// Bậc: b1 2 đồ chênh rất rõ, "Cái nào nặng hơn?" — bé chạm → cân mở khoá, nghiêng để bé tự thấy
//      b2 ĐỌC CÂN: cân nghiêng sẵn, 2 hộp quà giống hệt (chỉ khác màu) — "Hộp nào nặng hơn / nhẹ hơn?"
//      b3 TO CHƯA CHẮC ĐÃ NẶNG: đồ to mà nhẹ (bóng bay, lông vũ…) với đồ nhỏ mà nặng (hòn đá, quả táo…)
//      b4 CÂN BẰNG KHỐI: đồ vật ↔ các khối gỗ (mỗi khối = 1 đơn vị), cân thăng bằng — "nặng bằng mấy khối?"
// Chiều nghiêng CHỈ tính từ dữ liệu WEIGHT (test bảo đảm không bao giờ nghiêng sai chiều).

import { makeRng, pick, shuffle, sample, uniqueQuestions } from '../rng.js';
import { flashEl, numBtnHtml, countAloud } from './common.js';

/**
 * Mức nặng TƯƠNG ĐỐI trong trò chơi (1–5), không phải kg — bố mẹ duyệt 2026-12-08.
 * Cách hiểu: ô tô THẬT; dưa hấu nguyên quả; hòn đá cỡ hai bàn tay; bóng bay ĐÃ BƠM khí.
 */
export const WEIGHT = {
  elephant: 5, hippo: 5, car: 5, cow: 5, horse: 5,
  watermelon: 4, rock: 4, dog: 4, coconut: 4,
  apple: 3, book: 3, basketball: 3, pineapple: 3, cat: 3,
  banana: 2, orange: 2, shoe: 2, pencil: 2,
  feather: 1, balloon: 1, ant: 1, butterfly: 1, leaf: 1,
};
/** b4: số khối gỗ (mỗi khối = 1 đơn vị) cho đồ NHỎ trong nhà — bố mẹ duyệt. */
export const BLOCKS = { banana: 1, orange: 2, apple: 2, teddy: 3, book: 3, pineapple: 4, coconut: 5, watermelon: 6 };
/** b3: đồ TO mà nhẹ ↔ đồ NHỎ mà nặng (chênh ≥ 2 mức). */
export const BIG_LIGHT = ['balloon', 'feather', 'leaf'];
export const SMALL_HEAVY = ['rock', 'apple', 'book', 'coconut'];
export const BOX_COLORS = ['#ff6b6b', '#4c9be8', '#2fb36b', '#f4a024', '#a66cff', '#ff8fb1'];

export const LEVELS = {
  1: { kind: 'compare', minDiff: 3, asks: ['heavier'] },
  2: { kind: 'read', asks: ['heavier', 'lighter'] },
  3: { kind: 'bigLight', asks: ['heavier'] },
  4: { kind: 'blocks' },
};
const TILT = 16; // độ nghiêng cực đại của đòn cân (độ)

function makeQuestion(r, L) {
  if (L.kind === 'blocks') {
    const item = pick(r, Object.keys(BLOCKS));
    const answer = BLOCKS[item];
    const lo = Math.min(Math.max(answer - 1, 1), 4);
    return { kind: 'blocks', item, side: pick(r, ['L', 'R']), nums: [lo, lo + 1, lo + 2], answer };
  }
  if (L.kind === 'read') {
    const [cL, cR] = sample(r, BOX_COLORS, 2);
    const heavy = pick(r, ['L', 'R']);
    const ask = pick(r, L.asks);
    return { kind: 'read', colors: [cL, cR], heavy, ask, answer: ask === 'heavier' ? heavy : heavy === 'L' ? 'R' : 'L' };
  }
  let a, b;
  if (L.kind === 'bigLight') {
    a = pick(r, BIG_LIGHT);
    b = pick(r, SMALL_HEAVY.filter((x) => WEIGHT[x] - WEIGHT[a] >= 2));
  } else {
    const ids = Object.keys(WEIGHT);
    for (;;) { [a, b] = sample(r, ids, 2); if (Math.abs(WEIGHT[a] - WEIGHT[b]) >= L.minDiff) break; }
  }
  const [left, right] = shuffle(r, [a, b]);
  const heavy = WEIGHT[left] > WEIGHT[right] ? 'L' : 'R';
  return { kind: L.kind, left, right, heavy, ask: 'heavier', answer: heavy, big: L.kind === 'bigLight' ? a : null };
}

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  return uniqueQuestions(makeRng(seed), count, (r) => ({ level, ...makeQuestion(r, L) }),
    (q) => (q.kind === 'blocks' ? q.item : q.kind === 'read' ? q.heavy + q.ask + q.colors.join() : [q.left, q.right].sort().join()),
    (q) => (q.kind === 'blocks' ? q.item : q.kind === 'read' ? q.ask : q.heavy));
}

/** Bên thấp xuống của cân: 'L' | 'R' | '0' (thăng bằng). Hàm thuần — chỉ dựa vào WEIGHT / BLOCKS. */
export function tiltOf(q) {
  if (q.kind === 'blocks') return '0';
  if (q.kind === 'read') return q.heavy;
  return WEIGHT[q.left] === WEIGHT[q.right] ? '0' : WEIGHT[q.left] > WEIGHT[q.right] ? 'L' : 'R';
}

export const check = (q, a) => (q.kind === 'blocks' ? Number(a) === q.answer : a === q.answer);
export const ask = (q) => ({
  ids: q.kind === 'blocks' ? [`item.${q.item}`, 't8.blocks']
    : q.kind === 'read' ? [q.ask === 'heavier' ? 't8.boxHeavier' : 't8.boxLighter']
      : ['t8.heavier'],
});
export const missKey = (q) => (q.kind === 'read' ? `read-${q.ask}` : q.kind);

// ---------- Vẽ cái cân ----------
// Dây treo đủ dài để đồ cao nhất (96) nằm gọn giữa đòn cân và đĩa, kể cả khi đĩa bổng lên.
const W = 320, H = 250, PIVOT = { x: 160, y: 34 }, ARM = 110, PAN_DROP = 108;
const boxSvg = (color) => `<g class="gift-box"><rect x="-26" y="-44" width="52" height="44" rx="5" fill="${color}" stroke="#2d3142" stroke-width="3"/><rect x="-5" y="-44" width="10" height="44" fill="#fff8" /><rect x="-30" y="-52" width="60" height="12" rx="4" fill="${color}" stroke="#2d3142" stroke-width="3"/></g>`;
const imgSvg = (id, size) => `<image href="img/${id}.webp" x="${-size / 2}" y="${-size}" width="${size}" height="${size}"/>`;
function blocksSvg(n) {
  const out = [];
  for (let k = 0; k < n; k++) {
    const row = Math.floor(k / 3), col = k % 3, inRow = Math.min(3, n - row * 3);
    const x = (col - (inRow - 1) / 2) * 24 - 10, y = -20 - row * 23;
    out.push(`<rect class="block" data-k="${k}" x="${x}" y="${y}" width="20" height="20" rx="3" fill="#e0a96d" stroke="#7a4b21" stroke-width="2.5"/>`);
  }
  return out.join('');
}
function panSvg(side, content) {
  const x = side === 'L' ? PIVOT.x - ARM : PIVOT.x + ARM;
  return `<g class="pan" data-side="${side}" style="--x:${x}px">
      <g class="pan-move">
        <line x1="${x}" y1="${PIVOT.y}" x2="${x - 38}" y2="${PIVOT.y + PAN_DROP}" stroke="#8a94a6" stroke-width="2"/>
        <line x1="${x}" y1="${PIVOT.y}" x2="${x + 38}" y2="${PIVOT.y + PAN_DROP}" stroke="#8a94a6" stroke-width="2"/>
        <path d="M${x - 46} ${PIVOT.y + PAN_DROP} H${x + 46} Q${x + 40} ${PIVOT.y + PAN_DROP + 16} ${x} ${PIVOT.y + PAN_DROP + 16} Q${x - 40} ${PIVOT.y + PAN_DROP + 16} ${x - 46} ${PIVOT.y + PAN_DROP} Z" fill="#ffd166" stroke="#2d3142" stroke-width="3"/>
        <g class="pan-load" transform="translate(${x} ${PIVOT.y + PAN_DROP})">${content}</g>
        <rect class="pan-hit" x="${x - 56}" y="${PIVOT.y - 40}" width="112" height="${PAN_DROP + 60}" fill="transparent"/>
      </g>
    </g>`;
}
export function scaleSvg(q, { tilt = '0' } = {}) {
  const load = (side) => {
    if (q.kind === 'read') return boxSvg(q.colors[side === 'L' ? 0 : 1]);
    if (q.kind === 'blocks') return side === q.side ? imgSvg(q.item, 70) : blocksSvg(q.answer);
    const id = side === 'L' ? q.left : q.right;
    const size = q.kind === 'bigLight' ? (id === q.big ? 96 : 52) : 72; // b1, b2: cùng cỡ — hình không tiết lộ đáp án
    return imgSvg(id, size);
  };
  return `<svg class="scale-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true" data-tilt="${tilt}">
      <path d="M${PIVOT.x - 54} ${H - 6} H${PIVOT.x + 54} L${PIVOT.x + 36} ${H - 22} H${PIVOT.x - 36} Z" fill="#b07a4f" stroke="#2d3142" stroke-width="3"/>
      <rect x="${PIVOT.x - 6}" y="${PIVOT.y}" width="12" height="${H - 22 - PIVOT.y}" rx="5" fill="#c99566" stroke="#2d3142" stroke-width="3"/>
      <g class="beam" style="transform-origin: ${PIVOT.x}px ${PIVOT.y}px"><rect x="${PIVOT.x - ARM - 6}" y="${PIVOT.y - 5}" width="${2 * ARM + 12}" height="10" rx="5" fill="#8a5a36" stroke="#2d3142" stroke-width="3"/>
        <path class="needle" d="M${PIVOT.x} ${PIVOT.y} L${PIVOT.x} ${PIVOT.y - 34}" stroke="#e63946" stroke-width="5" stroke-linecap="round"/></g>
      <circle cx="${PIVOT.x}" cy="${PIVOT.y}" r="9" fill="#ffd166" stroke="#2d3142" stroke-width="3"/>
      ${panSvg('L', load('L'))}${panSvg('R', load('R'))}
    </svg>`;
}

/** Đặt độ nghiêng: bên nặng hạ xuống; đĩa chỉ đi lên / xuống, giữ nguyên kích thước đồ trên đĩa. */
function setTilt(svg, tilt) {
  const deg = tilt === 'L' ? -TILT : tilt === 'R' ? TILT : 0;
  const dy = Math.sin((deg * Math.PI) / 180) * ARM;
  svg.dataset.tilt = tilt;
  svg.querySelector('.beam').style.transform = `rotate(${deg}deg)`;
  svg.querySelector('.pan[data-side=L] .pan-move').style.transform = `translateY(${-dy}px)`;
  svg.querySelector('.pan[data-side=R] .pan-move').style.transform = `translateY(${dy}px)`;
}

export function render(root, q, api) {
  const preTilted = q.kind === 'read' || q.kind === 'blocks';
  root.innerHTML = `
    <div class="t8 t8-${q.kind}">
      <div class="scale-box">${scaleSvg(q)}</div>
      ${q.kind === 'blocks' ? `<div class="nums">${q.nums.map((n) => numBtnHtml(n)).join('')}</div>` : ''}
    </div>`;
  const svg = root.querySelector('.scale-svg');
  const pans = { L: svg.querySelector('.pan[data-side=L]'), R: svg.querySelector('.pan[data-side=R]') };
  const btns = [...root.querySelectorAll('.num-btn')];
  const btnFor = (n) => btns.find((b) => Number(b.dataset.n) === n);
  let released = preTilted;
  if (preTilted) setTilt(svg, tiltOf(q)); // b2 nghiêng sẵn TRƯỚC khi Cú hỏi; b4 thăng bằng
  /** Mở khoá cân: nghiêng theo dữ liệu (0,8 giây) + tiếng "cạch" nhẹ. */
  async function release() {
    if (released) return;
    released = true;
    svg.classList.add('released');
    setTilt(svg, tiltOf(q));
    api.sound.click();
    await api.wait(850);
  }

  if (q.kind === 'blocks') btns.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(Number(b.dataset.n)); }));
  else {
    for (const side of ['L', 'R']) {
      pans[side].addEventListener('click', async () => {
        if (api.isDemo() || api.locked()) return;
        flashEl(pans[side], 'pop');
        await release();
        api.submit(side);
      });
    }
  }

  async function countBlocks(keep) {
    const blocks = [...svg.querySelectorAll('.block')];
    svg.querySelectorAll('.block').forEach((b) => b.classList.remove('lit'));
    await countAloud(api, blocks.length, (k) => {
      blocks[k - 1].classList.add('lit');
      if (keep) blocks[k - 1].setAttribute('data-n', String(k));
    });
  }
  const down = () => tiltOf(q);

  return {
    async hint(n) {
      if (q.kind === 'blocks') {
        if (n === 2) await countBlocks(false);
        else if (n === 3) await countBlocks(true);
        else { btnFor(q.answer)?.classList.add('glow'); await api.say('round.look'); }
        return;
      }
      if (n === 2) await api.say('t8.hint2');
      else if (n === 3) {
        await release();
        pans[down()].classList.add('glow');
        await api.say(q.ask === 'lighter' ? 't8.downHeavy' : 't8.down');
      } else { pans[q.answer].classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      if (q.kind === 'blocks') {
        await countBlocks(true);
        btnFor(q.answer)?.classList.add('glow');
        await api.wait(500);
        flashEl(btnFor(q.answer), 'press');
        api.submit(q.answer);
      } else {
        await release();
        pans[q.answer].classList.add('glow');
        await api.say(q.ask === 'lighter' ? 't8.downHeavy' : 't8.down');
        flashEl(pans[q.answer], 'press');
        api.submit(q.answer);
      }
      await api.wait(900);
    },
    /** b3: Cú chốt "Bóng bay to nhưng nhẹ lắm!". */
    correct(a) {
      if (q.kind === 'blocks') btnFor(Number(a))?.classList.add('is-right');
      else pans[a]?.classList.add('is-right');
      return q.kind === 'bigLight' ? [`item.${q.big}`, 't8.butLight'] : undefined;
    },
    shake(a) { flashEl(q.kind === 'blocks' ? btnFor(Number(a)) : pans[a], 'shake'); },
  };
}

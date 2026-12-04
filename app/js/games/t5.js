// T5 To – nhỏ, cao – thấp, dài – ngắn (SPEC 4.1).
// Bậc: b1 2 đồ, to / nhỏ hơn · b2 3 đồ, to nhất / nhỏ nhất · b3 + chồng cao nhất / thấp nhất · b4 + bút dài nhất / ngắn nhất,
//      + "xếp từ nhỏ đến to" (chạm lần lượt).
// To – nhỏ: cùng một hình, phóng to / thu nhỏ (đúng tỉ lệ). Cao – thấp: chồng sách (hình không bị kéo méo).
// Dài – ngắn: bút chì vẽ bằng SVG, chỉ thân bút dài ra. Kích thước các lựa chọn khác nhau rõ (≥ 25%).

import { makeRng, pick, shuffle, uniqueQuestions } from '../rng.js';
import { itemImg } from '../items.js';
import { COUNTABLE, flashEl } from './common.js';

export const LEVELS = {
  1: { kinds: ['size'], n: 2 },
  2: { kinds: ['size'], n: 3 },
  3: { kinds: ['size', 'tall'], n: 3 },
  4: { kinds: ['size', 'tall', 'long', 'order'], n: 3 },
};
const SCALES = [0.45, 0.72, 1];
const HEIGHTS = [2, 4, 6]; // số quyển sách mỗi chồng
const LENGTHS = [0.4, 0.68, 1];

function makeQuestion(r, L) {
  const kind = pick(r, L.kinds);
  const n = kind === 'order' ? 3 : L.n;
  const steps = n === 2 ? [0, 2] : [0, 1, 2];
  const rank = shuffle(r, steps); // rank[k] = bậc to / cao / dài của lựa chọn k
  const item = pick(r, COUNTABLE);
  if (kind === 'order') return { kind, item, rank, answer: 'complete' };
  const wantMax = r() < 0.5;
  const ask = kind === 'size' ? (n === 2 ? (wantMax ? 'bigger' : 'smaller') : wantMax ? 'biggest' : 'smallest')
    : kind === 'tall' ? (wantMax ? 'tallest' : 'shortest') : wantMax ? 'longest' : 'shortLen';
  const target = wantMax ? Math.max(...rank) : Math.min(...rank);
  return { kind, item, rank, ask, answer: rank.indexOf(target) };
}

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  return uniqueQuestions(makeRng(seed), count, (r) => ({ level, ...makeQuestion(r, L) }), (q) => q.kind + q.item + q.rank.join(), (q) => `${q.kind}${q.answer}`);
}

export const check = (q, a) => (q.kind === 'order' ? a === 'complete' : Number(a) === q.answer);
export const ask = (q) => ({ ids: [q.kind === 'order' ? 't5.order' : `t5.${q.ask}`] });
export const missKey = (q) => (q.kind === 'order' ? 'order' : q.ask);

function pencil(len) {
  const w = Math.round(60 + 220 * len);
  return `<svg class="pencil" viewBox="0 0 ${w + 40} 40" width="${w + 40}" height="40" aria-hidden="true">
    <rect x="0" y="6" width="14" height="28" rx="5" fill="#ff8fb1"/><rect x="12" y="6" width="10" height="28" fill="#c0c7d2"/>
    <rect x="22" y="6" width="${w - 22}" height="28" fill="#ffc83d"/><rect x="22" y="15" width="${w - 22}" height="4" fill="#f4a024" opacity=".6"/>
    <path d="M${w},6 L${w + 30},20 L${w},34 Z" fill="#f3d9a4"/><path d="M${w + 20},15 L${w + 30},20 L${w + 20},25 Z" fill="#3b2a20"/></svg>`;
}
function optionHtml(q, k) {
  const step = q.rank[k];
  if (q.kind === 'tall') return `<span class="tower">${Array.from({ length: HEIGHTS[step] }, () => itemImg('book')).join('')}</span>`;
  if (q.kind === 'long') return pencil(LENGTHS[step]);
  return `<span class="sized" style="--s:${SCALES[step]}">${itemImg(q.item)}</span>`;
}

export function render(root, q, api) {
  root.innerHTML = `
    <div class="t5 ${q.kind}">
      <div class="opts">${q.rank.map((_, k) => `<button type="button" class="t5-opt" data-k="${k}" aria-label="lựa chọn ${k + 1}">${optionHtml(q, k)}<span class="order-no"></span></button>`).join('')}</div>
    </div>`;
  const opts = [...root.querySelectorAll('.t5-opt')];
  let placed = 0; // trò "xếp từ nhỏ đến to"
  const orderIdx = [...q.rank.keys()].sort((a, b) => q.rank[a] - q.rank[b]);

  function tapOrder(k) {
    if (opts[k].dataset.done) return;
    if (k !== orderIdx[placed]) { flashEl(opts[k], 'shake'); api.submit({ wrong: k }); return; }
    opts[k].dataset.done = '1';
    opts[k].classList.add('placed');
    opts[k].querySelector('.order-no').textContent = String(placed + 1);
    flashEl(opts[k], 'pop');
    api.sound.click();
    placed++;
    if (placed === opts.length) api.submit('complete');
  }
  opts.forEach((b, k) => b.addEventListener('click', () => {
    if (api.isDemo()) return;
    if (q.kind === 'order') tapOrder(k); else api.submit(k);
  }));

  const target = () => (q.kind === 'order' ? orderIdx[placed] : q.answer);
  return {
    async hint(n) {
      if (n === 2) await api.say(`t5.hint.${q.kind === 'tall' ? 'tall' : q.kind === 'long' ? 'long' : 'size'}`);
      else if (n === 3) {
        root.querySelector('.t5').classList.add('lined'); // kẻ vạch so: thẳng đáy / thẳng đầu
        await api.say('t5.lineUp');
        await api.say(ask(q).ids);
      } else { opts[target()]?.classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      root.querySelector('.t5').classList.add('lined');
      await api.say('t5.lineUp');
      if (q.kind === 'order') {
        for (const k of orderIdx) { opts[k].classList.add('glow'); await api.wait(500); tapOrder(k); opts[k].classList.remove('glow'); }
        await api.wait(900);
        return;
      }
      opts[q.answer].classList.add('glow');
      await api.wait(600);
      flashEl(opts[q.answer], 'press');
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) { if (q.kind !== 'order') opts[Number(a)]?.classList.add('is-right'); },
    shake(a) { if (q.kind !== 'order') flashEl(opts[Number(a)], 'shake'); },
  };
}

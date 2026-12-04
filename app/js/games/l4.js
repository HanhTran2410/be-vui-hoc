// L4 Phân loại (SPEC 4.2): đưa đồ vào 2 giỏ; giỏ có hình mẫu. Chạm đồ vật rồi chạm giỏ.
// Bậc: b1 4 đồ, 2 màu tương phản (đỏ / xanh dương) · b2 6 đồ, nhóm (con vật / đồ ăn) · b3 8 đồ, luật Cú nói (biết bay / biết bơi).
// Mỗi câu chỉ MỘT tiêu chí. Đặt đúng: đồ nằm trong giỏ. Đặt sai: đồ bay về, tính một lần thử. Xếp hết → 'complete'.

import { makeRng, pick, shuffle, sample, uniqueQuestions } from '../rng.js';
import { ITEMS, item, itemImg, lookAlike } from '../items.js';
import { flashEl } from './common.js';

export const LEVELS = { 1: { rule: 'color', n: 4 }, 2: { rule: 'group', n: 6 }, 3: { rule: 'tag', n: 8 } };
const isFood = (x) => ['fruit', 'veg', 'food'].includes(x.group) && x.id !== 'bone';

/** Giỏ của một đồ vật theo luật: 0 hoặc 1 (null = không thuộc giỏ nào → không được dùng). */
export function binOf(rule, x) {
  if (rule.type === 'color') return x.color === rule.a ? 0 : x.color === rule.b ? 1 : null;
  if (rule.type === 'group') return x.group === 'animal' ? 0 : isFood(x) ? 1 : null;
  if (x.group !== 'animal') return null;
  const other = rule.tag === 'fly' ? 'swim' : 'fly';
  if (x.tags.includes(rule.tag) && !x.tags.includes(other)) return 0; // biết bay (mà không biết bơi) …
  if (!x.tags.includes(rule.tag) && !x.tags.includes(other)) return 1; // … hay không biết cả hai
  return null; // vịt biết cả bay lẫn bơi: không dùng (tránh hai cách hiểu)
}

const POOLS = new Map();
/** Đồ vật của từng giỏ theo luật (tính một lần). */
function binPools(rule) {
  const key = JSON.stringify(rule);
  if (!POOLS.has(key)) {
    const ok = ITEMS.filter((x) => x.group !== 'people');
    POOLS.set(key, [0, 1].map((b) => ok.filter((x) => binOf(rule, x) === b).map((x) => x.id)));
  }
  return POOLS.get(key);
}

function makeQuestion(r, L) {
  const rule = L.rule === 'color' ? { type: 'color', a: 'red', b: 'blue' }
    : L.rule === 'group' ? { type: 'group' } : { type: 'tag', tag: pick(r, ['fly', 'swim']) };
  const [bin0, bin1] = binPools(rule);
  for (let t = 0; t < 100; t++) {
    const half = L.n / 2;
    const ids = [...sample(r, bin0, half), ...sample(r, bin1, half)];
    if (ids.some((a, i) => ids.some((b, j) => i !== j && lookAlike(a, b)))) continue;
    const mark = rule.type === 'color' ? [rule.a, rule.b] : rule.type === 'group' ? ['dog', 'apple'] : rule.tag === 'fly' ? ['bird', 'snail'] : ['fish', 'rabbit'];
    return { rule, items: shuffle(r, ids), mark, answer: 'complete' };
  }
  throw new Error('L4: không tạo được câu');
}

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  return uniqueQuestions(makeRng(seed), count, (r) => ({ level, ...makeQuestion(r, L) }), (q) => q.items.join(), () => 'complete');
}

export const check = (q, a) => a === 'complete';
export const ask = (q) => ({ ids: [q.rule.type === 'tag' ? `l4.tag.${q.rule.tag}` : `l4.${q.rule.type}`] });
export const missKey = (q) => (q.rule.type === 'tag' ? q.rule.tag : q.rule.type);

const binMark = (q, k) => (q.rule.type === 'color'
  ? `<span class="swatch" data-color="${q.mark[k]}"></span>`
  : itemImg(q.mark[k]));

export function render(root, q, api) {
  root.innerHTML = `
    <div class="l4">
      <div class="tray">${q.items.map((id, k) => `<button type="button" class="card-pic small" data-k="${k}" aria-label="${id}">${itemImg(id)}</button>`).join('')}</div>
      <div class="bins">${[0, 1].map((k) => `<button type="button" class="bin" data-bin="${k}" aria-label="Giỏ ${k + 1}"><span class="bin-mark">${binMark(q, k)}</span><span class="bin-in"></span></button>`).join('')}</div>
    </div>`;
  const things = [...root.querySelectorAll('.tray .card-pic')];
  const bins = [...root.querySelectorAll('.bin')];
  let sel = null, placed = 0;
  const binFor = (b) => binOf(q.rule, item(q.items[Number(b.dataset.k)]));

  function place(b, bin) {
    bins[bin].querySelector('.bin-in').appendChild(b);
    b.dataset.done = '1';
    b.classList.remove('selected', 'glow');
    bins.forEach((x) => x.classList.remove('glow'));
    flashEl(b, 'pop');
    api.sound.click();
    placed++;
    if (placed === q.items.length) api.submit('complete');
  }
  things.forEach((b) => b.addEventListener('click', () => {
    if (api.isDemo() || b.dataset.done) return;
    sel?.classList.remove('selected');
    sel = b === sel ? null : b;
    sel?.classList.add('selected');
  }));
  bins.forEach((bin) => bin.addEventListener('click', () => {
    if (api.isDemo()) return;
    if (!sel) { api.say('l4.pickFirst'); return; }
    const b = sel;
    sel = null;
    if (binFor(b) === Number(bin.dataset.bin)) place(b, Number(bin.dataset.bin));
    else { b.classList.remove('selected'); flashEl(b, 'shake'); flashEl(bin, 'shake'); api.submit({ wrong: b.dataset.k }); }
  }));

  async function sortOne() {
    const b = things.find((x) => !x.dataset.done);
    if (!b) return;
    const k = binFor(b);
    b.classList.add('selected');
    bins[k].classList.add('glow');
    await api.say([`item.${q.items[Number(b.dataset.k)]}`, 'l4.goesTo']);
    place(b, k);
  }

  return {
    async hint(n) {
      if (n === 2) { bins.forEach((x) => flashEl(x, 'pop', 700)); await api.say(['l4.hint2', ...ask(q).ids]); }
      else if (n === 3) { await sortOne(); if (placed < q.items.length) await api.say('l4.goOn'); }
      else {
        const b = things.find((x) => !x.dataset.done);
        if (b) { b.classList.add('glow'); bins[binFor(b)].classList.add('glow'); }
        await api.say('round.look');
      }
    },
    async demo() {
      while (placed < q.items.length && !api.gone()) { await sortOne(); await api.wait(250); }
      await api.wait(800);
    },
    shake() {},
  };
}

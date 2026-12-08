// L1 Tìm bạn khác (SPEC 4.2): 3–4 hình, chạm hình khác các hình còn lại.
// Bậc: b1 3 hình — 2 giống hệt + 1 khác hẳn loại · b2 4 hình — 3 cùng nhóm + 1 khác nhóm
//      · b3 4 hình khác đúng MỘT thuộc tính (màu, hoặc biết bay / biết bơi), giống ở nhóm.
// Luật (SPEC 4.2): trong một câu chỉ khác theo một tiêu chí; các hình không được gần giống nhau.

import { makeRng, pick, shuffle, sample, uniqueQuestions } from '../rng.js';
import { ITEMS, item, itemImg, lookAlike } from '../items.js';
import { flashEl } from './common.js';

export const LEVELS = { 1: { kind: 'same', n: 3 }, 2: { kind: 'group', n: 4 }, 3: { kind: 'attr', n: 4 } };
// Không dùng nhóm "đồ ăn": trái cây cũng là đồ ăn → câu có thể có hai cách hiểu.
const GROUPS = ['animal', 'fruit', 'vehicle', 'toy', 'clothes'];
const pool = (f) => ITEMS.filter((x) => x.group !== 'people' && x.group !== 'nature' && f(x));
/** Không có hai hình nào gần giống nhau. */
const distinct = (ids) => ids.every((a, i) => ids.every((b, j) => i === j || !lookAlike(a, b)));

function makeQuestion(r, kind, n) {
  for (let t = 0; t < 200; t++) {
    let same, odd, rule;
    if (kind === 'same') {
      const a = pick(r, pool(() => true));
      odd = pick(r, pool((x) => x.group !== a.group)).id;
      same = Array(n - 1).fill(a.id);
      rule = { type: 'same' };
    } else if (kind === 'group') {
      const g = pick(r, GROUPS);
      same = sample(r, pool((x) => x.group === g), n - 1).map((x) => x.id);
      odd = pick(r, pool((x) => x.group !== g && GROUPS.includes(x.group))).id;
      rule = { type: 'group', value: g };
    } else if (r() < 0.5) {
      // khác màu: tất cả cùng một nhóm, 3 hình cùng màu, 1 hình màu khác
      const g = pick(r, ['fruit', 'veg', 'toy', 'vehicle', 'clothes', 'animal']);
      const c = pick(r, ['red', 'yellow', 'green', 'blue', 'brown', 'white']);
      const cands = pool((x) => x.group === g && x.color === c);
      if (cands.length < n - 1) continue;
      same = sample(r, cands, n - 1).map((x) => x.id);
      const others = pool((x) => x.group === g && x.color !== c && x.color !== 'multi'); // hình nhiều màu không làm "hình khác màu"
      if (!others.length) continue;
      odd = pick(r, others).id;
      rule = { type: 'color', value: c };
    } else {
      // biết bay / biết bơi: toàn con vật; 3 con có tính chất, 1 con không có (và không có tính chất kia)
      const tag = pick(r, ['fly', 'swim']);
      const other = tag === 'fly' ? 'swim' : 'fly';
      same = sample(r, pool((x) => x.group === 'animal' && x.tags.includes(tag) && !x.tags.includes(other)), n - 1).map((x) => x.id);
      odd = pick(r, pool((x) => x.group === 'animal' && !x.tags.includes(tag) && !x.tags.includes(other))).id;
      // màu không được tạo thành kiểu "3 giống + 1 khác" (để chỉ khác MỘT tiêu chí)
      const cols = [...same, odd].map((id) => item(id).color);
      if (new Set(cols.slice(0, n - 1)).size === 1 && cols[n - 1] !== cols[0]) continue;
      rule = { type: 'tag', value: tag };
    }
    const ids = [...same, odd];
    if (kind !== 'same' && !distinct(ids)) continue;
    if (kind === 'same' && lookAlike(same[0], odd)) continue;
    const order = shuffle(r, ids.map((_, k) => k));
    const shown = order.map((k) => ids[k]);
    return { kind, shown, answer: order.indexOf(n - 1), rule };
  }
  throw new Error('L1: không tạo được câu');
}

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  return uniqueQuestions(makeRng(seed), count, (r) => ({ level, ...makeQuestion(r, L.kind, L.n) }), (q) => q.shown.join());
}

export const check = (q, a) => Number(a) === q.answer;
export const ask = () => ({ ids: ['l1.ask'] });
export const missKey = (q) => q.rule.type;

function ruleLine(q) {
  const { type, value } = q.rule;
  if (type === 'same') return ['l1.hintSame'];
  if (type === 'group') return ['l1.hintAll', `group.${value}`, 'l1.hintAll2'];
  if (type === 'color') return ['l1.hintColor', `color.${value}`, 'l1.hintAll2'];
  return ['l1.hintTag', `tag.${value}`, 'l1.hintAll2'];
}

export function render(root, q, api) {
  root.innerHTML = `<div class="l1 n${q.shown.length}">${q.shown.map((id, k) => `<button type="button" class="card-pic" data-k="${k}" aria-label="${id}">${itemImg(id)}</button>`).join('')}</div>`;
  const cards = [...root.querySelectorAll('.card-pic')];
  cards.forEach((c) => c.addEventListener('click', () => { if (!api.isDemo()) api.submit(Number(c.dataset.k)); }));
  const others = () => cards.filter((_, k) => k !== q.answer);

  async function together() {
    await api.say('l1.together');
    for (const c of others()) {
      c.classList.add('ring');
      flashEl(c, 'pop');
      await api.say(`item.${q.shown[Number(c.dataset.k)]}`, { gap: 0 });
      await api.wait(150);
    }
    await api.say(ruleLine(q));
  }

  return {
    async hint(n) {
      if (n === 2) await api.say(ruleLine(q));
      else if (n === 3) await together();
      else { cards[q.answer].classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      await together();
      cards[q.answer].classList.add('glow');
      await api.wait(600);
      flashEl(cards[q.answer], 'press');
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) { cards[Number(a)]?.classList.add('is-right'); },
    shake(a) { flashEl(cards[Number(a)], 'shake'); },
  };
}

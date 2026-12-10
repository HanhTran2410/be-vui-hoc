// O2 Ô số bí ẩn (SPEC-timo C). Mỗi lượt một dạng câu:
//   b1 cộng có hình, phạm vi 5 · b2 cộng HOẶC trừ (cả lượt một phép), phạm vi 10, có hình
//   b3 tìm số chưa biết a + ? = c: khay đủ c ô, a ô có táo thật, ô còn thiếu viền nét đứt có "?"
//   b4 "Phép tính nào đúng?": 3 thẻ cùng ba số, khác dấu; đúng 1 thẻ; chạm thẻ → Cú đọc thẻ đó rồi mới chấm
//   b5 toán lời một bước theo 3 mẫu câu cố định (thêm / bớt / nhiều hơn), có tranh

import { makeRng, int, pick, shuffle, numberChoices, uniqueQuestions } from '../rng.js';
import { num } from '../lines.js';
import { itemImg } from '../items.js';
import { COUNTABLE, numBtnHtml, countAloud, flashEl } from './common.js';

export const LEVELS = {
  1: { kinds: ['add'], max: 5, choices: 3 },
  2: { kinds: ['add', 'sub'], max: 10, choices: 3 },
  3: { kinds: ['missing'], max: 10, choices: 3 },
  4: { kinds: ['which'], max: 10, choices: 3 },
  5: { kinds: ['story'], max: 10, choices: 3 },
};
/** Mẫu toán lời (SPEC-timo C): nhân vật + đồ vật cố định để câu luôn đúng ngữ pháp cả hai tiếng. */
export const STORIES = {
  add: { hero: 'rabbit', thing: 'carrot' },
  sub: { hero: 'bear', thing: 'cookie' },
  more: { hero: 'rabbit', other: 'cat', thing: 'carrot' },
};

const OPS = { '+': (x, y) => x + y, '-': (x, y) => x - y };
/** Giá trị của x o1 y o2 z (tính trái sang phải); null nếu có bước ra ngoài 0–max (bé chưa học số âm). */
export function evalCombo(x, y, z, ops, max = 10) {
  const m = OPS[ops[0]](x, y);
  if (m < 0 || m > max) return null;
  const r = OPS[ops[1]](m, z);
  return r < 0 || r > max ? null : r;
}
const COMBOS = ['++', '+-', '-+', '--'];

function makeWhich(r, max) {
  for (let tries = 0; tries < 200; tries++) {
    const x = int(r, 2, 9), y = int(r, 1, 5), z = int(r, 1, 5);
    const valid = COMBOS.filter((c) => evalCombo(x, y, z, c, max) !== null);
    if (valid.length < 3) continue;
    const right = pick(r, valid);
    const result = evalCombo(x, y, z, right, max);
    const wrong = valid.filter((c) => c !== right && evalCombo(x, y, z, c, max) !== result);
    if (wrong.length < 2) continue;
    const cards = shuffle(r, [right, ...shuffle(r, wrong).slice(0, 2)]);
    return { kind: 'which', x, y, z, result, cards, answer: right };
  }
  throw new Error('O2: không sinh được câu "phép nào đúng"');
}

function makeStory(r) {
  const tpl = pick(r, ['add', 'sub', 'more']);
  let a, b, answer;
  if (tpl === 'add') { a = int(r, 2, 8); b = int(r, 2, 10 - a); answer = a + b; }
  else { a = int(r, tpl === 'sub' ? 4 : 3, 10); b = int(r, 2, a - 1); answer = a - b; }
  return { kind: 'story', tpl, ...STORIES[tpl], a, b, answer, choices: numberChoices(r, answer, 3, 0, 10) };
}

function makeQuestion(r, L, kind) {
  if (kind === 'which') return makeWhich(r, L.max);
  if (kind === 'story') return makeStory(r);
  const item = pick(r, COUNTABLE);
  if (kind === 'add') {
    const a = int(r, 1, L.max - 1), b = int(r, 1, L.max - a);
    return { kind, item, a, b, answer: a + b, choices: numberChoices(r, a + b, L.choices, 0, L.max) };
  }
  if (kind === 'sub') {
    const a = int(r, 2, L.max), b = int(r, 1, a - 1);
    return { kind, item, a, b, answer: a - b, choices: numberChoices(r, a - b, L.choices, 0, L.max) };
  }
  // missing: a + ? = c (khay táo)
  const c = int(r, 3, L.max), a = int(r, 1, c - 1);
  return { kind, item: 'apple', a, c, answer: c - a, choices: numberChoices(r, c - a, L.choices, 1, L.max) };
}

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  const rng = makeRng(seed);
  const kind = pick(rng, L.kinds); // một lượt một dạng
  return uniqueQuestions(rng, count, (r) => ({ level, ...makeQuestion(r, L, kind) }),
    (q) => JSON.stringify([q.kind, q.tpl, q.a, q.b, q.c, q.x, q.y, q.z, q.answer]));
}

export const check = (q, a) => (q.kind === 'which' ? a === q.answer : Number(a) === q.answer);

const opLine = (o) => (o === '+' ? 'op.plus' : 'op.minus');
/** Đọc một thẻ phép tính: "bốn trừ ba cộng hai bằng ba". */
export const comboLine = (q, ops) => [num(q.x), opLine(ops[0]), num(q.y), opLine(ops[1]), num(q.z), 'op.eq', num(q.result)];
/** Ba câu của toán lời (kể từng câu, tranh chuyển động giữa các câu). */
export function storyParts(q) {
  if (q.tpl === 'add') return [['o2.add.1', num(q.a), 'o2.add.1b'], ['o2.add.2', num(q.b), 'o2.add.2b'], ['o2.add.3']];
  if (q.tpl === 'sub') return [['o2.sub.1', num(q.a), 'o2.sub.1b'], ['o2.sub.2', num(q.b), 'o2.sub.2b'], ['o2.sub.3']];
  return [['o2.add.1', num(q.a), 'o2.add.1b'], ['o2.more.2', num(q.b), 'o2.more.2b'], ['o2.more.3']];
}
export const moreRestate = (q) => ['o2.more.r1', num(q.b), 'o2.more.r2'];

export function ask(q) {
  switch (q.kind) {
    case 'add': return { ids: [num(q.a), 'op.plus', num(q.b), 'o2.equals'] };
    case 'sub': return { ids: [num(q.a), 'op.minus', num(q.b), 'o2.equals'] };
    case 'missing': return { ids: ['o2.tray1', num(q.a), 'o2.tray2', num(q.c), 'o2.tray3'] };
    case 'which': return { ids: ['o2.which'] };
    default: return { ids: storyParts(q).flat() };
  }
}
export const missKey = (q) => (q.kind === 'story' ? `story-${q.tpl}` : q.kind);

const pics = (id, n, cls = '') => Array.from({ length: n }, (_, k) => `<span class="pic ${cls}" data-k="${k}">${itemImg(id)}</span>`).join('');
const sym = (o) => (o === '+' ? '+' : '−');

export function render(root, q, api) {
  let body;
  if (q.kind === 'add' || q.kind === 'sub') {
    body = `
      <div class="expr">
        <div class="term"><span class="big-n">${q.a}</span><div class="pics">${pics(q.item, q.a, 'a')}</div></div>
        <span class="op">${sym(q.kind === 'add' ? '+' : '-')}</span>
        <div class="term"><span class="big-n">${q.b}</span><div class="pics">${q.kind === 'add' ? pics(q.item, q.b, 'b') : ''}</div></div>
        <span class="op">=</span>
        <div class="term ans"><span class="big-n q">?</span></div>
      </div>`;
    if (q.kind === 'sub') {
      // Trừ: nhóm a hình, b hình cuối bị gạch (bay đi)
      body = body.replace(`<div class="pics">${pics(q.item, q.a, 'a')}</div>`, `<div class="pics">${pics(q.item, q.a - q.b, 'a')}${pics(q.item, q.b, 'a out')}</div>`);
    }
  } else if (q.kind === 'missing') {
    body = `
      <div class="expr small">
        <span class="big-n">${q.a}</span><span class="op">+</span><span class="big-n q">?</span><span class="op">=</span><span class="big-n">${q.c}</span>
      </div>
      <div class="tray" aria-label="khay">${Array.from({ length: q.c }, (_, k) => (k < q.a
        ? `<span class="tslot full">${itemImg('apple')}</span>`
        : `<span class="tslot empty" data-k="${k - q.a}"><b>?</b><span class="ghost">${itemImg('apple')}</span></span>`)).join('')}</div>`;
  } else if (q.kind === 'which') {
    body = `<div class="combos">${q.cards.map((c) => `
      <button type="button" class="combo" data-ops="${c}">
        <span>${q.x} ${sym(c[0])} ${q.y} ${sym(c[1])} ${q.z} = ${q.result}</span><small class="real" hidden></small></button>`).join('')}</div>`;
  } else if (q.tpl === 'more') {
    body = `
      <div class="story more">
        <div class="row-line"><span class="hero">${itemImg(q.hero)}</span><div class="pics">${pics(q.thing, q.a, 'mine')}</div></div>
        <div class="row-line"><span class="hero">${itemImg(q.other)}</span><div class="pics hidden-row">${pics(q.thing, q.answer, 'theirs')}${Array.from({ length: q.b }, () => '<span class="pic spacer"></span>').join('')}<span class="cloth">?</span></div></div>
      </div>`;
  } else {
    const extra = q.tpl === 'add' ? q.b : 0;
    body = `
      <div class="story ${q.tpl}">
        <div class="row-line"><span class="hero">${itemImg(q.hero)}</span><div class="pics">${pics(q.thing, q.a + extra, '')}</div></div>
      </div>`;
  }
  const hasNums = q.kind !== 'which';
  root.innerHTML = `<div class="o2 k-${q.kind} ${q.tpl ? `tpl-${q.tpl}` : ''}">${body}${hasNums ? `<div class="choices">${q.choices.map((n) => numBtnHtml(n)).join('')}</div>` : ''}</div>`;

  const btns = [...root.querySelectorAll('.num-btn')];
  const btn = (n) => btns.find((b) => Number(b.dataset.n) === Number(n));
  btns.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(Number(b.dataset.n)); }));
  const cards = [...root.querySelectorAll('.combo')];
  const card = (ops) => cards.find((c) => c.dataset.ops === ops);
  // Thẻ phép tính: chạm → Cú đọc thẻ → chấm. Đang đọc thì không nhận chạm khác.
  let reading = false;
  cards.forEach((c) => c.addEventListener('click', async () => {
    if (api.isDemo() || reading || api.locked()) return;
    reading = true;
    cards.forEach((x) => x.classList.toggle('picked', x === c));
    try { await api.say(comboLine(q, c.dataset.ops)); } finally { reading = false; }
    if (!api.gone()) api.submit(c.dataset.ops);
  }));

  const storyPics = [...root.querySelectorAll('.story .pic:not(.spacer)')];
  if (q.kind === 'story' && q.tpl === 'add') storyPics.slice(q.a).forEach((p) => p.classList.add('incoming'));

  /** Kể toán lời từng câu, tranh chuyển động giữa các câu (như T7). */
  async function story() {
    const [p1, p2, p3] = storyParts(q);
    await api.say(p1);
    if (q.tpl === 'add') storyPics.slice(q.a).forEach((p) => p.classList.add('arrived'));
    if (q.tpl === 'sub') storyPics.slice(q.a - q.b).forEach((p) => p.classList.add('eaten'));
    await api.say(p2);
    await api.wait(300);
    await api.say(p3);
    if (q.tpl === 'more') await restate();
  }
  /** "Thỏ nhiều hơn 4 củ: bỏ ra chừng ấy củ của Thỏ thì bằng của Mèo" — 4 củ cuối hàng Thỏ sáng lên. */
  async function restate() {
    const mine = [...root.querySelectorAll('.pic.mine')];
    mine.slice(q.answer).forEach((p) => p.classList.add('extra'));
    await api.say(moreRestate(q));
  }
  /** Hình còn lại sau phép tính (để đếm). */
  function resultPics() {
    if (q.kind === 'add') return [...root.querySelectorAll('.expr .pic')];
    if (q.kind === 'sub') return [...root.querySelectorAll('.expr .pic:not(.out)')];
    if (q.kind === 'story' && q.tpl === 'more') return [...root.querySelectorAll('.pic.theirs')];
    return storyPics.filter((p) => !p.classList.contains('eaten'));
  }
  async function countResult() {
    if (q.kind === 'story' && q.tpl === 'more') root.querySelector('.hidden-row').classList.add('open');
    const list = resultPics();
    list.forEach((p) => p.classList.remove('glow'));
    await countAloud(api, list.length, (k) => flashEl(list[k - 1], 'pop'));
  }
  async function fillTray() {
    const empties = [...root.querySelectorAll('.tslot.empty')];
    await countAloud(api, empties.length, (k) => empties[k - 1].classList.add('filled'));
    await api.say(ask(q).ids);
  }
  async function showReal() {
    for (const c of cards) {
      const r = evalCombo(q.x, q.y, q.z, c.dataset.ops);
      const s = c.querySelector('.real');
      s.textContent = `= ${r}`;
      s.hidden = false;
      c.classList.toggle('match', r === q.result);
    }
    await api.say('o2.whichHint3');
  }

  return {
    intro: q.kind === 'story' ? async () => { await story(); } : undefined,
    async hint(n) {
      if (n >= 4) {
        if (q.kind === 'which') card(q.answer)?.classList.add('glow'); else btn(q.answer)?.classList.add('glow');
        await api.say('round.look');
        return;
      }
      if (q.kind === 'which') {
        if (n === 2) await api.say('o2.whichHint'); else await showReal();
        return;
      }
      if (q.kind === 'missing') {
        if (n === 2) { root.querySelectorAll('.tslot.empty').forEach((s) => s.classList.add('show')); await api.say('o2.trayHint'); }
        else await fillTray();
        return;
      }
      if (q.kind === 'story' && q.tpl === 'more') {
        if (n === 2) await restate(); else { await countResult(); await api.say('o2.more.3'); }
        return;
      }
      if (n === 2) { resultPics().forEach((p) => p.classList.add('glow')); await api.say('o2.count'); }
      else { await countResult(); await api.say(ask(q).ids.slice(-1)); }
    },
    async demo() {
      if (q.kind === 'story') await story();
      else await api.say(ask(q).ids);
      if (q.kind === 'which') {
        await showReal();
        const c = card(q.answer);
        c.classList.add('glow');
        await api.say(comboLine(q, q.answer));
        flashEl(c, 'press');
        api.submit(q.answer);
        await api.wait(900);
        return;
      }
      if (q.kind === 'missing') await fillTray(); else await countResult();
      const b = btn(q.answer);
      b.classList.add('glow');
      await api.wait(500);
      flashEl(b, 'press');
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) {
      if (q.kind === 'which') { card(a)?.classList.add('is-right'); return; }
      btn(a)?.classList.add('is-right');
      const qm = root.querySelector('.big-n.q');
      if (qm) { qm.textContent = String(q.answer); qm.classList.add('solved'); }
      root.querySelectorAll('.tslot.empty').forEach((s) => s.classList.add('filled'));
      root.querySelector('.hidden-row')?.classList.add('open');
    },
    shake(a) {
      if (q.kind === 'which') { const c = card(a); flashEl(c, 'shake'); c?.classList.remove('picked'); return; }
      flashEl(btn(a), 'shake');
    },
  };
}

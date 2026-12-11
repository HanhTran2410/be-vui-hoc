// O8 Có mấy cách? (SPEC-timo G, 5 tuổi)
// b1 2 × 2 = 4 · b2 3 × 2 = 6 — mỗi lượt MỘT chủ đề: áo × quần cho Gấu, hoặc vị kem × ốc quế / cốc.
//    Bảng ô lưới: hàng = áo (vị kem), cột = quần (ốc quế / cốc). Bé chọn 1 + 1 → bộ đó điền vào đúng ô.
//    Bộ trùng: ô lắc, Cú "Cái này có rồi!". Thử được 2 bộ thì Cú hỏi "Có tất cả mấy bộ?"; bé vẫn thử tiếp được.
// b3 LẬP SỐ có hai chữ số từ 3 thẻ (không lặp). Bảng số đã ghép có số ô = số cách (thuật toán liệt kê).
//    Đầy bảng thì Cú hỏi số bé nhất / lớn nhất. Từ lượt 2 có thể có thẻ 0 ("07" không phải số có hai chữ số).

import { makeRng, int, pick, shuffle, sample, uniqueQuestions } from '../rng.js';
import { num } from '../lines.js';
import { itemImg } from '../items.js';
import { numBtnHtml, flashEl, numColor } from './common.js';

export const THEMES = {
  clothes: { a: { red: '#ff6b6b', yellow: '#fcc419', purple: '#a66cff', orange: '#ff922b' }, b: { blue: '#4c9be8', brown: '#a0522d', black: '#495057' } },
  ice: { a: { strawberry: '#ff8fb1', chocolate: '#8b5a2b', vanilla: '#fff3bf', matcha: '#8ce99a' }, b: { cone: '#e0a96d', cup: '#74c0fc' } },
};
export const LEVELS = { 1: [2, 2], 2: [3, 2], 3: 'digits' };

/** Mọi số có hai chữ số lập từ các thẻ, mỗi thẻ dùng một lần trong một số, không có 0 đứng đầu. Hàm thuần. */
export function twoDigitNumbers(cards) {
  const out = [];
  for (const x of cards) for (const y of cards) if (x !== y && x !== 0) out.push(10 * x + y);
  return out.sort((a, b) => a - b);
}

function numChoices(r, answer, naive) {
  const out = [answer];
  for (const x of [...shuffle(r, naive), ...shuffle(r, [answer - 1, answer + 1, answer + 2])]) if (x >= 1 && !out.includes(x) && out.length < 3) out.push(x);
  return shuffle(r, out);
}

export function generate({ level, seed, count, rounds = 0 }) {
  const lv = LEVELS[level] ? level : 1;
  const rng = makeRng(seed);
  if (lv === 3) {
    return uniqueQuestions(rng, count, (r) => {
      const zero = rounds >= 1 && r() < 0.4;
      const cards = shuffle(r, zero ? [0, ...sample(r, [1, 2, 3, 4, 5, 6, 7, 8, 9], 2)] : sample(r, [1, 2, 3, 4, 5, 6, 7, 8, 9], 3));
      const all = twoDigitNumbers(cards);
      const ask = pick(r, ['min', 'max']);
      return { level: lv, kind: 'digits', cards, slots: all.length, ask, answer: ask === 'min' ? all[0] : all.at(-1) };
    }, (q) => [...q.cards].sort().join() + q.ask);
  }
  const theme = pick(rng, Object.keys(THEMES)); // một lượt một chủ đề
  const [m, n] = LEVELS[lv];
  return uniqueQuestions(rng, count, (r) => {
    const rows = sample(r, Object.keys(THEMES[theme].a), m);
    const cols = sample(r, Object.keys(THEMES[theme].b), n);
    return { level: lv, kind: 'grid', theme, rows, cols, answer: m * n, choices: numChoices(r, m * n, [m + n, m, int(r, 1, 2) + m * n]) };
  }, (q) => q.rows.join() + '|' + q.cols.join(), (q) => q.rows.join() + '|' + q.cols.join());
}

export const check = (q, a) => Number(a) === q.answer;
export const ask = (q) => ({ ids: [q.kind === 'digits' ? 'o8.make' : `o8.ask.${q.theme}`] });
export const missKey = (q) => (q.kind === 'digits' ? `digits-${q.ask}` : `grid${q.rows.length}x${q.cols.length}`);
/** "Áo đỏ với quần xanh." */
export const comboLine = (theme, a, b) => [`o8.a.${theme}.${a}`, `o8.with.${theme}`, `o8.b.${theme}.${b}`];

// ---------- vẽ ----------
const shirtSvg = (c) => `<svg class="o8-sv" viewBox="0 0 60 44" aria-hidden="true"><path d="M18 3 L8 8 L1 18 L10 23 L13 19 L13 42 L47 42 L47 19 L50 23 L59 18 L52 8 L42 3 Q30 12 18 3 Z" fill="${c}" stroke="#2d3142" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const pantsSvg = (c) => `<svg class="o8-sv" viewBox="0 0 60 44" aria-hidden="true"><path d="M12 3 H48 L53 41 H34 L30 18 L26 41 H7 Z" fill="${c}" stroke="#2d3142" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const scoopSvg = (c) => `<svg class="o8-sv" viewBox="0 0 60 44" aria-hidden="true"><path d="M8 34 Q6 6 30 5 Q54 6 52 34 Q46 30 40 34 Q35 30 30 34 Q25 30 20 34 Q14 30 8 34 Z" fill="${c}" stroke="#2d3142" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const holderSvg = (b, c) => (b === 'cone'
  ? `<svg class="o8-sv" viewBox="0 0 60 44" aria-hidden="true"><path d="M12 3 H48 L30 42 Z" fill="${c}" stroke="#2d3142" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 10 L36 30 M30 4 L42 16 M40 10 L25 32 M28 4 L18 15" stroke="#9c6b3d" stroke-width="2"/></svg>`
  : `<svg class="o8-sv" viewBox="0 0 60 44" aria-hidden="true"><path d="M6 4 H54 L46 41 H14 Z" fill="${c}" stroke="#2d3142" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 14 H50" stroke="#fff" stroke-width="3"/></svg>`);
const partA = (q, a) => (q.theme === 'clothes' ? shirtSvg(THEMES.clothes.a[a]) : scoopSvg(THEMES.ice.a[a]));
const partB = (q, b) => (q.theme === 'clothes' ? pantsSvg(THEMES.clothes.b[b]) : holderSvg(b, THEMES.ice.b[b]));
const comboHtml = (q, a, b) => `<span class="o8-combo">${partA(q, a)}${partB(q, b)}</span>`;

export function render(root, q, api) {
  return q.kind === 'digits' ? renderDigits(root, q, api) : renderGrid(root, q, api);
}

function renderGrid(root, q, api) {
  const m = q.rows.length, n = q.cols.length;
  root.innerHTML = `
    <div class="o8 grid-mode t-${q.theme}">
      <div class="o8-top">
        <div class="o8-preview">${q.theme === 'clothes' ? itemImg('bear') : ''}<span class="o8-wear"></span></div>
        <table class="o8-grid" aria-hidden="true">
          <tr><th></th>${q.cols.map((b) => `<th>${partB(q, b)}</th>`).join('')}</tr>
          ${q.rows.map((a, i) => `<tr><th>${partA(q, a)}</th>${q.cols.map((b, j) => `<td class="o8-cell" data-i="${i}" data-j="${j}"><b class="o8-n" hidden></b></td>`).join('')}</tr>`).join('')}
        </table>
      </div>
      <div class="o8-opts">
        <div class="o8-row">${q.rows.map((a, i) => `<button type="button" class="o8-opt" data-side="a" data-i="${i}" aria-label="${a}">${partA(q, a)}</button>`).join('')}</div>
        <div class="o8-row">${q.cols.map((b, j) => `<button type="button" class="o8-opt" data-side="b" data-i="${j}" aria-label="${b}">${partB(q, b)}</button>`).join('')}</div>
      </div>
      <div class="choices o8-choices" hidden>${q.choices.map((x) => numBtnHtml(x)).join('')}</div>
    </div>`;
  const box = root.querySelector('.o8');
  const cell = (i, j) => box.querySelector(`.o8-cell[data-i="${i}"][data-j="${j}"]`);
  const opts = [...box.querySelectorAll('.o8-opt')];
  const wear = box.querySelector('.o8-wear');
  const choices = box.querySelector('.o8-choices');
  const btns = [...box.querySelectorAll('.num-btn')];
  const btn = (x) => btns.find((b) => Number(b.dataset.n) === Number(x));
  const filled = new Set();
  let sel = { a: null, b: null };
  let asked = false;

  function fill(i, j) {
    const c = cell(i, j);
    wear.innerHTML = comboHtml(q, q.rows[i], q.cols[j]);
    flashEl(wear, 'pop');
    if (filled.has(`${i},${j}`)) return false;
    filled.add(`${i},${j}`);
    c.insertAdjacentHTML('afterbegin', comboHtml(q, q.rows[i], q.cols[j]));
    c.classList.add('filled');
    flashEl(c, 'pop');
    api.sound.click();
    box.dataset.filled = String(filled.size);
    return true;
  }
  async function revealAsk() {
    if (asked) return;
    asked = true;
    choices.hidden = false;
    flashEl(choices, 'pop');
    await api.say(`o8.howMany.${q.theme}`);
  }
  opts.forEach((o) => o.addEventListener('click', async () => {
    if (api.isDemo() || api.locked()) return;
    const side = o.dataset.side;
    sel[side] = Number(o.dataset.i);
    opts.filter((x) => x.dataset.side === side).forEach((x) => x.classList.toggle('picked', x === o));
    flashEl(o, 'press');
    if (sel.a === null || sel.b === null) return;
    const { a, b } = sel;
    sel = { a: null, b: null };
    opts.forEach((x) => x.classList.remove('picked'));
    if (!fill(a, b)) { flashEl(cell(a, b), 'shake'); await api.say('o8.dup'); return; }
    if (filled.size >= 2) await revealAsk();
  }));
  btns.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(Number(b.dataset.n)); }));

  /** Cú lấp từng hàng: "áo đỏ với quần xanh, áo đỏ với quần nâu…" (SPEC G). */
  async function fillRows() {
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        if (api.gone()) return;
        const c = cell(i, j);
        box.querySelectorAll('.o8-cell').forEach((x) => x.classList.toggle('lit', x === c));
        fill(i, j);
        await api.say(comboLine(q.theme, q.rows[i], q.cols[j]));
      }
    }
    box.querySelectorAll('.o8-cell').forEach((x) => x.classList.remove('lit'));
  }
  async function countCells() {
    let k = 0;
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        if (api.gone()) return;
        const tag = cell(i, j).querySelector('.o8-n');
        tag.textContent = String(++k);
        tag.hidden = false;
        api.sound.click();
        await api.say(num(k), { gap: 0 });
        await api.wait(150);
      }
    }
    await api.say(['o4.total', num(k), `o8.total.${q.theme}`]);
  }
  return {
    async hint(h) {
      if (h === 2) await fillRows();
      else if (h === 3) { if (filled.size < m * n) await fillRows(); await countCells(); }
      else { btn(q.answer)?.classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      await fillRows();
      choices.hidden = false;
      asked = true;
      await countCells();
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

function renderDigits(root, q, api) {
  const all = twoDigitNumbers(q.cards);
  root.innerHTML = `
    <div class="o8 digits-mode">
      <div class="o8-board">${Array.from({ length: q.slots }, (_, k) => `<span class="o8-slot" data-k="${k}"></span>`).join('')}</div>
      <div class="o8-maker"><span class="o8-box" data-pos="0"></span><span class="o8-box" data-pos="1"></span></div>
      <div class="o8-cards">${q.cards.map((d) => `<button type="button" class="o8-card" data-d="${d}" style="--c:${numColor(d)}">${d}</button>`).join('')}</div>
    </div>`;
  const box = root.querySelector('.o8');
  const board = box.querySelector('.o8-board');
  const slots = [...box.querySelectorAll('.o8-slot')];
  const boxes = [...box.querySelectorAll('.o8-box')];
  const cards = [...box.querySelectorAll('.o8-card')];
  const card = (d) => cards.find((c) => Number(c.dataset.d) === d);
  const made = [];
  let first = null, full = false;
  const numEl = (v) => board.querySelector(`.o8-num[data-n="${v}"]`);

  function addNumber(v) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'o8-num';
    el.dataset.n = String(v);
    el.textContent = String(v);
    el.addEventListener('click', () => { if (full && !api.isDemo()) api.submit(v); });
    slots[made.length].appendChild(el);
    slots[made.length].classList.add('filled');
    made.push(v);
    flashEl(el, 'pop');
    box.dataset.made = made.join();
  }
  async function boardFull() {
    full = true;
    box.classList.add('full');
    await api.say(q.ask === 'min' ? 'o3.min' : 'o3.max');
  }
  /** Ghép một số từ hai thẻ (bé chạm, hoặc Cú làm mẫu). Trả về true nếu thêm được số mới. */
  async function tapCard(d) {
    const c = card(d);
    if (first === null) {
      if (d === 0) { flashEl(c, 'shake'); api.say('o8.zeroFirst'); return false; } // không chờ lời giải thích: bé chạm tiếp được ngay
      first = d;
      boxes[0].textContent = String(d);
      c.classList.add('used');
      api.sound.click();
      return false;
    }
    if (d === first) return false;
    const v = 10 * first + d;
    boxes[1].textContent = String(d);
    card(first).classList.remove('used');
    first = null;
    api.sound.click();
    await api.wait(250);
    boxes.forEach((b) => { b.textContent = ''; });
    if (made.includes(v)) { flashEl(numEl(v), 'shake'); api.say('o8.dupNum'); return false; }
    addNumber(v);
    if (made.length === q.slots) await boardFull();
    return true;
  }
  let tapping = false;
  cards.forEach((c) => c.addEventListener('click', async () => {
    if (api.isDemo() || api.locked() || full || tapping) return;
    tapping = true;
    try { await tapCard(Number(c.dataset.d)); } finally { tapping = false; }
  }));

  /** Gợi ý: xếp gọn các số theo chữ số đầu (12, 13 | 21, 23 | 31, 32). */
  async function sortBoard() {
    board.classList.add('sorted');
    const groups = [...new Set(all.map((v) => Math.floor(v / 10)))];
    board.innerHTML = groups.map((g) => `<span class="o8-group">${all.filter((v) => Math.floor(v / 10) === g).map(() => '<span class="o8-slot filled"></span>').join('')}</span>`).join('');
    const newSlots = [...board.querySelectorAll('.o8-slot')];
    all.forEach((v, k) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'o8-num';
      el.dataset.n = String(v);
      el.textContent = String(v);
      el.addEventListener('click', () => { if (full && !api.isDemo()) api.submit(v); });
      newSlots[k].appendChild(el);
    });
    flashEl(board, 'pop');
    await api.say('o8.sorted');
  }
  async function readUp() {
    for (const v of all) {
      if (api.gone()) return;
      const el = numEl(v);
      el?.classList.add('lit');
      api.sound.click();
      await api.say(num(v), { gap: 0 });
      await api.wait(120);
      el?.classList.remove('lit');
    }
  }
  return {
    async hint(h) {
      if (h === 2) await sortBoard();
      else if (h === 3) { if (!board.classList.contains('sorted')) await sortBoard(); await readUp(); numEl(q.answer)?.classList.add('glow'); }
      else { numEl(q.answer)?.classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      for (const v of all) {
        if (api.gone()) return;
        await tapCard(Math.floor(v / 10));
        await api.wait(200);
        await tapCard(v % 10);
        await api.wait(200);
      }
      await sortBoard();
      const el = numEl(q.answer);
      el?.classList.add('glow');
      await api.wait(500);
      flashEl(el, 'press');
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) { numEl(a)?.classList.add('is-right'); },
    shake(a) { flashEl(numEl(a), 'shake'); },
  };
}

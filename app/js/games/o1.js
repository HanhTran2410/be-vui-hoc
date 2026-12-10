// O1 Dãy số bí ẩn (SPEC-timo B): đoàn tàu 5 toa, mỗi toa một số, đúng một toa "?". Bé chọn thẻ số.
// Mỗi bậc một quy luật: b1 tăng 1 · b2 giảm 1 · b3 tăng 2 (chẵn / lẻ) · b4 tăng 5 hoặc tăng 10 (một lượt một bước).
// "?" không bao giờ ở toa 1 (trước "?" luôn có ≥ 2 toa liền nhau ở b1–b2; b3–b4 có ít nhất 1 toa trước và các toa còn lại cho thấy bước).

import { makeRng, int, pick, shuffle, uniqueQuestions } from '../rng.js';
import { num } from '../lines.js';
import { itemImg } from '../items.js';
import { numBtnHtml, countAloud, flashEl } from './common.js';

export const CARS = 5;
export const LEVELS = {
  1: { steps: [1], lo: 1, hi: 10, pos: [4], choices: 3 },
  2: { steps: [-1], lo: 1, hi: 10, pos: [4, 2], choices: 3 },
  3: { steps: [2], lo: 0, hi: 20, pos: [1, 2, 3, 4], choices: 4 },
  4: { steps: [5, 10], lo: 0, hi: 50, pos: [1, 2, 3, 4], choices: 4 },
};

/** Số đầu của dãy: dãy nằm trọn trong [lo, hi]; bước 5 / 10 thì số đầu là bội của bước. */
function firstOf(r, L, step) {
  const span = Math.abs(step) * (CARS - 1);
  if (step < 0) return int(r, L.lo + span, L.hi);
  if (step >= 5) return step * int(r, Math.ceil(L.lo / step), Math.floor((L.hi - span) / step));
  return int(r, L.lo, L.hi - span);
}

/** Thẻ nhiễu theo bậc (SPEC-timo B): ưu tiên nhóm 1 rồi nhóm 2; trong phạm vi, không trùng. */
function distractors(r, L, answer, step) {
  const s = Math.abs(step);
  const groups = s === 1 ? [[answer - 1, answer + 1], [answer - 2, answer + 2]]
    : s === 2 ? [[answer - 1, answer + 1], [answer - 2, answer + 2], [answer + 3, answer - 3]]
      : [[answer - 1, answer + 1], [answer - s, answer + s], [answer + 2 * s, answer - 2 * s]];
  const need = L.choices - 1;
  const out = [];
  // b3–b4: lấy mỗi nhóm một số trước (để có cả "sai 1" và "sai bước"), rồi mới lấy thêm.
  for (const pass of [0, 1]) {
    for (const g of groups) {
      for (const x of shuffle(r, g)) {
        if (out.length >= need) break;
        if (x < L.lo || x > L.hi || x === answer || out.includes(x)) continue;
        out.push(x);
        if (pass === 0 && s > 1) break;
      }
    }
  }
  return out;
}

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  const rng = makeRng(seed);
  const step = pick(rng, L.steps); // một lượt một quy luật
  return uniqueQuestions(rng, count, (r) => {
    const first = firstOf(r, L, step);
    const seq = Array.from({ length: CARS }, (_, k) => first + k * step);
    const pos = pick(r, L.pos);
    const answer = seq[pos];
    return { level, step, seq, pos, answer, choices: shuffle(r, [answer, ...distractors(r, L, answer, step)]) };
  }, (q) => `${q.seq[0]}-${q.pos}`);
}

export const check = (q, a) => Number(a) === q.answer;
export const ask = () => ({ ids: ['o1.ask'] });
export const missKey = (q) => (q.step > 0 ? `+${q.step}` : String(q.step));
/** Câu gợi ý "Mỗi toa thêm / bớt …". */
export const stepLine = (q) => (q.step > 0 ? ['o1.up', num(q.step), 'o1.up2'] : ['o1.down', num(-q.step), 'o1.down2']);

/** Hình số lượng trong toa: ≤ 20 là chấm (hàng 5); lớn hơn là bó 10 que + que lẻ. */
export function amountHtml(n) {
  if (n <= 20) return Array.from({ length: n }, () => '<i></i>').join('');
  return Array.from({ length: Math.floor(n / 10) }, () => '<b class="ten"></b>').join('') + Array.from({ length: n % 10 }, () => '<i class="one"></i>').join('');
}

export function render(root, q, api) {
  const sign = q.step > 0 ? `+${q.step}` : `−${-q.step}`;
  root.innerHTML = `
    <div class="o1">
      <div class="train" aria-label="đoàn tàu số">
        <span class="loco">${itemImg('train')}</span>
        ${q.seq.map((n, k) => `<div class="car ${k === q.pos ? 'blank' : ''}" data-k="${k}">
          ${k > 0 ? `<span class="step-tag" hidden>${sign}</span>` : ''}
          <span class="cv">${k === q.pos ? '?' : n}</span><span class="amount"></span></div>`).join('')}
      </div>
      <div class="choices">${q.choices.map((n) => numBtnHtml(n)).join('')}</div>
    </div>`;
  const cars = [...root.querySelectorAll('.car')];
  const btns = [...root.querySelectorAll('.num-btn')];
  const btn = (n) => btns.find((b) => Number(b.dataset.n) === Number(n));
  btns.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(Number(b.dataset.n)); }));

  const showSteps = () => root.querySelectorAll('.step-tag').forEach((s) => { s.hidden = false; });
  /** Cú đọc lần lượt từng toa (toa "?" đọc "số mấy nhỉ?"), toa đang đọc sáng lên; hiện số lượng ở mỗi toa. */
  async function readTrain() {
    await api.say('o1.read');
    for (const [k, car] of cars.entries()) {
      if (api.gone()) return;
      cars.forEach((c) => c.classList.toggle('lit', c === car));
      if (k !== q.pos) { car.querySelector('.amount').innerHTML = amountHtml(q.seq[k]); car.classList.add('show-amount'); }
      api.sound.click();
      await api.say(k === q.pos ? 'o1.what' : num(q.seq[k]), { gap: 0 });
      await api.wait(150);
    }
    cars.forEach((c) => c.classList.remove('lit'));
    // Toa "?": số lượng hiện dần (bé đếm / so với toa bên cạnh).
    const blank = cars[q.pos];
    blank.querySelector('.amount').innerHTML = amountHtml(q.answer);
    blank.classList.add('show-amount');
    flashEl(blank, 'pop');
    await api.say('o1.countIt');
  }

  return {
    async hint(n) {
      if (n === 2) { showSteps(); await api.say(stepLine(q)); }
      else if (n === 3) { showSteps(); await readTrain(); }
      else { btn(q.answer)?.classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      showSteps();
      await api.say(stepLine(q));
      await readTrain();
      const b = btn(q.answer);
      b.classList.add('glow');
      await api.wait(500);
      flashEl(b, 'press');
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) {
      btn(a)?.classList.add('is-right');
      const blank = cars[q.pos];
      blank.querySelector('.cv').textContent = String(q.answer);
      blank.classList.add('solved');
    },
    shake(a) { flashEl(btn(a), 'shake'); },
  };
}

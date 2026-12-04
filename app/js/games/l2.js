// L2 Quy luật (SPEC 4.2): dãy hình lặp lại, ô cuối là "?"; bé chọn hình tiếp theo.
// Bậc: b1 AB AB, 2 lựa chọn (hai hình rất khác) · b2 AB, 3 lựa chọn · b3 AAB, ABC · b4 ABB, ABCD, dãy chấm lớn dần.
// Luật (SPEC 4.2): dãy hiện ít nhất 2 chu kỳ đầy đủ; lựa chọn chỉ gồm hình có trong dãy + tối đa 1 hình lạ;
// chỉ MỘT lựa chọn nối tiếp đúng chu kỳ ngắn nhất (test kiểm tra).

import { makeRng, pick, shuffle, sample, uniqueQuestions } from '../rng.js';
import { item, itemImg, lookAlike } from '../items.js';
import { num } from '../lines.js';
import { COUNTABLE, flashEl, pipsHtml } from './common.js';

export const LEVELS = {
  1: { patterns: ['AB'], choices: 2, contrast: true },
  2: { patterns: ['AB'], choices: 3 },
  3: { patterns: ['AAB', 'ABC'], choices: 3 },
  4: { patterns: ['ABB', 'ABCD', 'grow'], choices: 3 },
};

/** Chu kỳ ngắn nhất của dãy (để kiểm tra chỉ có một cách nối tiếp). */
export function period(seq) {
  for (let p = 1; p <= seq.length; p++) if (seq.every((x, i) => x === seq[i % p])) return p;
  return seq.length;
}

function pickDistinct(r, k, contrast) {
  for (let t = 0; t < 100; t++) {
    const ids = sample(r, COUNTABLE, k);
    if (ids.some((a, i) => ids.some((b, j) => i !== j && lookAlike(a, b)))) continue;
    if (contrast && (item(ids[0]).group === item(ids[1]).group || item(ids[0]).color === item(ids[1]).color)) continue;
    return ids;
  }
  return sample(r, COUNTABLE, k);
}

function makeQuestion(r, L) {
  const pat = pick(r, L.patterns);
  if (pat === 'grow') {
    // 1 – 2 – 3 – ? chấm (hoặc 2 – 3 – 4 – ?)
    const start = pick(r, [1, 2]);
    const seq = [start, start + 1, start + 2].map(String);
    const answer = String(start + 3);
    const choices = shuffle(r, [answer, String(start + 2), String(start + 5)]);
    return { pattern: 'grow', seq, choices, answer: choices.indexOf(answer), dots: true };
  }
  const letters = [...new Set(pat)];
  const ids = pickDistinct(r, letters.length + 1, L.contrast);
  const map = Object.fromEntries(letters.map((ch, k) => [ch, ids[k]]));
  const unit = [...pat].map((ch) => map[ch]);
  const seq = [...unit, ...unit];
  const answerId = unit[0];
  let options = [...new Set(unit)];
  if (L.choices > options.length) options.push(ids[letters.length]); // một hình lạ
  options = shuffle(r, options).slice(0, Math.max(L.choices, 2));
  if (!options.includes(answerId)) options[0] = answerId;
  options = shuffle(r, options);
  return { pattern: pat, seq, choices: options, answer: options.indexOf(answerId), dots: false };
}

export function generate({ level, seed, count }) {
  const L = LEVELS[level] ?? LEVELS[1];
  return uniqueQuestions(makeRng(seed), count, (r) => ({ level, ...makeQuestion(r, L) }), (q) => q.seq.join() + q.choices.join());
}

export const check = (q, a) => Number(a) === q.answer;
export const ask = () => ({ ids: ['l2.ask'] });
export const missKey = (q) => q.pattern;

const cell = (q, v) => (q.dots ? `<span class="dot-card">${pipsHtml(Number(v))}</span>` : itemImg(v));
/** Câu đọc một ô của dãy. */
const sayCell = (q, v) => (q.dots ? [num(Number(v)), 'l2.dots'] : [`item.${v}`]);

export function render(root, q, api) {
  const unitLen = q.pattern === 'grow' ? 1 : q.pattern.length;
  root.innerHTML = `
    <div class="l2">
      <div class="seq">${q.seq.map((v, k) => `<span class="seq-cell" data-k="${k}" data-cycle="${Math.floor(k / unitLen) % 2}">${cell(q, v)}</span>`).join('')}<span class="seq-cell ask">?</span></div>
      <div class="opts">${q.choices.map((v, k) => `<button type="button" class="card-pic" data-k="${k}">${cell(q, v)}</button>`).join('')}</div>
    </div>`;
  const cells = [...root.querySelectorAll('.seq-cell:not(.ask)')];
  const opts = [...root.querySelectorAll('.card-pic')];
  opts.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(Number(b.dataset.k)); }));

  async function readSeq() {
    for (const [k, v] of q.seq.entries()) {
      flashEl(cells[k], 'pop');
      cells[k].classList.add('lit');
      await api.say(sayCell(q, v), { gap: 0 });
      await api.wait(120);
    }
  }

  return {
    async hint(n) {
      if (n === 2) { await api.say('l2.hint2'); await readSeq(); await api.say('l2.next'); }
      else if (n === 3) {
        root.querySelector('.seq').classList.add('cycles'); // tô từng chu kỳ một màu
        await readSeq();
        await api.say('l2.next');
      } else { opts[q.answer].classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      root.querySelector('.seq').classList.add('cycles');
      await readSeq();
      opts[q.answer].classList.add('glow');
      await api.wait(500);
      flashEl(opts[q.answer], 'press');
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) {
      opts[Number(a)]?.classList.add('is-right');
      const askCell = root.querySelector('.seq-cell.ask');
      askCell.innerHTML = cell(q, q.choices[q.answer]);
      askCell.classList.add('filled', 'pop');
    },
    shake(a) { flashEl(opts[Number(a)], 'shake'); },
  };
}

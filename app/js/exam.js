// O9 Đề luyện (SPEC-timo H, 5 tuổi): đề 10 câu mỗi ngày, 4 thẻ A B C D, không tính giờ, không báo đúng / sai từng câu.
// Câu lấy từ các trò Thử thách bé đã chơi (bậc bé đã mở); câu thao tác (kéo, chọn nhiều, ghép) đổi thành dạng
// "hỏi kết quả, kèm hình". Cuối đề: số câu đúng + sao, "Làm lại câu sai" (chơi lại từng câu có gợi ý như trong trò).

import { makeRng, int, pick, shuffle } from './rng.js';
import { num } from './lines.js';
import { itemImg } from './items.js';
import { t } from './i18n.js';
import { GAMES, gameById } from './games/index.js';
import { MODULES } from './games/modules.js';
import { SHAPES, shapeSvg } from './games/o5.js';
import { twoDigitNumbers } from './games/o8.js';
import { flashEl } from './games/common.js';

export const EXAM_SIZE = 10;
/** Mảng TIMO của từng trò. */
export const CATEGORY = { O1: 'arith', O2: 'arith', O7: 'arith', O3: 'number', O4: 'geometry', O5: 'logic', O6: 'logic', O8: 'combi' };
/** Tỉ lệ của app (không phải tỉ lệ chính thức TIMO). */
export const QUOTA = { arith: 3, number: 1, geometry: 2, logic: 2, combi: 2 };
const EXAM_GAMES = Object.keys(CATEGORY);

/** Đề luyện mở khi bé chơi xong ≥ 1 lượt ở 5 trò Thử thách, có đủ 3 nhóm. Hàm thuần. */
export function unlockInfo(progress) {
  const played = EXAM_GAMES.filter((id) => (progress[id]?.rounds ?? 0) >= 1);
  const groups = new Set(played.map((id) => gameById(id).group));
  const missingGroups = ['num', 'shape', 'share'].filter((g) => !groups.has(g));
  return { ok: played.length >= 5 && missingGroups.length === 0, played, need: Math.max(0, 5 - played.length), missingGroups };
}
/** Lời Cú khi thẻ còn khoá: còn thiếu mấy trò / nhóm nào. */
export function lockedLines(info) {
  const ids = ['o9.locked'];
  if (info.need > 0) ids.push('o9.need1', num(info.need), 'o9.need2');
  for (const g of info.missingGroups) ids.push(`o9.needGroup.${g}`);
  return ids;
}

/** Hạt giống theo ngày: mỗi ngày một đề, làm lại trong ngày vẫn là đề đó. */
export function dateSeed(date) {
  let h = 2166136261;
  for (const ch of date) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** 4 lựa chọn số: đáp án + nhiễu của trò + số gần; không trùng, trong [lo, hi]. */
function pad4(r, answer, base, lo = 0, hi = 99) {
  const out = [answer];
  for (const x of [...shuffle(r, base), ...shuffle(r, [answer - 1, answer + 1]), ...shuffle(r, [answer - 2, answer + 2]), answer + 3, answer - 3, answer + 4, answer + 5]) {
    if (Number.isInteger(x) && x >= lo && x <= hi && !out.includes(x) && out.length < 4) out.push(x);
  }
  return out.length === 4 ? shuffle(r, out) : null;
}

/**
 * Đổi một câu của trò thành câu 4 lựa chọn. Trả về null nếu dạng câu không đổi được (vd xếp thứ tự).
 * { form: num | card | shape | animal | ord | day, choices, answer, ids, stem, hide }
 */
export function convert(g, q, r) {
  const M = MODULES[g];
  const base = { ids: M.ask(q).ids, stem: true, hide: ['.choices'] };
  const numQ = (answer, extra, lo = 0, hi = 99) => { const choices = pad4(r, answer, extra, lo, hi); return choices && { ...base, form: 'num', answer, choices }; };
  switch (g) {
    case 'O1': return numQ(q.answer, q.choices, 0, 50);
    case 'O2': return q.kind === 'which' ? null : numQ(q.answer, q.choices ?? [], 0, 10);
    case 'O3': {
      if (q.kind === 'sort') return null;
      if (q.kind === 'oneDigit') { const c = numQ(q.answer.length, [q.cards.length, q.cards.length - q.answer.length], 1, 9); return c && { ...c, ids: ['o9.oneDigitCount'], hide: ['.o3-done'] }; }
      // chọn một thẻ: các thẻ chính là 4 lựa chọn (không cần hình)
      let cards = [...q.cards];
      const keep = new Set([q.answer]);
      if (q.kind === 'second') keep.add(Math.max(...cards));
      while (cards.length > 4) { const drop = pick(r, cards.filter((x) => !keep.has(x))); cards = cards.filter((x) => x !== drop); }
      if (cards.length < 4) {
        const cand = (q.kind === 'max' ? Array.from({ length: q.answer }, (_, i) => i) : q.kind === 'min' ? Array.from({ length: 20 - q.answer }, (_, i) => q.answer + 1 + i) : []).filter((x) => !cards.includes(x));
        if (!cand.length) return null;
        cards.push(pick(r, cand));
      }
      return { ...base, stem: false, hide: [], form: 'card', answer: q.answer, choices: shuffle(r, cards) };
    }
    case 'O4': return numQ(q.answer, q.choices, 1, 12);
    case 'O5': return q.kind === 'order' ? { ...base, form: 'shape', answer: q.answer, choices: shuffle(r, [...SHAPES]) } : numQ(q.answer, q.choices, 1, 9);
    case 'O6': {
      if (q.kind === 'place') return { ...base, hide: ['.o6-ords'], form: 'ord', answer: q.answer, choices: [q.answer, ...shuffle(r, [1, 2, 3, 4, 5].filter((x) => x !== q.answer)).slice(0, 3)].sort((a, b) => a - b) };
      if (q.level === 3) return { ...base, hide: [], form: 'day', answer: q.answer, choices: [q.answer, ...shuffle(r, [0, 1, 2, 3, 4, 5, 6].filter((x) => x !== q.answer)).slice(0, 3)].sort((a, b) => a - b) };
      return { ...base, hide: [], form: 'animal', answer: q.answer, choices: shuffle(r, [q.answer, ...shuffle(r, q.line.filter((x) => x !== q.answer)).slice(0, 3)]) };
    }
    case 'O7': {
      if (q.kind === 'give') {
        const c = numQ(q.answer, [...q.choices, q.has[0] - q.has[1]], 1, 10);
        return c && { ...c, ids: [...M.ask(q).ids.slice(0, -1), 'o9.giveQ'], hide: ['.o7-done', '.o7-choices'] };
      }
      const c = numQ(q.answer, [q.total, q.friends, q.answer + q.friends], 1, 12);
      return c && { ...c, ids: ['o7.share', num(q.total), `item.${q.item}`, q.friends === 2 ? 'o9.for2q' : 'o9.for3q'], hide: ['.o7-done'] };
    }
    case 'O8': {
      if (q.kind === 'grid') { const c = numQ(q.answer, q.choices, 1, 12); return c && { ...c, ids: [`o8.howMany.${q.theme}`], hide: ['.o8-opts', '.o8-choices'] }; }
      const list = twoDigitNumbers(q.cards);
      return { ...base, ids: [`o9.digits.${q.ask}`], hide: ['.o8-board', '.o8-maker'], form: 'num', answer: q.answer, choices: shuffle(r, [q.answer, ...shuffle(r, list.filter((x) => x !== q.answer)).slice(0, 3)]) };
    }
    default: return null;
  }
}

/** Một câu đề từ trò g, bậc ngẫu nhiên trong các bậc bé đã mở. */
function itemFor(g, maxLevel, r) {
  for (let tries = 0; tries < 40; tries++) {
    const level = int(r, 1, maxLevel);
    const q0 = MODULES[g].generate({ level, seed: int(r, 1, 2 ** 30), count: 1, rounds: 1 })[0];
    const q = q0.model ? { ...q0, model: false } : q0;
    const c = convert(g, q, r);
    if (c) return { g, level, cat: CATEGORY[g], kind: `${g}-${q.kind ?? `step${q.step}`}`, q, ...c };
  }
  return null;
}

/**
 * Đề 10 câu (hàm thuần): progress = { O1: { rounds, level }, … } (bậc đã mở = 1 … level), date = 'YYYY-MM-DD'.
 * Mảng chưa có trò đã mở thì phần câu của mảng đó chuyển sang số học (hoặc trò đã mở bất kỳ).
 */
export function buildExam(progress, date) {
  const r = makeRng(dateSeed(date));
  const opened = EXAM_GAMES.filter((id) => (progress[id]?.rounds ?? 0) >= 1);
  if (!opened.length) return [];
  const byCat = (c) => opened.filter((id) => CATEGORY[id] === c);
  const slots = [];
  for (const [c, n] of Object.entries(QUOTA)) for (let k = 0; k < n; k++) slots.push(byCat(c).length ? c : 'arith');
  const items = slots.map((c, k) => {
    const pool = byCat(c).length ? byCat(c) : opened;
    const g = pool[(k + int(r, 0, 9)) % pool.length];
    const maxLevel = Math.min(Math.max(progress[g]?.level ?? 1, 1), gameById(g).levels);
    return itemFor(g, maxLevel, r);
  }).filter(Boolean);
  // Không có 2 câu cùng dạng liền nhau.
  let best = items;
  for (let tries = 0; tries < 300; tries++) {
    const order = shuffle(r, items);
    best = order;
    if (order.every((x, i) => i === 0 || order[i - 1].kind !== x.kind)) break;
  }
  return best;
}
export const starsFor = (score) => (score >= 8 ? 3 : score >= 5 ? 2 : 1);
export const isRight = (item, a) => String(a) === String(item.answer);

/** Mô-đun "trộn" để chơi lại câu sai bằng khung lượt thường (có gợi ý từng bước như trong trò). */
export function retryModule(list) {
  const qs = list.map(({ g, q }) => ({ ...q, _g: g, model: false }));
  const M = (q) => MODULES[q._g];
  return {
    generate: () => qs,
    check: (q, a) => M(q).check(q, a),
    ask: (q) => M(q).ask(q),
    missKey: () => null,
    render: (root, q, api) => M(q).render(root, q, api),
  };
}

// ---------- màn làm đề ----------
const ABCD = ['A', 'B', 'C', 'D'];
function optionHtml(item, c) {
  switch (item.form) {
    case 'shape': return `<svg class="ex-shape" viewBox="-15 -15 30 30" aria-hidden="true">${shapeSvg(c, 24)}</svg>`;
    case 'animal': return itemImg(c);
    case 'ord': return `<b class="ex-num">${c}</b><small>${t(`o6.l.ord.${c}`)}</small>`;
    case 'day': return `<b class="ex-day">${t(`o6.l.day.${c}`)}</b>`;
    default: return `<b class="ex-num">${c}</b>`;
  }
}
function optionLine(item, c) {
  switch (item.form) {
    case 'shape': return `o5.n.${c}`;
    case 'animal': return `item.${c}`;
    case 'ord': return `o6.ord.${c}`;
    case 'day': return `o6.day.${c}`;
    default: return num(c);
  }
}

/** Vẽ màn đề. ctx: { store, speech, sound, date, onRetry(list), onAgain(), onHome() }. Trả về { destroy, repeat }. */
export function renderExam(root, ctx) {
  const { speech, sound, store } = ctx;
  const items = buildExam(Object.fromEntries(EXAM_GAMES.map((id) => [id, store.game(id)])), ctx.date);
  const answers = [];
  let i = -1, sel = null, stemView = null, dead = false;
  const api = {
    submit() {}, say: () => Promise.resolve(), wait: () => new Promise(() => {}), sound,
    locked: () => true, isDemo: () => true, gone: () => true, noteMiss() {},
  };
  root.innerHTML = `
    <div class="exam">
      <div class="exam-top"><span class="exam-n"></span><span class="exam-dots">${items.map(() => '<i></i>').join('')}</span></div>
      <div class="exam-stem"></div>
      <div class="exam-choices"></div>
      <button type="button" class="btn primary big exam-ok" disabled>✔ ${t('o9.ok')}</button>
    </div>`;
  const box = root.querySelector('.exam');
  const stem = box.querySelector('.exam-stem');
  const choicesEl = box.querySelector('.exam-choices');
  const ok = box.querySelector('.exam-ok');
  const dots = [...box.querySelectorAll('.exam-dots i')];
  const item = () => items[i];

  function show(k, first = false) {
    i = k;
    sel = null;
    ok.disabled = true;
    stemView?.destroy?.();
    stemView = null;
    const it = item();
    box.dataset.q = JSON.stringify({ g: it.g, form: it.form, answer: it.answer, choices: it.choices, kind: it.kind }); // cho test giao diện
    box.querySelector('.exam-n').textContent = t('o9.q', { n: k + 1, t: items.length });
    dots.forEach((d, j) => d.classList.toggle('now', j === k));
    stem.innerHTML = '';
    stem.hidden = !it.stem;
    if (it.stem) {
      stemView = MODULES[it.g].render(stem, it.q, api);
      for (const s of it.hide) stem.querySelectorAll(s).forEach((x) => { x.hidden = true; x.style.display = 'none'; });
    }
    choicesEl.className = `exam-choices form-${it.form}`;
    choicesEl.innerHTML = it.choices.map((c, j) => `<button type="button" class="exam-card" data-i="${j}" data-v="${c}"><i class="abcd">${ABCD[j]}</i>${optionHtml(it, c)}</button>`).join('');
    choicesEl.querySelectorAll('.exam-card').forEach((b) => b.addEventListener('click', () => tap(Number(b.dataset.i))));
    flashEl(box.querySelector('.exam-top'), 'pop');
    return speech.say(first ? ['o9.start', ...it.ids] : it.ids);
  }
  /** Chạm 1 lần: Cú đọc lựa chọn, thẻ sáng. Chạm lại (hoặc ✔): chọn. */
  function tap(j) {
    if (dead) return;
    if (sel === j) return choose();
    sel = j;
    sound.click();
    choicesEl.querySelectorAll('.exam-card').forEach((b, x) => b.classList.toggle('picked', x === j));
    ok.disabled = false;
    speech.say(optionLine(item(), item().choices[j]));
  }
  function choose() {
    if (sel === null || dead) return;
    answers.push(item().choices[sel]);
    dots[i].classList.add('done');
    sound.click();
    if (i + 1 < items.length) show(i + 1);
    else finish();
  }
  ok.addEventListener('click', choose);

  function finish() {
    stemView?.destroy?.();
    const wrong = items.filter((it, k) => !isRight(it, answers[k]));
    const score = items.length - wrong.length;
    const stars = starsFor(score);
    store.saveExam?.({ date: ctx.date, score, total: items.length });
    sound.win?.();
    box.innerHTML = `
      <div class="exam-end" data-score="${score}">
        <div class="exam-stars">${Array.from({ length: 3 }, (_, k) => `<span class="${k < stars ? 'on' : ''}">${itemImg('star')}</span>`).join('')}</div>
        <h2>${t('o9.score', { k: score, n: items.length })}</h2>
        <div class="exam-btns">
          ${wrong.length ? `<button type="button" class="btn primary big" id="exam-retry">${t('o9.retry')}</button>` : ''}
          <button type="button" class="btn big" id="exam-again">${t('o9.again')}</button>
          <button type="button" class="btn ghost big" id="exam-home">${t('o9.home')}</button>
        </div>
      </div>`;
    speech.say(['o9.result1', num(score), 'o9.result2', ...(wrong.length ? ['o9.retryTip'] : ['o9.allRight'])]);
    box.querySelector('#exam-retry')?.addEventListener('click', () => { sound.click(); ctx.onRetry(wrong.map(({ g, q }) => ({ g, q }))); });
    box.querySelector('#exam-again').addEventListener('click', () => { sound.click(); ctx.onAgain(); });
    box.querySelector('#exam-home').addEventListener('click', () => { sound.click(); ctx.onHome(); });
  }

  if (!items.length) { box.innerHTML = ''; return { destroy() {} }; }
  show(0, true);
  return {
    destroy() { dead = true; stemView?.destroy?.(); },
    repeat() { if (i >= 0 && i < items.length) speech.say(item().ids); },
  };
}

/** Trò Thử thách cho bố mẹ / thẻ: tên các trò có trong đề. */
export const examGames = () => GAMES.filter((g) => CATEGORY[g.id]);

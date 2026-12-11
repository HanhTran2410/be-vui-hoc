// Khung một lượt chơi (SPEC 2.2, 3.2–3.4, 7): 5 câu, gợi ý tăng dần, hướng dẫn mẫu lần đầu,
// khoá chạm, nhắc khi bé im lặng, lên / xuống bậc âm thầm, màn hết lượt.
//
// Mỗi trò (games/<mã>.js) cung cấp:
//   generate({ level, seed, count })  → câu hỏi (hàm thuần)
//   check(q, answer)                   → true / false
//   ask(q)                             → { ids, opts } câu Cú hỏi
//   render(root, q, api)               → view { hint(n), demo(), correct?(), destroy?() }
//     api: { submit(answer), say(ids, opts), sound, wait(ms), locked() }
//     hint(2): gợi ý trực quan · hint(3): Cú làm cùng bé · hint(4): đáp án sáng viền (bé tự chạm)
//     demo(): Cú làm mẫu cả câu (gọi api.submit(đáp án đúng) ở cuối)

import { PRAISE } from './lines.js';
import { gameById } from './games/index.js';
import { itemImg } from './items.js';
import { t } from './i18n.js';

export const ROUND = { count: 5, lockMs: 400, nextMs: 1100, idleMs: 15000, idleTimes: 2, demoAfterDays: 14 };
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z" fill="#ffc83d" stroke="#e0a000" stroke-width="1.2" stroke-linejoin="round"/></svg>';

const today = () => new Date().toISOString().slice(0, 10);
const daysSince = (d) => (d ? (Date.now() - Date.parse(d)) / 864e5 : Infinity);

/** Bậc mới sau một lượt (SPEC 2.2): 2 lượt liền ≥ 4/5 đúng ngay → lên; một lượt ≤ 2/5 → xuống. Hàm thuần. */
export function nextLevel({ level, recent }, firstTry, [lo, hi]) {
  const r = [...recent, firstTry].slice(-2);
  if (firstTry <= 2 && level > lo) return { level: level - 1, recent: [] };
  if (r.length === 2 && r.every((x) => x >= 4) && level < hi) return { level: level + 1, recent: [] };
  return { level: Math.min(Math.max(level, lo), hi), recent: r };
}

/** Bậc bắt đầu cho tuổi đang chọn (giữ bậc cũ nếu nằm trong khoảng của tuổi). */
export const startLevel = (level, [lo, hi]) => Math.min(Math.max(level || lo, lo), hi);

/**
 * Chạy một lượt. ctx: { id, mod, store, speech, sound, onExit(to) }.
 * Trả về { destroy(), repeat() }.
 */
export function createRound(root, ctx) {
  const { id, mod, store, speech, sound } = ctx;
  const meta = gameById(id);
  const range = ctx.range ?? meta.ages[store.age] ?? meta.ages[5];
  const saved = store.game(id);
  const level = startLevel(saved.level, range);
  const seed = (Date.now() ^ (Math.random() * 1e9)) >>> 0;
  const letters = store.lettersOpen?.() ?? 12; // số nhóm chữ đang mở (trò Chữ)
  const questions = mod.generate({ level, seed, count: ROUND.count, letters, rounds: saved.rounds ?? 0 });

  root.innerHTML = `<div class="round" data-game="${id}" data-level="${level}">
      <div class="progress5" aria-label="${t('round.progress')}">${questions.map(() => '<i></i>').join('')}</div>
      <div class="play-area" id="play-area"></div>
    </div>`;
  const area = root.querySelector('#play-area');
  const dots = [...root.querySelectorAll('.progress5 i')];
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  const wait = (ms) => new Promise((r) => later(r, ms));

  let i = -1, q = null, view = null, attempts = 0, firstTry = 0, lockUntil = 0, busy = false, dead = false, demoMode = false, finished = false;
  const setBusy = (v) => { busy = v; const r = root.querySelector('.round'); if (r) r.dataset.busy = String(v); };
  let idleT = null, idleCount = 0;

  const say = (ids, opts) => (dead ? Promise.resolve() : speech.say(ids, opts));
  const locked = () => busy || Date.now() < lockUntil || dead;
  /** api riêng cho từng câu: câu đã bị thay (bỏ qua demo, sang câu mới) thì mọi thao tác của nó vô hiệu. */
  let live = null;
  function makeApi() {
    const me = { gone: false };
    if (live) live.gone = true;
    live = me;
    return {
      submit: (a) => (me.gone ? undefined : submit(a)),
      say: (ids, opts) => (me.gone ? Promise.resolve() : say(ids, opts)),
      wait: (ms) => new Promise((r) => later(() => { if (!me.gone) r(); }, ms)),
      sound, locked, isDemo: () => demoMode, gone: () => me.gone,
      /** Câu này bé thấy khó (vd lật sai nhiều ở Nhớ hình): không tính 'đúng ngay', không gợi ý. */
      noteMiss: () => { if (!me.gone && attempts === 0) { attempts = 1; recordMiss(); } },
    };
  }

  function askNow() {
    const a = mod.ask(q);
    return say(a.ids, a.opts);
  }
  function armIdle() {
    clearTimeout(idleT);
    if (idleCount >= ROUND.idleTimes || dead) return;
    idleT = later(() => { if (busy || demoMode) return armIdle(); idleCount++; askNow(); armIdle(); }, ROUND.idleMs);
  }
  const touched = () => { idleCount = 0; armIdle(); };
  root.addEventListener('pointerdown', touched);

  function show(question) {
    view?.destroy?.();
    area.innerHTML = '';
    q = question;
    attempts = 0;
    view = mod.render(area, q, makeApi());
    root.querySelector('.round').dataset.answer = JSON.stringify(q.answer);
    root.querySelector('.round').dataset.q = JSON.stringify(q); // cho test giao diện (bé không thấy)
  }

  function next() {
    i++;
    if (i >= questions.length) return finish();
    dots.forEach((d, k) => d.classList.toggle('now', k === i));
    show(questions[i]);
    // Trò có phần kể chuyện kèm hoạt ảnh (Thêm – bớt) tự nói câu hỏi trong intro(); bé chưa chạm được lúc đó.
    if (view.intro) { setBusy(true); view.intro().finally(() => setBusy(false)); } else askNow();
    const nq = questions[i + 1];
    if (nq) speech.preload(mod.ask(nq).ids);
    touched();
  }

  async function submit(answer) {
    if (dead || busy) return;
    if (!demoMode && Date.now() < lockUntil) return;
    lockUntil = Date.now() + ROUND.lockMs;
    if (mod.check(q, answer)) {
      setBusy(true);
      sound.star();
      const extra = view.correct?.(answer); // trò có thể nói thêm sau lời khen (vd 'Đúng rồi, chữ xê!')
      if (demoMode) return; // demo tự lo phần tiếp theo
      if (attempts === 0) firstTry++;
      dots[i].classList.add('done');
      const praise = PRAISE[Math.floor(Math.random() * PRAISE.length)];
      if (Array.isArray(extra)) await say([praise, ...extra]);
      else say(praise);
      await wait(ROUND.nextMs);
      setBusy(false);
      if (!dead) next();
      return;
    }
    if (demoMode) return;
    attempts++;
    if (attempts === 1) recordMiss(answer);
    root.querySelector('.round').dataset.attempts = String(attempts);
    view.shake?.(answer);
    if (attempts === 1) { say('common.tryAgain'); return; }
    // Gợi ý lần 2 chỉ là lời nói / hình gợi ý: bé vẫn chạm được ngay. Lần 3 (Cú làm cùng, có hoạt ảnh) và lần 4 khoá chạm đến khi Cú nói xong.
    if (attempts === 2) { view.hint(2); return; }
    setBusy(true);
    try { await view.hint(Math.min(attempts, 4)); } finally { setBusy(false); }
  }

  function recordMiss(answer) {
    const key = mod.missKey?.(q, answer);
    if (key == null) return;
    store.recordMiss(id, String(key));
  }

  async function runDemo() {
    demoMode = true;
    const dq = mod.generate({ level, seed: seed ^ 0x5bd1e995, count: 1, letters })[0];
    show(dq);
    root.querySelector('.round').classList.add('demo');
    const skip = document.createElement('button');
    skip.className = 'btn ghost skip-demo';
    skip.dataset.t = 'round.skip';
    skip.textContent = t('round.skip');
    skip.hidden = true;
    root.querySelector('.round').appendChild(skip);
    later(() => { skip.hidden = false; }, 2000);
    let skipped = false;
    skip.onclick = () => { skipped = true; speech.stop(); };
    await say('round.demo');
    if (!skipped && !dead) {
      await Promise.race([view.demo(), new Promise((r) => { skip.addEventListener('click', r); })]);
    }
    if (dead) return;
    skip.remove();
    root.querySelector('.round').classList.remove('demo');
    demoMode = false;
    setBusy(false);
    store.saveGame(id, { demoSeen: true });
    if (!skipped) await say('round.yourTurn');
    if (!dead) next();
  }

  function finish() {
    finished = true;
    clearTimeout(idleT);
    setBusy(true);
    const g = store.game(id);
    const nl = nextLevel({ level, recent: g.recent }, firstTry, range);
    store.saveGame(id, { level: nl.level, recent: nl.recent, rounds: g.rounds + 1, lastPlayed: today() });
    mod.onRoundEnd?.(store);
    root.querySelector('.round').dataset.firstTry = String(firstTry);
    confetti();
    sound.win();
    // Sticker (SPEC 3.5): mỗi lượt xong luôn được 1 sticker theo thứ tự của bộ đang sưu tập.
    const st = store.awardSticker?.() ?? { got: null };
    say(st.got ? ['round.done', 'sticker.new', `item.${st.got.item}`, ...(st.setDone ? ['sticker.setDone'] : [])] : 'round.done');
    const ov = document.createElement('div');
    ov.className = 'overlay round-end';
    ov.innerHTML = `
      <div class="win-card" role="dialog" aria-label="${t('round.winAria')}">
        <div class="win-star">${STAR}</div>
        <h2 data-t="round.win">${t('round.win')}</h2>
        ${st.got ? `<div class="new-sticker" data-sticker="${st.got.id}">${itemImg(st.got.item)}<span>${t('round.newSticker')}${st.setDone ? t('round.setDone') : ''}</span></div>` : ''}
        <div class="row">
          <button class="btn primary big" data-a="again" data-t="round.again">${t('round.again')}</button>
          <button class="btn big" data-a="other" data-t="round.other">${t('round.other')}</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
    const go = (to) => { if (ov.dataset.used) return; ov.dataset.used = '1'; sound.click(); ov.remove(); ctx.onExit(to); };
    ov.querySelector('[data-a=again]').onclick = () => go('again');
    ov.querySelector('[data-a=other]').onclick = () => go('home');
  }

  const needDemo = !saved.demoSeen || (saved.lastPlayed && daysSince(saved.lastPlayed) > ROUND.demoAfterDays);
  if (needDemo && mod.render && questions.length) runDemo(); else next();

  return {
    repeat() { if (q) askNow(); },
    /**
     * Đổi tiếng giữa lượt (SPEC-v6 D.1): không làm lại câu, không mất tiến độ.
     * Đang hỏi / chờ bé trả lời → Cú hỏi lại bằng tiếng mới. Đang khen, đang gợi ý có hoạt ảnh, đang làm mẫu,
     * hoặc đã xong lượt → chỉ dừng tiếng (app đã dừng), câu sau tự nói bằng tiếng mới.
     */
    relang() {
      if (dead || finished || busy || demoMode || !q) return;
      askNow();
    },
    destroy() {
      dead = true;
      clearTimeout(idleT);
      timers.forEach(clearTimeout);
      timers.clear();
      view?.destroy?.();
      root.removeEventListener('pointerdown', touched);
      document.querySelectorAll('.overlay.round-end').forEach((o) => o.remove());
    },
  };
}

function confetti() {
  const box = document.createElement('div');
  box.className = 'confetti';
  for (let k = 0; k < 36; k++) {
    const s = document.createElement('span');
    s.innerHTML = STAR;
    s.style.left = Math.random() * 100 + '%';
    s.style.animationDelay = Math.random() * 0.6 + 's';
    s.style.width = s.style.height = 18 + Math.random() * 22 + 'px';
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3500);
}

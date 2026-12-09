// BẢNG DẤU THANH (SPEC-dau-thanh v0.3): 6 ô (thanh ngang + 5 dấu), học một dấu: tên, dấu "bay" vào chữ a,
// nghe hai hàng tiếng (từ thật có hình · be bè bé bẻ bẽ bẹ), tô dấu theo nét đứt (chữ a làm nền), từ có dấu này.
// Màn khám phá: không đúng / sai, không tính bậc, không sticker. Dạy TIẾNG VIỆT nên luôn đọc tiếng Việt.

import { item, itemImg } from './items.js';
import { strokesOf, VIEW } from './strokes.js';
import { strokesSvg, traceStrokes, STROKE_MS } from './alphabet.js';

/** Mã Unicode của 5 dấu thanh (dạng tách NFD). Dấu mũ / trăng / râu KHÔNG phải dấu thanh. */
export const COMBINING = { huyen: '̀', sac: '́', hoi: '̉', nga: '̃', nang: '̣' };

/**
 * 6 ô theo thứ tự sách Tiếng Việt 1. ID cố định (lưu "đã xem").
 * stroke: nét viết dấu trong khung 100 × 130 (như Bảng chữ cái) — từ điểm đầu tới điểm cuối = hướng viết:
 *  huyền: trên TRÁI → dưới phải · sắc: trên PHẢI → dưới trái · hỏi: đặt bút bên trái, cong lên sang phải rồi vòng xuống
 *  ngã: trái → phải, lên – xuống – lên · nặng: chấm một lần dưới chữ.
 * words: từ minh hoạ (dấu ở TIẾNG ĐẦU, test kiểm tra) — bố mẹ duyệt trong spec.
 */
export const TONES = [
  { id: 'ngang', a: 'a', be: 'be', stroke: null, words: ['elephant', 'bee', 'goat', 'crab'] },
  { id: 'huyen', a: 'à', be: 'bè', stroke: 'M40 22 L58 46', words: ['chicken', 'cat', 'cow', 'turtle'] },
  { id: 'sac', a: 'á', be: 'bé', stroke: 'M60 22 L42 46', words: ['fish', 'dog', 'bear', 'butterfly'] },
  { id: 'hoi', a: 'ả', be: 'bẻ', stroke: 'M40 30 C42 16 62 16 60 29 C59 38 50 38 50 47', words: ['rabbit', 'tiger', 'monkey', 'shell'] },
  { id: 'nga', a: 'ã', be: 'bẽ', stroke: 'M30 42 C35 26 44 26 50 35 C56 44 65 44 70 28', words: ['milk', 'cap', 'chopsticks', 'goose', 'wood'] },
  { id: 'nang', a: 'ạ', be: 'bẹ', stroke: 'M50 112 L50 116', words: ['duck', 'pig', 'horse', 'parrot'] },
];
export const TONE_IDS = TONES.map((x) => x.id);
export const toneById = (id) => TONES.find((x) => x.id === id);
/** Hàng "từ thật có hình": mỗi thanh một từ (voi · gà · cá · thỏ · sữa · vịt). */
export const WORD_ROW = TONES.map((x) => x.words[0]);

/** Dấu thanh của một tiếng (chỉ xét 5 mã dấu thanh; ô, ă, ơ… không có dấu thanh → 'ngang'). */
export function toneOf(syllable) {
  const d = syllable.normalize('NFD');
  return Object.entries(COMBINING).find(([, c]) => d.includes(c))?.[0] ?? 'ngang';
}
/** Dấu của tiếng ĐẦU trong từ. */
export const toneOfWord = (word) => toneOf(word.trim().split(/\s+/)[0]);

/** Tiếng đầu của từ được tô màu (tiếng mang dấu). */
const wordHtml = (word) => { const [first, ...rest] = word.split(' '); return `<b class="hl">${first}</b>${rest.length ? ' ' + rest.join(' ') : ''}`; };

/** Hình dấu thật to (vẽ đúng nét viết) — thanh ngang hiện chữ a. */
export function markSvg(t, cls = '') {
  if (!t.stroke) return `<span class="tone-a letter-font ${cls}">a</span>`;
  const d = t.id === 'nang' ? 'M50 80 L50 81' : t.stroke;
  const box = t.id === 'nang' ? '35 65 30 30' : '26 12 48 40';
  return `<svg class="tone-mark ${cls}" viewBox="${box}" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="${t.id === 'nang' ? 12 : 6}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

// ---------- Bảng 6 ô ----------
export function toneBoardHtml(seen) {
  return `<div class="tone-board">${TONES.map((t) => `
    <button type="button" class="tone-tile ${seen.includes(t.id) ? 'seen' : ''}" data-tone="${t.id}">
      <span class="tile-mark">${markSvg(t)}</span>
      <span class="tile-name">${t.id === 'ngang' ? 'thanh ngang' : `dấu ${{ huyen: 'huyền', sac: 'sắc', hoi: 'hỏi', nga: 'ngã', nang: 'nặng' }[t.id]}`}</span>
      ${t.id === 'ngang' ? '<small>không dấu</small>' : ''}
      <span class="tile-ex letter-font">${t.be}</span>
      ${seen.includes(t.id) ? '<i class="tick">✓</i>' : ''}
    </button>`).join('')}</div>`;
}

/**
 * Màn học một dấu. ctx: { speech, sound, store, onNav(id) }. Trả về { destroy() }.
 * Thứ tự: dấu to + tên → dấu "bay" vào chữ a → hai hàng nghe → tô dấu → từ có dấu này → ◀ ▶.
 */
export function renderTone(root, id, ctx) {
  const { speech, sound } = ctx;
  const t = toneById(id);
  const idx = TONE_IDS.indexOf(id);
  const name = `tone.${id}`;
  let dead = false, token = 0, mode = 'anim';
  const base = strokesOf('a', 'lower');
  root.innerHTML = `
    <div class="tone-page" data-tone="${id}">
      <div class="tone-hero">
        <button type="button" class="tone-big" data-a="name" aria-label="${id}">${markSvg(t, 'big')}</button>
        <div class="tone-where letter-font" aria-hidden="true"><span class="plain">a</span><span class="arrow">→</span><span class="marked">${t.a}</span></div>
      </div>
      <div class="tone-rows">
        <div class="tone-row be-row">${TONES.map((x) => `<button type="button" class="tone-say letter-font ${x.id === id ? 'on' : ''}" data-line="tb.${x.id}">${x.be}</button>`).join('')}</div>
        <div class="tone-row word-row">${TONES.map((x, k) => `<button type="button" class="tone-word ${x.id === id ? 'on' : ''}" data-line="tw.${x.id}">${itemImg(WORD_ROW[k])}<span class="letter-font">${item(WORD_ROW[k]).word}</span></button>`).join('')}</div>
      </div>
      ${t.stroke ? `
      <div class="write-box tone-write">
        <div class="write-stage"></div>
        <div class="write-actions">
          <button type="button" class="btn small" data-a="watch">🔁 Xem Cú tô</button>
          <button type="button" class="btn small" data-a="trace">👆 Con tô dấu</button>
          <button type="button" class="btn small" data-a="clear" hidden>🧽 Xoá</button>
        </div>
      </div>` : ''}
      <div class="words">
        <h4>Những từ có ${id === 'ngang' ? 'thanh ngang' : `<span class="tone-inline">${markSvg(t)}</span>`}</h4>
        <div class="word-list">${t.words.map((w) => `<button type="button" class="word-card" data-item="${w}">${itemImg(w)}<span class="letter-font">${wordHtml(item(w).word)}</span></button>`).join('')}</div>
      </div>
      <div class="nav-letters">
        <button type="button" class="btn big" data-go="${TONE_IDS[idx - 1] ?? ''}" ${idx === 0 ? 'disabled' : ''} aria-label="Dấu trước">◀</button>
        <button type="button" class="btn big" data-go="${TONE_IDS[idx + 1] ?? ''}" ${idx === TONE_IDS.length - 1 ? 'disabled' : ''} aria-label="Dấu sau">▶</button>
      </div>
    </div>`;
  const $ = (s) => root.querySelector(s);
  const stage = $('.write-stage');

  /** Cú tô mẫu: chữ a đậm sẵn, dấu vẽ dần theo hướng viết. */
  async function watch() {
    if (!stage) return;
    const my = ++token;
    mode = 'anim';
    stage.innerHTML = strokesSvg([t.stroke], 'anim', base);
    delete stage.dataset.done;
    const p = stage.querySelector('.strokes path'), s = stage.querySelector('.start');
    await new Promise((r) => setTimeout(r, 50));
    if (dead || my !== token) return;
    s?.classList.add('on');
    p?.classList.add('draw');
    await new Promise((r) => setTimeout(r, STROKE_MS));
    if (my === token) stage.dataset.done = '1';
  }
  /** Bé tô dấu theo nét đứt (dùng chung engine tô của Bảng chữ cái); dấu nặng: chạm một lần vào chấm. */
  function trace() {
    if (!stage) return;
    token++;
    mode = 'trace';
    stage.innerHTML = `${strokesSvg([t.stroke], 'trace', base)}<canvas class="trace-pad"></canvas>`;
    traceStrokes(stage, [t.stroke], { done: () => { sound.star(); speech.say('alpha.great'); } });
    speech.say('tone.trace');
    $('[data-a=clear]').hidden = false;
  }

  root.querySelectorAll('.tone-say, .tone-word').forEach((b) => b.onclick = () => {
    sound.click();
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    speech.say(b.dataset.line); // đọc đúng MỘT tiếng; chạm tiếng khác thì tiếng cũ dừng (speech chỉ một kênh)
  });
  $('[data-a=name]').onclick = () => { sound.click(); speech.say(['tone.this', name]); };
  root.querySelectorAll('.word-card').forEach((b) => b.onclick = () => { sound.click(); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); speech.say(`item.${b.dataset.item}`); });
  if (stage) {
    $('[data-a=watch]').onclick = () => { sound.click(); $('[data-a=clear]').hidden = true; watch(); };
    $('[data-a=trace]').onclick = () => { sound.click(); trace(); };
    $('[data-a=clear]').onclick = () => { sound.click(); trace(); };
  }
  root.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => { if (b.dataset.go) { sound.click(); ctx.onNav(b.dataset.go); } });

  ctx.store.markToneSeen?.(id); // ghi "đã xem" ngay khi mở
  // Mở màn: tên dấu → dấu "bay" vào chữ a ("a… à") → Cú tô mẫu.
  // Bé chạm BẤT CỨ đâu trong màn thì chuỗi giới thiệu dừng hẳn (không nói đè lên tiếng bé vừa chọn).
  let acted = false;
  const onAct = () => { acted = true; };
  root.addEventListener('pointerdown', onAct, true);
  root.addEventListener('click', onAct, true);
  const stopped = () => dead || token || acted;
  const where = $('.tone-where');
  if (stage) stage.innerHTML = strokesSvg([t.stroke], 'guide', base);
  (async () => {
    await speech.say(['tone.this', name]);
    if (stopped()) { where.classList.add('fly'); return; }
    if (!t.stroke) { await speech.say('tone.noMark'); return; }
    where.classList.add('fly');
    await speech.say(['ta.ngang', `ta.${id}`], { gap: 450 });
    if (!stopped()) watch();
  })();

  return {
    destroy() { dead = true; token++; root.removeEventListener('pointerdown', onAct, true); root.removeEventListener('click', onAct, true); },
    get mode() { return mode; },
  };
}

export { VIEW };

// BẢNG CHỮ CÁI (SPEC-bang-chu): bé chọn học chữ bất kỳ — chữ thường + chữ hoa, cách viết từng nét,
// tập viết bằng ngón tay, các từ có chữ đó. Màn khám phá: không đúng / sai, không tính bậc.

import { ITEMS, item, itemImg, stripTone, firstLetter, LETTERS, lookAlike } from './items.js';
import { LETTER_INFO, LETTER_GROUPS, letterInfo, letterLine, groupOf, upper } from './letters.js';
import { strokesOf, startPoint, VIEW } from './strokes.js';
import { num } from './lines.js';

export const STROKE_MS = 1300;  // thời gian vẽ một nét (chậm cho trẻ nhỏ)
export const TRACE_R = 10;      // bán kính "tô trúng" quanh điểm mẫu (đơn vị khung 100 × 130)
export const TRACE_AHEAD = 4;   // mỗi lần chỉ tô tới tối đa 4 điểm mẫu kế tiếp (~16 đơn vị) — không nhảy cóc
export const TRACE_END = 1;     // còn ≤ 1 điểm mẫu (~4 đơn vị) tới cuối nét thì coi là xong nét

/** Các điểm mẫu dọc theo nét (mỗi ~4 đơn vị khung), đo bằng chính trình duyệt. */
function sampleStrokes(svg, strokes) {
  const out = [];
  for (const d of strokes) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d);
    p.setAttribute('visibility', 'hidden');
    svg.appendChild(p);
    const len = p.getTotalLength();
    const n = Math.max(2, Math.ceil(len / 4));
    for (let i = 0; i <= n; i++) { const pt = p.getPointAtLength((len * i) / n); out.push({ x: pt.x, y: pt.y }); }
    p.remove();
  }
  return out;
}

const GROUP_COLORS = ['#ff6b6b', '#f4a024', '#2fb36b', '#4c9be8', '#a66cff', '#ff8fb1', '#22b8cf', '#f76707', '#8bc34a', '#e64980', '#5c7cfa', '#20c997'];
export const groupColor = (ch) => GROUP_COLORS[(groupOf(ch) - 1) % GROUP_COLORS.length];

/** Vị trí chữ ch trong từ (so sau khi bỏ dấu thanh), hoặc -1. */
export function indexInWord(word, ch) {
  return [...stripTone(word.toLowerCase())].findIndex((c) => c === ch);
}

/** 3–4 từ có chữ ch: từ ví dụ chính trước, rồi từ BẮT ĐẦU bằng chữ đó, rồi từ có chữ đó ở giữa. */
export function relatedWords(ch, max = 4) {
  const ex = letterInfo(ch).item;
  const pool = ITEMS.filter((x) => x.id !== ex && x.group !== 'people' && indexInWord(x.word, ch) >= 0);
  const starts = (x) => firstLetter(x.word) === ch || (ch === 'q' && stripTone(x.word).startsWith('qu'));
  // Thứ tự ưu tiên (SPEC-bang-chu 3.4): bắt đầu bằng chữ đó → chữ đứng riêng (không nằm trong chữ ghép) → còn lại.
  const rank = (x) => (standsAlone(x.word, ch) ? 0 : 2) + (starts(x) ? 0 : 1);
  const sorted = pool.map((x, i) => ({ x, i })).sort((a, b) => rank(a.x) - rank(b.x) || a.i - b.i).map((o) => o.x);
  const out = [ex];
  const clash = (x) => out.some((id) => {
    const w = item(id).word;
    return w === x.word || lookAlike(id, x.id) || x.word.startsWith(`${w} `) || w.startsWith(`${x.word} `); // gà / gà trống, táo / táo xanh
  });
  // lượt 1: chữ đứng riêng + không trùng ý; lượt 2: chữ đứng riêng; lượt 3: mọi từ còn lại (khi thiếu)
  for (const ok of [(x) => standsAlone(x.word, ch) && !clash(x), (x) => standsAlone(x.word, ch), () => true]) {
    for (const x of sorted) {
      if (out.length >= max) return out;
      if (out.includes(x.id) || out.some((id) => item(id).word === x.word) || !ok(x)) continue;
      out.push(x.id);
    }
  }
  return out;
}

const DIGRAPHS = ['ngh', 'ch', 'gh', 'gi', 'kh', 'ng', 'nh', 'ph', 'th', 'tr'];
/** Chữ ch có xuất hiện ĐỨNG RIÊNG trong từ không (không nằm trong ch, gh, gi, kh, ng, ngh, nh, ph, th, tr)? */
export function standsAlone(word, ch) {
  const w = stripTone(word.toLowerCase());
  return [...w].some((c, i) => c === ch && !DIGRAPHS.some((d) => {
    for (let s = i - d.length + 1; s <= i; s++) if (s >= 0 && w.startsWith(d, s)) return true;
    return false;
  }));
}

/** Từ với chữ ch được tô màu. */
export function wordHtml(word, ch) {
  const chars = [...word];
  const k = indexInWord(word, ch);
  return chars.map((c, i) => (i === k ? `<b class="hl">${c}</b>` : c)).join('');
}

// ---------- Bảng 29 chữ ----------
export function boardHtml(seen) {
  return `<div class="alpha-board letter-font">${LETTERS.map((ch) => `
    <button type="button" class="alpha-tile ${seen.includes(ch) ? 'seen' : ''}" data-ch="${ch}" style="--c:${groupColor(ch)}" aria-label="chữ ${letterInfo(ch).name}">
      <span class="lo">${ch}</span><span class="up">${upper(ch)}</span>${seen.includes(ch) ? '<i class="tick">✓</i>' : ''}
    </button>`).join('')}</div>`;
}

// ---------- SVG nét chữ ----------
function guides() {
  const { w, top, mid, base, low, cap } = VIEW;
  return `<g class="guides"><line x1="0" x2="${w}" y1="${top}" y2="${top}"/><line x1="0" x2="${w}" y1="${cap}" y2="${cap}" class="cap"/>
    <line x1="0" x2="${w}" y1="${mid}" y2="${mid}"/><line x1="0" x2="${w}" y1="${base}" y2="${base}" class="base"/><line x1="0" x2="${w}" y1="${low}" y2="${low}"/></g>`;
}
/**
 * Khung viết kiểu vở tập tô: đường kẻ + chữ mẫu NÉT ĐỨT mờ bên dưới + lớp tô màu (vẽ dần / tô dần) + chấm / số đầu nét.
 * mode: 'guide' (chỉ nét đứt), 'anim' (Cú tô dần từng nét), 'trace' (bé tô từng nét).
 */
export const writeSvg = (ch, kase, mode = 'anim') => strokesSvg(strokesOf(ch, kase), mode);

/**
 * Khung viết dùng chung (Bảng chữ cái, Bảng dấu thanh): các nét cần viết / tô (nét đứt + lớp tô màu + chấm số đầu nét).
 * base: nét của chữ nền vẽ SẴN, đậm, không phải tô (vd chữ a khi tô dấu thanh).
 */
export function strokesSvg(strokes, mode = 'anim', base = []) {
  const marks = strokes.map((d, k) => { const p = startPoint(d); return `<g class="start" data-k="${k}"><circle cx="${p.x}" cy="${p.y}" r="4.5"/><text x="${p.x + 6}" y="${p.y - 5}">${k + 1}</text></g>`; }).join('');
  return `<svg class="write-svg ${mode}" viewBox="0 0 ${VIEW.w} ${VIEW.h}" aria-hidden="true">${guides()}
    ${base.length ? `<g class="base-letter">${base.map((d) => `<path d="${d}"/>`).join('')}</g>` : ''}
    <g class="dashes">${strokes.map((d) => `<path d="${d}"/>`).join('')}</g>
    <g class="strokes">${strokes.map((d, k) => `<path d="${d}" pathLength="1" data-k="${k}"/>`).join('')}</g>${marks}</svg>`;
}

/**
 * Tô LẦN LƯỢT từng nét trên khung đã vẽ (strokesSvg mode 'trace' + canvas .trace-pad trong stage) — dùng chung.
 * Ngón tay đi theo nét đang sáng tới đâu thì nét đứt được tô màu tới đó (chỉ tiến theo hướng viết). Không báo sai.
 * on.stroke(k): xong nét k (còn nét sau) · on.done(): xong mọi nét.
 */
export function traceStrokes(stage, strokes, on) {
  stage.dataset.case = stage.dataset.case ?? '';
  delete stage.dataset.ink;
  delete stage.dataset.traced;
  const svg = stage.querySelector('svg');
  const paths = [...svg.querySelectorAll('.strokes path')];
  const starts = [...svg.querySelectorAll('.start')];
  const samples = strokes.map((d) => sampleStrokes(svg, [d]));
  let k = 0, prog = -1; // nét đang tô, điểm mẫu xa nhất đã tô tới
  const paint = () => {
    paths.forEach((p, i) => {
      const off = i < k ? 0 : i > k ? 1 : 1 - Math.max(0, prog) / (samples[k].length - 1);
      p.style.strokeDashoffset = String(off);
      p.style.visibility = off >= 1 ? 'hidden' : ''; // chưa tô: ẩn hẳn (nét dài 0 vẫn hiện chấm tròn ở đầu mút)
    });
    starts.forEach((s, i) => { s.classList.toggle('on', i === k); s.classList.toggle('done', i < k); });
    stage.dataset.stroke = String(k);
    stage.dataset.strokesDone = String(k);
  };
  paint();
  const cv = stage.querySelector('canvas');
  const r = stage.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  cv.width = Math.max(1, Math.round(r.width * dpr));
  cv.height = Math.max(1, Math.round(r.height * dpr));
  const g = cv.getContext('2d');
  g.scale(dpr, dpr);
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.lineWidth = Math.max(4, r.width / 40); // vệt ngón tay mảnh, mờ — phần tô chính là nét được tô màu
  g.strokeStyle = 'rgba(90, 110, 140, .35)';
  let drawing = false, last = null, length = 0;
  const scale = r.width / VIEW.w; // khung viết giữ đúng tỉ lệ 100 × 130
  const pos = (e) => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  /** Ngón tay gần các điểm mẫu KẾ TIẾP của nét đang tô (bán kính TRACE_R, nhìn trước TRACE_AHEAD điểm) → tô tới đó. */
  const cover = (p) => {
    if (k >= samples.length) return;
    const vx = p.x / scale, vy = p.y / scale;
    const s = samples[k];
    for (let i = Math.min(s.length - 1, prog + TRACE_AHEAD); i > prog; i--) {
      if (Math.hypot(s[i].x - vx, s[i].y - vy) <= TRACE_R) { prog = i; break; }
    }
    if (prog >= s.length - 1 - TRACE_END) { // xong nét này
      k++; prog = -1;
      if (k < samples.length) on.stroke?.(k);
      else { stage.dataset.traced = '1'; on.done?.(); }
    }
    paint();
  };
  cv.addEventListener('pointerdown', (e) => { drawing = true; last = pos(e); cv.setPointerCapture?.(e.pointerId); g.beginPath(); g.arc(last.x, last.y, g.lineWidth / 2, 0, Math.PI * 2); g.fillStyle = g.strokeStyle; g.fill(); cover(last); });
  cv.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const p = pos(e);
    g.beginPath(); g.moveTo(last.x, last.y); g.lineTo(p.x, p.y); g.stroke();
    cover({ x: (p.x + last.x) / 2, y: (p.y + last.y) / 2 }); // điểm giữa cũng tính (ngón tay đi nhanh thì sự kiện thưa)
    cover(p);
    length += Math.hypot(p.x - last.x, p.y - last.y);
    last = p;
    stage.dataset.ink = String(Math.round(length));
  });
  const up = () => { drawing = false; };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
}

/**
 * Màn học một chữ. ctx: { speech, sound, store, onNav(ch) }. Trả về { destroy() }.
 */
export function renderLetter(root, ch, ctx) {
  const { speech, sound } = ctx;
  const info = letterInfo(ch);
  const idx = LETTERS.indexOf(ch);
  const words = relatedWords(ch);
  let kase = 'lower', mode = 'anim', dead = false, token = 0;
  root.innerHTML = `
    <div class="letter-page" style="--c:${groupColor(ch)}">
      <div class="pair letter-font">
        <button type="button" class="pair-letter lower" data-case="lower" aria-label="chữ thường">${ch}<small>chữ thường</small></button>
        <button type="button" class="pair-letter upper" data-case="upper" aria-label="chữ hoa">${upper(ch)}<small>chữ hoa</small></button>
      </div>
      <div class="write-box">
        <div class="write-tabs">
          <button type="button" class="btn small on" data-mode="anim">✏️ Cách viết</button>
          <button type="button" class="btn small" data-mode="trace">👆 Con tập viết</button>
        </div>
        <div class="write-stage"></div>
        <div class="write-actions">
          <button type="button" class="btn small" data-a="lower">${ch}</button>
          <button type="button" class="btn small" data-a="upper">${upper(ch)}</button>
          <button type="button" class="btn small" data-a="again">🔁 Xem lại</button>
          <button type="button" class="btn small" data-a="clear" hidden>🧽 Xoá</button>
        </div>
      </div>
      <div class="words">
        <h4>Những từ có chữ <span class="letter-font">${ch}</span></h4>
        <div class="word-list">${words.map((id) => `<button type="button" class="word-card" data-item="${id}">${itemImg(id)}<span class="letter-font">${wordHtml(item(id).word, ch)}</span></button>`).join('')}</div>
      </div>
      <div class="nav-letters">
        <button type="button" class="btn big" data-go="${LETTERS[idx - 1] ?? ''}" ${idx === 0 ? 'disabled' : ''} aria-label="Chữ trước">◀ ${LETTERS[idx - 1] ?? ''}</button>
        <button type="button" class="btn big" data-go="${LETTERS[idx + 1] ?? ''}" ${idx === LETTERS.length - 1 ? 'disabled' : ''} aria-label="Chữ sau">${LETTERS[idx + 1] ?? ''} ▶</button>
      </div>
    </div>`;
  const stage = root.querySelector('.write-stage');
  const $ = (s) => root.querySelector(s);

  /** Hoạt ảnh vẽ từng nét: Cú đếm "Nét một, nét hai…". */
  async function animate() {
    const my = ++token;
    stage.innerHTML = writeSvg(ch, kase, 'anim');
    stage.dataset.case = kase;
    const paths = [...stage.querySelectorAll('.strokes path')];
    const starts = [...stage.querySelectorAll('.start')];
    delete stage.dataset.done;
    await speech.say(['alpha.write', letterLine(ch), kase === 'upper' ? 'alpha.upper' : 'alpha.lower']);
    for (const [k, p] of paths.entries()) {
      if (dead || my !== token) return;
      starts[k].classList.add('on');
      p.classList.add('draw');
      // Cú đếm nét đúng lúc nét bắt đầu vẽ; chờ Cú nói xong + nét vẽ xong rồi mới sang nét sau (chậm, hợp trẻ nhỏ).
      await Promise.all([speech.say(['alpha.stroke', num(k + 1)]), new Promise((r) => setTimeout(r, STROKE_MS))]);
    }
    if (my === token) stage.dataset.done = '1';
  }
  /** Bé chạm việc khác (từ, chữ thường / hoa) giữa lúc Cú đang vẽ: dừng lời đếm nét, hiện luôn cả chữ. */
  function stopAnim() {
    if (mode !== 'anim' || stage.dataset.done) return;
    token++;
    stage.querySelectorAll('.write-svg.anim .strokes path').forEach((p) => p.classList.add('draw'));
    stage.querySelectorAll('.write-svg.anim .start').forEach((s) => s.classList.add('on'));
    stage.dataset.done = '1';
  }

  /**
   * Tập viết kiểu vở tập tô (SPEC-bang-chu 3.3): chữ mẫu nét đứt, bé tô LẦN LƯỢT từng nét.
   * Ngón tay đi theo nét đang sáng tới đâu thì nét đứt được tô màu tới đó (chỉ tiến theo hướng viết).
   * Xong nét này → nét sau sáng lên, Cú nói "Nét hai…". Xong mọi nét → Cú khen. Tô ra ngoài không báo sai.
   */
  function trace() {
    token++;
    stage.innerHTML = `${writeSvg(ch, kase, 'trace')}<canvas class="trace-pad"></canvas>`;
    stage.dataset.case = kase;
    traceStrokes(stage, strokesOf(ch, kase), {
      stroke: (k) => { sound.move(); speech.say(['alpha.stroke', num(k + 1)]); },
      done: () => { sound.star(); speech.say('alpha.great'); },
    });
    speech.say('alpha.trace');
  }

  const show = () => (mode === 'anim' ? animate() : trace());
  root.querySelectorAll('[data-mode]').forEach((b) => b.onclick = () => {
    sound.click();
    mode = b.dataset.mode;
    root.querySelectorAll('[data-mode]').forEach((x) => x.classList.toggle('on', x === b));
    $('[data-a=again]').hidden = mode !== 'anim';
    $('[data-a=clear]').hidden = mode !== 'trace';
    show();
  });
  root.querySelectorAll('[data-a=lower], [data-a=upper]').forEach((b) => b.onclick = () => {
    sound.click();
    kase = b.dataset.a;
    root.querySelectorAll('[data-a=lower], [data-a=upper]').forEach((x) => x.classList.toggle('on', x === b));
    show();
  });
  $('[data-a=again]').onclick = () => { sound.click(); animate(); };
  $('[data-a=clear]').onclick = () => { sound.click(); trace(); };
  root.querySelectorAll('.pair-letter').forEach((b) => b.onclick = () => {
    sound.click();
    stopAnim();
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    speech.say(['c1.this', letterLine(ch), b.dataset.case === 'upper' ? 'alpha.upper' : 'alpha.lower']);
  });
  root.querySelectorAll('.word-card').forEach((b) => b.onclick = () => {
    sound.click();
    stopAnim();
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    speech.say(`item.${b.dataset.item}`);
  });
  root.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => { if (b.dataset.go) { sound.click(); ctx.onNav(b.dataset.go); } });

  root.querySelector('[data-a=lower]').classList.add('on');
  ctx.store.markLetterSeen?.(ch);
  // Mở chữ: hiện chữ mẫu mờ, Cú đọc tên chữ + từ ví dụ, rồi tự vẽ cách viết — CHỈ KHI bé chưa chạm gì
  // (bé chạm hình / chữ giữa chừng thì không tự vẽ, không nói đè lên tiếng bé vừa chọn).
  let acted = false;
  const onAct = () => { acted = true; };
  root.addEventListener('pointerdown', onAct, true);
  root.addEventListener('click', onAct, true);
  stage.innerHTML = writeSvg(ch, kase, 'guide');
  speech.say(['c1.this', letterLine(ch), 'c1.in', `item.${info.item}`]).then(() => { if (!dead && token === 0 && !acted) animate(); });

  return { destroy() { dead = true; token++; root.removeEventListener('pointerdown', onAct, true); root.removeEventListener('click', onAct, true); } };
}

export { LETTER_GROUPS, LETTER_INFO };

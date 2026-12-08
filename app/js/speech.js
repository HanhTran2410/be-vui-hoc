// Giọng bạn Cú (SPEC mục 6, SPEC-v6 mục D) — dựa trên speech.js của Bé Học Cờ.
// Hai thứ tiếng:
//  - Tiếng Việt: mặc định giọng tiếng Việt của máy nếu có; không có (hoặc offline mà giọng cần mạng) → MP3 giọng HoaiMy.
//  - Tiếng Anh: MP3 giọng Ana (bố mẹ chọn) trước; thiếu MP3 mới dùng giọng tiếng Anh của máy.
//  - Tab Chữ dạy tiếng Việt: app gọi setLang('vi') ở các màn đó dù đang chọn EN.
// Quy tắc phát:
//  1. Chỉ một kênh: câu mới luôn dừng câu đang nói; stop() khi chuyển màn / đổi tiếng → không bao giờ nói chồng.
//  2. Câu ghép từ mảnh có khoảng nghỉ giữa các mảnh (gap, mặc định 120 ms; đếm số dùng 450 ms).
//  3. preload(ids): tải trước MP3 của câu sắp nói.
//  4. Thiếu MP3 → giọng máy; không có giọng → chỉ hiện chữ, trò vẫn chơi được (không treo).
//  5. Tắt giọng: vẫn hiện bong bóng chữ.

import { LINES } from './lines.js';
import { LINES_EN, composeEn } from './lines.en.js';

export const VOICE_MODES = ['device', 'files'];
export const GAP = { normal: 120, count: 450 };
/**
 * Tốc độ đọc (bố mẹ báo 2026-12-08: đọc rất chậm).
 * - MP3 (cả hai tiếng): tạo bằng Edge ở tốc độ -15% → phát nhanh 1/0.85 ≈ 1.18 lần, GIỮ NGUYÊN cao độ = tốc độ thường.
 * - Giọng máy: tốc độ 1 (trước là 0.9).
 */
export const SPEED = { file: 1.18, tts: 1 };
/** Đặt tốc độ phát cho một file MP3 (giữ cao độ giọng). */
function tune(a) {
  a.playbackRate = SPEED.file;
  a.defaultPlaybackRate = SPEED.file;
  if ('preservesPitch' in a) a.preservesPitch = true;
  if ('webkitPreservesPitch' in a) a.webkitPreservesPitch = true;
  return a;
}

/** Chọn nguồn đọc cho một câu (hàm thuần, có test). → 'tts' | 'file' | 'none' */
export function chooseSource({ mode, hasFile, voice, online }) {
  const deviceOk = !!voice && (voice.localService !== false || online);
  if (mode === 'files') return hasFile ? 'file' : deviceOk ? 'tts' : 'none';
  return deviceOk ? 'tts' : hasFile ? 'file' : 'none';
}

/** Chọn giọng tiếng Việt tốt nhất của máy. Đang offline thì chỉ chọn giọng cài sẵn. */
export function pickVietnameseVoice(voices, online) {
  const vi = voices.filter((v) => /^vi/i.test(v.lang) && (online || v.localService !== false));
  return vi.find((v) => /hoaimy/i.test(v.name))
    ?? vi.find((v) => /linh/i.test(v.name))
    ?? vi.find((v) => /natural|online|google/i.test(v.name))
    ?? vi[0] ?? null;
}
/** Chọn giọng tiếng Anh của máy (chỉ dùng khi thiếu MP3 giọng Ana). */
export function pickEnglishVoice(voices, online) {
  const en = voices.filter((v) => /^en/i.test(v.lang) && (online || v.localService !== false));
  return en.find((v) => /\bana\b/i.test(v.name))
    ?? en.find((v) => /^en-us/i.test(v.lang) && /natural|online|google|samantha/i.test(v.name))
    ?? en.find((v) => /^en-us/i.test(v.lang))
    ?? en[0] ?? null;
}

const LANG_CFG = {
  vi: { lines: LINES, dir: 'audio/', ttsLang: 'vi-VN', pick: pickVietnameseVoice, pitch: 1.1 },
  en: { lines: LINES_EN, dir: 'audio/en/', ttsLang: 'en-US', pick: pickEnglishVoice, pitch: 1 },
};
let lang = 'vi';
const manifest = { vi: {}, en: {} };
let enabled = true;
let mode = 'device';
let onLine = () => {};
let token = 0;
let current = null;
let lastIds = [];
let lastOpts = {};
const cache = new Map(); // tải trước: "tiếng:mã câu" → Audio

const synth = typeof window !== 'undefined' ? window.speechSynthesis ?? null : null;
const isOnline = () => (typeof navigator === 'undefined' ? true : navigator.onLine !== false);
const deviceVoice = (l = lang) => (synth ? LANG_CFG[l].pick(synth.getVoices(), isOnline()) : null);
if (synth) { synth.getVoices(); synth.addEventListener?.('voiceschanged', () => {}); }

export async function loadManifest() {
  await Promise.all(Object.entries(LANG_CFG).map(async ([l, cfg]) => {
    try {
      const res = await fetch(`${cfg.dir}manifest.json`);
      if (res.ok) manifest[l] = await res.json();
    } catch { /* không có file: dùng giọng máy */ }
  }));
}

/** Tiếng Cú đang nói: 'vi' | 'en'. Đổi tiếng thì dừng câu đang nói (không nói chồng hai giọng). */
export function setLang(l) {
  const nl = l === 'en' ? 'en' : 'vi';
  if (nl !== lang) stop();
  lang = nl;
}
export const getLang = () => lang;

/** Đường dẫn MP3 của một câu theo tiếng (manifest giữ tên file, có thể kèm mã băm nội dung). */
const fileUrl = (l, id) => `${LANG_CFG[l].dir}${manifest[l][id]}`;

let finishCurrent = null; // kết thúc lời hứa của file đang phát khi bị cắt ngang (pause không phát sự kiện ended)

export function stop() {
  token++;
  if (current) { current.pause(); current = null; }
  finishCurrent?.();
  synth?.cancel();
}

/** Đổi danh sách mảnh câu theo tiếng: tiếng Anh ghép lại theo ngữ pháp tiếng Anh; bỏ mảnh không có câu. */
function resolveIds(ids, l) {
  const raw = (Array.isArray(ids) ? ids : [ids]).filter(Boolean);
  const list = l === 'en' ? composeEn(raw) : raw;
  return list.filter((id) => LANG_CFG[l].lines[id]);
}

/** Tải trước file MP3 của các câu (dùng khi bé đang làm câu trước). */
export function preload(ids, l = lang) {
  if (typeof Audio === 'undefined') return;
  for (const id of resolveIds(ids, l)) {
    const key = `${l}:${id}`;
    if (!manifest[l][id] || cache.has(key)) continue;
    const a = tune(new Audio(fileUrl(l, id)));
    a.preload = 'auto';
    cache.set(key, a);
    if (cache.size > 80) cache.delete(cache.keys().next().value);
  }
}

function playFile(l, id, my) {
  return new Promise((resolve) => {
    const key = `${l}:${id}`;
    const a = tune(cache.get(key) ?? new Audio(fileUrl(l, id)));
    cache.delete(key);
    try { a.currentTime = 0; } catch { /* chưa tải */ }
    current = a;
    let guard = 0;
    const done = () => { clearTimeout(guard); if (current === a) current = null; if (finishCurrent === done) finishCurrent = null; resolve(); };
    // File hỏng / treo không báo lỗi: bỏ qua sau (thời lượng file + 3 giây); chưa biết thời lượng thì chờ 15 giây — không treo màn chơi.
    const arm = () => {
      clearTimeout(guard);
      const d = Number.isFinite(a.duration) && a.duration > 0 ? (a.duration * 1000) / SPEED.file + 3000 : 15000;
      guard = setTimeout(done, d);
    };
    arm();
    a.addEventListener('loadedmetadata', arm, { once: true });
    finishCurrent = done;
    a.onended = done;
    a.onerror = done;
    a.play().catch(done);
    if (my !== token) { a.pause(); done(); }
  });
}

function speakTts(text, voice, my, l) {
  return new Promise((resolve) => {
    if (!synth || my !== token) return resolve(true);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = LANG_CFG[l].ttsLang;
    try { if (voice) u.voice = voice; } catch { /* giọng giả lập trong test */ }
    u.rate = SPEED.tts;
    u.pitch = LANG_CFG[l].pitch;
    let finished = false, safety = 0;
    const done = (ok) => { if (!finished) { finished = true; clearTimeout(safety); clearTimeout(startWait); resolve(ok); } };
    u.onend = () => done(true);
    u.onerror = (e) => done(e?.error === 'interrupted' || e?.error === 'canceled');
    // Chỉ tính giờ TỪ LÚC MÁY BẮT ĐẦU NÓI: giọng online đôi khi khởi động chậm. Trước đây tính từ lúc gửi lệnh
    // nên hết giờ khi câu chưa đọc xong → câu sau cắt ngang câu đầu (lỗi "Có một con thỏ…" bị ngắt ở T7).
    u.onstart = () => { clearTimeout(startWait); safety = setTimeout(() => done(true), TTS_SAFETY.base + text.length * TTS_SAFETY.perChar); };
    // Quá lâu vẫn chưa nói được → huỷ hẳn giọng máy (tránh nói chồng) rồi để say() chuyển sang file MP3.
    const startWait = setTimeout(() => { if (!finished && my === token) synth.cancel(); done(false); }, TTS_SAFETY.start);
    synth.speak(u);
  });
}
/** Giới hạn thời gian giọng máy (ms): chờ bắt đầu nói; sau khi bắt đầu: base + mỗi chữ. */
export const TTS_SAFETY = { start: 4000, base: 2000, perChar: 160 };

/** Chờ một file MP3 sẵn sàng phát (đã tải đủ), tối đa ms. */
function ready(a, ms) {
  if (a.readyState >= 4) return Promise.resolve();
  return new Promise((r) => {
    const t = setTimeout(r, ms);
    const ok = () => { clearTimeout(t); r(); };
    a.addEventListener('canplaythrough', ok, { once: true });
    a.addEventListener('error', ok, { once: true });
  });
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** Câu ghép từ mảnh: viết hoa chữ đầu câu và chữ ngay sau . ! ? ("Đúng rồi! Quả bóng bay…", "Con gấu bông nặng…"). */
export const sentenceCase = (s) => s.replace(/(^|[.!?…]\s+)(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase());

/**
 * Cú nói một hoặc nhiều mảnh câu, lần lượt, bằng tiếng đang chọn. Câu mới hủy câu cũ.
 * ids: mảnh câu theo thứ tự tiếng Việt (tiếng Anh được ghép lại bằng composeEn).
 * opts.gap: khoảng nghỉ giữa các mảnh (ms). Bong bóng hiện cả câu ghép.
 * Trả về Promise xong khi nói hết (hoặc bị câu khác cắt ngang).
 */
export async function say(ids, opts = {}) {
  const l = lang;
  const cfg = LANG_CFG[l];
  const list = resolveIds(ids, l);
  if (!list.length) return;
  stop();
  const my = token;
  lastIds = Array.isArray(ids) ? ids : [ids];
  lastOpts = opts;
  const gap = opts.gap ?? GAP.normal;
  const text = sentenceCase(list.map((id) => cfg.lines[id]).join(' ').replace(/ ([,.!?…])/g, '$1'));
  const voice = deviceVoice(l);
  // Tiếng Anh: giọng Ana (MP3) là giọng bố mẹ chọn → luôn ưu tiên file.
  const source = chooseSource({ mode: l === 'en' ? 'files' : mode, hasFile: list.every((id) => manifest[l][id]), voice, online: isOnline() });
  onLine(text, list.join('+'), enabled ? source : 'muted');
  if (!enabled || source === 'none') return;
  if (source === 'tts') {
    // Giọng máy đọc cả câu ghép một lần cho tự nhiên (trừ khi cần nhịp đếm).
    if (gap <= GAP.normal) { if (!(await speakTts(text, voice, my, l)) && my === token) await playList(l, list, my, gap); return; }
    for (const id of list) { if (my !== token) return; await speakTts(cfg.lines[id], voice, my, l); if (gap) await wait(gap); }
    return;
  }
  await playList(l, list, my, gap);
}

async function playList(l, list, my, gap) {
  // Tải sẵn MỌI mảnh của câu trước khi đọc để các mảnh nối liền nhau ("Có" + "một" + "con thỏ"),
  // không bị khựng giữa câu vì mảnh sau còn đang tải. Chờ tối đa 1,5 giây.
  if (typeof Audio !== 'undefined' && list.length > 1) {
    for (const id of list) {
      const key = `${l}:${id}`;
      if (manifest[l][id] && !cache.has(key)) { const a = tune(new Audio(fileUrl(l, id))); a.preload = 'auto'; cache.set(key, a); }
    }
    await Promise.all(list.filter((id) => cache.has(`${l}:${id}`)).map((id) => ready(cache.get(`${l}:${id}`), 1500)));
    if (my !== token) return;
  }
  for (const [i, id] of list.entries()) {
    if (my !== token) return;
    if (manifest[l][id]) await playFile(l, id, my);
    if (i < list.length - 1 && gap && my === token) await wait(gap);
  }
}

/** Nói lại câu vừa nói — theo tiếng ĐANG chọn (đổi tiếng rồi bấm nghe lại thì nghe bằng tiếng mới). */
export const repeat = () => say(lastIds, lastOpts);
export function setEnabled(v) { enabled = v; if (!v) stop(); }
export function setMode(m) { mode = VOICE_MODES.includes(m) ? m : 'device'; }
export function setOnLine(fn) { onLine = fn; }
export const hasAudioFiles = () => Object.keys(manifest.vi).length > 0;
export function voiceInfo() {
  const v = deviceVoice('vi');
  return {
    mode, lang, files: Object.keys(manifest.vi).length, filesEn: Object.keys(manifest.en).length,
    deviceVoice: v?.name ?? null, deviceVoiceOnline: v ? v.localService === false : false, tts: !!synth,
  };
}

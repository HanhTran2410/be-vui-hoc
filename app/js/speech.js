// Giọng bạn Cú (SPEC mục 6) — dựa trên speech.js của Bé Học Cờ.
// Mặc định: giọng tiếng Việt của máy nếu có; không có (hoặc offline mà giọng cần mạng) → file MP3 có sẵn (Piper).
// Quy tắc phát:
//  1. Chỉ một kênh: câu mới luôn dừng câu đang nói; stop() khi chuyển màn.
//  2. Câu ghép từ mảnh có khoảng nghỉ giữa các mảnh (gap, mặc định 120 ms; đếm số dùng 450 ms).
//  3. preload(ids): tải trước MP3 của câu sắp nói.
//  4. Thiếu MP3 → giọng máy; không có giọng → chỉ hiện chữ, trò vẫn chơi được.
//  5. Tắt giọng: vẫn hiện bong bóng chữ.

import { LINES, audioFile } from './lines.js';

export const VOICE_MODES = ['device', 'files'];
export const GAP = { normal: 120, count: 450 };
/**
 * Tốc độ đọc (bố mẹ báo 2026-12-08: đọc rất chậm).
 * - MP3: tạo bằng Edge ở tốc độ -15% → phát nhanh 1/0.85 ≈ 1.18 lần, GIỮ NGUYÊN cao độ (preservesPitch) = tốc độ thường.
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

let manifest = {};
let enabled = true;
let mode = 'device';
let onLine = () => {};
let token = 0;
let current = null;
let lastIds = [];
let lastOpts = {};
const cache = new Map(); // tải trước: mã câu → Audio

const synth = typeof window !== 'undefined' ? window.speechSynthesis ?? null : null;
const isOnline = () => (typeof navigator === 'undefined' ? true : navigator.onLine !== false);
const deviceVoice = () => (synth ? pickVietnameseVoice(synth.getVoices(), isOnline()) : null);
if (synth) { synth.getVoices(); synth.addEventListener?.('voiceschanged', () => {}); }

export async function loadManifest() {
  try {
    const res = await fetch('audio/manifest.json');
    if (res.ok) manifest = await res.json();
  } catch { /* không có file: dùng giọng máy */ }
}

let finishCurrent = null; // kết thúc lời hứa của file đang phát khi bị cắt ngang (pause không phát sự kiện ended)

export function stop() {
  token++;
  if (current) { current.pause(); current = null; }
  finishCurrent?.();
  synth?.cancel();
}

/** Tải trước file MP3 của các câu (dùng khi bé đang làm câu trước). */
export function preload(ids) {
  if (typeof Audio === 'undefined') return;
  for (const id of ids) {
    if (!manifest[id] || cache.has(id)) continue;
    const a = tune(new Audio(audioFile(id)));
    a.preload = 'auto';
    cache.set(id, a);
    if (cache.size > 80) cache.delete(cache.keys().next().value);
  }
}

function playFile(id, my) {
  return new Promise((resolve) => {
    const a = tune(cache.get(id) ?? new Audio(audioFile(id)));
    cache.delete(id);
    try { a.currentTime = 0; } catch { /* chưa tải */ }
    current = a;
    const done = () => { if (current === a) current = null; if (finishCurrent === done) finishCurrent = null; resolve(); };
    finishCurrent = done;
    a.onended = done;
    a.onerror = done;
    a.play().catch(done);
    if (my !== token) { a.pause(); done(); }
  });
}

function speakTts(text, voice, my) {
  return new Promise((resolve) => {
    if (!synth || my !== token) return resolve(true);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'vi-VN';
    try { if (voice) u.voice = voice; } catch { /* giọng giả lập trong test */ }
    u.rate = SPEED.tts;
    u.pitch = 1.1;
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
/** Giới hạn thời gian giọng máy (ms): chờ bắt đầu nói; sau khi bắt đầu: base + mỗi chữ (đọc chậm, rate 0.9). */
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

/**
 * Cú nói một hoặc nhiều mảnh câu, lần lượt. Câu mới hủy câu cũ.
 * opts.gap: khoảng nghỉ giữa các mảnh (ms). Bong bóng hiện cả câu ghép.
 * Trả về Promise xong khi nói hết (hoặc bị câu khác cắt ngang).
 */
export async function say(ids, opts = {}) {
  const list = (Array.isArray(ids) ? ids : [ids]).filter((id) => LINES[id]);
  if (!list.length) return;
  stop();
  const my = token;
  lastIds = list;
  lastOpts = opts;
  const gap = opts.gap ?? GAP.normal;
  const text = list.map((id) => LINES[id]).join(' ').replace(/ ([,.!?…])/g, '$1');
  const voice = deviceVoice();
  const source = chooseSource({ mode, hasFile: list.every((id) => manifest[id]), voice, online: isOnline() });
  onLine(text, list.join('+'), enabled ? source : 'muted');
  if (!enabled || source === 'none') return;
  if (source === 'tts') {
    // Giọng máy đọc cả câu ghép một lần cho tự nhiên (trừ khi cần nhịp đếm).
    if (gap <= GAP.normal) { if (!(await speakTts(text, voice, my)) && my === token) await playList(list, my, gap); return; }
    for (const id of list) { if (my !== token) return; await speakTts(LINES[id], voice, my); if (gap) await wait(gap); }
    return;
  }
  await playList(list, my, gap);
}

async function playList(list, my, gap) {
  // Tải sẵn MỌI mảnh của câu trước khi đọc để các mảnh nối liền nhau ("Có" + "một" + "con thỏ"),
  // không bị khựng giữa câu vì mảnh sau còn đang tải. Chờ tối đa 1,5 giây.
  if (typeof Audio !== 'undefined' && list.length > 1) {
    preload(list);
    await Promise.all(list.filter((id) => cache.has(id)).map((id) => ready(cache.get(id), 1500)));
    if (my !== token) return;
  }
  for (const [i, id] of list.entries()) {
    if (my !== token) return;
    if (manifest[id]) await playFile(id, my);
    if (i < list.length - 1 && gap && my === token) await wait(gap);
  }
}

export const repeat = () => say(lastIds, lastOpts);
export function setEnabled(v) { enabled = v; if (!v) stop(); }
export function setMode(m) { mode = VOICE_MODES.includes(m) ? m : 'device'; }
export function setOnLine(fn) { onLine = fn; }
export const hasAudioFiles = () => Object.keys(manifest).length > 0;
export function voiceInfo() {
  const v = deviceVoice();
  return { mode, files: Object.keys(manifest).length, deviceVoice: v?.name ?? null, deviceVoiceOnline: v ? v.localService === false : false, tts: !!synth };
}

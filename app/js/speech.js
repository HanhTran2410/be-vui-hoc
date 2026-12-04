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
    const a = new Audio(audioFile(id));
    a.preload = 'auto';
    cache.set(id, a);
    if (cache.size > 80) cache.delete(cache.keys().next().value);
  }
}

function playFile(id, my) {
  return new Promise((resolve) => {
    const a = cache.get(id) ?? new Audio(audioFile(id));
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
    u.rate = 0.9;
    u.pitch = 1.1;
    let finished = false;
    const done = (ok) => { if (!finished) { finished = true; resolve(ok); } };
    u.onend = () => done(true);
    u.onerror = (e) => done(e?.error === 'interrupted' || e?.error === 'canceled');
    synth.speak(u);
    setTimeout(() => done(true), 600 + text.length * 120);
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

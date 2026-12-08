// Giọng đọc liền mạch (lỗi bố mẹ báo 2026-12-08: T7 "Có một con thỏ…" thi thoảng bị ngắt ở câu đầu).
// Nguyên nhân: giọng máy (giọng online) khởi động chậm, giới hạn thời gian lại tính từ lúc gửi lệnh
// → hết giờ trước khi đọc xong → câu sau cắt ngang câu đầu.
import { test, expect } from '@playwright/test';

/** Giả lập giọng tiếng Việt của máy: chờ `startMs` mới bắt đầu nói, nói trong `talkMs`. Ghi lại nhật ký. */
function fakeVoice({ startMs, talkMs, neverStart = false }) {
  return ({ startMs, talkMs, neverStart }) => {
    const log = [];
    window.__ttsLog = log;
    const voice = { name: 'Microsoft HoaiMy Online (Natural) - Vietnamese (Vietnam)', lang: 'vi-VN', localService: false, voiceURI: 'hoaimy', default: false };
    let timers = [];
    let speaking = null;
    const synth = {
      getVoices: () => [voice],
      addEventListener() {},
      speak(u) {
        log.push(['speak', u.text, performance.now()]);
        if (neverStart) return;
        speaking = u;
        timers.push(setTimeout(() => {
          log.push(['start', u.text, performance.now()]); u.onstart?.();
          timers.push(setTimeout(() => { log.push(['end', u.text, performance.now()]); speaking = null; u.onend?.(); }, talkMs));
        }, startMs));
      },
      cancel() {
        log.push(['cancel', speaking?.text ?? null, performance.now()]);
        timers.forEach(clearTimeout); timers = [];
        const u = speaking; speaking = null;
        u?.onerror?.({ error: 'canceled' });
      },
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  };
}

async function loadSpeech(page) {
  await page.goto('./');
  await page.waitForSelector('body[data-ready=true]');
  return page;
}

test('giọng máy khởi động chậm (2,5 s) rồi đọc 3 s: câu đầu KHÔNG bị cắt, câu sau chỉ bắt đầu khi câu đầu đọc xong', async ({ page }) => {
  await page.addInitScript(fakeVoice({}), { startMs: 2500, talkMs: 3000 });
  await loadSpeech(page);
  const log = await page.evaluate(async () => {
    const sp = await import('./js/speech.js');
    sp.setMode('device');
    await sp.say(['t7.have', 'num.1', 'item.rabbit']); // "Có một con thỏ" (câu đầu của truyện T7)
    await sp.say('t7.now');
    return window.__ttsLog.map(([k, t]) => [k, t]);
  });
  const first = log.filter(([, t]) => t && !t.includes('mấy')).map(([k]) => k);
  expect(first).toEqual(['speak', 'start', 'end']); // không có 'cancel' giữa chừng
  expect(log.findIndex(([k, t]) => k === 'speak' && t?.includes('mấy'))).toBeGreaterThan(log.findIndex(([k]) => k === 'end'));
});

test('giọng máy không nói được (quá 4 s chưa bắt đầu): huỷ hẳn giọng máy rồi mới đọc bằng file MP3 — không nói chồng', async ({ page }) => {
  await page.addInitScript(fakeVoice({}), { startMs: 0, talkMs: 0, neverStart: true });
  await loadSpeech(page);
  const out = await page.evaluate(async () => {
    const sp = await import('./js/speech.js');
    sp.setMode('device');
    const played = [];
    const orig = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { played.push([this.src.split('/').pop(), performance.now()]); return orig.call(this); };
    const t0 = performance.now();
    await sp.say('t7.now');
    return { log: window.__ttsLog.map(([k, , t]) => [k, t - t0]), played: played.map(([f, t]) => [f, t - t0]) };
  });
  const cancel = out.log.find(([k]) => k === 'cancel');
  expect(cancel).toBeTruthy();
  expect(out.played.length).toBeGreaterThan(0);
  expect(out.played[0][0]).toBe('t7-now.mp3');
  expect(out.played[0][1]).toBeGreaterThanOrEqual(cancel[1]); // file chỉ phát SAU khi đã huỷ giọng máy
});

test('đọc bằng file MP3: mọi mảnh của câu được tải sẵn trước khi đọc mảnh đầu (nối liền, không khựng)', async ({ page }) => {
  await loadSpeech(page);
  const out = await page.evaluate(async () => {
    const sp = await import('./js/speech.js');
    sp.setMode('files');
    const created = [];
    const OrigAudio = window.Audio;
    window.Audio = function (src) { const a = new OrigAudio(src); created.push(src.split('/').pop()); return a; };
    let firstPlayAt = -1;
    const orig = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { if (firstPlayAt < 0) firstPlayAt = created.length; return orig.call(this); };
    await sp.say(['t7.have', 'num.3', 'item.rabbit']);
    window.Audio = OrigAudio;
    return { created, firstPlayAt };
  });
  expect(out.created.slice(0, 3)).toEqual(['t7-have.mp3', 'num-3.mp3', 'item-rabbit.mp3']);
  expect(out.firstPlayAt).toBe(3); // cả 3 mảnh đã được tạo / tải trước khi mảnh đầu phát
});

test('mọi file giọng Cú không có khoảng lặng dài ở đầu / cuối (câu ghép từ mảnh nối liền, không ngắt quãng)', async ({ page }) => {
  await loadSpeech(page);
  const res = await page.evaluate(async () => {
    const manifest = await (await fetch('audio/manifest.json')).json();
    const bad = [];
    const ctx = new OfflineAudioContext(1, 1, 24000);
    for (const f of Object.values(manifest)) {
      const buf = await ctx.decodeAudioData(await (await fetch(`audio/${f}`)).arrayBuffer());
      const d = buf.getChannelData(0), sr = buf.sampleRate;
      let a = 0; while (a < d.length && Math.abs(d[a]) < 0.004) a++;
      let z = d.length - 1; while (z > a && Math.abs(d[z]) < 0.004) z--;
      const lead = a / sr, tail = (d.length - 1 - z) / sr;
      if (a >= z || lead > 0.2 || tail > 0.25) bad.push(`${f} (đầu ${Math.round(lead * 1000)} ms, cuối ${Math.round(tail * 1000)} ms)`);
    }
    return { n: Object.keys(manifest).length, bad };
  });
  expect(res.n).toBeGreaterThan(400);
  expect(res.bad).toEqual([]);
});

test('tốc độ đọc: MP3 phát nhanh 1,18 lần (bù tốc độ -15% lúc tạo) và giữ nguyên cao độ giọng', async ({ page }) => {
  await loadSpeech(page);
  const out = await page.evaluate(async () => {
    const sp = await import('./js/speech.js');
    sp.setMode('files');
    const seen = [];
    const orig = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { seen.push({ rate: this.playbackRate, pitch: this.preservesPitch }); return orig.call(this); };
    await sp.say(['t7.have', 'num.2', 'item.rabbit']);
    return { seen, speed: sp.SPEED };
  });
  expect(out.speed).toEqual({ file: 1.18, tts: 1 });
  expect(out.seen.length).toBe(3);
  for (const s of out.seen) { expect(s.rate).toBeCloseTo(1.18, 2); expect(s.pitch).toBe(true); }
});

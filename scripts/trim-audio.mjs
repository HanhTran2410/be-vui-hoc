// Cắt khoảng lặng đầu / cuối của MP3 giọng Cú (bước 1/2: giải mã bằng Chromium → WAV đã cắt).
// File Edge có ~0,2 s lặng đầu + ~1,1 s lặng cuối: câu ghép từ mảnh ("Có" + "một" + "con thỏ")
// bị ngắt quãng hơn 1 giây giữa các từ. Giữ lại PAD_LEAD / PAD_TAIL cho tự nhiên, vuốt nhỏ 8 ms hai đầu (không lụp bụp).
// Bước 2: scripts/gen-audio.py nén WAV → MP3 (lameenc). Thường không chạy tay — gen-audio.py tự gọi.
// Chạy tay: node scripts/trim-audio.mjs <thư-mục-wav-ra> <file.mp3 ...>
import { chromium } from '@playwright/test';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

export const TRIM = { threshold: 0.004, padLead: 0.04, padTail: 0.08, fade: 0.008 };

const [outDir, ...files] = process.argv.slice(2);
if (!outDir || !files.length) { console.error('Cách dùng: node scripts/trim-audio.mjs <thư-mục-wav-ra> <file.mp3 ...>'); process.exit(2); }
await mkdir(outDir, { recursive: true });

function wav(int16, rate) {
  const b = Buffer.alloc(44 + int16.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + int16.length * 2, 4); b.write('WAVE', 8);
  b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(int16.length * 2, 40);
  for (let i = 0; i < int16.length; i++) b.writeInt16LE(int16[i], 44 + i * 2);
  return b;
}

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<p>');
let before = 0, after = 0;
for (const f of files) {
  const b64 = (await readFile(f)).toString('base64');
  const r = await page.evaluate(async ({ b64, T }) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const ctx = new OfflineAudioContext(1, 1, 24000);
    const buf = await ctx.decodeAudioData(bytes.buffer);
    const d = buf.getChannelData(0), sr = buf.sampleRate;
    let a = 0; while (a < d.length && Math.abs(d[a]) < T.threshold) a++;
    let z = d.length - 1; while (z > a && Math.abs(d[z]) < T.threshold) z--;
    if (a >= z) return { rate: sr, pcm: [], dur: buf.duration };
    const s = Math.max(0, a - Math.round(T.padLead * sr)), e = Math.min(d.length, z + Math.round(T.padTail * sr));
    const n = e - s, fade = Math.round(T.fade * sr), out = new Array(n);
    for (let i = 0; i < n; i++) {
      const g = Math.min(1, i / fade, (n - 1 - i) / fade);
      out[i] = Math.max(-32768, Math.min(32767, Math.round(d[s + i] * g * 32767)));
    }
    return { rate: sr, pcm: out, dur: buf.duration };
  }, { b64, T: TRIM });
  before += r.dur; after += r.pcm.length / r.rate;
  await writeFile(path.join(outDir, path.basename(f).replace(/\.mp3$/, '.wav')), wav(r.pcm, r.rate));
}
await browser.close();
console.log(`Cắt lặng ${files.length} file: ${before.toFixed(0)} s → ${after.toFixed(0)} s`);

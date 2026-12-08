// Đo thời lượng và khoảng lặng đầu / cuối của các file MP3 giọng Cú (giải mã bằng trình duyệt).
// Chạy: node scripts/audio-stats.mjs [thư-mục-mp3 ...]   (mặc định app/audio)
import { chromium } from '@playwright/test';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const dirs = process.argv.slice(2).length ? process.argv.slice(2) : ['app/audio'];
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<p>');
for (const dir of dirs) {
  const files = (await readdir(dir)).filter((f) => f.endsWith('.mp3')).sort();
  const rows = [];
  for (const f of files) {
    const b64 = (await readFile(path.join(dir, f))).toString('base64');
    rows.push({ f, ...(await page.evaluate(async (b64) => {
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const ctx = new OfflineAudioContext(1, 1, 24000);
      const buf = await ctx.decodeAudioData(bytes.buffer);
      const d = buf.getChannelData(0);
      const th = 0.01;
      let a = 0; while (a < d.length && Math.abs(d[a]) < th) a++;
      let z = d.length - 1; while (z > a && Math.abs(d[z]) < th) z--;
      return { dur: buf.duration, lead: a / buf.sampleRate, tail: (d.length - 1 - z) / buf.sampleRate };
    }, b64)) });
  }
  const sum = (k) => rows.reduce((s, r) => s + r[k], 0);
  console.log(`\n${dir}: ${rows.length} file · tổng ${sum('dur').toFixed(0)} s · lặng đầu TB ${(sum('lead') / rows.length * 1000).toFixed(0)} ms · lặng cuối TB ${(sum('tail') / rows.length * 1000).toFixed(0)} ms`);
  for (const r of rows.slice(0, 12)) console.log(`  ${r.f.padEnd(24)} ${r.dur.toFixed(2)} s  (lặng đầu ${(r.lead * 1000).toFixed(0)} ms, cuối ${(r.tail * 1000).toFixed(0)} ms)`);
}
await browser.close();

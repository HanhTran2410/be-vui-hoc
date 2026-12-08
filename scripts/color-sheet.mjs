// Kiểm tra màu hình (SPEC 4.2 — trò dùng màu: L1 Tìm bạn khác, L4 Phân loại):
// đo màu chủ đạo thật của từng ảnh Fluent, so với màu gán trong items.js, và vẽ bảng ảnh xếp theo màu gán.
// Chạy: node scripts/color-sheet.mjs [ảnh-ra.png]   → in danh sách hình có thể lệch màu + lưu bảng ảnh.
// Phép đo chỉ là gợi ý (hay nhầm nâu ↔ cam, bóng của màu trắng ↔ tím / xám): luôn xem bảng ảnh bằng mắt.
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { ITEMS, COLORS } from '../app/js/items.js';

const out = process.argv[2] ?? 'color-sheet.png';
const imgs = await Promise.all(ITEMS.map(async (x) => ({ id: x.id, color: x.color, src: `data:image/webp;base64,${(await readFile(new URL(`../app/img/${x.id}.webp`, import.meta.url))).toString('base64')}` })));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
await page.setContent('<canvas id="c" width="64" height="64"></canvas>');
// Màu chủ đạo: gom các điểm ảnh rõ màu (bỏ nền trong suốt) theo dải màu, lấy dải nhiều nhất.
const measured = await page.evaluate(async (imgs) => {
  const c = document.getElementById('c').getContext('2d', { willReadFrequently: true });
  const res = {};
  for (const it of imgs) {
    const im = new Image(); im.src = it.src; await im.decode();
    c.clearRect(0, 0, 64, 64); c.drawImage(im, 0, 0, 64, 64);
    const d = c.getImageData(0, 0, 64, 64).data;
    const bins = {};
    let n = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 200) continue;
      const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
      let h = 0;
      if (max !== min) h = max === r ? 60 * (((g - b) / (max - min)) % 6) : max === g ? 60 * ((b - r) / (max - min) + 2) : 60 * ((r - g) / (max - min) + 4);
      if (h < 0) h += 360;
      let name;
      if (l > 0.88) name = 'white'; else if (l < 0.13) name = 'black'; else if (s < 0.18) name = 'gray';
      else if ((h < 40 || h >= 15) && h < 45 && l < 0.45 && s < 0.75) name = 'brown';
      else if (h < 12 || h >= 340) name = 'red'; else if (h < 40) name = 'orange'; else if (h < 66) name = 'yellow';
      else if (h < 165) name = 'green'; else if (h < 255) name = 'blue'; else if (h < 290) name = 'purple'; else name = 'pink';
      bins[name] = (bins[name] ?? 0) + 1; n++;
    }
    const top = Object.entries(bins).sort((a, b) => b[1] - a[1]);
    res[it.id] = top.slice(0, 3).map(([k, v]) => [k, Math.round((v / n) * 100)]);
  }
  return res;
}, imgs);

const bad = imgs.filter((x) => {
  if (x.color === 'multi') return false;
  const own = measured[x.id].find(([k]) => k === x.color);
  return !own || own[1] < 25; // màu gán chiếm < 25% hình
});
console.log(`Lệch màu (${bad.length}/${imgs.length}):`);
for (const x of bad) console.log(`  ${x.id.padEnd(16)} gán ${x.color.padEnd(7)} đo được ${measured[x.id].map(([k, v]) => `${k} ${v}%`).join(', ')}`);

const html = `<!doctype html><meta charset="utf-8"><style>body{font:13px sans-serif;margin:10px}h3{margin:10px 0 4px}
.row{display:flex;flex-wrap:wrap;gap:4px}.c{width:84px;text-align:center}.c img{width:64px;height:64px}.c.bad{outline:3px solid #e11;border-radius:6px}</style>
${COLORS.map((col) => `<h3>${col}</h3><div class="row">${imgs.filter((x) => x.color === col).map((x) => `<div class="c ${bad.includes(x) ? 'bad' : ''}"><img src="${x.src}"><div>${x.id}</div></div>`).join('')}</div>`).join('')}`;
await page.setContent(html);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(`Đã lưu ${out}`);

// Bảng xem lại hình khối (SPEC-v6 A): 12 hình + 10 tranh ghép (kèm số hình từng loại) trên một ảnh PNG — để NGƯỜI duyệt.
// Chạy: node scripts/shape-sheet.mjs [ảnh-ra.png]
import { chromium } from '@playwright/test';
import { SHAPES, shapeSvg, SCENES, sceneSvg, countIn } from '../app/js/games/t6.js';
import { LINES } from '../app/js/lines.js';

const out = process.argv[2] ?? 'shape-sheet.png';
const shapes = SHAPES.map((s) => `<figure>${shapeSvg(s)}<figcaption>${LINES[`shape.${s}`]}</figcaption></figure>`).join('');
const scenes = Object.keys(SCENES).map((name) => {
  const kinds = [...new Set(SCENES[name].map((x) => x.s))].map((s) => `${LINES[`shape.${s}`]}: ${countIn(name, s)}`).join(' · ');
  return `<figure class="sc">${sceneSvg(name, '#7cc6fe')}<figcaption><b>${name}</b><br>${kinds}</figcaption></figure>`;
}).join('');
const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:12px;font:14px sans-serif;background:#fff}
.row{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px}
figure{margin:0;text-align:center}
figure .shape{width:90px;height:90px}
.sc{width:280px;border:1px solid #ddd;border-radius:8px;padding:6px}
.sc svg{width:100%}
figcaption{font-size:12px}
</style><div class="row">${shapes}</div><div class="row">${scenes}</div>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1240, height: 900 } });
await page.setContent(html);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(`Đã lưu ${out}`);

// Tờ duyệt hình O4 "Đếm hình ẩn" (SPEC-timo E, mốc O-2a) — để BỐ MẸ duyệt hình + đáp án trước khi làm trò.
// Mỗi hình ghép: hình gốc, số thuật toán đếm, và từng hình được đếm (tô màu, nhỏ trước rồi to).
// Chạy: node scripts/figure-sheet.mjs [ảnh-ra.png]
import { chromium } from '@playwright/test';
import { FIGURES, FIGURE_LEVELS, POLYGONS, CUBE_STACKS, cubeCount, countFigures, figureSvg, polygonSvg, cubesSvg } from '../app/js/figures.js';

const out = process.argv[2] ?? 'figure-sheet.png';
const ASK = { tri: 'hình tam giác', rect: 'hình chữ nhật' };
const levelOf = (id) => Object.entries(FIGURE_LEVELS).find(([, ids]) => ids.includes(id))?.[0];

const figs = Object.entries(FIGURES).map(([id, fig]) => {
  const found = countFigures(fig);
  const parts = found.map((f, i) => `<div class="part">${figureSvg(fig, { hi: [{ ...f }] })}<span>${i + 1}. ${f.pts.join('')}${f.small ? '' : ' (to)'}</span></div>`).join('');
  return `<section class="fig"><div class="main">${figureSvg(fig)}<h3>${id} · bậc ${levelOf(id)}</h3><p>Có tất cả bao nhiêu <b>${ASK[fig.ask]}</b>?<br>Đáp án: <b class="ans">${found.length}</b></p></div><div class="parts">${parts}</div></section>`;
}).join('');

const polys = Object.entries(POLYGONS).map(([id, p]) => `<figure>${polygonSvg(p)}${polygonSvg(p, { colorEdges: true, numbers: true })}<figcaption>${id}: <b>${p.length}</b> cạnh</figcaption></figure>`).join('');
const cubes = CUBE_STACKS.map((s) => `<figure class="cb">${cubesSvg(s)}${cubesSvg(s, { numbers: true })}<figcaption>[${s.join(', ')}] → <b>${cubeCount(s)}</b> khối</figcaption></figure>`).join('');

const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:14px;font:14px sans-serif;background:#fff;color:#222}
h2{margin:18px 0 6px;font-size:18px}
.note{color:#555;margin:0 0 8px}
.fig{display:flex;gap:12px;align-items:flex-start;border:1px solid #ddd;border-radius:10px;padding:8px;margin-bottom:8px}
.main{width:170px;flex:none;text-align:center}
.main svg{width:150px;height:150px}
.main h3{margin:2px 0;font-size:15px}.main p{margin:0;font-size:13px}
.ans{font-size:20px;color:#d6336c}
.parts{display:flex;flex-wrap:wrap;gap:6px}
.part{width:96px;text-align:center;font-size:12px}
.part svg{width:90px;height:90px;background:#fafafa;border-radius:6px}
.row{display:flex;flex-wrap:wrap;gap:10px}
figure{margin:0;text-align:center;border:1px solid #eee;border-radius:8px;padding:4px}
figure svg{width:100px;height:100px}
.cb svg{width:90px;height:90px}
figcaption{font-size:12px}
</style>
<h2>O4 — Hình ghép (bậc 2: F1 F3 F5 F7 · bậc 3: F2 F4 F6)</h2>
<p class="note">Số đáp án do thuật toán đếm từ dữ liệu hình (không ghi tay). Bên phải là từng hình được đếm, nhỏ trước rồi to — đúng thứ tự Cú sẽ tô khi gợi ý.</p>
${figs}
<h2>O4 bậc 4 — Đếm cạnh (bên phải: gợi ý mỗi cạnh một màu + số)</h2>
<div class="row">${polys}</div>
<h2>O4 bậc 5 — Đếm khối lập phương (mọi khối đều thấy; bên phải: gợi ý ghi số)</h2>
<div class="row">${cubes}</div>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1240, height: 900 } });
await page.setContent(html);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(`Đã lưu ${out}`);

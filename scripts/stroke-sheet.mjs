// Bảng kiểm tra nét chữ (SPEC-bang-chu 7): vẽ 29 chữ thường + 29 chữ hoa trên một ảnh PNG,
// mỗi nét một màu, chấm + số ở điểm đầu, mũi tên ở điểm cuối — để NGƯỜI xem lại thứ tự, hướng viết.
// Chạy: node scripts/stroke-sheet.mjs [ảnh-ra.png]
import { chromium } from '@playwright/test';
import { LETTERS } from '../app/js/items.js';
import { strokeInfo, VIEW } from '../app/js/strokes.js';

const out = process.argv[2] ?? 'stroke-sheet.png';
const COLORS = ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa'];

function glyph(ch, kase) {
  const lines = [VIEW.top, VIEW.mid, VIEW.base, VIEW.low].map((y) => `<line x1="0" x2="100" y1="${y}" y2="${y}" stroke="#ddd" stroke-width="0.6"${y === VIEW.base ? '' : ' stroke-dasharray="2 2"'}/>`).join('');
  const body = strokeInfo(ch, kase).map((s, i) => {
    const c = COLORS[i % COLORS.length];
    return `<path d="${s.path}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#ar${i})"/>`
      + `<circle cx="${s.start.x}" cy="${s.start.y}" r="5" fill="${c}"/><text x="${s.start.x}" y="${s.start.y + 2.6}" font-size="7" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="700">${s.order}</text>`;
  }).join('');
  const label = kase === 'upper' ? ch.toUpperCase() : ch;
  return `<figure><svg viewBox="0 0 100 130">${lines}${body}</svg><figcaption>${label}</figcaption></figure>`;
}

const markers = COLORS.map((c, i) => `<marker id="ar${i}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${c}"/></marker>`).join('');
const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:12px;font-family:sans-serif;background:#fff}
h2{margin:8px 0;font-size:18px}
.grid{display:grid;grid-template-columns:repeat(10,110px);gap:6px}
figure{margin:0;border:1px solid #eee;border-radius:6px;text-align:center}
svg{width:100px;height:130px;display:block;margin:auto}
figcaption{font-size:16px;font-weight:700}
</style><svg width="0" height="0" style="position:absolute"><defs>${markers}</defs></svg>
<h2>Chữ thường — chấm số = điểm bắt đầu và thứ tự nét; mũi tên = hướng kết thúc</h2>
<div class="grid">${LETTERS.map((c) => glyph(c, 'lower')).join('')}</div>
<h2>Chữ hoa</h2>
<div class="grid">${LETTERS.map((c) => glyph(c, 'upper')).join('')}</div>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1180, height: 800 } });
await page.setContent(html);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(`Đã lưu ${out}`);

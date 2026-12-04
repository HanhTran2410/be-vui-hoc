// Tải hình Fluent Emoji 3D (MIT) cho mọi đồ vật trong app/js/items.js, thu nhỏ 192 px, đổi sang WebP → app/img/<id>.webp.
// Chạy trên máy (cần mạng): node scripts/get-images.mjs   (thêm --force để tải lại hết)
// - Ảnh gốc PNG được giữ trong scripts/.fluent/ (không đưa lên repo) để lần sau không tải lại.
// - Đổi kích thước / định dạng bằng Chromium của Playwright (không cần cài thêm thư viện ảnh).
// - Xoá ảnh trong app/img/ không còn dùng.

import { chromium } from '@playwright/test';
import { mkdir, readFile, writeFile, readdir, unlink, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ITEMS } from '../app/js/items.js';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, 'app', 'img');
const CACHE = path.join(ROOT, 'scripts', '.fluent');
const SIZE = 192;
const QUALITY = 0.82;
const REPO = 'microsoft/fluentui-emoji';
const force = process.argv.includes('--force');
const exists = (p) => access(p).then(() => true, () => false);

await mkdir(OUT, { recursive: true });
await mkdir(CACHE, { recursive: true });

// Danh sách file trong repo (một lần), lưu cache.
const treeFile = path.join(CACHE, 'tree.json');
if (force || !(await exists(treeFile))) {
  console.log('Tải danh sách file của', REPO);
  const res = await fetch(`https://api.github.com/repos/${REPO}/git/trees/main?recursive=1`, { headers: { 'User-Agent': 'be-vui-hoc-build' } });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  await writeFile(treeFile, await res.text());
}
const tree = JSON.parse(await readFile(treeFile, 'utf8')).tree.map((x) => x.path);

/** Đường dẫn ảnh 3D của một thư mục Fluent (hình có màu da: lấy bản Default). */
function pngPath(folder) {
  const pre = `assets/${folder}/`;
  const png = (dir) => tree.find((p) => p.startsWith(`${pre}${dir}`) && p.endsWith('.png') && !p.slice(pre.length + dir.length).includes('/'));
  return png('3D/') ?? png('Default/3D/');
}

const browser = await chromium.launch();
const page = await browser.newPage();
let made = 0;
for (const it of ITEMS) {
  const target = path.join(OUT, `${it.id}.webp`);
  if (!force && (await exists(target))) continue;
  const src = pngPath(it.fluent);
  if (!src) throw new Error(`Không tìm thấy ảnh 3D cho "${it.fluent}" (${it.id})`);
  const cached = path.join(CACHE, `${it.id}.png`);
  if (force || !(await exists(cached))) {
    const url = `https://raw.githubusercontent.com/${REPO}/main/${src.split('/').map(encodeURIComponent).join('/')}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    await writeFile(cached, Buffer.from(await res.arrayBuffer()));
  }
  const b64 = (await readFile(cached)).toString('base64');
  const webp = await page.evaluate(async ({ b64, size, q }) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, size, size);
    return c.toDataURL('image/webp', q).split(',')[1];
  }, { b64, size: SIZE, q: QUALITY });
  await writeFile(target, Buffer.from(webp, 'base64'));
  made++;
  console.log(`  ${it.id}.webp`);
}
await browser.close();

const valid = new Set(ITEMS.map((x) => `${x.id}.webp`));
for (const f of await readdir(OUT)) if (!valid.has(f)) { await unlink(path.join(OUT, f)); console.log('  xoá', f); }
let total = 0;
for (const f of valid) total += (await readFile(path.join(OUT, f))).length;

// Ghi danh sách ảnh vào khối IMG-BEGIN / IMG-END của app/sw.js để chơi offline.
const swFile = path.join(ROOT, 'app', 'sw.js');
const sw = await readFile(swFile, 'utf8');
const block = [...valid].sort().map((f) => `  'img/${f}',\n`).join('');
await writeFile(swFile, sw.replace(/(  \/\/ IMG-BEGIN[^\n]*\n)[\s\S]*?(  \/\/ IMG-END)/, (_, a, b) => a + block + b));
console.log(`Xong: tạo mới ${made} ảnh, tổng ${valid.size} ảnh, ${(total / 1024 / 1024).toFixed(2)} MB`);

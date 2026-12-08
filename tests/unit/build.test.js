// Kiểm tra đóng gói: phiên bản, danh sách cache offline, đường dẫn tương đối, ảnh, file giọng đọc (SPEC mục 9, 11, 13).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, access, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LINES, audioFile } from '../../app/js/lines.js';
import { hashOf } from '../../scripts/sw-media.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const app = path.join(root, 'app');
const read = (p) => readFile(path.join(root, p), 'utf8');

async function walk(dir, base = dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(full, base));
    else out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}

// File trong app/ KHÔNG cần lưu offline.
const NOT_CACHED = (f) => f === 'fonts/OFL.txt' || f === 'sw.js';

async function swAssets() {
  const sw = await read('app/sw.js');
  const block = sw.slice(sw.indexOf('const ASSETS = ['), sw.indexOf('];', sw.indexOf('const ASSETS = [')));
  return [...block.matchAll(/^\s*'([^']+)',/gm)].map((m) => m[1].replace(/\?v=[0-9a-f]+$/, ''));
}

test('số phiên bản khớp nhau ở app.js, sw.js, package.json', async () => {
  const pkg = JSON.parse(await read('package.json')).version;
  const appV = (await read('app/js/app.js')).match(/APP_VERSION = '([^']+)'/)[1];
  const swV = (await read('app/sw.js')).match(/const VERSION = '([^']+)'/)[1];
  assert.equal(appV, pkg);
  assert.equal(swV, pkg);
});

test('sw.js cache đủ mọi file của app và không có file không tồn tại', async () => {
  const files = (await walk(app)).filter((f) => !NOT_CACHED(f));
  const assets = (await swAssets()).filter((a) => a !== './');
  assert.deepEqual([...new Set(assets)].sort(), files.sort());
});

test('hình + tiếng trong sw.js kèm mã băm KHỚP nội dung file (cập nhật chỉ tải file đã đổi — SPEC-v6 D.5)', async () => {
  const sw = await read('app/sw.js');
  const media = [...sw.matchAll(/^\s*'((?:img|audio)\/[^']+\.(?:webp|mp3))\?v=([0-9a-f]{8})',/gm)];
  assert.ok(media.length > 500, 'thiếu danh sách hình / tiếng');
  const stale = [];
  for (const [, f, h] of media) if (hashOf(await readFile(path.join(app, f))) !== h) stale.push(f);
  assert.deepEqual(stale, [], 'mã băm cũ — chạy node scripts/sw-media.mjs');
  assert.match(sw, /const MEDIA = `\$\{PREFIX\}media`/);
  assert.match(sw, /if \(!\(await media\.match\(a\)\)\) need\.push\(a\)/, 'chỉ tải file chưa có');
});

test('sw.js chỉ xoá cache có tiền tố be-vui-hoc- (không đụng app khác cùng tên miền)', async () => {
  const sw = await read('app/sw.js');
  assert.match(sw, /const PREFIX = 'be-vui-hoc-'/);
  assert.match(sw, /key\.startsWith\(PREFIX\) && key !== CACHE/);
});

test('mọi đường dẫn đều tương đối (chạy được dưới /be-vui-hoc/)', async () => {
  const files = ['app/index.html', 'app/manifest.webmanifest', 'app/sw.js', 'app/css/app.css',
    ...(await walk(path.join(app, 'js'))).map((f) => `app/js/${f}`)];
  for (const f of files) {
    const text = await read(f);
    assert.doesNotMatch(text, /(src|href)="\/(?!\/)/, `${f}: có đường dẫn tuyệt đối`);
    assert.doesNotMatch(text, /url\(\/(?!\/)/, `${f}: CSS có url tuyệt đối`);
    assert.doesNotMatch(text, /['"`]\/(js|css|audio|img|icons|fonts)\//, `${f}: có đường dẫn bắt đầu bằng /`);
  }
});

test('không tải gì từ mạng ngoài khi chơi (không CDN, không font Google, không tracking)', async () => {
  for (const f of ['app/index.html', 'app/css/app.css', ...(await walk(path.join(app, 'js'))).map((x) => `app/js/${x}`)]) {
    assert.doesNotMatch(await read(f), /https?:\/\/(?!www\.w3\.org)/, f);
  }
});

test('ảnh WebP nhỏ gọn: mỗi ảnh < 20 KB, tổng < 3 MB', async () => {
  let total = 0;
  for (const f of await readdir(path.join(app, 'img'))) {
    const s = (await stat(path.join(app, 'img', f))).size;
    assert.ok(s < 20 * 1024, `${f}: ${s} byte`);
    total += s;
  }
  assert.ok(total < 3 * 1024 * 1024);
});

test('giọng đọc: mọi câu thoại có MP3, file đúng tên theo mã câu', async () => {
  const manifest = JSON.parse(await read('app/audio/manifest.json'));
  for (const [id, file] of Object.entries(manifest)) {
    assert.ok(LINES[id], `manifest có mã lạ: ${id}`);
    assert.equal(`audio/${file}`, audioFile(id));
    await access(path.join(app, 'audio', file));
  }
  const missing = Object.keys(LINES).filter((id) => !manifest[id]);
  assert.deepEqual(missing, [], 'thiếu MP3 — chạy python scripts/gen-audio.py --engine edge');
});

test('không gọi .forEach trên $(…) (một phần tử) — phải là $$(…) (danh sách)', async () => {
  for (const f of (await walk(path.join(app, 'js'))).map((x) => `app/js/${x}`)) {
    assert.doesNotMatch(await read(f), /(^|[^$])\$\('[^']*'(, [a-z]+)?\)\.forEach/m, f);
  }
});

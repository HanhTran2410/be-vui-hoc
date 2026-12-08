// T6 Hình khối nâng cao (SPEC-v6 mục A, E.1): 12 hình vẽ đúng, màu không là gợi ý, cặp dễ nhầm, tranh ghép đếm hình.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T6 from '../../app/js/games/t6.js';
import { LINES } from '../../app/js/lines.js';
import { LINES_EN, composeEn } from '../../app/js/lines.en.js';
import { item } from '../../app/js/items.js';
import { GAMES } from '../../app/js/games/index.js';

const SEEDS = 400;
const all = (level) => Array.from({ length: SEEDS }, (_, s) => T6.generate({ level, seed: s * 7919 + 3, count: 5 })).flat();
const pts = (d) => [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const dist = ([a, b], [c, d]) => Math.hypot(a - c, b - d);
const pathOf = (s) => T6.SHAPE_PATHS[s].match(/d="([^"]+)"/)[1];

test('đủ 12 hình; mỗi hình có tên đọc (Việt + Anh, có số nhiều) và câu mô tả gợi ý', () => {
  assert.equal(T6.SHAPES.length, 12);
  for (const s of T6.SHAPES) {
    assert.ok(T6.SHAPE_PATHS[s], s);
    assert.ok(LINES[`shape.${s}`] && LINES[`t6.desc.${s}`], s);
    assert.ok(LINES_EN[`shape.${s}`] && LINES_EN[`shape.${s}.pl`] && LINES_EN[`t6.desc.${s}`], s);
  }
});

test('hình thoi: 4 cạnh bằng nhau, 2 đường chéo KHÁC nhau (không phải hình vuông xoay)', () => {
  const [top, right, bottom, left] = pts(pathOf('rhombus'));
  const sides = [dist(top, right), dist(right, bottom), dist(bottom, left), dist(left, top)];
  for (const x of sides) assert.ok(Math.abs(x - sides[0]) < 0.5);
  const v = dist(top, bottom), h = dist(left, right);
  assert.ok(v / h > 1.4 && v / h < 1.8, `tỉ lệ đường chéo ${v / h}`);
});

test('hình thang: hai đáy song song, đáy dưới dài hơn rõ, cân (không phải hình bình hành)', () => {
  const [tl, tr, br, bl] = pts(pathOf('trapezoid'));
  assert.equal(tl[1], tr[1]);
  assert.equal(bl[1], br[1]);
  const top = tr[0] - tl[0], bottom = br[0] - bl[0];
  assert.ok(bottom / top > 1.5, 'đáy dưới phải dài hơn rõ');
  assert.ok(Math.abs(dist(tl, bl) - dist(tr, br)) < 0.5, 'hai cạnh bên bằng nhau');
});

test('ngũ giác, lục giác: đều cạnh (dễ đếm 5 / 6 cạnh)', () => {
  for (const [s, n] of [['pentagon', 5], ['hexagon', 6]]) {
    const p = pts(pathOf(s));
    assert.equal(p.length, n);
    const sides = p.map((q, k) => dist(q, p[(k + 1) % n]));
    for (const x of sides) assert.ok(Math.abs(x - sides[0]) / sides[0] < 0.02, `${s}: cạnh ${x} ≠ ${sides[0]}`);
  }
});

test('màu không là gợi ý: b1 màu cố định; b2–b3 không trùng màu; b4–b5 mọi hình cùng màu', () => {
  for (const level of [1, 2, 4, 5]) {
    for (const q of all(level).filter((x) => x.mode === 'shape')) {
      const colors = q.opts.map((o) => o.color);
      if (level === 2) assert.equal(new Set(colors).size, colors.length);
      if (level >= 4) assert.equal(new Set(colors).size, 1);
    }
  }
  const b1 = all(1);
  const colorOf = {};
  for (const q of b1) for (const o of q.opts) { colorOf[o.shape] ??= o.color; assert.equal(o.color, colorOf[o.shape]); }
});

test('b5: hình mới có mặt; luôn có ĐÚNG MỘT cặp dễ nhầm và hình cần tìm nằm trong cặp đó; chỉ tam giác được xoay', () => {
  const seen = new Set();
  for (const q of all(5)) {
    if (q.mode === 'item') { for (const o of q.opts) assert.ok(T6.SHAPE_ITEMS[o.shape].includes(o.item)); continue; }
    q.opts.forEach((o) => seen.add(o.shape));
    const s = q.opts.map((o) => o.shape);
    const pairs = [];
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) if (T6.confusable(s[i], s[j])) pairs.push([s[i], s[j]]);
    assert.equal(pairs.length, 1, `cặp dễ nhầm: ${JSON.stringify(pairs)}`);
    assert.ok(pairs[0].includes(q.target));
    assert.equal(q.opts.filter((o) => o.shape === q.target).length, 1);
    for (const o of q.opts) if (o.rot) assert.equal(o.shape, 'triangle');
  }
  for (const s of ['trapezoid', 'rhombus', 'pentagon', 'hexagon', 'semicircle']) assert.ok(seen.has(s), s);
});

test('tranh ghép: hình nằm trong khung, KHÔNG chồng nhau (khe ≥ 3), số hình đếm từ dữ liệu khớp hình vẽ', () => {
  for (const [name, shapes] of Object.entries(T6.SCENES)) {
    for (const p of shapes) {
      assert.ok(T6.SHAPES.includes(p.s), `${name}: hình lạ ${p.s}`);
      assert.ok(p.x >= 0 && p.y >= 0 && p.x + p.w <= 240 && p.y + p.h <= 180, `${name}: ${p.s} ra ngoài khung`);
    }
    for (let i = 0; i < shapes.length; i++) {
      for (let j = i + 1; j < shapes.length; j++) {
        const a = shapes[i], b = shapes[j];
        const apart = a.x + a.w + 3 <= b.x || b.x + b.w + 3 <= a.x || a.y + a.h + 3 <= b.y || b.y + b.h + 3 <= a.y;
        assert.ok(apart, `${name}: ${a.s} chồng / sát ${b.s}`);
      }
    }
    const svg = T6.sceneSvg(name, '#ff6b6b');
    for (const s of new Set(shapes.map((x) => x.s))) assert.equal(svg.split(`data-shape="${s}"`).length - 1, T6.countIn(name, s));
  }
});

test('tranh ghép: hình nhìn ra ĐÚNG loại — vuông / tròn có hộp vuông; chữ nhật / bầu dục dài rõ; nửa tròn 2 : 1; thoi đứng cao', () => {
  for (const [name, shapes] of Object.entries(T6.SCENES)) {
    for (const p of shapes) {
      const r = Math.max(p.w, p.h) / Math.min(p.w, p.h);
      const at = `${name}: ${p.s} ${p.w}×${p.h}`;
      if (p.s === 'square' || p.s === 'circle') assert.equal(p.w, p.h, at);
      if (p.s === 'rect' || p.s === 'oval') assert.ok(r >= 1.4, `${at} — trông gần như vuông / tròn`);
      if (p.s === 'semicircle') assert.ok(Math.abs(p.w / p.h - 2) < 0.15, at);
      if (p.s === 'rhombus') assert.ok(p.h / p.w >= 1.4 && p.h / p.w <= 1.8, at);
      if (p.s === 'star' || p.s === 'pentagon') assert.ok(r <= 1.15, at);
      if (p.s === 'hexagon') assert.ok(p.w / p.h >= 1.05 && p.w / p.h <= 1.25, at);
    }
  }
});

test('b6 đếm 1–3 (3 số 1, 2, 3); b7 đếm 1–5 (4 số, có đáp án); đáp án = số hình trong tranh', () => {
  const answers = { 6: new Set(), 7: new Set() };
  for (const level of [6, 7]) {
    for (const q of all(level)) {
      assert.equal(q.mode, 'count');
      assert.equal(q.answer, T6.countIn(q.scene, q.target));
      assert.ok(q.nums.includes(q.answer));
      assert.equal(new Set(q.nums).size, q.nums.length);
      if (level === 6) { assert.deepEqual(q.nums, [1, 2, 3]); assert.ok(q.answer <= 3); }
      else { assert.equal(q.nums.length, 4); assert.ok(q.nums.every((n) => n >= 1 && n <= 5)); }
      assert.ok(T6.check(q, q.answer));
      answers[level].add(q.answer);
    }
  }
  assert.deepEqual([...answers[6]].sort(), [1, 2, 3]);
  assert.ok(answers[7].has(4) && answers[7].has(5), 'b7 phải có câu đếm 4, 5');
});

test('mọi câu hỏi T6 (7 bậc) có câu đọc tiếng Việt và ghép được sang tiếng Anh; đồ vật dạng hình có hình', () => {
  for (let level = 1; level <= 7; level++) {
    for (const q of all(level).slice(0, 300)) {
      for (const id of T6.ask(q).ids) assert.ok(LINES[id], id);
      for (const id of composeEn(T6.ask(q).ids)) assert.ok(LINES_EN[id], id);
    }
  }
  for (const id of Object.values(T6.SHAPE_ITEMS).flat()) assert.ok(item(id), id);
  const g = GAMES.find((x) => x.id === 'T6');
  assert.equal(g.levels, 7);
  assert.deepEqual(g.ages, { 3: [1, 2], 4: [1, 4], 5: [2, 7] });
});

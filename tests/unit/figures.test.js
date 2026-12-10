// O4 Đếm hình ẩn (SPEC-timo E): thuật toán đếm khớp bảng E.2; dữ liệu hình hợp lệ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIGURES, FIGURE_LEVELS, POLYGONS, CUBE_STACKS, cubeCount, countFigures, connected, missingIntersections, figureSvg, polygonSvg, cubesSvg } from '../../app/js/figures.js';

// Bảng E.2 (số đếm tay, bố mẹ đã duyệt hướng). Thuật toán phải ra đúng các số này.
const E2 = { F1: 3, F2: 6, F3: 3, F4: 6, F5: 2, F6: 8, F7: 1 };

test('countFigures khớp bảng E.2 cho từng hình', () => {
  for (const [id, n] of Object.entries(E2)) assert.equal(countFigures(FIGURES[id]).length, n, id);
});

test('đếm đúng cả loại hình không hỏi (kiểm thuật toán): F3/F4 không có tam giác; F5 có 1 chữ nhật; F6 có 1 chữ nhật', () => {
  assert.equal(countFigures(FIGURES.F3, 'tri').length, 0);
  assert.equal(countFigures(FIGURES.F4, 'tri').length, 0);
  assert.equal(countFigures(FIGURES.F5, 'rect').length, 1);
  assert.equal(countFigures(FIGURES.F6, 'rect').length, 1);
});

test('hình nhỏ đứng trước hình to; F1 có 2 tam giác nhỏ + 1 to; F6 có 4 nhỏ + 4 to', () => {
  const f1 = countFigures(FIGURES.F1);
  assert.deepEqual(f1.map((f) => f.small), [true, true, false]);
  const f6 = countFigures(FIGURES.F6);
  assert.equal(f6.filter((f) => f.small).length, 4);
  for (let i = 1; i < f6.length; i++) assert.ok(f6[i].area >= f6[i - 1].area);
});

test('dữ liệu hình hợp lệ: mọi giao điểm đều có tên; đoạn chỉ nối điểm có thật; bậc chữ nhật không có hình vuông', () => {
  for (const [id, fig] of Object.entries(FIGURES)) {
    assert.deepEqual(missingIntersections(fig), [], id);
    for (const [u, v] of fig.segments) assert.ok(fig.points[u] && fig.points[v], `${id} ${u}${v}`);
    if (fig.ask === 'rect') {
      for (const f of countFigures(fig)) {
        const [a, c, b] = f.pts.map((n) => fig.points[n]);
        assert.notEqual(Math.abs(c[0] - a[0]), Math.abs(b[1] - c[1]), `${id}: ${f.pts.join('')} là hình vuông`);
      }
    }
  }
});

test('connected: nối được qua nhiều đoạn thẳng hàng; không nối khi có khe hở', () => {
  const fig = { points: { A: [0, 0], B: [50, 0], C: [100, 0], D: [100, 50] }, segments: [['A', 'B'], ['B', 'C']] };
  assert.ok(connected(fig, 'A', 'C'));
  assert.ok(!connected(fig, 'A', 'D'));
  const gap = { points: { A: [0, 0], B: [40, 0], C: [60, 0], D: [100, 0] }, segments: [['A', 'B'], ['C', 'D']] };
  assert.ok(!connected(gap, 'A', 'D'));
});

test('bậc 2 đáp án 1–3, bậc 3 đáp án 6–8 (SPEC E.3)', () => {
  for (const id of FIGURE_LEVELS[2]) { const n = countFigures(FIGURES[id]).length; assert.ok(n >= 1 && n <= 3, id); }
  for (const id of FIGURE_LEVELS[3]) { const n = countFigures(FIGURES[id]).length; assert.ok(n >= 6 && n <= 8, id); }
});

const segX = (a, b, c, d) => { // hai đoạn ab, cd cắt nhau ở phần trong
  const cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  return cr(a, b, c) * cr(a, b, d) < 0 && cr(c, d, a) * cr(c, d, b) < 0;
};
test('đa giác bậc 4: 4–8 cạnh, không tự cắt, không có 3 đỉnh liền nhau thẳng hàng', () => {
  for (const [id, poly] of Object.entries(POLYGONS)) {
    const n = poly.length;
    assert.ok(n >= 4 && n <= 8, id);
    for (let i = 0; i < n; i++) {
      const [a, b, c] = [poly[i], poly[(i + 1) % n], poly[(i + 2) % n]];
      assert.ok(Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) > 1, `${id} đỉnh ${i + 1} thẳng hàng`);
      for (let j = i + 2; j < n; j++) {
        if ((j + 1) % n === i) continue;
        assert.ok(!segX(poly[i], poly[(i + 1) % n], poly[j], poly[(j + 1) % n]), `${id} cạnh ${i + 1} cắt cạnh ${j + 1}`);
      }
    }
  }
  const counts = new Set(Object.values(POLYGONS).map((p) => p.length));
  for (let n = 4; n <= 8; n++) assert.ok(counts.has(n), `thiếu đa giác ${n} cạnh`);
});

test('khối lập phương bậc 5: 3–6 khối, cột cao 1–3, không trùng cách xếp', () => {
  const keys = new Set();
  for (const s of CUBE_STACKS) {
    assert.ok(cubeCount(s) >= 3 && cubeCount(s) <= 6, String(s));
    assert.ok(s.every((h) => h >= 1 && h <= 3), String(s));
    keys.add(s.join());
  }
  assert.equal(keys.size, CUBE_STACKS.length);
  for (let n = 3; n <= 6; n++) assert.ok(CUBE_STACKS.some((s) => cubeCount(s) === n), `thiếu ${n} khối`);
});

test('vẽ chỉ từ dữ liệu: số đường = số đoạn, số cạnh = số đỉnh, số khối = tổng cột', () => {
  for (const fig of Object.values(FIGURES)) assert.equal((figureSvg(fig).match(/<line /g) ?? []).length, fig.segments.length);
  for (const poly of Object.values(POLYGONS)) assert.equal((polygonSvg(poly).match(/class="edge"/g) ?? []).length, poly.length);
  for (const s of CUBE_STACKS) assert.equal((cubesSvg(s).match(/class="cube"/g) ?? []).length, cubeCount(s));
});

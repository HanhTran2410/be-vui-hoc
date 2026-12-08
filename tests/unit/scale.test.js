// T8 Nặng – nhẹ: cái cân (SPEC-v6 mục B, E.2).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T8 from '../../app/js/games/t8.js';
import { item } from '../../app/js/items.js';
import { LINES } from '../../app/js/lines.js';
import { LINES_EN, composeEn } from '../../app/js/lines.en.js';
import { GAMES } from '../../app/js/games/index.js';

const SEEDS = 400;
const all = (level) => Array.from({ length: SEEDS }, (_, s) => T8.generate({ level, seed: s * 7919 + 11, count: 5 })).flat();

test('bảng nặng – nhẹ (bố mẹ duyệt): mức 1–5, đồ vật có hình; khối gỗ 1–6 chỉ cho đồ nhỏ trong nhà', () => {
  for (const [id, w] of Object.entries(T8.WEIGHT)) { assert.ok(item(id), id); assert.ok(Number.isInteger(w) && w >= 1 && w <= 5, id); }
  for (const [id, n] of Object.entries(T8.BLOCKS)) { assert.ok(item(id), id); assert.ok(n >= 1 && n <= 6, id); }
  assert.equal(T8.WEIGHT.elephant, 5);
  assert.equal(T8.WEIGHT.balloon, 1);
  assert.equal(T8.WEIGHT.rock, 4);
  for (const big of ['elephant', 'hippo', 'car', 'cow', 'horse']) assert.ok(!(big in T8.BLOCKS), `${big} không dùng ở bậc khối`);
});

test('cân nghiêng ĐÚNG phía nặng hơn (chỉ theo dữ liệu); câu so sánh luôn chênh ≥ 2 mức (b1 ≥ 3)', () => {
  for (const level of [1, 3]) {
    for (const q of all(level)) {
      const diff = Math.abs(T8.WEIGHT[q.left] - T8.WEIGHT[q.right]);
      assert.ok(diff >= (level === 1 ? 3 : 2), `${q.left} – ${q.right}`);
      const heavy = T8.WEIGHT[q.left] > T8.WEIGHT[q.right] ? 'L' : 'R';
      assert.equal(T8.tiltOf(q), heavy);
      assert.equal(q.answer, heavy);
      assert.ok(T8.check(q, heavy));
      assert.ok(!T8.check(q, heavy === 'L' ? 'R' : 'L'));
    }
  }
  assert.equal(T8.tiltOf({ kind: 'compare', left: 'apple', right: 'book' }), '0', 'nặng bằng nhau thì nằm ngang');
});

test('b1, b2: hai đồ hiện CÙNG CỠ trên cân (hình không tiết lộ đáp án); trái / phải ngẫu nhiên', () => {
  const sides = new Set();
  for (const q of all(1).slice(0, 200)) {
    const sizes = [...T8.scaleSvg(q).matchAll(/<image [^>]*width="(\d+)"/g)].map((m) => m[1]);
    assert.equal(new Set(sizes).size, 1, `cỡ khác nhau: ${sizes}`);
    sides.add(q.answer);
  }
  assert.deepEqual([...sides].sort(), ['L', 'R']);
});

test('b2 đọc cân: 2 hộp giống hệt, chỉ khác màu (màu ngẫu nhiên, không gắn với nặng / nhẹ); có cả "nặng hơn" và "nhẹ hơn"', () => {
  const asks = new Set(), heavyColor = new Map();
  for (const q of all(2)) {
    assert.equal(q.kind, 'read');
    assert.notEqual(q.colors[0], q.colors[1]);
    assert.equal(T8.tiltOf(q), q.heavy);
    assert.equal(q.answer, q.ask === 'heavier' ? q.heavy : (q.heavy === 'L' ? 'R' : 'L'));
    asks.add(q.ask);
    const c = q.colors[q.heavy === 'L' ? 0 : 1];
    heavyColor.set(c, (heavyColor.get(c) ?? 0) + 1);
    const svg = T8.scaleSvg(q);
    assert.equal(svg.split('class="gift-box"').length - 1, 2);
  }
  assert.deepEqual([...asks].sort(), ['heavier', 'lighter']);
  assert.ok(heavyColor.size >= 5, 'màu hộp nặng phải đủ ngẫu nhiên');
});

test('b3: luôn có cặp "to mà nhẹ" — đồ to vẽ to hơn mà vẫn nhẹ hơn; Cú chốt "… to nhưng nhẹ lắm!"', () => {
  for (const q of all(3)) {
    assert.ok(T8.BIG_LIGHT.includes(q.big));
    const other = q.big === q.left ? q.right : q.left;
    assert.ok(T8.WEIGHT[other] - T8.WEIGHT[q.big] >= 2);
    const sizes = Object.fromEntries([...T8.scaleSvg(q).matchAll(/href="img\/([a-z-]+)\.webp"[^>]*width="(\d+)"/g)].map((m) => [m[1], Number(m[2])]));
    assert.ok(sizes[q.big] > sizes[other], 'đồ nhẹ phải vẽ TO hơn');
  }
});

test('b4 cân bằng khối: số khối = BLOCKS của đồ vật, cân thăng bằng; 3 lựa chọn liền nhau có đáp án', () => {
  for (const q of all(4)) {
    assert.equal(q.answer, T8.BLOCKS[q.item]);
    assert.equal(T8.tiltOf(q), '0');
    assert.equal(T8.scaleSvg(q).split('class="block"').length - 1, q.answer);
    assert.ok(q.nums.includes(q.answer));
    assert.deepEqual(q.nums, [q.nums[0], q.nums[0] + 1, q.nums[0] + 2]);
    assert.ok(q.nums.every((n) => n >= 1 && n <= 6));
  }
});

test('mọi câu hỏi có câu đọc tiếng Việt và ghép được sang tiếng Anh; trò ở tab Toán, tuổi đúng spec', () => {
  for (const level of [1, 2, 3, 4]) {
    for (const q of all(level).slice(0, 200)) {
      for (const id of T8.ask(q).ids) assert.ok(LINES[id], id);
      for (const id of composeEn(T8.ask(q).ids)) assert.ok(LINES_EN[id], id);
    }
  }
  for (const id of ['t8.hint2', 't8.down', 't8.downHeavy', 't8.butLight']) { assert.ok(LINES[id]); assert.ok(LINES_EN[id]); }
  const g = GAMES.find((x) => x.id === 'T8');
  assert.equal(g.tab, 'math');
  assert.deepEqual(g.ages, { 3: [1, 2], 4: [1, 3], 5: [1, 4] });
});

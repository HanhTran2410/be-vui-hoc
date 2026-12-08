// V-4: T5 To – nhỏ, T6 Hình khối, T7 Thêm – bớt, L6 Sắp thứ tự, L7 Nhớ hình (SPEC 4.1, 4.2, 13).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T5 from '../../app/js/games/t5.js';
import * as T6 from '../../app/js/games/t6.js';
import * as T7 from '../../app/js/games/t7.js';
import * as L6 from '../../app/js/games/l6.js';
import * as L7 from '../../app/js/games/l7.js';
import { item, lookAlike } from '../../app/js/items.js';
import { LINES } from '../../app/js/lines.js';

const SEEDS = 800;
const rounds = (mod, level) => Array.from({ length: SEEDS }, (_, s) => mod.generate({ level, seed: s * 7919 + 9, count: 5 }));
const all = (mod, level) => rounds(mod, level).flat();
const askOk = (mod, q) => { for (const id of mod.ask(q).ids) assert.ok(LINES[id], `câu thoại thiếu: ${id}`); };

test('mọi câu thoại có chữ để đọc (máy đọc không đọc được câu chỉ có dấu câu)', () => {
  for (const [id, text] of Object.entries(LINES)) assert.match(text, /[\p{L}\p{N}]/u, id);
});

test('T5: kích thước các lựa chọn khác nhau; đáp án đúng là to / nhỏ / cao / thấp / dài / ngắn nhất; đúng kiểu theo bậc', () => {
  for (const level of [1, 2, 3, 4]) {
    const L = T5.LEVELS[level];
    for (const q of all(T5, level)) {
      assert.ok(L.kinds.includes(q.kind));
      assert.equal(new Set(q.rank).size, q.rank.length, 'kích thước trùng');
      if (level === 1) assert.equal(q.rank.length, 2);
      if (q.kind === 'order') { assert.ok(T5.check(q, 'complete')); continue; }
      const wantMax = ['bigger', 'biggest', 'tallest', 'longest'].includes(q.ask);
      assert.equal(q.rank[q.answer], wantMax ? Math.max(...q.rank) : Math.min(...q.rank));
      assert.equal(q.rank.filter((_, k) => T5.check(q, k)).length, 1);
      assert.ok(item(q.item));
      askOk(T5, q);
    }
  }
});

test('T6: hình cần tìm có đúng một lựa chọn; đồ vật đúng dạng hình; hình theo bậc', () => {
  for (const level of [1, 2, 3, 4]) {
    const L = T6.LEVELS[level];
    for (const q of all(T6, level)) {
      assert.equal(q.opts.length, L.n);
      assert.equal(q.opts.filter((o) => o.shape === q.target).length, 1);
      assert.ok(q.opts.every((o) => L.shapes.includes(o.shape)));
      assert.equal(new Set(q.opts.map((o) => o.shape)).size, q.opts.length);
      if (q.mode === 'item') for (const o of q.opts) assert.ok(T6.SHAPE_ITEMS[o.shape].includes(o.item));
      assert.equal(q.opts.filter((_, k) => T6.check(q, k)).length, 1);
      askOk(T6, q);
    }
  }
  assert.ok(Object.values(T6.SHAPE_ITEMS).flat().every((id) => item(id)));
});

test('T7: phép tính đúng, trong phạm vi; bớt thì còn ít nhất 1; đáp án có trong 3 lựa chọn; bậc 1 chỉ thêm, bậc 2 chỉ bớt', () => {
  for (const level of [1, 2, 3]) {
    const L = T7.LEVELS[level];
    for (const q of all(T7, level)) {
      assert.ok(L.ops.includes(q.op));
      assert.equal(q.answer, q.op === '+' ? q.a + q.b : q.a - q.b);
      assert.ok(q.b >= 1 && q.b <= 3);
      assert.ok(q.answer >= 1 && q.answer <= L.max && q.a <= L.max);
      assert.equal(q.choices.length, 3);
      assert.equal(new Set(q.choices).size, 3);
      assert.equal(q.choices.filter((c) => T7.check(q, c)).length, 1);
      assert.ok(T7.ACTORS.some((x) => x.id === q.item && x.move === q.move));
      askOk(T7, q);
    }
  }
});

test('L6: một lượt chỉ một loại (kích thước hoặc câu chuyện); thứ tự đúng theo câu chuyện; không bày sẵn đúng thứ tự', () => {
  for (const level of [1, 2, 3]) {
    const L = L6.LEVELS[level];
    for (const qs of rounds(L6, level)) {
      assert.equal(new Set(qs.map((q) => q.kind)).size, 1, 'không trộn loại trong một lượt');
      for (const q of qs) {
        assert.equal(q.kind, L.kind);
        assert.equal(q.seq.length, L.n);
        assert.deepEqual([...q.order].sort(), q.seq.map((_, k) => k));
        if (q.kind === 'size') { for (let k = 1; k < q.seq.length; k++) assert.ok(q.seq[k].scale > q.seq[k - 1].scale); }
        else {
          const full = L6.STORIES[q.story];
          const idx = q.seq.map((s) => full.indexOf(s.item));
          assert.ok(idx.every((v, k) => v >= 0 && (k === 0 || v > idx[k - 1])), `${q.story}: sai thứ tự`);
          assert.ok(!q.order.every((v, k) => v === k));
        }
        for (const s of q.seq) assert.ok(item(s.item));
        askOk(L6, q);
      }
    }
  }
});

test('L7: mỗi hình đúng 2 thẻ; số cặp theo bậc; không có hai hình gần giống', () => {
  for (const level of [1, 2, 3, 4]) {
    const L = L7.LEVELS[level];
    for (const q of all(L7, level)) {
      assert.equal(q.cards.length, L.pairs * 2);
      const ids = [...new Set(q.cards)];
      assert.equal(ids.length, L.pairs);
      for (const id of ids) assert.equal(q.cards.filter((c) => c === id).length, 2);
      for (const a of ids) for (const b of ids) if (a !== b) assert.ok(!lookAlike(a, b));
      assert.equal(q.preview > 0, level <= 2);
    }
  }
});

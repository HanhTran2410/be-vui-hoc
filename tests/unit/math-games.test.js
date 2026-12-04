// Toán T1–T4: bộ sinh câu + luật bậc (SPEC 2.2, 4.1, 8, 13 — nhóm "Sinh câu", "Độ khó", "Hạt giống", "Bậc").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T1 from '../../app/js/games/t1.js';
import * as T2 from '../../app/js/games/t2.js';
import * as T3 from '../../app/js/games/t3.js';
import * as T4 from '../../app/js/games/t4.js';
import { item } from '../../app/js/items.js';
import { LINES } from '../../app/js/lines.js';
import { nextLevel, startLevel } from '../../app/js/round.js';
import { gameById } from '../../app/js/games/index.js';

const SEEDS = 1000;
const all = (mod, level) => Array.from({ length: SEEDS }, (_, s) => mod.generate({ level, seed: s * 7919 + 1, count: 5 })).flat();
const askOk = (mod, q) => { for (const id of mod.ask(q).ids) assert.ok(LINES[id], `câu thoại thiếu: ${id}`); };

/** Câu có lựa chọn: đáp án có trong lựa chọn, đúng MỘT lựa chọn qua check, lựa chọn không trùng. */
function choiceChecks(mod, q) {
  assert.equal(new Set(q.choices).size, q.choices.length, 'lựa chọn trùng');
  assert.equal(q.choices.filter((c) => mod.check(q, c)).length, 1, 'phải có đúng một đáp án');
  assert.ok(q.choices.includes(q.answer));
}

test('T1 Đếm: mỗi bậc × 1.000 hạt giống — số trong phạm vi, đủ nút, một đáp án, đồ vật có thật', () => {
  for (const level of [1, 2, 3, 4]) {
    const L = T1.LEVELS[level];
    const qs = all(T1, level);
    for (const q of qs) {
      assert.ok(q.n >= L.lo && q.n <= L.hi, `b${level}: ${q.n}`);
      assert.equal(q.choices.length, L.choices);
      for (const c of q.choices) assert.ok(c >= 1 && c <= L.hi);
      choiceChecks(T1, q);
      assert.ok(item(q.item));
      assert.equal(q.frames, level === 4);
      askOk(T1, q);
    }
  }
});

test('T1: bậc 1 (bé 3 tuổi mới chơi) chỉ đếm 1–3 với 2 nút', () => {
  for (const q of all(T1, 1)) { assert.ok(q.n <= 3); assert.equal(q.choices.length, 2); }
});

test('T2 Lấy cho đủ: số trong phạm vi, khay luôn nhiều hơn số cần lấy, bậc 4 chỉ hiện chữ số', () => {
  for (const level of [1, 2, 3, 4]) {
    const L = T2.LEVELS[level];
    for (const q of all(T2, level)) {
      assert.ok(q.n >= L.lo && q.n <= L.hi);
      assert.ok(q.tray > q.n);
      assert.equal(q.numeral, level === 4);
      assert.ok(T2.check(q, q.n) && !T2.check(q, q.n + 1) && !T2.check(q, q.n - 1));
      askOk(T2, q);
    }
  }
});

test('T3 Nhiều – ít: cùng loại đồ hai bên; chênh lệch đúng bậc; "bằng nhau" chỉ ở bậc 4; đáp án đúng', () => {
  for (const level of [1, 2, 3, 4]) {
    const L = T3.LEVELS[level];
    let same = 0;
    const qs = all(T3, level);
    for (const q of qs) {
      assert.ok(q.a >= 1 && q.b >= 1 && q.a <= L.max && q.b <= L.max);
      if (q.answer === 'same') { same++; assert.equal(q.a, q.b); assert.equal(level, 4); }
      else {
        assert.ok(Math.abs(q.a - q.b) >= L.minDiff);
        const more = q.a > q.b ? 'A' : 'B';
        assert.equal(q.answer, q.ask === 'more' ? more : more === 'A' ? 'B' : 'A');
      }
      assert.ok(L.asks.includes(q.ask));
      assert.equal(q.layout, L.layout);
      assert.equal(q.spotsA.length, q.a); assert.equal(q.spotsB.length, q.b);
      assert.equal(new Set(q.spotsA).size, q.a);
      // Chỉ đúng một trong A / B / = được chấp nhận
      assert.equal(['A', 'B', 'same'].filter((x) => T3.check(q, x)).length, 1);
      askOk(T3, q);
    }
    if (level === 1) for (const q of qs) assert.deepEqual([q.a, q.b].sort(), [1, 3]);
    if (level === 4) assert.ok(same / qs.length > 0.2 && same / qs.length < 0.45, `tỉ lệ bằng nhau ${same / qs.length}`);
    if (level < 4) assert.equal(same, 0);
  }
});

test('T4 Chữ số: số trong phạm vi; kiểu (b) nhóm ≤ 10; một đáp án; bậc 1–2 chỉ kiểu (a)', () => {
  for (const level of [1, 2, 3, 4]) {
    const L = T4.LEVELS[level];
    for (const q of all(T4, level)) {
      assert.ok(L.kinds.includes(q.kind));
      assert.equal(q.choices.length, L.choices);
      if (q.kind === 'group') { for (const c of q.choices) assert.ok(c >= 1 && c <= 10); assert.ok(item(q.item)); }
      else for (const c of q.choices) assert.ok(c >= L.lo && c <= L.hi);
      choiceChecks(T4, q);
      askOk(T4, q);
    }
  }
});

test('hạt giống: cùng hạt giống → cùng bộ câu; khác hạt giống → khác', () => {
  for (const mod of [T1, T2, T3, T4]) {
    assert.deepEqual(mod.generate({ level: 2, seed: 42, count: 5 }), mod.generate({ level: 2, seed: 42, count: 5 }));
    assert.notDeepEqual(mod.generate({ level: 2, seed: 42, count: 5 }), mod.generate({ level: 2, seed: 43, count: 5 }));
  }
});

test('một lượt 5 câu không trùng nhau; đáp án không lặp 3 lần liền', () => {
  for (const mod of [T1, T2, T4]) {
    for (let s = 0; s < 300; s++) {
      const qs = mod.generate({ level: 3, seed: s, count: 5 });
      assert.equal(qs.length, 5);
      for (let k = 2; k < 5; k++) assert.ok(!(qs[k].answer === qs[k - 1].answer && qs[k].answer === qs[k - 2].answer));
    }
  }
});

test('vị trí đáp án đúng trong các nút xáo đều (không vị trí nào > 40% khi có ≥ 3 nút)', () => {
  for (const [mod, level] of [[T1, 2], [T1, 4], [T4, 2], [T4, 4]]) {
    const qs = all(mod, level).filter((q) => q.choices);
    const pos = {};
    for (const q of qs) pos[q.choices.indexOf(q.answer)] = (pos[q.choices.indexOf(q.answer)] ?? 0) + 1;
    for (const c of Object.values(pos)) assert.ok(c / qs.length < 0.4, JSON.stringify(pos));
  }
});

test('bậc (SPEC 2.2): 2 lượt liền ≥ 4/5 → lên; ≤ 2/5 → xuống; không vượt khoảng của tuổi', () => {
  assert.deepEqual(nextLevel({ level: 2, recent: [] }, 5, [1, 3]), { level: 2, recent: [5] });
  assert.deepEqual(nextLevel({ level: 2, recent: [4] }, 5, [1, 3]), { level: 3, recent: [] });
  assert.deepEqual(nextLevel({ level: 3, recent: [5] }, 5, [1, 3]), { level: 3, recent: [5, 5] }); // đã cao nhất
  assert.deepEqual(nextLevel({ level: 2, recent: [5] }, 2, [1, 3]), { level: 1, recent: [] });
  assert.deepEqual(nextLevel({ level: 1, recent: [] }, 0, [1, 3]), { level: 1, recent: [0] }); // đã thấp nhất
  assert.deepEqual(nextLevel({ level: 2, recent: [3] }, 4, [1, 3]), { level: 2, recent: [3, 4] });
  assert.equal(startLevel(1, [2, 3]), 2); // đổi sang tuổi lớn hơn → bậc đầu của tuổi đó
  assert.equal(startLevel(4, [1, 2]), 2); // đổi sang tuổi nhỏ hơn → không vượt bậc cao nhất
  assert.equal(startLevel(0, [3, 4]), 3);
  assert.deepEqual(gameById('T1').ages[3], [1, 2]);
});

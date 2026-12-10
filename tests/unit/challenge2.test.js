// 🏅 Thử thách — mốc O-2 (SPEC-timo D, E): O3 Số nào đây?, O4 Đếm hình ẩn.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as O3 from '../../app/js/games/o3.js';
import * as O4 from '../../app/js/games/o4.js';
import { gameById, GROUPS } from '../../app/js/games/index.js';
import { FIGURES, FIGURE_LEVELS, POLYGONS, cubeCount, countFigures } from '../../app/js/figures.js';
import { LINES_EN, composeEn } from '../../app/js/lines.en.js';
import { LINES, num } from '../../app/js/lines.js';
import { describeMiss } from '../../app/js/misses.js';

const SEEDS = 2000;
const all = (mod, level, f) => { for (let seed = 1; seed <= SEEDS; seed++) { const qs = mod.generate({ level, seed, count: 5 }); f(qs, seed); } };
const en = (ids) => composeEn(ids).map((id) => LINES_EN[id]).join(' ').replace(/ ([,.!?…:])/g, '$1');
const vi = (ids) => ids.map((id) => LINES[id]).join(' ').replace(/ ([,.!?…:])/g, '$1');
const uniq = (a) => new Set(a).size === a.length;

test('O3, O4 nằm trong tab Thử thách: O3 nhóm Số, O4 nhóm Hình; bậc tối đa theo SPEC', () => {
  assert.equal(gameById('O3').group, 'num');
  assert.equal(gameById('O4').group, 'shape');
  assert.ok(GROUPS.some((g) => g.id === 'shape'));
  assert.deepEqual(gameById('O3').ages, { 3: null, 4: [1, 2], 5: [1, 4] });
  assert.deepEqual(gameById('O4').ages, { 3: null, 4: [1, 2], 5: [1, 5] });
});

// ---------- O3 ----------
test('O3: mỗi lượt một dạng; thẻ không trùng, đúng phạm vi; đúng một đáp án', () => {
  for (let level = 1; level <= 4; level++) {
    all(O3, level, (qs, seed) => {
      const kinds = new Set(qs.map((q) => (q.kind === 'min' ? 'max' : q.kind)));
      assert.equal(kinds.size, 1, `b${level} #${seed}: trộn dạng ${[...kinds]}`);
      for (const q of qs) {
        assert.ok(O3.LEVELS[level].includes(q.kind), `b${level}: ${q.kind}`);
        assert.ok(uniq(q.cards), `thẻ trùng ${q.cards}`);
        const hi = level === 1 || q.kind === 'even' || q.kind === 'odd' ? 10 : 20;
        assert.ok(q.cards.every((n) => n >= 0 && n <= hi), `${q.kind} ${q.cards}`);
        if (q.kind === 'max') assert.equal(q.answer, Math.max(...q.cards));
        if (q.kind === 'min') assert.equal(q.answer, Math.min(...q.cards));
        if (q.kind === 'max' || q.kind === 'min') {
          assert.ok(level === 1 ? q.cards.length >= 3 && q.cards.length <= 4 : q.cards.length === 4);
          assert.equal(q.cards.filter((n) => n === q.answer).length, 1);
        }
        if (q.kind === 'second') { assert.ok(q.cards.length >= 4 && q.cards.length <= 5); assert.equal(q.cards.filter((n) => n > q.answer).length, 1); }
        if (q.kind === 'even' || q.kind === 'odd') {
          assert.equal(q.cards.length, 4);
          const want = q.kind === 'even' ? 0 : 1;
          assert.deepEqual(q.cards.filter((n) => n % 2 === want), [q.answer], `${q.kind} ${q.cards}`);
          assert.ok(q.cards.every((n) => n >= 1));
        }
        if (q.kind === 'oneDigit') {
          const one = q.cards.filter((n) => n < 10), two = q.cards.filter((n) => n >= 10);
          assert.ok(q.cards.length >= 5 && q.cards.length <= 6, String(q.cards));
          assert.ok(one.length >= 2 && one.length <= 4 && two.length >= 2, String(q.cards));
          assert.deepEqual(q.answer, [...one].sort((a, b) => a - b));
        }
        if (q.kind === 'concept') {
          assert.deepEqual([...q.cards].sort((a, b) => a - b), [1, 9, 10, 11]);
          assert.equal(q.answer, q.ask === 'maxOne' ? 9 : 10);
        }
        if (q.kind === 'sort') {
          assert.ok(q.cards.length >= 3 && q.cards.length <= 5);
          assert.deepEqual(q.order, [...q.cards].sort((a, b) => a - b));
        }
      }
    });
  }
});

test('O3 check: chọn nhiều phải đủ và không thừa (không kể thứ tự); xếp thứ tự xong là đúng', () => {
  const q = { kind: 'oneDigit', cards: [3, 14, 7, 19, 0], answer: [0, 3, 7] };
  assert.ok(O3.check(q, [7, 0, 3]));
  assert.ok(!O3.check(q, [0, 3]));
  assert.ok(!O3.check(q, [0, 3, 7, 14]));
  assert.deepEqual(O3.multiFeedback(q, [3, 14]), { wrong: [14], missing: [0, 7] });
  assert.ok(O3.check({ kind: 'sort', answer: 'complete' }, 'complete'));
  assert.ok(!O3.check({ kind: 'max', answer: 9 }, 8));
});

test('O3 lời Cú: hai tiếng tự nhiên; "Số 19 có hai chữ số: số 1 và số 9"', () => {
  assert.equal(vi(O3.twoDigitLine(19)), 'Số mười chín có hai chữ số: số một và số chín');
  assert.equal(en(O3.twoDigitLine(19)), 'The number nineteen has two digits: one and nine');
  for (let level = 1; level <= 4; level++) all(O3, level, (qs) => qs.forEach((q) => {
    for (const id of O3.ask(q).ids) { assert.ok(LINES[id], id); assert.ok(LINES_EN[id], id); }
    assert.ok(!describeMiss('O3', O3.missKey(q)).includes('undefined'));
  }));
});

// ---------- O4 ----------
test('O4: đáp án do thuật toán đếm; bậc 2 dùng F1 F3 F5 F7 (1–3), bậc 3 dùng F2 F4 F6 (6–8)', () => {
  for (const level of [2, 3]) all(O4, level, (qs) => qs.forEach((q) => {
    assert.ok(FIGURE_LEVELS[level].includes(q.fig), q.fig);
    assert.equal(q.answer, countFigures(FIGURES[q.fig]).length);
    assert.ok(level === 2 ? q.answer <= 3 : q.answer >= 6 && q.answer <= 8);
  }));
});

test('O4 bậc 1: hình rời nhau, mỗi ô một hình; số hình cần đếm 2–5 và đúng bằng đáp án', () => {
  all(O4, 1, (qs) => qs.forEach((q) => {
    assert.ok(q.answer >= 2 && q.answer <= 5);
    assert.equal(q.shapes.filter((s) => s.k === q.target).length, q.answer);
    assert.ok(q.shapes.some((s) => s.k !== q.target));
    assert.ok(uniq(q.shapes.map((s) => s.cell)) && q.shapes.every((s) => s.cell >= 0 && s.cell < 12));
  }));
});

test('O4 bậc 4–5: số cạnh = số đỉnh (4–8), số khối = tổng cột (3–6)', () => {
  all(O4, 4, (qs) => qs.forEach((q) => { assert.equal(q.answer, POLYGONS[q.poly].length); assert.ok(q.answer >= 4 && q.answer <= 8); }));
  all(O4, 5, (qs) => qs.forEach((q) => { assert.equal(q.answer, cubeCount(q.stack)); assert.ok(q.answer >= 3 && q.answer <= 6); }));
});

test('O4 lựa chọn: có đáp án, không trùng, đều ≥ 1; lời Cú có đủ hai tiếng', () => {
  for (let level = 1; level <= 5; level++) all(O4, level, (qs) => qs.forEach((q) => {
    assert.ok(q.choices.includes(q.answer));
    assert.ok(uniq(q.choices) && q.choices.every((n) => n >= 1));
    assert.equal(q.choices.length, level === 3 ? 4 : 3);
    for (const id of O4.ask(q).ids) { assert.ok(LINES[id], id); assert.ok(LINES_EN[id], id); }
    assert.ok(!describeMiss('O4', O4.missKey(q)).includes('undefined'));
  }));
  assert.equal(en(['o4.total', num(1), 'o4.total.fig']), 'That makes one shape in all.');
  assert.equal(en(['o4.total', num(6), 'o4.total.edges']), 'That makes six sides.');
  assert.equal(vi(['o4.total', num(3), 'o4.total.cubes']), 'Tất cả là ba khối.');
});

test('O3, O4: 5 câu một lượt không trùng; cùng hạt giống → cùng câu', () => {
  for (const [mod, levels] of [[O3, 4], [O4, 5]]) {
    for (let level = 1; level <= levels; level++) {
      for (let seed = 1; seed <= 200; seed++) {
        const qs = mod.generate({ level, seed, count: 5 });
        assert.equal(qs.length, 5);
        assert.equal(new Set(qs.map((q) => JSON.stringify(q))).size, 5, `b${level} hạt giống ${seed}`);
        assert.deepEqual(mod.generate({ level, seed, count: 5 }), qs);
      }
    }
  }
});

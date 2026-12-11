// 🏅 Thử thách — mốc O-4 (SPEC-timo G): O7 Chia đều, O8 Có mấy cách?
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as O7 from '../../app/js/games/o7.js';
import * as O8 from '../../app/js/games/o8.js';
import { gameById } from '../../app/js/games/index.js';
import { LINES_EN, composeEn } from '../../app/js/lines.en.js';
import { LINES, num } from '../../app/js/lines.js';
import { describeMiss } from '../../app/js/misses.js';
import { makeRng, int } from '../../app/js/rng.js';

const SEEDS = 2000;
const all = (mod, level, f, extra = {}) => { for (let seed = 1; seed <= SEEDS; seed++) f(mod.generate({ level, seed, count: 5, ...extra }), seed); };
const en = (ids) => composeEn(ids).map((id) => LINES_EN[id]).join(' ').replace(/ ([,.!?…:])/g, '$1');
const vi = (ids) => ids.map((id) => LINES[id]).join(' ').replace(/ ([,.!?…:])/g, '$1');

test('O7, O8 nằm trong nhóm Chia và tìm cách; O8 chỉ 5 tuổi', () => {
  assert.equal(gameById('O7').group, 'share');
  assert.equal(gameById('O8').group, 'share');
  assert.deepEqual(gameById('O7').ages, { 3: null, 4: [1, 1], 5: [1, 3] });
  assert.deepEqual(gameById('O8').ages, { 3: null, 4: null, 5: [1, 3] });
});

// ---------- O7 ----------
test('O7 b1–b2: số đồ vật theo SPEC, chia hết cho số bạn; đúng khi mọi đĩa bằng nhau', () => {
  for (const level of [1, 2]) all(O7, level, (qs) => qs.forEach((q) => {
    assert.ok(O7.LEVELS[level].totals.includes(q.total));
    assert.equal(q.friends, level === 1 ? 2 : 3);
    assert.equal(q.total % q.friends, 0);
    assert.ok(q.total <= 12);
  }));
  const q = { kind: 'share', total: 6, friends: 3, answer: 2 };
  assert.ok(O7.check(q, [2, 2, 2]));
  assert.ok(!O7.check(q, [3, 2, 1]));
  assert.ok(!O7.check(q, [3, 3]));
});

test('O7 kéo thả: mỗi đồ vật chỉ ở một chỗ, tổng không đổi sau mọi lần kéo; ✔ chỉ bật khi khay trống', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const r = makeRng(seed);
    const q = O7.generate({ level: 1 + (seed % 2), seed, count: 1 })[0];
    let loc = O7.startLoc(q);
    assert.ok(!O7.trayEmpty(loc));
    for (let step = 0; step < 40; step++) {
      const k = int(r, 0, loc.length - 1);
      const to = r() < 0.3 ? 'tray' : int(r, 0, q.friends - 1);
      loc = O7.moveTo(loc, k, to);
      assert.equal(loc.length, q.total);
      const c = O7.countsOf(loc, q.friends);
      assert.equal(c.reduce((a, b) => a + b, 0) + loc.filter((x) => x === 'tray').length, q.total);
      assert.equal(O7.trayEmpty(loc), loc.filter((x) => x === 'tray').length === 0);
    }
  }
});

test('O7 b3: cặp (Gấu, Thỏ) theo SPEC — tổng chẵn, chênh chẵn; đáp án = nửa chênh lệch; câu đầu là màn mẫu', () => {
  all(O7, 3, (qs) => {
    assert.equal(qs[0].model, true);
    assert.ok(qs.slice(1).every((q) => !q.model));
    for (const q of qs) {
      const [a, b] = q.has;
      assert.ok(O7.GIVE_PAIRS.some(([x, y]) => x === a && y === b));
      assert.equal((a + b) % 2, 0);
      assert.equal(a - q.answer, b + q.answer);
      assert.ok(q.choices.includes(q.answer) && new Set(q.choices).size === 3 && q.choices.every((n) => n >= 1));
      const loc = O7.startLoc(q);
      assert.deepEqual(O7.countsOf(loc, 2), [a, b]);
      assert.ok(O7.check(q, q.answer) && !O7.check(q, [a, b]));
    }
  });
});

test('O7 lời Cú hai tiếng', () => {
  assert.equal(vi(O7.ask({ kind: 'share', total: 8, item: 'apple', friends: 2 }).ids), 'Chia đều tám quả táo cho hai bạn nhé! Kéo vào từng đĩa, xong thì bấm nút Xong.');
  assert.match(en(O7.ask({ kind: 'share', total: 9, item: 'pear', friends: 3 }).ids), /^Share nine pears equally among three friends!/);
  assert.match(en(O7.ask({ kind: 'give', has: [9, 1] }).ids), /^The bear has nine candies\. The rabbit has one candy\. How many/);
  assert.equal(en(['o7.each', num(3), 'item.peach']), 'Each friend gets three peaches');
  for (let level = 1; level <= 3; level++) all(O7, level, (qs) => qs.forEach((q) => {
    for (const id of composeEn(O7.ask(q).ids)) assert.ok(LINES_EN[id], id);
    for (const id of O7.ask(q).ids) assert.ok(LINES[id], id);
    assert.ok(!describeMiss('O7', O7.missKey(q)).includes('undefined'));
  }));
});

// ---------- O8 ----------
test('O8 b1–b2: lưới đủ m × n ô (2 × 2 = 4, 3 × 2 = 6); không trùng tổ hợp; một lượt một chủ đề', () => {
  for (const level of [1, 2]) all(O8, level, (qs) => {
    assert.equal(new Set(qs.map((q) => q.theme)).size, 1);
    const seen = new Set();
    for (const q of qs) {
      const [m, n] = O8.LEVELS[level];
      assert.equal(q.rows.length, m); assert.equal(q.cols.length, n);
      assert.equal(new Set(q.rows).size, m); assert.equal(new Set(q.cols).size, n);
      assert.equal(q.answer, m * n);
      const key = q.rows.join() + '|' + q.cols.join();
      assert.ok(!seen.has(key)); seen.add(key);
      assert.ok(q.choices.includes(q.answer) && new Set(q.choices).size === 3 && q.choices.every((x) => x >= 1));
      for (const a of q.rows) for (const b of q.cols) for (const id of composeEn(O8.comboLine(q.theme, a, b))) { assert.ok(LINES[id] || id.endsWith('.pl'), id); assert.ok(LINES_EN[id], id); }
    }
  });
});

test('O8 b3: số ghép từ thuật toán liệt kê — không lặp thẻ, không có 0 đứng đầu; 3 thẻ khác 0 → 6 số, có 0 → 4 số', () => {
  assert.deepEqual(O8.twoDigitNumbers([1, 2, 3]), [12, 13, 21, 23, 31, 32]);
  assert.deepEqual(O8.twoDigitNumbers([0, 4, 7]), [40, 47, 70, 74]);
  let zeros = 0;
  all(O8, 3, (qs) => qs.forEach((q) => {
    const list = O8.twoDigitNumbers(q.cards);
    assert.equal(new Set(q.cards).size, 3);
    assert.ok(list.every((v) => v >= 10 && v <= 99 && Math.floor(v / 10) !== v % 10));
    assert.equal(new Set(list).size, list.length);
    assert.equal(q.slots, q.cards.includes(0) ? 4 : 6);
    assert.equal(q.answer, q.ask === 'min' ? Math.min(...list) : Math.max(...list));
    if (q.cards.includes(0)) zeros++;
  }), { rounds: 1 });
  assert.ok(zeros > 500, 'từ lượt 2 có bộ thẻ có số 0');
  all(O8, 3, (qs) => qs.forEach((q) => assert.ok(!q.cards.includes(0), 'lượt đầu không có thẻ 0')), { rounds: 0 });
});

test('O8 lời Cú hai tiếng', () => {
  assert.equal(vi(O8.comboLine('clothes', 'red', 'blue')), 'áo đỏ với quần xanh.');
  assert.equal(en(O8.comboLine('ice', 'chocolate', 'cone')), 'chocolate ice cream in a cone.');
  assert.equal(en(['o4.total', num(6), 'o8.total.clothes']), 'That makes six outfits.');
  assert.equal(vi(['o4.total', num(4), 'o8.total.ice']), 'Tất cả là bốn kiểu kem.');
  for (const id of ['o8.ask.clothes', 'o8.ask.ice', 'o8.howMany.clothes', 'o8.howMany.ice', 'o8.dup', 'o8.make', 'o8.zeroFirst', 'o8.dupNum', 'o8.sorted']) { assert.ok(LINES[id], id); assert.ok(LINES_EN[id], id); }
  for (let level = 1; level <= 3; level++) all(O8, level, (qs) => qs.forEach((q) => {
    for (const id of O8.ask(q).ids) { assert.ok(LINES[id], id); assert.ok(LINES_EN[id], id); }
    assert.ok(!describeMiss('O8', O8.missKey(q)).includes('undefined'));
  }), { rounds: 1 });
});

test('O7, O8: 5 câu một lượt không trùng; cùng hạt giống → cùng câu', () => {
  for (const mod of [O7, O8]) {
    for (let level = 1; level <= 3; level++) {
      for (let seed = 1; seed <= 200; seed++) {
        const qs = mod.generate({ level, seed, count: 5, rounds: 1 });
        assert.equal(new Set(qs.map((q) => JSON.stringify({ ...q, model: 0, choices: 0 }))).size, 5, `${level} ${seed}`);
        assert.deepEqual(mod.generate({ level, seed, count: 5, rounds: 1 }), qs);
      }
    }
  }
});

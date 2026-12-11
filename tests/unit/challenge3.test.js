// 🏅 Thử thách — mốc O-3 (SPEC-timo F, G): O5 Hai cái cân, O6 Thứ mấy?
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as O5 from '../../app/js/games/o5.js';
import * as O6 from '../../app/js/games/o6.js';
import { gameById } from '../../app/js/games/index.js';
import { LINES_EN, composeEn } from '../../app/js/lines.en.js';
import { LINES, num } from '../../app/js/lines.js';
import { describeMiss } from '../../app/js/misses.js';
import { t } from '../../app/js/i18n.js';

const SEEDS = 2000;
const all = (mod, level, f, extra = {}) => { for (let seed = 1; seed <= SEEDS; seed++) f(mod.generate({ level, seed, count: 5, ...extra }), seed); };
const en = (ids) => composeEn(ids).map((id) => LINES_EN[id]).join(' ').replace(/ ([,.!?…:])/g, '$1');
const vi = (ids) => ids.map((id) => LINES[id]).join(' ').replace(/ ([,.!?…:])/g, '$1');
const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));

test('O5, O6 nằm trong tab Thử thách, nhóm Hình và suy luận; bậc tối đa theo SPEC', () => {
  assert.equal(gameById('O5').group, 'shape');
  assert.equal(gameById('O6').group, 'shape');
  assert.deepEqual(gameById('O5').ages, { 3: null, 4: [1, 1], 5: [1, 3] });
  assert.deepEqual(gameById('O6').ages, { 3: null, 4: [1, 2], 5: [1, 3] });
});

// ---------- O5 ----------
test('O5 b1: hai cân lệch, chỉ MỘT thứ tự nặng → nhẹ khớp cả hai cân; đáp án là đầu / cuối thứ tự đó', () => {
  all(O5, 1, (qs) => qs.forEach((q) => {
    assert.equal(q.kind, 'order');
    assert.equal(new Set(q.chain).size, 3);
    assert.deepEqual([...q.choices].sort(), [...q.chain].sort());
    // mỗi cân: một khối mỗi bên, cân nghiêng (không bao giờ thăng bằng)
    const rel = q.scales.map((sc) => {
      assert.equal(sc.L.length, 1); assert.equal(sc.R.length, 1);
      const tilt = O5.tiltOf(q, sc);
      assert.notEqual(tilt, '0');
      return tilt === 'L' ? [sc.L[0], sc.R[0]] : [sc.R[0], sc.L[0]]; // [nặng, nhẹ]
    });
    const fits = perms(q.chain).filter((p) => rel.every(([h, l]) => p.indexOf(h) < p.indexOf(l)));
    assert.equal(fits.length, 1, JSON.stringify(q));
    assert.equal(q.answer, q.ask === 'heavy' ? fits[0][0] : fits[0][2]);
    assert.ok(O5.check(q, q.answer));
    assert.ok(q.choices.filter((c) => O5.check(q, c)).length === 1);
  }));
});

test('O5 b2–b3: cân thăng bằng vẽ ngang; quan hệ cân khớp đáp án; tích ≤ 8; lựa chọn không trùng', () => {
  for (const level of [2, 3]) all(O5, level, (qs) => qs.forEach((q) => {
    for (const sc of q.scales) assert.equal(O5.tiltOf(q, sc), '0', 'cân "bằng" phải thăng bằng');
    const w = O5.weights(q);
    if (level === 2) {
      assert.equal(q.kind, 'times');
      assert.equal(w[q.a], q.k * w[q.b]);
      assert.equal(q.answer, (q.m * w[q.a]) / w[q.b]);
      assert.deepEqual(q.scales[1].L, Array(q.m).fill(q.a));
    } else {
      assert.equal(q.kind, 'swap');
      assert.equal(w[q.a], q.p * w[q.c]);
      assert.equal(w[q.c], q.q * w[q.b]);
      assert.equal(q.answer, w[q.a] / w[q.b]);
      assert.ok([4, 6].includes(q.answer));
    }
    assert.ok(q.answer <= 8);
    assert.ok(q.choices.includes(q.answer) && q.choices.length === 3 && new Set(q.choices).size === 3 && q.choices.every((n) => n >= 1));
  }));
});

test('O5 lời Cú hai tiếng, ngữ pháp tự nhiên', () => {
  assert.equal(vi([num(2), 'o5.p.circle', 'o5.eqHow', 'o5.q.square']), 'hai khối tròn nặng bằng mấy khối vuông?');
  assert.equal(en([num(2), 'o5.p.circle', 'o5.eqHow', 'o5.q.square']), 'two circles weigh the same as how many squares?');
  assert.equal(en([num(1), 'o5.p.tri', 'o5.eqHow', 'o5.q.star']), 'one triangle weighs the same as how many stars?');
  assert.equal(vi(O5.equalLine('circle', 3, 'square')), 'một khối tròn nặng bằng ba khối vuông.');
  assert.equal(en(O5.equalLine('circle', 3, 'square')), 'one circle weighs the same as three squares.');
  assert.equal(en(O5.swapLine('tri', 2, 'star')), 'one triangle becomes two stars.');
  assert.equal(en(O5.heavierLine('star', 'tri')), 'the star is heavier than the triangle.');
  assert.equal(en(['o4.total', num(6), 'o5.e.square']), 'That makes six squares.');
  assert.equal(vi(['o4.total', num(6), 'o5.e.square']), 'Tất cả là sáu khối vuông.');
  for (let level = 1; level <= 3; level++) all(O5, level, (qs) => qs.forEach((q) => {
    for (const id of composeEn(O5.ask(q).ids)) assert.ok(LINES_EN[id], id);
    for (const id of O5.ask(q).ids) assert.ok(LINES[id], id);
    assert.ok(!describeMiss('O5', O5.missKey(q)).includes('undefined'));
  }));
});

// ---------- O6 ----------
test('O6 b1–b2: 5 bạn khác nhau; thứ tự đếm từ bạn gần cờ / xe nhất; ngay trước / sau đúng bạn sát bên', () => {
  for (const level of [1, 2]) all(O6, level, (qs) => {
    if (level === 1) assert.equal(new Set(qs.map((q) => q.kind)).size, 1, 'b1: một lượt một dạng');
    for (const q of qs) {
      assert.equal(q.line.length, 5);
      assert.equal(new Set(q.line).size, 5);
      assert.ok(q.line.every((a) => O6.FRIENDS.includes(a)));
      if (q.kind === 'place') { assert.equal(q.line[q.answer - 1], q.target); assert.ok(q.answer >= 1 && q.answer <= 5); }
      if (q.kind === 'who') assert.equal(q.line[q.place - 1], q.answer);
      if (q.kind === 'before') { const i = q.line.indexOf(q.target); assert.ok(i >= 1); assert.equal(q.answer, q.line[i - 1]); }
      if (q.kind === 'after') { const i = q.line.indexOf(q.target); assert.ok(i <= 3); assert.equal(q.answer, q.line[i + 1]); }
      assert.ok(LEVEL_KINDS[level].includes(q.kind));
    }
  });
});
const LEVEL_KINDS = { 1: ['place', 'who'], 2: ['before', 'after'], 3: ['yesterday', 'tomorrow'] };

test('O6 b3: lịch Thứ Hai → Chủ Nhật; lượt đầu KHÔNG qua cuối tuần, từ lượt 2 mới có', () => {
  let wrapped = 0;
  all(O6, 3, (qs) => qs.forEach((q) => {
    assert.ok(!O6.wraps(q), JSON.stringify(q));
    assert.equal(q.answer, q.today + (q.kind === 'yesterday' ? -1 : 1));
  }), { rounds: 0 });
  all(O6, 3, (qs) => qs.forEach((q) => {
    assert.equal(q.answer, (q.today + (q.kind === 'yesterday' ? 6 : 1)) % 7);
    if (O6.wraps(q)) wrapped++;
  }), { rounds: 1 });
  assert.ok(wrapped > 100, 'từ lượt 2 có câu qua cuối tuần');
  assert.equal(vi(['o6.today.2', 'o6.yest']), 'Hôm nay là thứ Tư. Hôm qua là thứ mấy?');
  assert.equal(en(['o6.today.6', 'o6.tmr']), 'Today is Sunday. What day is tomorrow?');
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((d) => t(`o6.l.day.${d}`, {}, 'en')), ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
});

test('O6 lời Cú, số thứ tự (thứ nhất / first…), lỗi hay gặp: đủ hai tiếng', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => LINES[`o6.ord.${n}`]), ['thứ nhất', 'thứ hai', 'thứ ba', 'thứ tư', 'thứ năm']);
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => LINES_EN[`o6.ord.${n}`]), ['first', 'second', 'third', 'fourth', 'fifth']);
  for (let level = 1; level <= 3; level++) all(O6, level, (qs) => qs.forEach((q) => {
    for (const id of O6.ask(q).ids) { assert.ok(LINES[id], id); assert.ok(LINES_EN[id], id); }
    assert.ok(!describeMiss('O6', O6.missKey(q)).includes('undefined'));
  }), { rounds: 1 });
  for (const id of ['o6.arrowRace', 'o6.arrowBus', 'o6.beforeRule', 'o6.afterRule', 'o6.yestIs', 'o6.tmrIs', 'o6.wrapBack', 'o6.wrapNext']) { assert.ok(LINES[id], id); assert.ok(LINES_EN[id], id); }
});

test('O5, O6: 5 câu một lượt không trùng; cùng hạt giống → cùng câu', () => {
  for (const mod of [O5, O6]) {
    for (let level = 1; level <= 3; level++) {
      for (let seed = 1; seed <= 200; seed++) {
        const qs = mod.generate({ level, seed, count: 5, rounds: 1 });
        assert.equal(new Set(qs.map((q) => JSON.stringify(q))).size, 5, `b${level} hạt giống ${seed}`);
        assert.deepEqual(mod.generate({ level, seed, count: 5, rounds: 1 }), qs);
      }
    }
  }
});

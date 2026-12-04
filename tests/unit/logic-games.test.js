// Tư duy L1–L5: bộ sinh câu (SPEC 4.2, 8, 13 — "chỉ một đáp án đúng", "khác đúng một tiêu chí", "≥ 2 chu kỳ").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as L1 from '../../app/js/games/l1.js';
import * as L2 from '../../app/js/games/l2.js';
import * as L3 from '../../app/js/games/l3.js';
import * as L4 from '../../app/js/games/l4.js';
import * as L5 from '../../app/js/games/l5.js';
import { item, lookAlike } from '../../app/js/items.js';
import { LINES } from '../../app/js/lines.js';

const SEEDS = 1000;
const all = (mod, level) => Array.from({ length: SEEDS }, (_, s) => mod.generate({ level, seed: s * 7919 + 3, count: 5 })).flat();
const askOk = (mod, q) => { for (const id of mod.ask(q).ids) assert.ok(LINES[id], `câu thoại thiếu: ${id}`); };

test('L1 Tìm bạn khác: đúng một hình khác, khác đúng MỘT tiêu chí, không hình gần giống', () => {
  for (const level of [1, 2, 3]) {
    const { n } = L1.LEVELS[level];
    for (const q of all(L1, level)) {
      assert.equal(q.shown.length, n);
      assert.equal([...q.shown.keys()].filter((k) => L1.check(q, k)).length, 1);
      const odd = item(q.shown[q.answer]);
      const rest = q.shown.filter((_, k) => k !== q.answer).map(item);
      const { type, value } = q.rule;
      if (type === 'same') {
        assert.ok(rest.every((x) => x.id === rest[0].id), 'các hình còn lại giống hệt');
        assert.notEqual(odd.group, rest[0].group);
      } else {
        assert.equal(new Set(q.shown).size, n);
        for (const [i, a] of q.shown.entries()) for (const [j, b] of q.shown.entries()) if (i !== j) assert.ok(!lookAlike(a, b), `${a} ~ ${b}`);
        if (type === 'group') { assert.ok(rest.every((x) => x.group === value)); assert.notEqual(odd.group, value); assert.notEqual(value, 'food'); }
        if (type === 'color') {
          assert.ok(rest.every((x) => x.color === value)); assert.notEqual(odd.color, value);
          assert.ok([odd, ...rest].every((x) => x.group === odd.group), 'cùng nhóm, chỉ khác màu');
        }
        if (type === 'tag') {
          const other = value === 'fly' ? 'swim' : 'fly';
          assert.ok([odd, ...rest].every((x) => x.group === 'animal'));
          assert.ok(rest.every((x) => x.tags.includes(value) && !x.tags.includes(other)));
          assert.ok(!odd.tags.includes(value) && !odd.tags.includes(other));
          const cols = rest.map((x) => x.color);
          assert.ok(!(new Set(cols).size === 1 && odd.color !== cols[0]), 'màu không được là tiêu chí thứ hai');
        }
      }
      if (level === 1) assert.equal(type, 'same');
      askOk(L1, q);
    }
  }
});

test('L2 Quy luật: ≥ 2 chu kỳ, chu kỳ ngắn nhất đúng kiểu, chỉ MỘT lựa chọn nối tiếp đúng, tối đa 1 hình lạ', () => {
  for (const level of [1, 2, 3, 4]) {
    const L = L2.LEVELS[level];
    for (const q of all(L2, level)) {
      assert.ok(L.patterns.includes(q.pattern));
      assert.equal(new Set(q.choices).size, q.choices.length, 'lựa chọn trùng');
      assert.equal([...q.choices.keys()].filter((k) => L2.check(q, k)).length, 1);
      if (q.pattern === 'grow') {
        const nums = q.seq.map(Number);
        assert.ok(nums.every((x, i) => i === 0 || x === nums[i - 1] + 1));
        assert.equal(Number(q.choices[q.answer]), nums.at(-1) + 1);
        continue;
      }
      const p = L2.period(q.seq);
      assert.equal(p, q.pattern.length, `chu kỳ ${q.seq}`);
      assert.ok(q.seq.length >= 2 * p, 'ít nhất 2 chu kỳ');
      const next = q.seq[q.seq.length % p];
      assert.equal(q.choices[q.answer], next);
      // mỗi lựa chọn khác: nếu nối vào thì không còn đúng chu kỳ
      for (const [k, c] of q.choices.entries()) if (k !== q.answer) assert.notEqual(L2.period([...q.seq, c]), p);
      assert.ok(q.choices.filter((c) => !q.seq.includes(c)).length <= 1, 'tối đa 1 hình lạ');
      for (const a of new Set(q.seq)) for (const b of new Set(q.seq)) if (a !== b) assert.ok(!lookAlike(a, b));
      if (level === 1) { assert.equal(q.choices.length, 2); const [a, b] = q.choices.map(item); assert.ok(a.group !== b.group && a.color !== b.color, 'bậc 1: hai hình rất khác'); }
      askOk(L2, q);
    }
  }
});

test('L3 Ghép đôi: mỗi hình bên trái hợp với đúng MỘT hình bên phải; cặp theo nghĩa không trùng đồ', () => {
  for (const kind of Object.keys(L3.PAIRS)) {
    const ps = L3.PAIRS[kind];
    for (const [a, b] of ps) { assert.ok(item(a), a); assert.ok(item(b), b); }
    const ids = ps.flat();
    assert.equal(new Set(ids).size, ids.length, `${kind}: một đồ xuất hiện ở hai cặp`);
  }
  for (const level of [1, 2, 3, 4]) {
    const { n, kind } = L3.LEVELS[level];
    for (const q of all(L3, level)) {
      assert.equal(q.left.length, n);
      assert.deepEqual([...q.right].sort(), q.pairs.map((p) => p[1]).sort());
      for (const [k] of q.left.entries()) assert.equal(q.right.filter((r) => r === L3.partnerOf(q, k)).length, 1);
      if (kind === 'same') assert.ok(q.pairs.every(([a, b]) => a === b));
      else assert.ok(['food', 'together'].includes(q.kind));
      assert.ok(L3.check(q, 'complete') && !L3.check(q, { wrong: [0, 1] }));
      askOk(L3, q);
    }
  }
});

test('L4 Phân loại: mỗi đồ thuộc đúng một giỏ, hai giỏ bằng nhau, một tiêu chí; vịt (bay + bơi) không xuất hiện', () => {
  for (const level of [1, 2, 3]) {
    const { n, rule } = L4.LEVELS[level];
    for (const q of all(L4, level)) {
      assert.equal(q.items.length, n);
      assert.equal(q.rule.type, rule);
      const bins = q.items.map((id) => L4.binOf(q.rule, item(id)));
      assert.ok(bins.every((b) => b === 0 || b === 1));
      assert.equal(bins.filter((b) => b === 0).length, n / 2);
      if (q.rule.type === 'tag') assert.ok(!q.items.includes('duck') && !q.items.includes('swan'));
      for (const [i, a] of q.items.entries()) for (const [j, b] of q.items.entries()) if (i !== j) assert.ok(!lookAlike(a, b));
      askOk(L4, q);
    }
  }
});

test('L5 Tìm bóng: đúng một bóng đúng; bóng nhiễu không gần giống; bậc 1–2 khác nhóm, bậc 3–4 cùng nhóm; bóng lật chỉ với hình nhìn nghiêng', () => {
  for (const level of [1, 2, 3, 4]) {
    const L = L5.LEVELS[level];
    for (const q of all(L5, level)) {
      assert.equal(q.opts.length, L.n);
      assert.equal(q.opts.filter((o, k) => L5.check(q, k)).length, 1);
      assert.equal(q.opts.filter((o) => o.id === q.target && !o.flip).length, 1);
      const others = q.opts.filter((o) => o.id !== q.target);
      for (const o of others) {
        assert.ok(!lookAlike(o.id, q.target));
        if (L.same) assert.equal(item(o.id).group, item(q.target).group);
        else assert.notEqual(item(o.id).group, item(q.target).group);
      }
      const flips = q.opts.filter((o) => o.flip);
      assert.equal(flips.length, L.flip ? 1 : 0);
      if (L.flip) assert.ok(L5.ASYMMETRIC.includes(q.target));
      askOk(L5, q);
    }
  }
});

test('hạt giống: cùng hạt giống → cùng bộ câu; khác → khác', () => {
  for (const mod of [L1, L2, L3, L4, L5]) {
    assert.deepEqual(mod.generate({ level: 2, seed: 11, count: 5 }), mod.generate({ level: 2, seed: 11, count: 5 }));
    assert.notDeepEqual(mod.generate({ level: 2, seed: 11, count: 5 }), mod.generate({ level: 2, seed: 12, count: 5 }));
  }
});

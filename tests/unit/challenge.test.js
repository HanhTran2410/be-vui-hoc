// 🏅 Thử thách — mốc O-1 (SPEC-timo A, B, C, I): tab, mở bậc, O1 Dãy số bí ẩn, O2 Ô số bí ẩn.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GAMES, TABS, challengeShown, challengeGames, rangeFor, gameById } from '../../app/js/games/index.js';
import * as O1 from '../../app/js/games/o1.js';
import * as O2 from '../../app/js/games/o2.js';
import { migrate, createStore } from '../../app/js/storage.js';
import { LINES_EN, composeEn } from '../../app/js/lines.en.js';
import { LINES } from '../../app/js/lines.js';
import { describeMiss } from '../../app/js/misses.js';

const SEEDS = 2000;
const all = (mod, level, f) => { for (let seed = 1; seed <= SEEDS; seed++) for (const q of mod.generate({ level, seed, count: 5 })) f(q, seed); };
const en = (ids) => composeEn(ids).map((id) => LINES_EN[id]).join(' ').replace(/ ([,.!?…])/g, '$1');
const vi = (ids) => ids.map((id) => LINES[id]).join(' ').replace(/ ([,.!?…])/g, '$1');

// ---------- Tab + mở bậc ----------
test('tab Thử thách: thứ 4; bé 3 tuổi ẩn, 4–5 tuổi hiện; bố mẹ bật / tắt được cho mọi tuổi', () => {
  assert.deepEqual(TABS.map((t) => t.id), ['math', 'logic', 'letters', 'challenge']);
  assert.equal(challengeShown(3, null), false);
  assert.equal(challengeShown(4, null), true);
  assert.equal(challengeShown(5, null), true);
  assert.equal(challengeShown(3, true), true);
  assert.equal(challengeShown(5, false), false);
  assert.deepEqual(challengeGames(4).map((g) => g.id), ['O1', 'O2', 'O3', 'O4', 'O5', 'O6', 'O7'], 'O8 chỉ 5 tuổi');
  assert.ok(challengeGames(5).some((g) => g.id === 'O8'));
  assert.deepEqual(challengeGames(5).map((g) => g.id), ['O1', 'O2', 'O3', 'O4', 'O5', 'O6', 'O7', 'O8', 'O9']);
  assert.deepEqual(challengeGames(3).map((g) => g.id), ['O1', 'O2', 'O3', 'O4', 'O5', 'O6', 'O7'], 'bé 3 tuổi (bố mẹ bật) thấy như bé 4 tuổi');
});

test('mọi tuổi bắt đầu b1; cột tuổi là bậc cao nhất; "Mở mọi bậc" → [1, số bậc]', () => {
  for (const g of GAMES.filter((x) => x.tab === 'challenge')) {
    for (const age of [4, 5]) if (g.ages[age]) assert.equal(g.ages[age][0], 1, `${g.id} ${age} tuổi`); // O8 ẩn ở 4 tuổi
    assert.deepEqual(rangeFor(g, 3), g.ages[4]);
    assert.deepEqual(rangeFor(g, 4, { challengeAll: true }), [1, g.levels]);
  }
  assert.deepEqual(gameById('O1').ages[4], [1, 2]);
  assert.deepEqual(gameById('O1').ages[5], [1, 4]);
  assert.deepEqual(gameById('O2').ages[5], [1, 5]);
  // Trò tab khác không bị "Mở mọi bậc" ảnh hưởng
  assert.deepEqual(rangeFor(gameById('T1'), 4, { challengeAll: true }), gameById('T1').ages[4]);
});

test('lưu trữ: tab "challenge", cài đặt Thử thách, tiến độ trò O1 / O2 được giữ khi mở lại app', () => {
  const d = migrate({ schemaVersion: 1, settings: { tab: 'challenge', challengeTab: true, challengeAll: true }, games: { O1: { level: 3, rounds: 2 }, X9: { level: 2 } }, stats: { O2: { misses: { which: 2 } } } });
  assert.equal(d.settings.tab, 'challenge');
  assert.equal(d.settings.challengeTab, true);
  assert.equal(d.settings.challengeAll, true);
  assert.equal(d.games.O1.level, 3);
  assert.equal(d.games.X9, undefined);
  assert.equal(d.stats.O2.misses.which, 2);
  const bad = migrate({ schemaVersion: 1, settings: { challengeTab: 'yes', challengeAll: 1 } });
  assert.equal(bad.settings.challengeTab, null);
  assert.equal(bad.settings.challengeAll, false);
  const mem = {}; const st = createStore({ getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } });
  st.challengeTab = false; st.challengeAll = true; st.tab = 'challenge';
  const again = createStore({ getItem: (k) => mem[k] ?? null, setItem: () => {} });
  assert.equal(again.challengeTab, false);
  assert.equal(again.challengeAll, true);
  assert.equal(again.tab, 'challenge');
});

// ---------- O1 Dãy số bí ẩn ----------
test('O1: luôn 5 toa, đúng một quy luật mỗi bậc, dãy trong phạm vi bậc, "?" không ở toa 1', () => {
  for (const level of [1, 2, 3, 4]) {
    const L = O1.LEVELS[level];
    all(O1, level, (q) => {
      assert.equal(q.seq.length, 5);
      assert.ok(L.steps.includes(q.step), `b${level} bước ${q.step}`);
      for (let k = 1; k < 5; k++) assert.equal(q.seq[k] - q.seq[k - 1], q.step);
      for (const n of q.seq) assert.ok(n >= L.lo && n <= L.hi, `b${level}: ${q.seq}`);
      assert.ok(L.pos.includes(q.pos) && q.pos !== 0);
      assert.equal(q.answer, q.seq[q.pos]);
      if (q.step >= 5) assert.equal(q.seq[0] % q.step, 0, 'bước 5 / 10: số đầu là bội của bước');
    });
  }
  // b3: chẵn hoặc lẻ (bước 2) — có cả hai
  const parities = new Set();
  all(O1, 3, (q) => parities.add(q.seq[0] % 2));
  assert.deepEqual([...parities].sort(), [0, 1]);
});

test('O1: một lượt chỉ một bước (b4 không trộn 5 và 10)', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 300; seed++) {
    const steps = new Set(O1.generate({ level: 4, seed, count: 5 }).map((q) => q.step));
    assert.equal(steps.size, 1, `hạt giống ${seed}`);
    seen.add([...steps][0]);
  }
  assert.deepEqual([...seen].sort((a, b) => a - b), [5, 10]);
});

test('O1: thẻ đúng số lượng, không trùng, có đáp án, trong phạm vi; b3–b4 có cả "sai 1" và "sai bước"', () => {
  for (const level of [1, 2, 3, 4]) {
    const L = O1.LEVELS[level];
    all(O1, level, (q) => {
      assert.equal(q.choices.length, L.choices);
      assert.equal(new Set(q.choices).size, q.choices.length);
      assert.equal(q.choices.filter((c) => c === q.answer).length, 1);
      for (const c of q.choices) assert.ok(c >= L.lo && c <= L.hi);
      const d = q.choices.filter((c) => c !== q.answer).map((c) => Math.abs(c - q.answer));
      if (level <= 2) assert.ok(d.every((x) => x <= 2));
      if (level >= 3) {
        assert.ok(d.includes(1), `b${level} thiếu thẻ sai 1: ${q.choices}`);
        assert.ok(d.includes(Math.abs(q.step)), `b${level} thiếu thẻ sai bước: ${q.seq} ${q.choices}`);
      }
    });
  }
});

test('O1: b1 tăng 1, "?" ở toa cuối; b2 giảm 1, "?" ở toa cuối hoặc giữa', () => {
  all(O1, 1, (q) => { assert.equal(q.step, 1); assert.equal(q.pos, 4); });
  const pos = new Set();
  all(O1, 2, (q) => { assert.equal(q.step, -1); pos.add(q.pos); });
  assert.deepEqual([...pos].sort(), [2, 4]);
});

test('O1: câu gợi ý đọc đúng hai tiếng; hình số lượng: chấm (≤ 20), bó 10 que (> 20)', () => {
  assert.equal(vi(O1.stepLine({ step: 2 })), 'Mỗi toa thêm hai so với toa trước.');
  assert.equal(vi(O1.stepLine({ step: -1 })), 'Mỗi toa bớt một so với toa trước.');
  assert.equal(en(O1.stepLine({ step: 10 })), 'Each car is ten more than the one before.');
  assert.equal(en(O1.stepLine({ step: -1 })), 'Each car is one less than the one before.');
  assert.equal((O1.amountHtml(7).match(/<i>/g) ?? []).length, 7);
  assert.equal((O1.amountHtml(35).match(/class="ten"/g) ?? []).length, 3);
  assert.equal((O1.amountHtml(35).match(/class="one"/g) ?? []).length, 5);
  assert.equal(describeMiss('O1', '+5'), 'dãy số thêm 5 mỗi toa');
  assert.equal(describeMiss('O1', '-1', 'en'), 'number train: down by 1');
});

// ---------- O2 Ô số bí ẩn ----------
test('O2 b1–b2: phép tính đúng, phạm vi bậc; b2 cả lượt một phép (cộng hoặc trừ)', () => {
  all(O2, 1, (q) => {
    assert.equal(q.kind, 'add');
    assert.ok(q.a >= 1 && q.b >= 1 && q.a + q.b <= 5);
    assert.equal(q.answer, q.a + q.b);
  });
  const kinds = new Set();
  for (let seed = 1; seed <= SEEDS; seed++) {
    const qs = O2.generate({ level: 2, seed, count: 5 });
    assert.equal(new Set(qs.map((q) => q.kind)).size, 1, 'một lượt một phép');
    kinds.add(qs[0].kind);
    for (const q of qs) {
      assert.equal(q.answer, q.kind === 'add' ? q.a + q.b : q.a - q.b);
      assert.ok(q.answer >= 0 && q.answer <= 10 && q.a <= 10 && q.b >= 1);
    }
  }
  assert.deepEqual([...kinds].sort(), ['add', 'sub']);
});

test('O2 b3: a + ? = c, khay đủ c ô (≤ 10), phần thiếu ≥ 1', () => {
  all(O2, 3, (q) => {
    assert.equal(q.kind, 'missing');
    assert.ok(q.c <= 10 && q.a >= 1 && q.answer >= 1);
    assert.equal(q.a + q.answer, q.c);
  });
});

test('O2 b4 "Phép tính nào đúng?": 3 thẻ khác nhau, ĐÚNG MỘT thẻ đúng, không có số âm, mọi số ≤ 10', () => {
  all(O2, 4, (q) => {
    assert.equal(q.kind, 'which');
    assert.equal(q.cards.length, 3);
    assert.equal(new Set(q.cards).size, 3);
    const right = q.cards.filter((c) => O2.evalCombo(q.x, q.y, q.z, c) === q.result);
    assert.deepEqual(right, [q.answer]);
    for (const c of q.cards) assert.notEqual(O2.evalCombo(q.x, q.y, q.z, c), null, `thẻ ${q.x}${c}${q.y}${q.z} có bước âm / > 10`);
    assert.ok(q.result >= 0 && q.result <= 10);
    assert.ok(O2.check(q, q.answer));
    assert.ok(!O2.check(q, q.cards.find((c) => c !== q.answer)));
  });
  assert.equal(O2.evalCombo(4, 3, 2, '-+'), 3);
  assert.equal(O2.evalCombo(4, 2, 5, '--'), null);
});

test('O2 b5 toán lời: 3 mẫu câu, mọi số ≥ 2 trong câu (số nhiều đúng), đáp án đúng, ≤ 10', () => {
  const tpls = new Set();
  all(O2, 5, (q) => {
    tpls.add(q.tpl);
    assert.ok(q.a >= 2 && q.b >= 2, 'số trong câu ≥ 2');
    assert.ok(q.answer >= 1 && q.answer <= 10 && q.a <= 10);
    assert.equal(q.answer, q.tpl === 'add' ? q.a + q.b : q.a - q.b);
    assert.equal(q.choices.filter((c) => c === q.answer).length, 1);
  });
  assert.deepEqual([...tpls].sort(), ['add', 'more', 'sub']);
});

test('O2: câu Cú đọc tự nhiên ở cả hai tiếng', () => {
  const more = { kind: 'story', tpl: 'more', a: 6, b: 4, answer: 2 };
  assert.equal(vi(O2.ask(more).ids), 'Thỏ có sáu củ cà rốt. Thỏ có nhiều hơn Mèo bốn củ. Mèo có mấy củ cà rốt?');
  assert.equal(en(O2.ask(more).ids), 'The rabbit has six carrots. That is four more than the cat has. How many carrots does the cat have?');
  assert.equal(vi(O2.moreRestate(more)), 'Thỏ nhiều hơn bốn củ. Bỏ ra chừng ấy củ của Thỏ thì bằng của Mèo.');
  assert.equal(vi(O2.ask({ kind: 'missing', a: 3, c: 7 }).ids), 'Khay đã có ba quả táo rồi, cần đủ bảy quả táo. Còn thiếu mấy quả nữa?');
  assert.equal(en(O2.ask({ kind: 'missing', a: 3, c: 7 }).ids), 'Look at the tray! We have three so far, and we need seven in all. How many more do we need?');
  const w = { x: 4, y: 3, z: 2, result: 3 };
  assert.equal(vi(O2.comboLine(w, '-+')), 'bốn trừ ba cộng hai bằng ba');
  assert.equal(en(O2.comboLine(w, '-+')), 'four minus three plus two equals three');
  assert.equal(vi(O2.ask({ kind: 'sub', a: 9, b: 4 }).ids), 'chín trừ bốn bằng mấy nhỉ?');
  assert.equal(en(O2.ask({ kind: 'add', a: 2, b: 1 }).ids), 'two plus one equals what?');
});

test('O1, O2: 5 câu một lượt không trùng; cùng hạt giống → cùng câu', () => {
  for (const [mod, levels] of [[O1, 4], [O2, 5]]) {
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

// Chữ C1–C4 + dữ liệu 29 chữ (SPEC 4.3, 13 — "chữ chưa mở không xuất hiện", "cặp dễ nhầm chỉ từ bậc 3", "3 chữ ở giữa từ không có trong C3").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as C1 from '../../app/js/games/c1.js';
import * as C2 from '../../app/js/games/c2.js';
import * as C3 from '../../app/js/games/c3.js';
import * as C4 from '../../app/js/games/c4.js';
import { LETTER_INFO, LETTER_GROUPS, OPEN_BY_AGE, openLetters, confusable, letterLine, letterInfo } from '../../app/js/letters.js';
import { LETTERS, item, stripTone, firstLetter } from '../../app/js/items.js';
import { LINES } from '../../app/js/lines.js';
import { createStore } from '../../app/js/storage.js';

const SEEDS = 600;
const all = (mod, level, letters) => Array.from({ length: SEEDS }, (_, s) => mod.generate({ level, seed: s * 7919 + 5, count: 5, letters })).flat();

test('29 chữ: đủ, đúng thứ tự bảng chữ cái; 12 nhóm phủ đúng mỗi chữ một lần; tên chữ theo SPEC', () => {
  assert.deepEqual(LETTER_INFO.map((x) => x.ch), LETTERS);
  assert.deepEqual([...LETTER_GROUPS.flat()].sort(), [...LETTERS].sort());
  assert.equal(LETTER_GROUPS.length, 12);
  assert.deepEqual(LETTER_GROUPS[0], ['o', 'ô', 'ơ']);
  const names = Object.fromEntries(LETTER_INFO.map((x) => [x.ch, x.name]));
  assert.equal(names.b, 'bê'); assert.equal(names.c, 'xê'); assert.equal(names.d, 'dê'); assert.equal(names.g, 'giê');
  assert.equal(names.h, 'hát'); assert.equal(names.k, 'ca'); assert.equal(names.q, 'quy'); assert.equal(names.y, 'i dài');
  assert.deepEqual(OPEN_BY_AGE, { 3: 2, 4: 6, 5: 12 });
});

test('từ ví dụ: có hình, chữ được tô sáng đúng là chữ đó; ă, i, ư nằm giữa từ; mỗi chữ có câu đọc tên', () => {
  for (const x of LETTER_INFO) {
    assert.ok(item(x.item), x.ch);
    assert.equal(stripTone(x.phrase[x.hi]), x.ch, `${x.ch}: ${x.phrase}`);
    assert.equal(LINES[letterLine(x.ch)], x.name);
    assert.ok(LINES[`item.${x.item}`]);
  }
  assert.deepEqual(LETTER_INFO.filter((x) => x.inside).map((x) => x.ch), ['ă', 'i', 'ư']);
});

test('C1 Làm quen: chỉ chữ đã mở; chữ của nhóm mới nhất đứng đầu lượt', () => {
  for (const letters of [1, 2, 6, 12]) {
    const open = openLetters(letters);
    const newest = LETTER_GROUPS[letters - 1];
    for (let s = 0; s < 200; s++) {
      const qs = C1.generate({ level: 1, seed: s, count: 5, letters });
      assert.equal(qs.length, 5);
      assert.ok(qs.every((q) => open.includes(q.ch)));
      assert.deepEqual(qs.slice(0, newest.length).map((q) => q.ch), newest);
      assert.ok(C1.check(qs[0], 'seen'));
    }
  }
});

test('C2 Tìm chữ: một thẻ đúng; chữ đã mở; bậc 1–2 không có chữ dễ nhầm với chữ cần tìm; bậc 3+ có khi có; chữ hoa chỉ bậc 4', () => {
  for (const letters of [2, 6, 12]) {
    const open = openLetters(letters);
    for (const level of [1, 2, 3, 4]) {
      const L = C2.LEVELS[level];
      let withTwin = 0;
      const qs = all(C2, level, letters);
      for (const q of qs) {
        assert.ok(open.includes(q.target));
        assert.ok(q.cards.every((c) => open.includes(c.ch)), 'chữ chưa mở');
        assert.equal(new Set(q.cards.map((c) => c.ch)).size, q.cards.length);
        assert.equal(q.cards.filter((c, k) => C2.check(q, k)).length, 1);
        assert.ok(q.cards.length <= L.n && q.cards.length >= 2);
        const twin = q.cards.some((c) => confusable(c.ch, q.target));
        if (!L.confusable) assert.ok(!twin, `bậc ${level}: ${q.target} với ${q.cards.map((c) => c.ch)}`);
        if (twin) withTwin++;
        if (!L.upper) assert.ok(q.cards.every((c) => !c.up));
        for (const id of C2.ask(q).ids) assert.ok(LINES[id]);
      }
      if (L.confusable && letters === 12) assert.ok(withTwin / qs.length > 0.3, 'bậc 3+: có câu với chữ dễ nhầm');
    }
  }
});

test('C3 Chữ đầu tiên: chữ đầu đúng của từ, không chữ ghép, không ă / i / ư, chữ đã mở, một đáp án; chữ đáp án phân bố đều', () => {
  for (const w of C3.WORDS) {
    assert.equal(firstLetter(w.word), w.ch);
    assert.ok(!letterInfo(w.ch).inside);
    assert.ok(!/^(ngh|ch|gh|gi|kh|ng|nh|ph|qu|th|tr)/.test(stripTone(w.word)), w.word);
  }
  for (const letters of [6, 12]) {
    const open = openLetters(letters);
    for (const level of [1, 2, 3]) {
      const qs = all(C3, level, letters);
      const count = {};
      for (const q of qs) {
        assert.ok(open.includes(q.ch));
        assert.ok(q.choices.every((c) => open.includes(c) && !letterInfo(c).inside));
        assert.equal(new Set(q.choices).size, q.choices.length);
        assert.equal(q.choices.length, C3.LEVELS[level].n);
        assert.equal(q.choices.filter((c, k) => C3.check(q, k)).length, 1);
        count[q.ch] = (count[q.ch] ?? 0) + 1;
      }
      for (const [ch, c] of Object.entries(count)) assert.ok(c / qs.length < 0.25, `${ch} chiếm ${c / qs.length}`);
    }
  }
});

test('C4 Hoa – thường: hai cột cùng các chữ; bậc 1–2 không có hai chữ dễ nhầm', () => {
  for (const level of [1, 2, 3]) {
    for (const q of all(C4, level, 12)) {
      assert.equal(q.left.length, C4.LEVELS[level].n);
      assert.deepEqual([...q.right].sort(), [...q.left].sort());
      assert.equal(new Set(q.left).size, q.left.length);
      if (level < 3) for (const a of q.left) for (const b of q.left) assert.ok(!confusable(a, b));
    }
  }
});

test('mở nhóm chữ: theo tuổi (3t: 2, 4t: 6, 5t: 12); đủ 3 lượt với nhóm mới nhất → tự mở nhóm tiếp; bố mẹ mở được', () => {
  const m = new Map();
  const s = createStore({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) });
  s.age = 3;
  assert.equal(s.lettersOpen(), 2);
  assert.equal(s.practiceLetters(), false);
  assert.equal(s.practiceLetters(), false);
  assert.equal(s.practiceLetters(), true);
  assert.equal(s.lettersOpen(), 3);
  s.age = 5;
  assert.equal(s.lettersOpen(), 12);
  assert.equal(s.practiceLetters(), false); // đã mở hết
  s.age = 4;
  assert.equal(s.lettersOpen(), 6); // tuổi 4 mở sẵn 6 nhóm (nhiều hơn 3 bé đã học)
  s.openLetters(9);
  assert.equal(s.lettersOpen(), 9);
});

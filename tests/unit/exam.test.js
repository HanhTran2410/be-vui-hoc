// 🏅 Thử thách — mốc O-5 (SPEC-timo H): O9 Đề luyện.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildExam, unlockInfo, lockedLines, starsFor, isRight, convert, retryModule, CATEGORY, QUOTA, dateSeed } from '../../app/js/exam.js';
import { gameById } from '../../app/js/games/index.js';
import { MODULES } from '../../app/js/games/modules.js';
import { LINES_EN, composeEn } from '../../app/js/lines.en.js';
import { LINES } from '../../app/js/lines.js';
import { makeRng } from '../../app/js/rng.js';
import { createStore } from '../../app/js/storage.js';

const ALL = ['O1', 'O2', 'O3', 'O4', 'O5', 'O6', 'O7', 'O8'];
const prog = (ids, level = 3) => Object.fromEntries(ids.map((id) => [id, { rounds: 1, level }]));
const days = Array.from({ length: 120 }, (_, k) => new Date(Date.UTC(2026, 0, 1 + k)).toISOString().slice(0, 10));
const en = (ids) => composeEn(ids).map((id) => LINES_EN[id]).join(' ');

test('O9: chỉ bé 5 tuổi, nhóm Chia và tìm cách, là màn riêng', () => {
  const g = gameById('O9');
  assert.equal(g.screen, 'exam');
  assert.equal(g.group, 'share');
  assert.deepEqual(g.ages, { 3: null, 4: null, 5: [1, 1] });
});

test('mở khoá: ≥ 5 trò đã chơi xong 1 lượt, đủ 3 nhóm; còn thiếu thì Cú nói thiếu mấy trò / nhóm nào', () => {
  assert.equal(unlockInfo({}).ok, false);
  assert.equal(unlockInfo(prog(['O1', 'O2', 'O3', 'O4', 'O5'])).ok, false, 'chưa có nhóm Chia');
  assert.deepEqual(unlockInfo(prog(['O1', 'O2', 'O3', 'O4', 'O5'])).missingGroups, ['share']);
  assert.equal(unlockInfo(prog(['O1', 'O4', 'O7', 'O2'])).ok, false, 'mới 4 trò');
  assert.equal(unlockInfo(prog(['O1', 'O4', 'O7', 'O2'])).need, 1);
  assert.equal(unlockInfo(prog(['O1', 'O4', 'O7', 'O2', 'O8'])).ok, true);
  assert.equal(unlockInfo({ ...prog(['O1', 'O4', 'O7', 'O2']), O5: { rounds: 0, level: 2 } }).ok, false, 'phải chơi xong ít nhất 1 lượt');
  const ids = lockedLines(unlockInfo(prog(['O1', 'O2', 'O3'])));
  for (const id of composeEn(ids)) assert.ok(LINES_EN[id], id);
  for (const id of ids) assert.ok(LINES[id], id);
  assert.match(en(ids), /You need to play two more games\./);
  assert.match(en(lockedLines(unlockInfo(prog(['O1', 'O2', 'O3', 'O4'])))), /one more game\./);
});

test('đề 10 câu: đúng tỉ lệ 3 · 1 · 2 · 2 · 2; mỗi ngày một đề (cùng ngày → cùng đề); không 2 câu cùng dạng liền nhau', () => {
  let diff = 0;
  for (const d of days) {
    const ex = buildExam(prog(ALL), d);
    assert.equal(ex.length, 10);
    const cats = {};
    for (const it of ex) cats[it.cat] = (cats[it.cat] ?? 0) + 1;
    assert.deepEqual(cats, QUOTA, d);
    for (let i = 1; i < ex.length; i++) assert.notEqual(ex[i].kind, ex[i - 1].kind, `${d} câu ${i}`);
    assert.deepEqual(buildExam(prog(ALL), d), ex);
    if (JSON.stringify(ex) !== JSON.stringify(buildExam(prog(ALL), '2025-06-01'))) diff++;
  }
  assert.equal(diff, days.length, 'đề mỗi ngày khác nhau');
  assert.notEqual(dateSeed('2026-01-01'), dateSeed('2026-01-02'));
});

test('chỉ lấy câu từ trò đã mở và bậc đã mở; mảng chưa có trò đã mở thì chuyển sang số học', () => {
  const p = { O1: { rounds: 1, level: 2 }, O2: { rounds: 2, level: 1 }, O4: { rounds: 1, level: 1 }, O6: { rounds: 1, level: 1 }, O7: { rounds: 1, level: 1 } };
  for (const d of days) {
    const ex = buildExam(p, d);
    assert.equal(ex.length, 10);
    for (const it of ex) {
      assert.ok(p[it.g], it.g);
      assert.ok(it.level >= 1 && it.level <= p[it.g].level, `${it.g} b${it.level}`);
    }
    const cats = {};
    for (const it of ex) cats[it.cat] = (cats[it.cat] ?? 0) + 1;
    assert.equal(cats.arith, 3 + 1 + 2, 'số + tổ hợp chưa mở → số học'); // number (1) + combi (2) chuyển sang số học
    assert.equal(cats.geometry, 2);
    assert.equal(cats.logic, 2);
  }
});

test('mỗi câu: 4 lựa chọn không trùng, đúng một đáp án; lời Cú có đủ hai tiếng', () => {
  for (const d of days) {
    for (const it of buildExam(prog(ALL, 5), d)) {
      assert.equal(it.choices.length, 4, `${it.kind} ${JSON.stringify(it.choices)}`);
      assert.equal(new Set(it.choices.map(String)).size, 4);
      assert.equal(it.choices.filter((c) => isRight(it, c)).length, 1, it.kind);
      assert.equal(CATEGORY[it.g], it.cat);
      for (const id of it.ids) assert.ok(LINES[id], id);
      for (const id of composeEn(it.ids)) assert.ok(LINES_EN[id], id);
      // đáp án của đề trùng đáp án của trò (câu gốc vẫn chấm đúng bằng trò đó — để "Làm lại câu sai")
      if (!(it.g === 'O3' && it.q.kind === 'oneDigit') && !(it.g === 'O7' && it.q.kind === 'share')) assert.ok(MODULES[it.g].check(it.q, it.answer), it.kind);
    }
  }
});

test('đổi dạng câu: O3 chọn thẻ giữ nguyên đáp án khi bớt / thêm thẻ; câu xếp thứ tự không vào đề', () => {
  const r = makeRng(5);
  for (let s = 1; s <= 500; s++) {
    for (const level of [1, 2, 3, 4]) {
      const q = MODULES.O3.generate({ level, seed: s, count: 1 })[0];
      const c = convert('O3', q, r);
      if (q.kind === 'sort') { assert.equal(c, null); continue; }
      if (!c || q.kind === 'oneDigit') continue;
      const want = q.kind === 'max' ? Math.max(...c.choices) : q.kind === 'min' ? Math.min(...c.choices)
        : q.kind === 'second' ? [...c.choices].sort((a, b) => b - a)[1] : q.answer;
      assert.equal(c.answer, want, JSON.stringify([q, c.choices]));
    }
  }
});

test('sao: 8–10 → 3⭐, 5–7 → 2⭐, dưới 5 → 1⭐ (luôn có sao)', () => {
  assert.deepEqual([0, 4, 5, 7, 8, 10].map(starsFor), [1, 1, 2, 2, 3, 3]);
});

test('làm lại câu sai: chơi lại đúng các câu gốc, chấm bằng trò gốc; không lưu lỗi hay gặp', () => {
  const ex = buildExam(prog(ALL), '2026-12-11');
  const list = ex.slice(0, 3).map(({ g, q }) => ({ g, q }));
  const M = retryModule(list);
  const qs = M.generate({ level: 1, seed: 1, count: 5 });
  assert.equal(qs.length, 3);
  qs.forEach((q, i) => {
    assert.equal(q._g, list[i].g);
    assert.equal(q.model, false);
    assert.deepEqual(M.ask(q), MODULES[q._g].ask(q));
  });
  assert.equal(M.missKey(qs[0]), null);
});

test('lưu kết quả đề gần nhất; dữ liệu hỏng bị bỏ qua', () => {
  const mem = {};
  const ls = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; }, removeItem: (k) => { delete mem[k]; } };
  const s = createStore(ls);
  assert.equal(s.exam, null);
  s.saveExam({ date: '2026-12-11', score: 8, total: 10 });
  assert.deepEqual(createStore(ls).exam, { date: '2026-12-11', score: 8, total: 10 });
  mem.beVuiHoc = JSON.stringify({ schemaVersion: 1, exam: { date: 'hôm qua', score: 12, total: 10 } });
  assert.equal(createStore(ls).exam, null);
});

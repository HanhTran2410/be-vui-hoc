// Dữ liệu và nâng cấp (SPEC mục 10 — nhóm "Dữ liệu").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, migrate, defaults, KEY, SCHEMA_VERSION } from '../../app/js/storage.js';

const mem = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), map: m };
};

test('máy mới: mặc định 4 tuổi, bật tiếng, giọng máy, tab Toán, chưa có tiến độ', () => {
  const s = createStore(mem());
  assert.equal(s.age, 4);
  assert.equal(s.sound, true);
  assert.equal(s.speech, true);
  assert.equal(s.voice, 'device');
  assert.equal(s.tab, 'math');
  assert.deepEqual(s.game('T1'), { level: 1, rounds: 0, recent: [], lastPlayed: null, demoSeen: false });
  assert.equal(s.data.schemaVersion, SCHEMA_VERSION);
});

test('lưu rồi mở lại app: tuổi, tab, tiến độ trò còn nguyên', () => {
  const m = mem();
  const s = createStore(m);
  s.age = 3;
  s.tab = 'logic';
  s.saveGame('T1', { level: 2, rounds: 3, recent: [5, 4], lastPlayed: '2027-01-05', demoSeen: true });
  const again = createStore(m);
  assert.equal(again.age, 3);
  assert.equal(again.tab, 'logic');
  assert.deepEqual(again.game('T1'), { level: 2, rounds: 3, recent: [5, 4], lastPlayed: '2027-01-05', demoSeen: true });
});

test('giá trị lạ → mặc định (tuổi 7, tab lạ, giọng lạ)', () => {
  const s = createStore(mem());
  s.age = 7; s.tab = 'xyz'; s.voice = 'robot';
  assert.equal(s.age, 4);
  assert.equal(s.tab, 'math');
  assert.equal(s.voice, 'device');
});

test('migrate: dữ liệu hỏng / lạ / bản mới hơn → mặc định, không ném lỗi', () => {
  assert.deepEqual(migrate(null), defaults());
  assert.deepEqual(migrate('abc'), defaults());
  assert.deepEqual(migrate([1, 2]), defaults());
  assert.deepEqual(migrate({ schemaVersion: 99, settings: { age: 3 } }), defaults());
  const m = mem({ [KEY]: '{không phải json' });
  assert.equal(createStore(m).age, 4);
});

test('migrate: chỉ giữ giá trị đúng kiểu', () => {
  const d = migrate({
    schemaVersion: 1,
    settings: { age: 5, voice: 'files', speech: false, sound: 'x', breakMinutes: 15, tab: 'letters', lang: 'fr', langBtn: false },
    games: { T1: { level: 3, rounds: -1, recent: [5, 9, 'a', 4], lastPlayed: 'hôm qua', demoSeen: 1 }, X9: { level: 2 }, L2: 'hỏng' },
    letters: { open: 6, practiced: { 1: 3, 13: 2, 2: -1 }, seen: ['b', 'b', 'w', 'đ', 7] },
    stickers: { have: ['animals:dog', 'animals:dog', 3, 'lạ:xyz', 'sea:fish'], current: 'animals' },
  });
  assert.deepEqual(d.settings, { age: 5, voice: 'files', speech: false, sound: true, breakMinutes: 15, tab: 'letters', lang: 'vi', langBtn: false, tonesFor3: false, challengeTab: null, challengeAll: false });
  assert.equal(migrate({ schemaVersion: 1, settings: { lang: 'en' } }).settings.lang, 'en');
  assert.deepEqual(d.games, { T1: { level: 3, rounds: 0, recent: [5, 4], lastPlayed: null, demoSeen: false } });
  assert.deepEqual(d.letters, { open: 6, practiced: { 1: 3 }, seen: ['b', 'đ'] });
  assert.deepEqual(d.stickers, { have: ['animals:dog', 'sea:fish'], current: 'animals' });
});

test('không ghi được (ẩn danh / đầy bộ nhớ): vẫn chơi được, canSave = false', () => {
  const s = createStore({ getItem: () => null, setItem: () => { throw new Error('full'); } });
  s.age = 5;
  assert.equal(s.age, 5);
  assert.equal(s.canSave, false);
  assert.equal(s.checkWritable(), false);
});

test('xoá dữ liệu: mất tiến độ, giữ cài đặt', () => {
  const s = createStore(mem());
  s.age = 3;
  s.saveGame('T1', { rounds: 4 });
  s.resetProgress();
  assert.equal(s.game('T1').rounds, 0);
  assert.equal(s.age, 3);
});

test('tiếng (SPEC-v6 D): mặc định tiếng Việt, hiện nút đổi tiếng; đổi tiếng được lưu; xoá dữ liệu vẫn giữ tiếng', () => {
  const m = mem();
  const s = createStore(m);
  assert.equal(s.lang, 'vi');
  assert.equal(s.langBtn, true);
  s.lang = 'en';
  s.langBtn = false;
  const again = createStore(m);
  assert.equal(again.lang, 'en');
  assert.equal(again.langBtn, false);
  again.lang = 'xx';
  assert.equal(again.lang, 'vi');
  again.lang = 'en';
  again.resetProgress();
  assert.equal(again.lang, 'en');
});

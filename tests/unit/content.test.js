// Kho hình, câu thoại, danh sách trò chơi (SPEC mục 4, 5, 13 — nhóm "Nội dung").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { ITEMS, GROUPS, COLORS, item, lookAlike, LETTERS, firstLetter, stripTone } from '../../app/js/items.js';
import { LINES, NUMBER_WORDS } from '../../app/js/lines.js';
import { GAMES, TABS, gamesFor } from '../../app/js/games/index.js';

test('kho hình: mã không trùng, đủ trường, nhóm / màu / kích thước hợp lệ, có file ảnh', async () => {
  assert.ok(ITEMS.length >= 150);
  assert.equal(new Set(ITEMS.map((x) => x.id)).size, ITEMS.length);
  for (const x of ITEMS) {
    assert.match(x.id, /^[a-z][a-z-]*$/, x.id);
    assert.ok(GROUPS[x.group], `${x.id}: nhóm lạ ${x.group}`);
    assert.ok(COLORS.includes(x.color), `${x.id}: màu lạ ${x.color}`);
    assert.ok(Number.isInteger(x.size) && x.size >= 1 && x.size <= 5, x.id);
    assert.ok(x.name && x.word && x.fluent, x.id);
    assert.ok(Array.isArray(x.tags));
    await access(new URL(`../../app/img/${x.id}.webp`, import.meta.url));
  }
  // Mỗi nhóm có đủ hình để các trò chọn (≥ 6)
  for (const g of Object.keys(GROUPS).filter((k) => k !== 'people')) {
    assert.ok(ITEMS.filter((x) => x.group === g).length >= 6, `nhóm ${g} ít hình`);
  }
});

test('mọi hình có tên đọc (câu item.<mã>), số 0–20 có tên đọc', () => {
  for (const x of ITEMS) assert.equal(LINES[`item.${x.id}`], x.name);
  assert.equal(NUMBER_WORDS.length, 21);
  for (let n = 0; n <= 20; n++) assert.ok(LINES[`num.${n}`]);
  assert.equal(LINES['num.15'], 'mười lăm');
  assert.equal(LINES['num.20'], 'hai mươi');
});

test('hình gần giống nhau được đánh dấu (không làm 2 lựa chọn khác nhau)', () => {
  assert.ok(lookAlike('apple', 'green-apple'));
  assert.ok(lookAlike('ball', 'basketball'));
  assert.ok(!lookAlike('apple', 'car'));
  assert.equal(item('apple').name, 'quả táo');
});

test('chữ cái: 29 chữ; chữ đầu của từ bỏ dấu thanh, giữ dấu mũ; từ bắt đầu bằng chữ ghép → null', () => {
  assert.equal(LETTERS.length, 29);
  assert.equal(stripTone('ấm'), 'âm');
  assert.equal(firstLetter('ấm'), 'â');
  assert.equal(firstLetter('ớt'), 'ơ');
  assert.equal(firstLetter('ếch'), 'ê');
  assert.equal(firstLetter('đồng hồ'), 'đ');
  assert.equal(firstLetter('cá'), 'c');
  assert.equal(firstLetter('ủng'), 'u');
  for (const w of ['chó', 'nho', 'khỉ', 'ngựa', 'quà', 'thỏ', 'trứng', 'phô mai', 'giường', 'ghế']) assert.equal(firstLetter(w), null, w);
});

test('danh sách: 18 trò (7 Toán, 7 Tư duy, 4 Chữ) + Bảng chữ cái; bậc theo tuổi nằm trong số bậc của trò', () => {
  assert.equal(GAMES.length, 19);
  assert.deepEqual(TABS.map((t) => GAMES.filter((g) => g.tab === t.id && !g.screen).length), [7, 7, 4]);
  assert.deepEqual(GAMES.filter((g) => g.screen).map((g) => g.id), ['C0']);
  for (const g of GAMES) {
    assert.ok(item(g.icon), `${g.id}: hình đại diện lạ`);
    for (const age of [3, 4, 5]) {
      const r = g.ages[age];
      if (r === null) continue;
      assert.ok(r[0] >= 1 && r[0] <= r[1] && r[1] <= g.levels, `${g.id} tuổi ${age}`);
    }
  }
});

test('trò ẩn / hiện theo tuổi đúng SPEC (Thêm – bớt, Sắp thứ tự, Chữ đầu từ 4 tuổi; Hoa – thường chỉ 5 tuổi)', () => {
  const ids = (tab, age) => gamesFor(tab, age).map((g) => g.id);
  assert.ok(!ids('math', 3).includes('T7'));
  assert.ok(ids('math', 4).includes('T7'));
  assert.ok(!ids('logic', 3).includes('L6'));
  assert.ok(!ids('letters', 3).includes('C3'));
  assert.ok(!ids('letters', 4).includes('C4'));
  assert.deepEqual(ids('letters', 5), ['C0', 'C1', 'C2', 'C3', 'C4']);
  assert.deepEqual(ids('letters', 3), ['C0', 'C1', 'C2']); // Bảng chữ cái hiện ở mọi tuổi
});

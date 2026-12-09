// Bảng dấu thanh (SPEC-dau-thanh v0.3 mục 3, 6, 9).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TONES, TONE_IDS, COMBINING, toneOf, toneOfWord, WORD_ROW, markSvg } from '../../app/js/tones.js';
import { item } from '../../app/js/items.js';
import { LINES } from '../../app/js/lines.js';
import { coords, startPoint, endPoint, VIEW } from '../../app/js/strokes.js';
import { GAMES, gamesFor } from '../../app/js/games/index.js';
import { migrate, defaults } from '../../app/js/storage.js';

test('6 ô đúng thứ tự, ID cố định; chỉ thanh ngang không có nét tô', () => {
  assert.deepEqual(TONE_IDS, ['ngang', 'huyen', 'sac', 'hoi', 'nga', 'nang']);
  assert.deepEqual(TONES.filter((t) => !t.stroke).map((t) => t.id), ['ngang']);
  assert.deepEqual(TONES.map((t) => t.a), ['a', 'à', 'á', 'ả', 'ã', 'ạ']);
  assert.deepEqual(TONES.map((t) => t.be), ['be', 'bè', 'bé', 'bẻ', 'bẽ', 'bẹ']);
  for (const t of TONES) assert.equal(toneOf(t.a), t.id, t.a);
  for (const t of TONES) assert.ok(markSvg(t).length > 10);
});

test('nhận đúng dấu của tiếng; KHÔNG nhầm dấu mũ / trăng / râu với dấu thanh', () => {
  assert.equal(toneOf('mèo'), 'huyen');
  assert.equal(toneOf('cá'), 'sac');
  assert.equal(toneOf('thỏ'), 'hoi');
  for (const w of ['sữa', 'mũ', 'đũa', 'ngỗng', 'gỗ']) assert.equal(toneOf(w), 'nga', w);
  assert.equal(toneOf('vịt'), 'nang');
  assert.equal(toneOf('voi'), 'ngang');
  for (const w of ['ô', 'ă', 'ơ', 'ê', 'ư', 'â', 'đ']) assert.equal(toneOf(w), 'ngang', w);
  assert.equal(toneOf('ấm'), 'sac');
  assert.equal(toneOf('ổi'), 'hoi');
  assert.equal(Object.keys(COMBINING).length, 5);
});

test('từ minh hoạ: đúng dấu ở TIẾNG ĐẦU, có hình, không trùng; mỗi dấu ≥ 2 từ; hàng "từ thật" voi · gà · cá · thỏ · sữa · vịt', () => {
  for (const t of TONES) {
    assert.ok(t.words.length >= 2, t.id);
    assert.equal(new Set(t.words).size, t.words.length);
    for (const id of t.words) {
      const x = item(id);
      assert.ok(x, id);
      assert.notEqual(x.group, 'people');
      assert.equal(toneOfWord(x.word), t.id, `${x.word} không mang ${t.id}`);
    }
  }
  assert.deepEqual(WORD_ROW.map((id) => item(id).word), ['voi', 'gà', 'cá', 'thỏ', 'sữa', 'vịt']);
});

test('nét dấu: trong khung; 4 dấu nằm TRÊN chữ a (trên dòng giữa), dấu nặng nằm DƯỚI dòng kẻ chân; hướng viết đúng', () => {
  for (const t of TONES.filter((x) => x.stroke)) {
    const c = coords(t.stroke);
    for (let i = 0; i < c.length; i += 2) {
      assert.ok(c[i] >= 0 && c[i] <= VIEW.w && c[i + 1] >= 0 && c[i + 1] <= VIEW.h, t.id);
      if (t.id === 'nang') assert.ok(c[i + 1] > VIEW.base, 'dấu nặng dưới chữ');
      else assert.ok(c[i + 1] < VIEW.mid, `${t.id} phải trên chữ a`);
    }
  }
  const s = (id) => { const d = TONES.find((t) => t.id === id).stroke; return [startPoint(d), endPoint(d)]; };
  const [h0, h1] = s('huyen');
  assert.ok(h0.x < h1.x && h0.y < h1.y, 'huyền: trên trái → dưới phải');
  const [s0, s1] = s('sac');
  assert.ok(s0.x > s1.x && s0.y < s1.y, 'sắc: trên phải → dưới trái');
  const [n0, n1] = s('nga');
  assert.ok(n0.x < n1.x, 'ngã: trái → phải');
  const [o0] = s('hoi');
  assert.ok(o0.x < 50, 'hỏi: đặt bút bên trái');
});

test('đủ câu đọc: tên 6 ô, 3 hàng tiếng (a · be · từ thật), câu hướng dẫn', () => {
  for (const id of TONE_IDS) for (const k of ['tone', 'ta', 'tb', 'tw']) assert.ok(LINES[`${k}.${id}`], `${k}.${id}`);
  for (const k of ['tone.pick', 'tone.this', 'tone.noMark', 'tone.trace']) assert.ok(LINES[k], k);
  assert.equal(LINES['tw.nga'], 'sữa');
});

test('thẻ ở tab Chữ: bé 4–5 tuổi thấy; bé 3 tuổi mặc định ẩn (bố mẹ bật); lưu "đã xem" và công tắc', () => {
  const g = GAMES.find((x) => x.id === 'C5');
  assert.equal(g.screen, 'tones');
  assert.ok(gamesFor('letters', 4).includes(g));
  assert.ok(gamesFor('letters', 5).includes(g));
  assert.ok(!gamesFor('letters', 3).includes(g));
  assert.equal(defaults().settings.tonesFor3, false);
  const d = migrate({ schemaVersion: 1, settings: { tonesFor3: true }, tones: { seen: ['huyen', 'huyen', 'xyz', 'nang'] } });
  assert.equal(d.settings.tonesFor3, true);
  assert.deepEqual(d.tones.seen, ['huyen', 'nang']);
  assert.deepEqual(migrate({ schemaVersion: 1 }).tones, { seen: [] });
});

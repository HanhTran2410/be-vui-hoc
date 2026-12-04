// V-5: album sticker, điều bé hay nhầm, nhắc nghỉ (SPEC 3.5, 12).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SETS, ALL_STICKERS, award, nextSticker, currentSet, isDone, stickerId } from '../../app/js/stickers.js';
import { describeMiss, topMisses } from '../../app/js/misses.js';
import { item } from '../../app/js/items.js';
import { createStore } from '../../app/js/storage.js';
import { GAMES } from '../../app/js/games/index.js';

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };

test('album: 5 bộ × 12 sticker, không trùng, hình có thật', () => {
  assert.equal(SETS.length, 5);
  for (const s of SETS) { assert.equal(s.items.length, 12); assert.equal(new Set(s.items).size, 12); assert.ok(item(s.icon)); }
  assert.equal(ALL_STICKERS.length, 60);
  assert.equal(new Set(ALL_STICKERS).size, 60);
  for (const id of SETS.flatMap((s) => s.items)) assert.ok(item(id), id);
});

test('nhận sticker THEO THỨ TỰ trong bộ, biết trước sticker tiếp theo; xong bộ → sang bộ chưa xong kế tiếp', () => {
  let st = { have: [], current: null };
  assert.deepEqual(nextSticker(st.have, st.current), { set: 'animals', item: 'dog', id: 'animals:dog' });
  for (let k = 0; k < 12; k++) {
    const next = nextSticker(st.have, st.current);
    const r = award(st);
    assert.deepEqual(r.got, next, 'nhận đúng sticker đã báo trước');
    assert.equal(r.got.item, SETS[0].items[k]);
    assert.equal(r.setDone, k === 11);
    st = { have: r.have, current: r.current };
  }
  assert.ok(isDone(st.have, SETS[0]));
  assert.equal(st.current, 'fruits');
  // bé chọn bộ Biển xanh → sticker tiếp theo của bộ đó
  st.current = 'sea';
  assert.equal(award(st).got.id, stickerId('sea', 'fish'));
  // chọn bộ đã xong → bỏ qua, về bộ chưa xong đầu tiên
  assert.equal(currentSet(st.have, 'animals').id, 'fruits');
});

test('đủ 60 sticker: không nhận thêm, không lỗi', () => {
  const st = { have: [...ALL_STICKERS], current: null };
  assert.equal(nextSticker(st.have, st.current), null);
  assert.deepEqual(award(st).got, null);
});

test('storage: awardSticker lưu lại; chọn bộ; nhắc nghỉ chỉ nhận 0 / 10 / 15 / 20; xoá dữ liệu mất sticker', () => {
  const m = mem();
  const s = createStore(m);
  assert.deepEqual(s.awardSticker(), { got: { set: 'animals', item: 'dog', id: 'animals:dog' }, setDone: false });
  s.chooseSet('toys');
  assert.equal(s.awardSticker().got.id, 'toys:teddy');
  const again = createStore(m);
  assert.deepEqual(again.stickers.have, ['animals:dog', 'toys:teddy']);
  again.breakMinutes = 15;
  assert.equal(createStore(m).breakMinutes, 15);
  again.breakMinutes = 7;
  assert.equal(again.breakMinutes, 0);
  again.resetProgress();
  assert.deepEqual(again.stickers.have, []);
});

test('điều bé hay nhầm: câu dễ hiểu cho mọi trò; chỉ điều nhầm ≥ 2 lần, tối đa 3 điều / trò, xếp từ nhiều đến ít', () => {
  for (const g of GAMES) assert.equal(typeof describeMiss(g.id, '3'), 'string');
  assert.equal(describeMiss('C2', 'b-d'), 'nhầm chữ b với d');
  assert.equal(describeMiss('T1', '7'), 'đếm 7');
  assert.equal(describeMiss('T6', 'triangle'), 'hình tam giác');
  const list = topMisses({ C2: { misses: { 'b-d': 5, 'p-q': 2, 'o-ô': 1, 'm-n': 3, 'e-ê': 4 } }, T1: { misses: { 7: 1 } }, X9: { misses: { a: 9 } } });
  assert.equal(list.length, 1);
  assert.deepEqual(list[0].items.map((x) => x.n), [5, 4, 3]);
  assert.equal(list[0].items[0].text, 'nhầm chữ b với d');
});

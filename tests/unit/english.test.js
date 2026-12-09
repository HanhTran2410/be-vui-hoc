// Tiếng Anh (SPEC-v6 mục D, E.4): đủ câu, đủ tên đồ vật, ghép câu đúng ngữ pháp, chữ giao diện đủ hai tiếng.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { LINES } from '../../app/js/lines.js';
import { LINES_EN, ITEM_EN, composeEn, PLURAL_ITEMS } from '../../app/js/lines.en.js';
import { ITEMS } from '../../app/js/items.js';
import { UI_KEYS, t, GAME_NAMES_EN, gameName } from '../../app/js/i18n.js';
import { GAMES } from '../../app/js/games/index.js';
import { MODULES } from '../../app/js/games/modules.js';

/** Mã câu của tab Chữ: dạy tiếng Việt nên không có bản tiếng Anh. */
const VI_ONLY = /^(c[1-4]|alpha|letter|tone|ta|tb|tw)\./;
const say = (ids) => composeEn(ids).map((id) => LINES_EN[id]).join(' ').replace(/ ([,.!?…])/g, '$1');

test('mọi câu của tab Toán, Tư duy, trang chủ, album… có bản tiếng Anh (cùng mã câu); câu nào cũng có chữ', () => {
  const missing = Object.keys(LINES).filter((id) => !VI_ONLY.test(id) && !LINES_EN[id]);
  assert.deepEqual(missing, []);
  for (const [id, text] of Object.entries(LINES_EN)) assert.match(text, /[a-z]/i, id);
  assert.ok(!Object.keys(LINES_EN).some((id) => VI_ONLY.test(id)), 'tab Chữ không có tiếng Anh');
});

test('mọi đồ vật có tên tiếng Anh số ít + số nhiều; đồ đếm được có câu số nhiều riêng', () => {
  for (const x of ITEMS) {
    assert.ok(Array.isArray(ITEM_EN[x.id]) && ITEM_EN[x.id].length === 2, x.id);
    assert.equal(LINES_EN[`item.${x.id}`], ITEM_EN[x.id][0]);
  }
  assert.equal(ITEM_EN.mouse[1], 'mice');
  assert.equal(ITEM_EN.sheep[1], 'sheep');
  for (const id of PLURAL_ITEMS) assert.equal(LINES_EN[`item.${id}.pl`], ITEM_EN[id][1], id);
});

test('ghép câu tiếng Anh: số ít / số nhiều, There is / There are, chia động từ, "The" đầu câu', () => {
  assert.equal(say(['t7.have', 'num.1', 'item.rabbit']), 'There is one rabbit');
  assert.equal(say(['t7.have', 'num.3', 'item.mouse']), 'There are three mice');
  assert.equal(say(['t7.then', 'num.1', 't7.more', 'move.walk.in']), 'and then one more runs over.');
  assert.equal(say(['t7.then', 'num.2', 't7.leave', 'move.fly.out']), 'and then two of them fly away.');
  assert.equal(say(['t2.ask', 'num.1', 'item.apple', 't2.ask2']), 'Put one apple in the basket! Then press Done.');
  assert.equal(say(['t2.ask', 'num.4', 'item.apple', 't2.ask2']), 'Put four apples in the basket! Then press Done.');
  assert.equal(say(['t1.ask', 'item.duck', 't1.ask2']), 'How many ducks are there? Tap each one to count, then pick a number!');
  assert.equal(say(['t4.find', 'num.4', 't4.looksLike']), 'Number four looks like this.');
  assert.equal(say(['l1.hintTag', 'tag.fly', 'l1.hintAll2']), 'All the others can fly, but one cannot.');
  assert.equal(say(['l1.hintAll', 'group.animal', 'l1.hintAll2']), 'All the others are animals, but one is not.');
  assert.equal(say(['item.rabbit', 'l3.likes', 'item.carrot']), 'The rabbit likes to eat the carrot');
  assert.equal(say(['num.1', 'l2.dots']), 'one dot');
  assert.equal(say(['num.3', 'l2.dots']), 'three dots');
});

test('mọi câu hỏi mà các trò Toán / Tư duy tạo ra đều ghép được sang tiếng Anh (không thiếu mảnh)', () => {
  for (const g of GAMES.filter((x) => x.tab !== 'letters' && MODULES[x.id])) {
    const mod = MODULES[g.id];
    for (let level = 1; level <= (g.levels ?? 4); level++) {
      for (let seed = 1; seed <= 40; seed++) {
        for (const q of mod.generate({ level, seed, count: 5, letters: 12 })) {
          const ids = composeEn(mod.ask(q).ids);
          for (const id of ids) assert.ok(LINES_EN[id], `${g.id} b${level}: thiếu "${id}"`);
        }
      }
    }
  }
});

test('chữ giao diện: đủ hai tiếng; tên trò Toán / Tư duy có tiếng Anh, trò tab Chữ giữ tiếng Việt', () => {
  assert.deepEqual(UI_KEYS.en.filter((k) => !UI_KEYS.vi.includes(k)), []);
  assert.deepEqual(UI_KEYS.vi.filter((k) => !UI_KEYS.en.includes(k)), []);
  assert.equal(t('card.rounds', { n: 3 }, 'en'), '3 rounds');
  assert.equal(t('card.rounds', { n: 3 }, 'vi'), '3 lượt');
  for (const g of GAMES) {
    if (g.tab === 'letters') assert.equal(gameName(g, 'en'), g.name, g.id);
    else assert.ok(GAME_NAMES_EN[g.id], g.id);
  }
});

test('MP3 tiếng Anh khớp câu chữ hiện tại (mã băm trong cache) — sửa câu mà quên tạo lại tiếng thì báo lỗi', async (t2) => {
  let cache;
  try { cache = JSON.parse(await readFile(new URL('../../scripts/.audio-cache-en.json', import.meta.url), 'utf8')); } catch { cache = null; }
  const manifest = JSON.parse(await readFile(new URL('../../app/audio/en/manifest.json', import.meta.url), 'utf8').catch(() => 'null'));
  if (!cache || !manifest) { t2.skip('chưa tạo tiếng Anh'); return; }
  for (const [id, text] of Object.entries(LINES_EN)) {
    assert.ok(manifest[id], `thiếu MP3: ${id}`);
    await access(new URL(`../../app/audio/en/${manifest[id]}`, import.meta.url));
    assert.equal(cache[id], createHash('sha1').update(`edge|${text}`).digest('hex'), `MP3 cũ, câu đã đổi: ${id}`);
  }
});

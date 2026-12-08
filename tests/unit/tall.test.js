// T9 Cao – thấp (SPEC-v6 mục C, E.3).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T9 from '../../app/js/games/t9.js';
import { item } from '../../app/js/items.js';
import { LINES } from '../../app/js/lines.js';
import { LINES_EN, composeEn } from '../../app/js/lines.en.js';
import { GAMES } from '../../app/js/games/index.js';

const SEEDS = 400;
const all = (level) => Array.from({ length: SEEDS }, (_, s) => T9.generate({ level, seed: s * 7919 + 17, count: 5 })).flat();

test('mọi câu: chênh chiều cao hiển thị ≥ 30% giữa MỌI cặp lựa chọn; đáp án đúng là cao / thấp nhất', () => {
  for (const level of [1, 2, 3]) {
    for (const q of all(level)) {
      const hs = q.opts.map((o) => o.h);
      assert.ok(T9.allApart(hs), `chênh < 30%: ${hs}`);
      const want = /tall/.test(q.ask) ? Math.max(...hs) : Math.min(...hs);
      assert.equal(hs[q.answer], want);
      assert.equal(q.opts.filter((_, k) => T9.check(q, k)).length, 1);
      assert.equal(q.opts.length, level === 2 ? 3 : 2);
    }
  }
  for (const q of all(4).filter((x) => x.kind === 'order')) assert.ok(T9.allApart(q.opts.map((o) => o.h)));
});

test('cùng đường đất, không cắt đỉnh: chân mọi hình ở đường đất; cái cao nhất vừa khung (thu phóng đều cả câu)', () => {
  for (const level of [1, 2, 3, 4]) {
    for (const q of all(level).slice(0, 300)) {
      const svg = T9.stageSvg(q);
      const s = Number(svg.match(/data-scale="([\d.]+)"/)[1]);
      assert.ok(s > 0 && s <= 1);
      const tops = [...svg.matchAll(/data-top="([\d.-]+)"/g)].map((m) => Number(m[1]));
      for (const y of tops) assert.ok(y >= 20, `đỉnh bị cắt: y=${y}`);
      // tháp khối: khối dưới cùng chạm đường đất (y + cạnh = 214)
      for (const m of svg.matchAll(/class="block" data-i="0" x="[\d.-]+" y="([\d.-]+)" width="[\d.]+" height="([\d.]+)"/g)) {
        assert.ok(Math.abs(Number(m[1]) + Number(m[2]) - 214) < 0.01);
      }
    }
  }
});

test('không kéo giãn hình: ảnh Fluent luôn vuông (rộng = cao), chân chạm đường đất theo phần có hình', () => {
  for (const level of [2, 3]) {
    for (const q of all(level).slice(0, 300)) {
      const svg = T9.stageSvg(q);
      for (const m of svg.matchAll(/<image href="img\/([a-z]+)\.webp" x="[\d.-]+" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)"/g)) {
        const [, id, y, w, h] = m;
        assert.equal(w, h, 'ảnh bị kéo giãn');
        const bottom = Number(y) + Number(h) * T9.IMG_BOUNDS[id][1];
        assert.ok(Math.abs(bottom - 214) < 0.01, `${id} không đứng trên đường đất`);
        assert.ok(item(id), id);
      }
    }
  }
});

test('b3 cao khác to: hươu cao cổ cao hơn voi / hà mã, cây cau cao hơn bụi cây; Cú chốt sau khi đúng', () => {
  const seen = new Set();
  for (const q of all(3)) {
    const ids = q.opts.map((o) => o.id ?? o.type);
    seen.add(ids.slice().sort().join('-'));
    const tall = q.opts.reduce((a, b) => (a.h > b.h ? a : b));
    assert.ok(tall.id === 'giraffe' || tall.type === 'palm', `cao nhất phải là hươu / cây cau: ${ids}`);
  }
  assert.ok(seen.has('elephant-giraffe') && seen.has('giraffe-hippo') && seen.has('bush-palm'));
});

test('b4: mỗi câu đúng MỘT dạng — đếm khối (1–6, 3 số liền có đáp án) hoặc xếp thấp → cao (3 thứ)', () => {
  const kinds = new Set();
  for (const q of all(4)) {
    kinds.add(q.kind);
    if (q.kind === 'count') {
      assert.equal(q.opts.length, 1);
      assert.equal(q.opts[0].type, 'tower');
      assert.equal(q.answer, q.opts[0].n);
      assert.equal(T9.stageSvg(q).split('class="block"').length - 1, q.answer);
      assert.deepEqual(q.nums, [q.nums[0], q.nums[0] + 1, q.nums[0] + 2]);
      assert.ok(q.nums.includes(q.answer));
    } else {
      assert.equal(q.kind, 'order');
      assert.equal(q.opts.length, 3);
      const order = T9.orderOf(q);
      for (let i = 1; i < order.length; i++) assert.ok(q.opts[order[i]].h > q.opts[order[i - 1]].h);
      assert.ok(T9.check(q, 'complete'));
    }
  }
  assert.deepEqual([...kinds].sort(), ['count', 'order']);
});

test('câu hỏi đúng loại (Cái nào / Con nào / Bạn nào), có tiếng Việt + tiếng Anh; trò ở tab Toán, tuổi đúng spec', () => {
  for (const level of [1, 2, 3, 4]) {
    for (const q of all(level).slice(0, 200)) {
      for (const id of T9.ask(q).ids) assert.ok(LINES[id], id);
      for (const id of composeEn(T9.ask(q).ids)) assert.ok(LINES_EN[id], id);
    }
  }
  assert.equal(LINES['t9.taller.animal'], 'Con nào cao hơn?');
  assert.equal(LINES['t9.tallest.person'], 'Bạn nào cao nhất?');
  assert.equal(LINES_EN['t9.tallest.person'], 'Who is the tallest?');
  const g = GAMES.find((x) => x.id === 'T9');
  assert.equal(g.tab, 'math');
  assert.deepEqual(g.ages, { 3: [1, 2], 4: [1, 3], 5: [1, 4] });
});

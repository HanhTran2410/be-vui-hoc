// Bảng chữ cái: nét chữ, từ liên quan (SPEC-bang-chu mục 4, 6).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LOWER, UPPER, VIEW, strokesOf, startPoint, coords, strokeInfo } from '../../app/js/strokes.js';
import { relatedWords, indexInWord, wordHtml, standsAlone } from '../../app/js/alphabet.js';
import { LETTERS, item } from '../../app/js/items.js';
import { letterInfo } from '../../app/js/letters.js';

const PATH = /^M\s*-?[\d.]+\s+-?[\d.]+(\s*[LC](\s*-?[\d.]+\s+-?[\d.]+)+)+$/;

test('đủ nét cho 29 chữ thường + 29 chữ hoa; đường nét hợp lệ, nằm trong khung', () => {
  for (const table of [LOWER, UPPER]) {
    assert.deepEqual(Object.keys(table).sort(), [...LETTERS].sort());
    for (const [ch, strokes] of Object.entries(table)) {
      assert.ok(strokes.length >= 1, ch);
      for (const d of strokes) {
        assert.match(d, PATH, `${ch}: ${d}`);
        const c = coords(d);
        for (let i = 0; i < c.length; i += 2) {
          assert.ok(c[i] >= 0 && c[i] <= VIEW.w, `${ch}: x=${c[i]}`);
          assert.ok(c[i + 1] >= 0 && c[i + 1] <= VIEW.h, `${ch}: y=${c[i + 1]}`);
        }
      }
    }
  }
});

test('chữ có dấu phụ = các nét của chữ gốc + đúng 1 nét dấu (là nét cuối)', () => {
  for (const [v, base] of [['ă', 'a'], ['â', 'a'], ['đ', 'd'], ['ê', 'e'], ['ô', 'o'], ['ơ', 'o'], ['ư', 'u']]) {
    for (const kase of ['lower', 'upper']) {
      const s = strokesOf(v, kase), b = strokesOf(base, kase);
      assert.equal(s.length, b.length + 1, `${v} ${kase}`);
      assert.deepEqual(s.slice(0, b.length), b);
    }
  }
});

test('chữ thường viết trong khung chữ thường; nét có đuôi (g p q y) xuống dưới dòng kẻ chân; chữ hoa từ dòng trên của chữ hoa', () => {
  for (const ch of ['g', 'p', 'q', 'y']) assert.ok(Math.max(...strokesOf(ch).flatMap((d) => coords(d).filter((_, i) => i % 2))) > VIEW.base);
  for (const ch of ['a', 'c', 'e', 'o', 'u', 'x']) assert.ok(Math.min(...strokesOf(ch).flatMap((d) => coords(d).filter((_, i) => i % 2))) >= VIEW.mid - 2, ch);
  for (const ch of LETTERS) {
    const ys = strokesOf(ch, 'upper').slice(0, 1).flatMap((d) => coords(d).filter((_, i) => i % 2));
    assert.ok(Math.min(...ys) >= VIEW.cap - 1, ch);
  }
  assert.deepEqual(startPoint('M72 66 C1 2 3 4 5 6'), { x: 72, y: 66 });
});

test('từ liên quan: 4 từ, có chữ đó, từ ví dụ chính đứng đầu, không trùng; chữ ở giữa từ (ă, i, ư) vẫn có đủ từ', () => {
  for (const ch of LETTERS) {
    const ws = relatedWords(ch);
    assert.equal(ws[0], letterInfo(ch).item, ch);
    assert.ok(ws.length >= 3, `${ch}: chỉ có ${ws.length} từ`);
    assert.equal(new Set(ws.map((id) => item(id).word)).size, ws.length);
    for (const id of ws) assert.ok(indexInWord(item(id).word, ch) >= 0, `${ch}: ${item(id).word}`);
  }
  assert.equal(wordHtml('con cá', 'c'), '<b class="hl">c</b>on cá');
  assert.equal(indexInWord('mặt trăng', 'ă'), 1);
  assert.equal(indexInWord('ấm', 'a'), -1, 'â khác a');
});

test('hướng viết: nét thẳng đứng viết từ trên xuống, nét ngang từ trái sang phải (mọi chữ, thường và hoa)', () => {
  for (const kase of ['lower', 'upper']) {
    for (const ch of LETTERS) {
      for (const s of strokeInfo(ch, kase)) {
        if (!/^M[\d.\s-]+L[\d.\s-]+$/.test(s.path)) continue; // chỉ nét thẳng một đoạn
        const dx = s.end.x - s.start.x, dy = s.end.y - s.start.y;
        if (Math.hypot(dx, dy) < 5) continue; // chấm (i) không có hướng
        if (Math.abs(dx) < 3) assert.ok(dy > 0, `${ch} ${kase} nét ${s.order}: phải viết từ trên xuống`);
        if (Math.abs(dy) < 3) assert.ok(dx > 0, `${ch} ${kase} nét ${s.order}: phải viết từ trái sang phải`);
      }
    }
  }
});

test('hướng viết: vòng tròn của a, ă, â, c, d, đ, g, o, ô, ơ, q bắt đầu ở phía trên rồi đi sang TRÁI (ngược chiều kim đồng hồ)', () => {
  for (const kase of ['lower', 'upper']) {
    for (const ch of ['a', 'ă', 'â', 'c', 'd', 'đ', 'g', 'o', 'ô', 'ơ', 'q']) {
      const curve = strokeInfo(ch, kase)[0]; // vòng tròn luôn là nét 1
      if (!curve.path.includes('C')) continue; // chữ hoa A, Ă, Â, D, Đ không có vòng tròn
      const c = coords(curve.path);
      assert.ok(curve.start.y <= (kase === 'lower' ? 70 : 40), `${ch} ${kase}: bắt đầu ở phía trên`);
      assert.ok(c[c.length - 2] !== undefined && c[6] < curve.start.x, `${ch} ${kase}: đi sang trái trước`);
    }
  }
});

test('mỗi nét có thứ tự, điểm đầu (chấm + số) và điểm cuối', () => {
  const b = strokeInfo('b');
  assert.deepEqual(b.map((s) => s.order), [1, 2]);
  assert.deepEqual(b[0].start, { x: 30, y: 15 });
  assert.deepEqual(b[0].end, { x: 30, y: 100 });
  for (const ch of LETTERS) for (const kase of ['lower', 'upper']) for (const s of strokeInfo(ch, kase)) {
    assert.ok(Number.isFinite(s.start.x) && Number.isFinite(s.end.y), `${ch} ${kase}`);
  }
});

test('từ liên quan: ưu tiên chữ đứng riêng (không trong chữ ghép), tránh 2 từ trùng ý (gà / gà trống, táo / táo xanh)', () => {
  assert.ok(standsAlone('nấm', 'n'));
  assert.ok(!standsAlone('ngựa', 'n'));
  assert.ok(standsAlone('ngựa vằn', 'n'), 'n trong vằn đứng riêng');
  assert.ok(!standsAlone('nho', 'n'));
  assert.ok(!standsAlone('chó', 'h'));
  assert.ok(standsAlone('hổ', 'h'));
  assert.ok(!standsAlone('giường', 'g'));
  assert.ok(standsAlone('gà', 'g'));
  const words = (ch) => relatedWords(ch).map((id) => item(id).word);
  assert.ok(!words('t').includes('táo xanh'));
  assert.ok(!(words('g').includes('gà') && words('g').includes('gà trống')));
  assert.ok(!words('g').includes('ngựa vằn'), 'đủ từ có g đứng riêng thì không lấy ngựa vằn');
  for (const ch of LETTERS) {
    const ws = words(ch);
    const pairs = ws.flatMap((a) => ws.filter((b) => b.startsWith(a + ' ')));
    assert.ok(pairs.length <= (ch === 'g' ? 1 : 0), ch + ': ' + pairs); // g thiếu từ: gấu / gấu trúc vẫn hơn ngựa vằn (g trong ng)
  }
});

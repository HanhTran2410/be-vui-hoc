// V-4: To – nhỏ, Hình khối, Thêm – bớt, Sắp thứ tự, Nhớ hình (SPEC 4.1, 4.2, 13).
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const line = (page) => page.locator('#bubble');
const round = (page) => page.locator('.round');
const Q = async (page) => JSON.parse(await round(page).getAttribute('data-q'));
const idle = async (page) => { await expect(round(page)).not.toHaveAttribute('data-busy', 'true', { timeout: 30000 }); await page.waitForTimeout(450); };
const TAB = { T5: 'math', T6: 'math', T7: 'math', L6: 'logic', L7: 'logic' };

async function openGame(page, id, { age = 5, level = 1 } = {}) {
  await page.goto('./');
  await page.evaluate(([age, id, level, tab]) => localStorage.setItem('beVuiHoc', JSON.stringify({ schemaVersion: 1, settings: { age, tab }, games: { [id]: { level, demoSeen: true } } })), [age, id, level, TAB[id]]);
  await page.reload();
  await page.click('#start');
  await page.click(`.game-card[data-id=${id}]`);
  await expect(round(page)).toBeVisible();
}

async function solve(page, id) {
  const q = await Q(page);
  if (id === 'T5') {
    if (q.kind !== 'order') return page.click(`.t5-opt[data-k="${q.answer}"]`);
    const order = [...q.rank.keys()].sort((a, b) => q.rank[a] - q.rank[b]);
    for (const k of order) await page.click(`.t5-opt[data-k="${k}"]`);
    return;
  }
  if (id === 'T6') return q.mode === 'count' ? page.click(`.t6 .num-btn[data-n="${q.answer}"]`) : page.click(`.t6 .card-pic[data-k="${q.answer}"]`);
  if (id === 'T7') return page.click(`.num-btn[data-n="${q.answer}"]`);
  if (id === 'L6') { for (let s = 0; s < q.seq.length; s++) await page.click(`.l6 .tray .card-pic[data-step="${s}"]`); return; }
  // L7: chờ hết lúc xem trước, rồi lật từng cặp
  await expect(page.locator('.mem-card.up:not(.found)')).toHaveCount(0, { timeout: 6000 });
  for (const cardId of [...new Set(q.cards)]) {
    for (const c of await page.locator(`.mem-card[data-id="${cardId}"]`).all()) await c.click();
  }
}

async function playRound(page, id) {
  for (let k = 0; k < 5; k++) {
    await expect(page.locator('.progress5 i.done')).toHaveCount(k, { timeout: 15000 });
    await expect(page.locator('.progress5 i').nth(k)).toHaveClass(/now/);
    await expect(round(page)).not.toHaveAttribute('data-busy', 'true', { timeout: 30000 });
    await solve(page, id);
  }
  await expect(page.locator('.overlay.round-end')).toBeVisible({ timeout: 8000 });
}

test('mọi trò đã mở: không còn thẻ "Sắp có" ở cả 3 tab (5 tuổi)', async ({ page }) => {
  await openGame(page, 'T5');
  await page.click('#btn-home');
  for (const tab of ['math', 'logic', 'letters']) {
    await page.click(`.home-tab[data-tab=${tab}]`);
    await expect(page.locator('.game-card.soon')).toHaveCount(0);
  }
});

for (const [id, level] of [['T5', 1], ['T5', 4], ['T6', 2], ['T6', 3], ['T6', 4], ['T6', 5], ['T6', 7], ['T7', 1], ['T7', 3], ['L6', 1], ['L6', 3], ['L7', 2], ['L7', 4]]) {
  test(`${id} bậc ${level}: chơi hết một lượt → "Giỏi quá!"`, async ({ page }) => {
    test.setTimeout(180_000);
    await openGame(page, id, { level });
    await playRound(page, id);
  });
}

test('T7: Cú kể chuyện từng bước, con vật bơi / bay vào hoặc đi ra; bé chưa chạm được lúc Cú kể', async ({ page }) => {
  await openGame(page, 'T7', { age: 4, level: 1 });
  await expect(round(page)).toHaveAttribute('data-busy', 'true');
  const q = await Q(page);
  await expect(line(page)).toHaveAttribute('data-line', /^t7\.have\+num\.\d\+item\./);
  await expect(page.locator('.actor.arrived')).toHaveCount(q.b, { timeout: 15000 });
  await expect(line(page)).toHaveAttribute('data-line', 't7.now', { timeout: 15000 });
  await idle(page);
  await page.click(`.num-btn[data-n="${q.answer}"]`);
  await expect(page.locator('.progress5 i.done')).toHaveCount(1);
});

test('L6: chạm sai thứ tự → tranh lắc, tính một lần thử; đúng → vào ô số', async ({ page }) => {
  await openGame(page, 'L6', { age: 4, level: 2 });
  await page.click('.l6 .tray .card-pic[data-step="1"]');
  await expect(line(page)).toHaveAttribute('data-line', 'common.tryAgain');
  await idle(page);
  await page.click('.l6 .tray .card-pic[data-step="0"]');
  await expect(page.locator('.slot[data-slot="0"] .card-pic')).toHaveCount(1);
});

test('L7: lật hai thẻ khác nhau → úp lại, KHÔNG tính sai (không "Con thử lại"); đúng cặp → giữ ngửa', async ({ page }) => {
  await openGame(page, 'L7', { age: 5, level: 3 });
  const q = await Q(page);
  const [a, b] = [...new Set(q.cards)];
  await page.locator(`.mem-card[data-id="${a}"]`).first().click();
  await page.locator(`.mem-card[data-id="${b}"]`).first().click();
  await expect(page.locator('.mem-card.up')).toHaveCount(0, { timeout: 3000 });
  await expect(line(page)).not.toHaveAttribute('data-line', 'common.tryAgain');
  await expect(round(page)).not.toHaveAttribute('data-attempts', /./);
  for (const c of await page.locator(`.mem-card[data-id="${a}"]`).all()) await c.click();
  await expect(page.locator('.mem-card.found')).toHaveCount(2);
});

test('T6 bậc 4: có hình ngôi sao / trái tim / bầu dục; sai 3 lần → hình mẫu hiện ra', async ({ page }) => {
  await openGame(page, 'T6', { level: 4 });
  const q = await Q(page);
  await expect(page.locator('.t6 .card-pic svg.shape')).toHaveCount(4);
  const wrong = [...q.opts.keys()].find((k) => k !== q.answer);
  for (let t = 0; t < 3; t++) { await idle(page); await page.click(`.t6 .card-pic[data-k="${wrong}"]`); }
  await expect(page.locator('.hint-box svg.shape.model')).toBeVisible({ timeout: 8000 });
});

for (const [label, w, h] of [['điện thoại', 390, 844], ['iPad dọc', 820, 1180]]) {
  test(`${label}: các trò V-4 nằm gọn trong màn hình`, async ({ page }) => {
    for (const [id, sel, level] of [['T5', '.t5-opt', 4], ['T6', '.card-pic', 4], ['T6', '.num-btn, .scene-box', 7], ['T7', '.num-btn, .scene', 3], ['L6', '.card-pic, .slot', 3], ['L7', '.mem-card', 4]]) {
      await page.setViewportSize({ width: w, height: h });
      await openGame(page, id, { level });
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), id).toBe(false);
      for (const b of await page.locator(sel).all()) {
        const box = await b.boundingBox();
        expect(box.width, `${id} rộng`).toBeGreaterThanOrEqual(56);
        expect(box.x + box.width, id).toBeLessThanOrEqual(w + 1);
        expect(box.y + box.height, `${id} nằm trong màn hình`).toBeLessThanOrEqual(h + 1);
      }
    }
  });
}

test('T6 bậc 5: 4 thẻ cùng màu, có đúng một cặp hình dễ nhầm', async ({ page }) => {
  await openGame(page, 'T6', { level: 5 });
  let q = await Q(page);
  for (let k = 0; k < 5 && q.mode !== 'shape'; k++) { await solve(page, 'T6'); await expect(round(page)).not.toHaveAttribute('data-busy', 'true', { timeout: 20000 }); await page.waitForTimeout(1500); q = await Q(page); }
  expect(q.mode).toBe('shape');
  const fills = await page.locator('.t6 .card-pic svg.shape > g').evaluateAll((gs) => gs.map((g) => g.getAttribute('fill')));
  expect(new Set(fills).size).toBe(1);
});

test('T6 tranh ghép (bậc 7): Cú hỏi đếm hình; sai 2 lần → hình được hỏi sáng LẦN LƯỢT; sai 3 lần → có số trên từng hình', async ({ page }) => {
  await openGame(page, 'T6', { level: 7 });
  const q = await Q(page);
  expect(q.mode).toBe('count');
  await expect(page.locator('#bubble')).toHaveAttribute('data-line', /^t6\.count\+shape\.[a-z]+\+t6\.count2$/);
  await expect(page.locator('.scene-svg .sc-shape')).not.toHaveCount(0);
  const wrong = q.nums.find((n) => n !== q.answer);
  await idle(page);
  // Mỗi lần giao diện đổi, ghi lại số hình đang sáng: sáng LẦN LƯỢT thì số đó đi qua 1, 2, 3… (không nhảy thẳng lên đáp án).
  // (Không dùng đồng hồ lấy mẫu — máy bận thì đồng hồ trễ, đo sai.)
  await page.evaluate(() => {
    window.__seen = new Set();
    new MutationObserver(() => window.__seen.add(document.querySelectorAll('.sc-shape.lit').length))
      .observe(document.querySelector('.scene-svg'), { attributes: true, attributeFilter: ['class'], subtree: true });
  });
  const wrongBtn = `.t6 .num-btn[data-n="${wrong}"]`;
  await page.click(wrongBtn);
  await idle(page);
  await page.click(wrongBtn);
  await expect(page.locator('.sc-shape.lit')).toHaveCount(q.answer, { timeout: 20000 });
  const seen = await page.evaluate(() => [...window.__seen].sort((a, b) => a - b));
  for (let n = 1; n <= q.answer; n++) expect(seen, `không thấy lúc ${n} hình sáng`).toContain(n);
  expect(Math.max(...seen)).toBe(q.answer);
  const lit = await page.locator('.sc-shape.lit').evaluateAll((gs) => gs.map((g) => g.dataset.shape));
  expect(lit.every((s) => s === q.target)).toBe(true);
  await idle(page);
  await page.click(wrongBtn);
  await expect(page.locator('.scene-svg .sc-num')).toHaveCount(q.answer, { timeout: 20000 });
});

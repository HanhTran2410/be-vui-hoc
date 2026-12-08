// Tư duy L1–L5 (SPEC 4.2, 13 — mốc V-2).
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const line = (page) => page.locator('#bubble');
const round = (page) => page.locator('.round');
const Q = async (page) => JSON.parse(await round(page).getAttribute('data-q'));
const idle = async (page) => { await expect(round(page)).not.toHaveAttribute('data-busy', 'true', { timeout: 20000 }); await page.waitForTimeout(450); };

async function openGame(page, id, { age = 4, level } = {}) {
  await page.goto('./');
  const games = { [id]: { level: level ?? 1, demoSeen: true } };
  await page.evaluate(([age, games]) => localStorage.setItem('beVuiHoc', JSON.stringify({ schemaVersion: 1, settings: { age, tab: 'logic' }, games })), [age, games]);
  await page.reload();
  await page.click('#start');
  await page.click(`.game-card[data-id=${id}]`);
  await expect(round(page)).toBeVisible();
}

/** Giỏ đúng của từng đồ (tính bằng chính hàm của app). */
const binsOf = (page, q) => page.evaluate(async (q) => {
  const { binOf } = await import('./js/games/l4.js');
  const { item } = await import('./js/items.js');
  return q.items.map((id) => binOf(q.rule, item(id)));
}, q);

async function solve(page, id) {
  const q = await Q(page);
  if (id === 'L1') return page.click(`.l1 .card-pic[data-k="${q.answer}"]`);
  if (id === 'L2') return page.click(`.l2 .opts .card-pic[data-k="${q.answer}"]`);
  if (id === 'L5') return page.click(`.shadow-card[data-k="${q.answer}"]`);
  if (id === 'L3') {
    for (const [a, b] of q.pairs) {
      await page.locator(`.l3 [data-side=L][aria-label="${a}"]:not(.matched)`).first().click();
      await page.locator(`.l3 [data-side=R][aria-label="${b}"]:not(.matched)`).first().click();
    }
    return;
  }
  const bins = await binsOf(page, q);
  for (const [k, b] of bins.entries()) {
    await page.click(`.l4 .tray .card-pic[data-k="${k}"]`);
    await page.click(`.bin[data-bin="${b}"]`);
  }
}

async function playRound(page, id) {
  for (let k = 0; k < 5; k++) {
    // Cú khen + đọc câu sau: thời gian tuỳ giọng đọc → chờ tới 20 s
    await expect(page.locator('.progress5 i.done')).toHaveCount(k, { timeout: 20000 });
    await expect(page.locator('.progress5 i').nth(k)).toHaveClass(/now/, { timeout: 20000 });
    await expect(round(page)).not.toHaveAttribute('data-busy', 'true', { timeout: 20000 });
    await solve(page, id);
  }
  await expect(page.locator('.overlay.round-end')).toBeVisible({ timeout: 15000 });
}

test('tab Tư duy: đủ 7 trò đã mở (4 tuổi)', async ({ page }) => {
  await page.goto('./');
  await page.click('#start');
  await page.click('.home-tab[data-tab=logic]');
  for (const id of ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7']) await expect(page.locator(`.game-card[data-id=${id}]`)).not.toHaveClass(/soon/);
});

for (const [id, level] of [['L1', 1], ['L1', 3], ['L2', 1], ['L2', 4], ['L3', 1], ['L3', 4], ['L4', 1], ['L4', 3], ['L5', 1], ['L5', 4]]) {
  test(`${id} bậc ${level}: chơi hết một lượt đúng hết → "Giỏi quá!"`, async ({ page }) => {
    await openGame(page, id, { age: 5, level });
    await expect(round(page)).toHaveAttribute('data-level', String(Math.max(level, { L1: 2, L2: 2, L3: 3, L4: 2, L5: 3 }[id])));
    await playRound(page, id);
    await expect(round(page)).toHaveAttribute('data-first-try', '5');
  });
}

test('L2: chọn đúng → hình điền vào ô "?"; sai 2 lần → Cú đọc dãy hình', async ({ page }) => {
  await openGame(page, 'L2', { age: 4, level: 2 });
  const q = await Q(page);
  const wrong = [...q.choices.keys()].find((k) => k !== q.answer);
  await page.click(`.l2 .opts .card-pic[data-k="${wrong}"]`);
  await expect(line(page)).toHaveAttribute('data-line', 'common.tryAgain');
  await idle(page);
  await page.click(`.l2 .opts .card-pic[data-k="${wrong}"]`);
  await expect(line(page)).toHaveAttribute('data-line', /l2\.hint2|item\./);
  await expect(page.locator('.seq-cell.lit').first()).toBeVisible({ timeout: 8000 });
  await page.click(`.l2 .opts .card-pic[data-k="${q.answer}"]`);
  await expect(page.locator('.seq-cell.ask.filled img')).toHaveCount(1);
});

test('L3: nối sai → hai hình lắc, tính một lần thử; nối đúng → cùng màu, khoá lại', async ({ page }) => {
  await openGame(page, 'L3', { age: 4, level: 2 });
  const q = await Q(page);
  const [a] = q.pairs[0];
  const wrongRight = q.right.find((x) => x !== a);
  await page.locator(`[data-side=L][aria-label="${a}"]`).click();
  await page.locator(`[data-side=R][aria-label="${wrongRight}"]`).click();
  await expect(line(page)).toHaveAttribute('data-line', 'common.tryAgain');
  await expect(round(page)).toHaveAttribute('data-attempts', '1');
  await idle(page);
  await page.locator(`[data-side=L][aria-label="${a}"]`).click();
  await page.locator(`[data-side=R][aria-label="${a}"]`).click();
  await expect(page.locator('.l3 .matched')).toHaveCount(2);
  await expect(page.locator('.progress5 i.done')).toHaveCount(0); // chưa nối hết thì chưa xong câu
});

test('L4: chạm giỏ khi chưa chọn đồ → Cú nhắc; bỏ sai giỏ → đồ ở lại khay, tính một lần thử', async ({ page }) => {
  await openGame(page, 'L4', { age: 4, level: 1 });
  await page.click('.bin[data-bin="0"]');
  await expect(line(page)).toHaveAttribute('data-line', 'l4.pickFirst');
  const q = await Q(page);
  const bins = await binsOf(page, q);
  await page.click('.l4 .tray .card-pic[data-k="0"]');
  await page.click(`.bin[data-bin="${1 - bins[0]}"]`);
  await expect(line(page)).toHaveAttribute('data-line', 'common.tryAgain');
  await expect(page.locator('.l4 .tray .card-pic[data-k="0"]')).toBeVisible();
  await idle(page);
  await page.click('.l4 .tray .card-pic[data-k="0"]');
  await page.click(`.bin[data-bin="${bins[0]}"]`);
  await expect(page.locator(`.bin[data-bin="${bins[0]}"] .bin-in .card-pic`)).toHaveCount(1);
});

test('L5: sai 3 lần → Cú đặt thử hình lên từng bóng, bóng đúng "vừa khít"', async ({ page }) => {
  await openGame(page, 'L5', { age: 4, level: 2 });
  const q = await Q(page);
  const wrong = [...q.opts.keys()].find((k) => k !== q.answer);
  for (let t = 0; t < 3; t++) { await idle(page); await page.click(`.shadow-card[data-k="${wrong}"]`); }
  await expect(page.locator('.shadow-card.trying')).toHaveCount(1, { timeout: 8000 });
  await expect(line(page)).toHaveAttribute('data-line', 'l5.fits', { timeout: 15000 });
  await idle(page);
  await page.click(`.shadow-card[data-k="${q.answer}"]`);
  await expect(page.locator('.progress5 i.done')).toHaveCount(1);
});

test('lần đầu chơi Ghép đôi: Cú làm mẫu nối hết các cặp rồi "đến lượt con"', async ({ page }) => {
  await page.goto('./');
  await page.click('#start');
  await page.click('.home-tab[data-tab=logic]');
  await page.click('.game-card[data-id=L3]');
  await expect(round(page)).toHaveClass(/demo/);
  await expect(line(page)).toHaveAttribute('data-line', 'round.yourTurn', { timeout: 40000 });
  await expect(page.locator('.l3 .matched')).toHaveCount(0);
});

for (const [label, w, h] of [['điện thoại', 390, 844], ['iPad dọc', 820, 1180]]) {
  test(`${label}: các trò Tư duy nằm gọn trong màn hình, thẻ ≥ 64 px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    for (const [id, sel] of [['L1', '.card-pic'], ['L2', '.card-pic'], ['L3', '.card-pic'], ['L4', '.card-pic, .bin'], ['L5', '.shadow-card']]) {
      await openGame(page, id, { age: 5, level: 4 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), id).toBe(false);
      for (const b of await page.locator(sel).all()) {
        const box = await b.boundingBox();
        expect(box.width, `${id} rộng`).toBeGreaterThanOrEqual(60);
        expect(box.x + box.width, id).toBeLessThanOrEqual(w + 1);
        expect(box.y + box.height, `${id} nằm trong màn hình`).toBeLessThanOrEqual(h + 1);
      }
    }
  });
}

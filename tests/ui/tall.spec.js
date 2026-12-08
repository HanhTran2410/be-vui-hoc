// T9 Cao – thấp (SPEC-v6 C, E.3).
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const round = (page) => page.locator('.round');
const line = (page) => page.locator('#bubble');
const Q = async (page) => JSON.parse(await round(page).getAttribute('data-q'));
const idle = async (page) => { await expect(round(page)).not.toHaveAttribute('data-busy', 'true', { timeout: 20000 }); await page.waitForTimeout(450); };

async function openT9(page, level, age = 5) {
  await page.goto('./');
  await page.evaluate(([level, age]) => localStorage.setItem('beVuiHoc', JSON.stringify({ schemaVersion: 1, settings: { age, tab: 'math' }, games: { T9: { level, demoSeen: true } } })), [level, age]);
  await page.reload();
  await page.click('#start');
  await page.click('.game-card[data-id=T9]');
  await expect(round(page)).toBeVisible();
}
const optSel = (k) => `.stage-svg .opt[data-k="${k}"] .opt-hit`;

test('b1: 2 thứ trên cùng một đường đất; chạm đúng cái cao / thấp hơn → khen, sang câu', async ({ page }) => {
  await openT9(page, 1, 3);
  const q = await Q(page);
  await expect(page.locator('.stage-svg .ground')).toHaveCount(1);
  await expect(page.locator('.stage-svg .opt')).toHaveCount(2);
  await expect(line(page)).toHaveAttribute('data-line', /^t9\.(taller|shorter)\.thing$/);
  await idle(page);
  await page.locator(optSel(q.answer)).dispatchEvent('click');
  await expect(line(page)).toHaveAttribute('data-line', /^praise\./, { timeout: 5000 });
  await expect(page.locator('.progress5 i.done')).toHaveCount(1);
});

test('b2 sai 3 lần: vạch gạch ngang ở đỉnh cái cao / thấp nhất; Cú bảo so đỉnh', async ({ page }) => {
  await openT9(page, 2);
  const q = await Q(page);
  const wrong = [0, 1, 2].find((k) => k !== q.answer);
  for (let t = 0; t < 2; t++) { await idle(page); await page.locator(optSel(wrong)).dispatchEvent('click'); }
  await expect(line(page)).toHaveAttribute('data-line', /^t9\.hint2(low)?$/);
  await idle(page);
  await page.locator(optSel(wrong)).dispatchEvent('click');
  await expect(page.locator(`.stage-svg .top-line[data-k="${q.answer}"]`)).toHaveCount(1, { timeout: 8000 });
  await expect(line(page)).toHaveAttribute('data-line', 't9.lineUp');
});

test('b3 cao khác to: đúng → Cú chốt "To chưa chắc đã cao…"', async ({ page }) => {
  await openT9(page, 3);
  const q = await Q(page);
  await idle(page);
  await page.locator(optSel(q.answer)).dispatchEvent('click');
  await expect(line(page)).toHaveAttribute('data-line', /^praise\.\d\+t9\.notBig$/, { timeout: 5000 });
});

test('b4 xếp thấp → cao: chạm sai KHÔNG xoá các bước đúng; xếp xong → khen', async ({ page }) => {
  await openT9(page, 4);
  let q = await Q(page);
  for (let k = 0; k < 6 && q.kind !== 'order'; k++) {
    await idle(page);
    await page.click(`.t9 .num-btn[data-n="${q.answer}"]`);
    await expect(page.locator('.progress5 i.done')).toHaveCount(k + 1, { timeout: 8000 });
    await expect(page.locator('.progress5 i').nth(k + 1)).toHaveClass(/now/, { timeout: 20000 });
    q = await Q(page);
  }
  expect(q.kind).toBe('order');
  const order = [...q.opts.keys()].sort((a, b) => q.opts[a].h - q.opts[b].h);
  await idle(page);
  await page.locator(optSel(order[0])).dispatchEvent('click');
  await expect(page.locator(`.stage-svg .opt[data-k="${order[0]}"]`)).toHaveClass(/placed/);
  await page.locator(optSel(order[2])).dispatchEvent('click'); // sai: chưa đến lượt cái cao nhất
  await idle(page);
  await expect(page.locator(`.stage-svg .opt[data-k="${order[0]}"]`)).toHaveClass(/placed/); // bước đúng vẫn giữ
  await expect(page.locator('.stage-svg .opt.placed')).toHaveCount(1);
  await page.locator(optSel(order[1])).dispatchEvent('click');
  await page.locator(optSel(order[2])).dispatchEvent('click');
  await expect(page.locator('.stage-svg .opt.placed')).toHaveCount(3);
  await expect(line(page)).toHaveAttribute('data-line', /^praise\./, { timeout: 5000 });
});

test('b4 đếm khối: Cú hỏi "Tháp này cao mấy khối?"; sai 2 lần → khối sáng lần lượt', async ({ page }) => {
  await openT9(page, 4);
  let q = await Q(page);
  for (let k = 0; k < 6 && q.kind !== 'count'; k++) {
    const order = [...q.opts.keys()].sort((a, b) => q.opts[a].h - q.opts[b].h);
    await idle(page);
    for (const i of order) await page.locator(optSel(i)).dispatchEvent('click');
    await expect(page.locator('.progress5 i.done')).toHaveCount(k + 1, { timeout: 8000 });
    await expect(page.locator('.progress5 i').nth(k + 1)).toHaveClass(/now/, { timeout: 20000 });
    q = await Q(page);
  }
  expect(q.kind).toBe('count');
  await expect(line(page)).toHaveAttribute('data-line', 't9.count');
  const wrong = q.nums.find((n) => n !== q.answer);
  for (let t = 0; t < 2; t++) { await idle(page); await page.click(`.t9 .num-btn[data-n="${wrong}"]`); }
  await expect(page.locator('.stage-svg .block.lit')).toHaveCount(q.answer, { timeout: 20000 });
});

test('tiếng Anh: tên trò và câu hỏi', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => localStorage.setItem('beVuiHoc', JSON.stringify({ schemaVersion: 1, settings: { age: 5, tab: 'math', lang: 'en' }, games: { T9: { level: 2, demoSeen: true } } })));
  await page.reload();
  await page.click('#start');
  await expect(page.locator('.game-card[data-id=T9] .name')).toHaveText('Tall and short');
  await page.click('.game-card[data-id=T9]');
  await expect(line(page)).toContainText(/^(Which one is the (tallest|shortest)\?|Who is the (tallest|shortest)\?)$/);
});

for (const [label, w, h] of [['điện thoại', 390, 844], ['iPad ngang', 1180, 820]]) {
  test(`${label}: sân khấu cao – thấp nằm gọn, không tràn; vùng chạm mỗi lựa chọn đủ to`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    for (const level of [2, 3]) {
      await openT9(page, level);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
      const box = await page.locator('.stage-svg').boundingBox();
      expect(box.x + box.width).toBeLessThanOrEqual(w + 1);
      expect(box.y + box.height).toBeLessThanOrEqual(h + 1);
      for (const hit of await page.locator('.opt-hit').all()) expect((await hit.boundingBox()).width).toBeGreaterThanOrEqual(56);
    }
  });
}

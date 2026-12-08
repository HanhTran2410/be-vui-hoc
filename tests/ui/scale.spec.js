// T8 Nặng – nhẹ: cái cân (SPEC-v6 B, E.2).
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
const scale = (page) => page.locator('.scale-svg');

async function openT8(page, level, age = 5) {
  await page.goto('./');
  await page.evaluate(([level, age]) => localStorage.setItem('beVuiHoc', JSON.stringify({ schemaVersion: 1, settings: { age, tab: 'math' }, games: { T8: { level, demoSeen: true } } })), [level, age]);
  await page.reload();
  await page.click('#start');
  await page.click('.game-card[data-id=T8]');
  await expect(round(page)).toBeVisible();
}

test('thẻ "Nặng – nhẹ" ở tab Toán (cả bé 3 tuổi)', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => localStorage.setItem('beVuiHoc', JSON.stringify({ schemaVersion: 1, settings: { age: 3, tab: 'math' } })));
  await page.reload();
  await page.click('#start');
  await expect(page.locator('.game-card[data-id=T8] .name')).toHaveText('Nặng – nhẹ');
});

test('b1: cân đứng yên (khoá) đến khi bé chạm; chạm bên nặng → cân nghiêng về bên đó, Cú khen, sang câu', async ({ page }) => {
  await openT8(page, 1);
  const q = await Q(page);
  await expect(scale(page)).toHaveAttribute('data-tilt', '0');
  await expect(line(page)).toHaveAttribute('data-line', 't8.heavier');
  await idle(page);
  await page.click(`.pan[data-side=${q.answer}]`);
  await expect(scale(page)).toHaveAttribute('data-tilt', q.answer);
  await expect(line(page)).toHaveAttribute('data-line', /^praise\./, { timeout: 5000 });
  await expect(page.locator('.progress5 i.done')).toHaveCount(1);
});

test('b1 chạm sai: cân vẫn nghiêng ĐÚNG về bên nặng để bé tự thấy; Cú bảo thử lại; sai lần 2 → "bên nào thấp xuống là bên nặng hơn"', async ({ page }) => {
  await openT8(page, 1);
  const q = await Q(page);
  const wrong = q.answer === 'L' ? 'R' : 'L';
  await idle(page);
  await page.click(`.pan[data-side=${wrong}]`);
  await expect(scale(page)).toHaveAttribute('data-tilt', q.answer);
  await expect(line(page)).toHaveAttribute('data-line', 'common.tryAgain');
  await idle(page);
  await page.click(`.pan[data-side=${wrong}]`);
  await expect(line(page)).toHaveAttribute('data-line', 't8.hint2');
  await idle(page);
  await page.click(`.pan[data-side=${q.answer}]`);
  await expect(page.locator('.progress5 i.done')).toHaveCount(1, { timeout: 8000 });
});

test('b2 đọc cân: cân nghiêng SẴN trước khi Cú hỏi; 2 hộp quà; trả lời theo câu hỏi nặng hơn / nhẹ hơn', async ({ page }) => {
  await openT8(page, 2);
  for (let k = 0; k < 2; k++) {
    const q = await Q(page);
    await expect(scale(page)).toHaveAttribute('data-tilt', q.heavy);
    await expect(page.locator('.gift-box')).toHaveCount(2);
    await expect(line(page)).toHaveAttribute('data-line', q.ask === 'heavier' ? 't8.boxHeavier' : 't8.boxLighter');
    await idle(page);
    await page.click(`.pan[data-side=${q.answer}]`);
    await expect(page.locator('.progress5 i.done')).toHaveCount(k + 1, { timeout: 8000 });
    await expect(page.locator('.progress5 i').nth(k + 1)).toHaveClass(/now/, { timeout: 20000 });
  }
});

test('b3 to chưa chắc đã nặng: đúng → Cú chốt "… to nhưng nhẹ lắm!"', async ({ page }) => {
  await openT8(page, 3);
  const q = await Q(page);
  await idle(page);
  await page.click(`.pan[data-side=${q.answer}]`);
  await expect(line(page)).toHaveAttribute('data-line', new RegExp(`^praise\\.\\d\\+item\\.${q.big}\\+t8\\.butLight$`), { timeout: 5000 });
});

test('b4 cân bằng khối: cân thăng bằng, số khối đúng; sai 2 lần → các khối sáng lần lượt, Cú đếm', async ({ page }) => {
  await openT8(page, 4);
  const q = await Q(page);
  await expect(scale(page)).toHaveAttribute('data-tilt', '0');
  await expect(page.locator('.scale-svg .block')).toHaveCount(q.answer);
  await expect(line(page)).toHaveAttribute('data-line', new RegExp(`^item\\.${q.item}\\+t8\\.blocks$`));
  const wrong = q.nums.find((n) => n !== q.answer);
  await idle(page);
  await page.click(`.t8 .num-btn[data-n="${wrong}"]`);
  await idle(page);
  await page.click(`.t8 .num-btn[data-n="${wrong}"]`);
  await expect(page.locator('.scale-svg .block.lit')).toHaveCount(q.answer, { timeout: 20000 });
  await idle(page);
  await page.click(`.t8 .num-btn[data-n="${q.answer}"]`);
  await expect(page.locator('.progress5 i.done')).toHaveCount(1, { timeout: 8000 });
});

test('tiếng Anh: câu hỏi cân bằng khối đúng ngữ pháp', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => localStorage.setItem('beVuiHoc', JSON.stringify({ schemaVersion: 1, settings: { age: 5, tab: 'math', lang: 'en' }, games: { T8: { level: 4, demoSeen: true } } })));
  await page.reload();
  await page.click('#start');
  await expect(page.locator('.game-card[data-id=T8] .name')).toHaveText('Heavy and light');
  await page.click('.game-card[data-id=T8]');
  await expect(line(page)).toContainText(/^The .+ is as heavy as how many blocks\?/);
});

for (const [label, w, h] of [['điện thoại', 390, 844], ['iPad ngang', 1180, 820]]) {
  test(`${label}: cái cân và nút nằm gọn trong màn hình, đĩa cân đủ to để chạm`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    for (const level of [1, 4]) {
      await openT8(page, level);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
      const box = await scale(page).boundingBox();
      expect(box.x + box.width).toBeLessThanOrEqual(w + 1);
      expect(box.y + box.height).toBeLessThanOrEqual(h + 1);
      for (const p of await page.locator('.pan-hit').all()) {
        const b = await p.boundingBox();
        expect(b.width).toBeGreaterThanOrEqual(64);
      }
      for (const b of await page.locator('.t8 .num-btn').all()) expect((await b.boundingBox()).y + 40).toBeLessThanOrEqual(h);
    }
  });
}

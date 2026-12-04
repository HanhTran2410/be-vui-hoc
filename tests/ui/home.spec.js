// Trang chủ 3 tab, tuổi, Góc bố mẹ, offline, màn hình (SPEC mục 3, 11, 12, 13 — mốc V-0).
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const READY = `__ready-${JSON.parse(readFileSync('package.json', 'utf8')).version}`;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const line = (page) => page.locator('#bubble');
const cards = (page) => page.locator('.game-card').evaluateAll((els) => els.map((e) => e.dataset.id));

async function openParents(page) {
  await page.waitForSelector('body[data-ready=true]');
  const box = await page.locator('#parents').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(3200);
  await page.mouse.up();
  const ans = await page.locator('.overlay').getAttribute('data-answer');
  await page.locator(`.overlay [data-n="${ans}"]`).click();
  await expect(page.locator('#title')).toHaveText('Góc bố mẹ');
}

test('chạy dưới /be-vui-hoc/: không 404, không lỗi JS; màn chào → trang chủ, Cú chào', async ({ page }) => {
  const bad = [];
  page.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
  page.on('pageerror', (e) => bad.push(`JS: ${e.message}`));
  await page.goto('./');
  await expect(page.locator('.logo')).toHaveText('Bé Vui Học');
  await expect(page.locator('.splash-pics img')).toHaveCount(5);
  await page.click('#start');
  await expect(page.locator('#title')).toHaveText('Bé Vui Học');
  await expect(line(page)).toHaveAttribute('data-line', 'common.welcome+common.chooseTab');
  await expect(page.locator('.home-tab')).toHaveCount(3);
  await expect(page.locator('.game-card img.card-ic').first()).toBeVisible();
  expect(page.url()).toContain('/be-vui-hoc/');
  expect(bad).toEqual([]);
});

test('3 tab: Toán / Tư duy / Chữ đổi danh sách trò; tab được nhớ; trò chưa có → "Sắp có"', async ({ page }) => {
  await page.goto('./');
  await page.click('#start');
  expect(await cards(page)).toEqual(['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']);
  await page.click('.home-tab[data-tab=logic]');
  await expect(line(page)).toHaveAttribute('data-line', 'common.tab.logic');
  expect(await cards(page)).toEqual(['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7']);
  await page.click('.home-tab[data-tab=letters]');
  expect(await cards(page)).toEqual(['C1', 'C2', 'C3']); // 4 tuổi: chưa có Hoa – thường
  await page.reload();
  await page.click('#start');
  await expect(page.locator('.home-tab[data-tab=letters]')).toHaveClass(/on/);
  await page.click('.home-tab[data-tab=math]');
  await page.click('.game-card[data-id=T5]'); // trò chưa làm (mốc V-4)
  await expect(line(page)).toHaveAttribute('data-line', 'common.comingSoon');
  await expect(page.locator('#title')).toHaveText('Bé Vui Học');
});

test('Góc bố mẹ: nhấn giữ + phép nhân; đổi tuổi 3 → ẩn Thêm – bớt, Sắp thứ tự, Chữ đầu; 5 tuổi → có Hoa – thường', async ({ page }) => {
  await page.goto('./');
  await page.click('#start');
  await page.click('#parents'); // chạm nhanh không vào được
  await expect(page.locator('.overlay')).toHaveCount(0);
  await openParents(page);
  await expect(page.locator('.age-btn[data-age="4"]')).toHaveClass(/primary/);
  await page.click('.age-btn[data-age="3"]');
  await expect(page.locator('.age-btn[data-age="3"]')).toHaveClass(/primary/);
  await expect(page.locator('tr[data-game=T7]')).toHaveCount(0);
  await page.click('#btn-home');
  expect(await cards(page)).not.toContain('T7');
  await page.click('.home-tab[data-tab=logic]');
  expect(await cards(page)).not.toContain('L6');
  await page.click('.home-tab[data-tab=letters]');
  expect(await cards(page)).toEqual(['C1', 'C2']);
  await openParents(page);
  await page.click('.age-btn[data-age="5"]');
  await page.click('#btn-home');
  expect(await cards(page)).toEqual(['C1', 'C2', 'C3', 'C4']);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('beVuiHoc')));
  expect(saved.settings.age).toBe(5);
  expect(saved.schemaVersion).toBe(1);
});

test('Góc bố mẹ: tắt giọng Cú → vẫn hiện bong bóng chữ; có thông tin giấy phép Fluent Emoji', async ({ page }) => {
  await page.goto('./');
  await page.click('#start');
  await openParents(page);
  await expect(page.locator('.credits')).toContainText('Fluent Emoji');
  await page.uncheck('#speech-on');
  await page.click('#btn-home');
  await page.click('.home-tab[data-tab=math]');
  await page.click('.home-tab[data-tab=logic]');
  await expect(line(page)).toHaveAttribute('data-line', 'common.tab.logic');
  await expect(line(page)).toHaveAttribute('data-source', 'muted');
  await expect(line(page)).toHaveText(/Tư duy/);
});

test('offline: tải app một lần, tắt mạng, tải lại → mở được, đủ ảnh', async ({ page, context }) => {
  await page.goto('./');
  await page.evaluate(async (ready) => {
    await navigator.serviceWorker.ready;
    for (let i = 0; i < 150 && !(await caches.match(ready)); i++) await new Promise((r) => setTimeout(r, 100));
  }, READY);
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await page.click('#start');
  await expect(page.locator('.game-card')).toHaveCount(7);
  const broken = await page.locator('.game-card img').evaluateAll((imgs) => Promise.all(imgs.map((i) => i.decode().then(() => 0, () => 1))));
  expect(broken.reduce((a, b) => a + b, 0)).toBe(0);
});

for (const [label, w, h] of [['iPad ngang', 1180, 820], ['iPad dọc', 820, 1180], ['điện thoại', 390, 844]]) {
  test(`màn hình ${label}: trang chủ không tràn, thẻ trò và tab đủ to (≥ 64 px)`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto('./');
    await page.click('#start');
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    for (const sel of ['.home-tab[data-tab=math]', '.game-card[data-id=T1]']) {
      const b = await page.locator(sel).boundingBox();
      expect(b.height).toBeGreaterThanOrEqual(64);
      expect(b.x + b.width).toBeLessThanOrEqual(w);
    }
  });
}

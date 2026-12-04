// V-5: album sticker, nhắc nghỉ, điều bé hay nhầm (SPEC 3.5, 12, 13).
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const line = (page) => page.locator('#bubble');
const round = (page) => page.locator('.round');
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('beVuiHoc')));

async function start(page, extra = {}) {
  await page.goto('./');
  await page.evaluate((d) => localStorage.setItem('beVuiHoc', JSON.stringify({ schemaVersion: 1, settings: { age: 4, tab: 'math' }, games: { T4: { level: 2, demoSeen: true } }, ...d })), extra);
  await page.reload();
  await page.click('#start');
}

/** Chơi hết một lượt trò Chữ số (đúng hết). */
async function playT4(page) {
  await page.click('.game-card[data-id=T4]');
  for (let k = 0; k < 5; k++) {
    await expect(page.locator('.progress5 i').nth(k)).toHaveClass(/now/);
    await expect(round(page)).not.toHaveAttribute('data-busy', 'true');
    const a = JSON.parse(await round(page).getAttribute('data-answer'));
    await page.click(`[data-n="${a}"]`);
  }
  await expect(page.locator('.overlay.round-end')).toBeVisible({ timeout: 8000 });
}

test('hết lượt: luôn nhận 1 sticker theo thứ tự (con chó đầu tiên), Cú đọc tên sticker; Album hiện 1/60', async ({ page }) => {
  await start(page);
  await playT4(page);
  await expect(page.locator('.new-sticker')).toHaveAttribute('data-sticker', 'animals:dog');
  await expect(line(page)).toHaveAttribute('data-line', 'round.done+sticker.new+item.dog');
  expect((await saved(page)).stickers.have).toEqual(['animals:dog']);
  await page.click('.overlay [data-a=other]');
  await expect(page.locator('#album .count')).toHaveText('1/60');
});

test('Album: sticker đã có chạm nghe tên; ô tiếp theo là bóng mờ "?"; chọn bộ khác để sưu tập', async ({ page }) => {
  await start(page, { stickers: { have: ['animals:dog', 'animals:cat'], current: 'animals' } });
  await page.click('#album');
  await expect(page.locator('#title')).toHaveText('Album sticker');
  await expect(line(page)).toHaveAttribute('data-line', 'album.open');
  await expect(page.locator('.sticker.have')).toHaveCount(2);
  await expect(page.locator('.sticker.next')).toHaveCount(1);
  await expect(page.locator('.sticker.empty')).toHaveCount(9);
  await page.click('.sticker.have[data-item=cat]');
  await expect(line(page)).toHaveAttribute('data-line', 'item.cat');
  await page.click('.sticker.next');
  await expect(line(page)).toHaveAttribute('data-line', 'album.next');
  await page.click('.set-tab[data-set=sea]');
  await expect(page.locator('.sticker-grid')).toHaveAttribute('data-set', 'sea');
  await expect(page.locator('.sticker.next')).toHaveCount(0); // bộ chưa chọn: chưa có ô "?"
  await page.click('#choose-set');
  await expect(line(page)).toHaveAttribute('data-line', 'album.choose');
  await expect(page.locator('.sticker-grid[data-set=sea] .sticker.next')).toHaveCount(1);
  expect((await saved(page)).stickers.current).toBe('sea');
  await page.click('#btn-home');
  await playT4(page);
  await expect(page.locator('.new-sticker')).toHaveAttribute('data-sticker', 'sea:fish');
});

test('xong cả bộ: màn hết lượt báo "đủ cả bộ ✨", Cú hoan hô; bộ có dấu ✨ trong Album', async ({ page }) => {
  const animals = ['dog', 'cat', 'rabbit', 'bear', 'panda', 'tiger', 'lion', 'elephant', 'giraffe', 'zebra', 'monkey'];
  await start(page, { stickers: { have: animals.map((x) => `animals:${x}`), current: 'animals' } });
  await playT4(page);
  await expect(page.locator('.new-sticker')).toContainText('đủ cả bộ');
  await expect(line(page)).toHaveAttribute('data-line', 'round.done+sticker.new+item.fox+sticker.setDone');
  await page.click('.overlay [data-a=other]');
  await page.click('#album');
  await expect(page.locator('.set-tab[data-set=animals]')).toHaveClass(/done/);
  await expect(page.locator('.set-tab[data-set=animals] small')).toContainText('12/12 ✨');
});

test('nhắc nghỉ 10 phút: đủ giờ → chuyển màn thì hiện màn nghỉ, Cú nhắc; bố mẹ nhấn giữ 3 giây để mở', async ({ page }) => {
  await page.clock.install();
  await start(page, { settings: { age: 4, tab: 'math', breakMinutes: 10 } });
  await page.clock.runFor(10 * 60_000 + 6000);
  await page.click('.home-tab[data-tab=logic]');
  await expect(page.locator('.overlay.break')).toBeVisible();
  await expect(line(page)).toHaveAttribute('data-line', 'break.time');
  await page.click('#break-hold'); // chạm nhanh không mở
  await expect(page.locator('.overlay.break')).toBeVisible();
  const box = await page.locator('#break-hold').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.clock.runFor(3100);
  await page.mouse.up();
  await expect(page.locator('.overlay.break')).toHaveCount(0);
  await page.click('.home-tab[data-tab=math]');
  await expect(page.locator('.overlay.break')).toHaveCount(0); // đếm lại từ đầu
});

test('Góc bố mẹ: "Điều bé hay nhầm" hiện câu dễ hiểu; chọn nhắc nghỉ được lưu', async ({ page }) => {
  await start(page, { stats: { C2: { misses: { 'b-d': 4, 'p-q': 2, 'o-ô': 1 } }, T1: { misses: { 7: 3 } } } });
  await page.waitForSelector('body[data-ready=true]');
  const box = await page.locator('#parents').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(3200);
  await page.mouse.up();
  const ans = await page.locator('.overlay').getAttribute('data-answer');
  await page.locator(`.overlay [data-n="${ans}"]`).click();
  await expect(page.locator('#misses-box li[data-game=C2]')).toContainText('nhầm chữ b với d (4 lần), nhầm chữ p với q (2 lần)');
  await expect(page.locator('#misses-box li[data-game=T1]')).toContainText('đếm 7 (3 lần)');
  await expect(page.locator('#misses-box')).not.toContainText('nhầm chữ o'); // nhầm 1 lần: chưa hiện
  await page.click('.break-btn[data-min="15"]');
  await expect(page.locator('.break-btn[data-min="15"]')).toHaveClass(/primary/);
  expect((await saved(page)).settings.breakMinutes).toBe(15);
});

test('Tìm chữ: chạm nhầm chữ ghi lại đúng cặp nhầm (cho Góc bố mẹ)', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => localStorage.setItem('beVuiHoc', JSON.stringify({ schemaVersion: 1, settings: { age: 5, tab: 'letters' }, games: { C2: { level: 3, demoSeen: true } } })));
  await page.reload();
  await page.click('#start');
  await page.click('.game-card[data-id=C2]');
  const q = JSON.parse(await round(page).getAttribute('data-q'));
  const wrong = q.cards.findIndex((c, k) => k !== q.answer);
  await page.click(`.letter-card[data-k="${wrong}"]`);
  await expect(line(page)).toHaveAttribute('data-line', 'common.tryAgain');
  expect((await saved(page)).stats.C2.misses).toEqual({ [`${q.target}-${q.cards[wrong].ch}`]: 1 });
});

for (const [label, w, h] of [['điện thoại', 390, 844], ['iPad dọc', 820, 1180]]) {
  test(`${label}: Album nằm gọn trong màn hình`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await start(page, { stickers: { have: ['animals:dog'], current: 'animals' } });
    await page.click('#album');
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    for (const b of await page.locator('.set-tab, .sticker').all()) {
      const box = await b.boundingBox();
      expect(box.x + box.width).toBeLessThanOrEqual(w + 1);
      expect(box.width).toBeGreaterThanOrEqual(56);
    }
  });
}

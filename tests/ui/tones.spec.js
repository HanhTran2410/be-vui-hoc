// Bảng dấu thanh (SPEC-dau-thanh v0.3 mục 9 UI).
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const line = (page) => page.locator('#bubble');
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('beVuiHoc')));

async function start(page, settings = {}) {
  await page.goto('./');
  await page.evaluate((s) => localStorage.setItem('beVuiHoc', JSON.stringify({ schemaVersion: 1, settings: { age: 4, tab: 'letters', ...s } })), settings);
  await page.reload();
  await page.click('#start');
}
async function openBoard(page, settings) {
  await start(page, settings);
  await page.click('.game-card[data-id=C5]');
  await expect(page.locator('#title')).toHaveText('Bảng dấu thanh');
}

test('bé 4 tuổi thấy thẻ "Bảng dấu thanh" ngay sau Bảng chữ cái; bé 3 tuổi mặc định không thấy, bố mẹ bật thì thấy', async ({ page }) => {
  await start(page, { age: 4 });
  await expect(page.locator('.game-card').nth(1)).toHaveAttribute('data-id', 'C5');
  await expect(page.locator('.game-card[data-id=C5] .name')).toHaveText('Bảng dấu thanh');
  await start(page, { age: 3 });
  await expect(page.locator('.game-card[data-id=C5]')).toHaveCount(0);
  await start(page, { age: 3, tonesFor3: true });
  await expect(page.locator('.game-card').nth(1)).toHaveAttribute('data-id', 'C5');
});

test('bảng 6 ô; mở dấu → Cú đọc tên; ✓ đã xem được nhớ ngay khi mở', async ({ page }) => {
  await openBoard(page);
  await expect(line(page)).toHaveAttribute('data-line', 'tone.pick');
  await expect(page.locator('.tone-tile')).toHaveCount(6);
  await page.evaluate(() => {
    window.__lines = [];
    new MutationObserver(() => window.__lines.push(document.getElementById('bubble').dataset.line))
      .observe(document.getElementById('bubble'), { attributes: true, attributeFilter: ['data-line'] });
  });
  await page.click('.tone-tile[data-tone=huyen]');
  await expect(page.locator('#title')).toHaveText('Dấu huyền');
  await expect.poll(() => page.evaluate(() => window.__lines)).toContain('tone.this+tone.huyen');
  expect((await page.evaluate(() => window.__lines))[0]).toBe('tone.this+tone.huyen'); // câu ĐẦU TIÊN là tên dấu
  expect((await saved(page)).tones.seen).toEqual(['huyen']);
  await page.click('#btn-back');
  await expect(page.locator('.tone-tile[data-tone=huyen]')).toHaveClass(/seen/);
});

test('dấu bay vào chữ a ("a… à"), rồi Cú tô mẫu; thanh ngang: không có phần tô, Cú nói "Chữ này không có dấu nhé!"', async ({ page }) => {
  await openBoard(page);
  await page.click('.tone-tile[data-tone=sac]');
  await expect(line(page)).toHaveAttribute('data-line', 'ta.ngang+ta.sac', { timeout: 10000 });
  await expect(page.locator('.tone-where')).toHaveClass(/fly/);
  await expect(page.locator('.tone-where .marked')).toHaveText('á');
  await expect(page.locator('.write-stage')).toHaveAttribute('data-done', '1', { timeout: 15000 });
  await page.click('#btn-back');
  await page.click('.tone-tile[data-tone=ngang]');
  await expect(line(page)).toHaveAttribute('data-line', 'tone.noMark', { timeout: 10000 });
  await expect(page.locator('.write-stage')).toHaveCount(0);
  await expect(page.locator('[data-a=trace]')).toHaveCount(0);
});

test('hai hàng nghe: chạm ô nào Cú đọc đúng MỘT tiếng đó; ô của dấu đang học được tô màu', async ({ page }) => {
  await openBoard(page);
  await page.click('.tone-tile[data-tone=hoi]');
  await expect(page.locator('.be-row .tone-say.on')).toHaveText('bẻ');
  await expect(page.locator('.word-row .tone-word.on')).toContainText('thỏ');
  await page.click('.be-row [data-line="tb.nga"]');
  await expect(line(page)).toHaveAttribute('data-line', 'tb.nga');
  await expect(line(page)).toHaveText('Bẽ');
  await page.click('.word-row [data-line="tw.nang"]');
  await expect(line(page)).toHaveAttribute('data-line', 'tw.nang');
  await expect(line(page)).toHaveText('Vịt');
});

test('tô dấu huyền theo nét đứt (chữ a đậm sẵn): tô từ trên trái xuống dưới phải → Cú khen', async ({ page }) => {
  await openBoard(page);
  await page.click('.tone-tile[data-tone=huyen]');
  await page.click('[data-a=trace]');
  await expect(line(page)).toHaveAttribute('data-line', 'tone.trace');
  await expect(page.locator('.write-svg.trace .base-letter path')).not.toHaveCount(0);
  await expect(page.locator('.write-svg.trace .dashes path')).toHaveCount(1);
  const b = await page.locator('.trace-pad').boundingBox();
  const k = b.width / 100;
  await page.mouse.move(b.x + 40 * k, b.y + 22 * k); // nét huyền: (40, 22) → (58, 46)
  await page.mouse.down();
  for (let t = 0; t <= 18; t++) await page.mouse.move(b.x + (40 + t) * k, b.y + (22 + (t * 24) / 18) * k);
  await page.mouse.up();
  await expect(page.locator('.write-stage')).toHaveAttribute('data-traced', '1');
  await expect(line(page)).toHaveAttribute('data-line', 'alpha.great');
  await page.click('[data-a=clear]');
  await expect(page.locator('.write-stage')).not.toHaveAttribute('data-traced', /./);
});

test('dấu nặng: chỉ cần CHẠM MỘT LẦN vào chấm là xong', async ({ page }) => {
  await openBoard(page);
  await page.click('.tone-tile[data-tone=nang]');
  await page.click('[data-a=trace]');
  const b = await page.locator('.trace-pad').boundingBox();
  const k = b.width / 100;
  await page.mouse.click(b.x + 50 * k, b.y + 114 * k);
  await expect(page.locator('.write-stage')).toHaveAttribute('data-traced', '1');
});

test('◀ ▶ không quay vòng: ở thanh ngang ◀ tắt, ở dấu nặng ▶ tắt; từ có dấu này chạm thì Cú đọc', async ({ page }) => {
  await openBoard(page);
  await page.click('.tone-tile[data-tone=ngang]');
  await expect(page.locator('[aria-label="Dấu trước"]')).toBeDisabled();
  await page.click('[aria-label="Dấu sau"]');
  await expect(page.locator('#title')).toHaveText('Dấu huyền');
  await page.click('.word-card[data-item=chicken]');
  await expect(line(page)).toHaveAttribute('data-line', 'item.chicken');
  await page.click('#btn-back');
  await page.click('.tone-tile[data-tone=nang]');
  await expect(page.locator('[aria-label="Dấu sau"]')).toBeDisabled();
});

test('chọn tiếng Anh: Bảng dấu thanh vẫn dạy tiếng Việt (tên, lời Cú)', async ({ page }) => {
  await openBoard(page, { lang: 'en' });
  await expect(line(page)).toHaveText('Con chọn một dấu để học nhé!');
});

test('Góc bố mẹ: công tắc "Hiện Bảng dấu thanh cho bé 3 tuổi"', async ({ page }) => {
  await start(page, { age: 3 });
  await page.waitForSelector('body[data-ready=true]');
  const box = await page.locator('#parents').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(3200);
  await page.mouse.up();
  const ans = await page.locator('.overlay').getAttribute('data-answer');
  await page.locator(`.overlay [data-n="${ans}"]`).click();
  await page.locator('#tones-for-3').check();
  expect((await saved(page)).settings.tonesFor3).toBe(true);
  await page.click('#btn-home');
  await expect(page.locator('.game-card[data-id=C5]')).toHaveCount(1);
});

for (const [label, w, h] of [['điện thoại', 390, 844], ['iPad dọc', 820, 1180]]) {
  test(`${label}: bảng dấu và màn học dấu nằm gọn, không tràn; ô chạm đủ to`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await openBoard(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    for (const t of await page.locator('.tone-tile').all()) expect((await t.boundingBox()).height).toBeGreaterThanOrEqual(64);
    await page.click('.tone-tile[data-tone=nga]');
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    for (const t of await page.locator('.tone-say').all()) expect((await t.boundingBox()).height).toBeGreaterThanOrEqual(56);
  });
}

test('bé chạm "bẽ" lúc Cú đang giới thiệu dấu: Cú đọc "bẽ", chuỗi giới thiệu dừng (không nói đè)', async ({ page }) => {
  await openBoard(page);
  await page.click('.tone-tile[data-tone=sac]');
  await page.click('.be-row [data-line="tb.nga"]');
  await expect(line(page)).toHaveAttribute('data-line', 'tb.nga');
  await page.waitForTimeout(4000);
  await expect(line(page)).toHaveAttribute('data-line', 'tb.nga');
  await expect(page.locator('.write-svg.anim')).toHaveCount(0);
});

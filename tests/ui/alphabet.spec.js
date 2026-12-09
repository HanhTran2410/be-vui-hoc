// Bảng chữ cái (SPEC-bang-chu mục 6).
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const line = (page) => page.locator('#bubble');
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('beVuiHoc')));

async function openBoard(page, age = 3) {
  await page.goto('./');
  await page.evaluate((age) => localStorage.setItem('beVuiHoc', JSON.stringify({ schemaVersion: 1, settings: { age, tab: 'letters' } })), age);
  await page.reload();
  await page.click('#start');
  await expect(page.locator('.game-card').first()).toHaveAttribute('data-id', 'C0');
  await page.click('.game-card[data-id=C0]');
  await expect(page.locator('#title')).toHaveText('Bảng chữ cái');
}

test('thẻ Bảng chữ cái đầu tab Chữ (cả 3 tuổi); bảng 29 chữ, chữ nào cũng chọn được (không khoá theo nhóm)', async ({ page }) => {
  await openBoard(page, 3);
  await expect(line(page)).toHaveAttribute('data-line', 'alpha.pick');
  await expect(page.locator('.alpha-tile')).toHaveCount(29);
  await page.click('.alpha-tile[data-ch="y"]'); // nhóm 10 — 3 tuổi chưa mở cho trò, nhưng bảng vẫn học được
  await expect(page.locator('#title')).toHaveText('Chữ y Y');
  await expect(page.locator('.pair-letter.lower')).toContainText('y');
  await expect(page.locator('.pair-letter.upper')).toContainText('Y');
});

test('mở chữ: Cú đọc tên + từ ví dụ, rồi tự vẽ cách viết từng nét ("Nét một…"); đã xem có ✓ và được nhớ', async ({ page }) => {
  await openBoard(page);
  await page.click('.alpha-tile[data-ch="b"]');
  await expect(line(page)).toHaveAttribute('data-line', /^c1\.this\+letter\.\d+\+c1\.in\+item\.balloon$/);
  await expect(page.locator('.write-svg.anim .strokes path')).toHaveCount(2, { timeout: 15000 });
  await expect(page.locator('.write-svg.anim .start.on')).toHaveCount(2, { timeout: 15000 });
  await expect(line(page)).toHaveAttribute('data-line', 'alpha.stroke+num.2');
  await expect(page.locator('.write-stage')).toHaveAttribute('data-done', '1', { timeout: 6000 });
  expect((await saved(page)).letters.seen).toEqual(['b']);
  await page.click('#btn-back');
  await expect(page.locator('.alpha-tile[data-ch="b"]')).toHaveClass(/seen/);
});

test('cách viết chữ hoa / chữ thường: số nét đúng; chữ có dấu (ê) có thêm nét dấu', async ({ page }) => {
  await openBoard(page);
  await page.click('.alpha-tile[data-ch="ê"]');
  await page.click('.write-actions [data-a=upper]');
  await expect(page.locator('.write-stage')).toHaveAttribute('data-case', 'upper');
  await expect(page.locator('.write-svg.anim .strokes path')).toHaveCount(5); // E: 4 nét + mũ
  await page.click('.write-actions [data-a=lower]');
  await expect(page.locator('.write-svg.anim .strokes path')).toHaveCount(2); // e + mũ
  await expect(line(page)).toHaveAttribute('data-line', /^alpha\.write\+letter\.\d+\+alpha\.lower$/);
});

/** Kéo ngón tay theo danh sách điểm (toạ độ khung chữ 100 × 130). */
async function drag(page, pts) {
  const b = await page.locator('.trace-pad').boundingBox();
  const k = b.width / 100;
  const at = (p) => [b.x + p[0] * k, b.y + p[1] * k];
  await page.mouse.move(...at(pts[0]));
  await page.mouse.down();
  for (const p of pts.slice(1)) await page.mouse.move(...at(p));
  await page.mouse.up();
}
// vòng chữ o thường: tâm (50, 77.5), bán kính ~22
const O_RING = Array.from({ length: 33 }, (_, t) => { const a = (t / 32) * Math.PI * 2; return [50 - 22 * Math.sin(a), 55 + 22.5 * (1 - Math.cos(a))]; });

/** Độ tô của từng nét: 0 = chưa tô, 1 = tô kín. */
const filled = (page) => page.locator('.write-svg.trace .strokes path').evaluateAll((ps) => ps.map((p) => Math.round((1 - Number(p.style.strokeDashoffset)) * 100) / 100));

test('con tập viết: chữ mẫu nét đứt; tô ra ngoài không bị báo sai, nét không được tô; tô theo vòng o → nét được tô màu, Cú khen; Xoá thì tô lại', async ({ page }) => {
  await openBoard(page);
  await page.click('.alpha-tile[data-ch="o"]');
  await page.click('[data-mode=trace]');
  await expect(line(page)).toHaveAttribute('data-line', 'alpha.trace');
  await expect(page.locator('.trace-pad')).toBeVisible();
  await expect(page.locator('.write-svg.trace .dashes path')).toHaveCount(1);
  const stage = page.locator('.write-stage');
  // vẽ nguệch ngoạc ở góc trên — có mực nhưng không chạm nét chữ
  await drag(page, [[5, 5], [40, 8], [10, 20], [45, 22]]);
  expect(Number(await stage.getAttribute('data-ink'))).toBeGreaterThan(50);
  expect(await filled(page)).toEqual([0]);
  await expect(stage).not.toHaveAttribute('data-traced', /./);
  await expect(line(page)).toHaveAttribute('data-line', 'alpha.trace'); // không có câu "sai"
  // tô nửa vòng: nét được tô tới đó
  await drag(page, O_RING.slice(0, 17));
  const half = (await filled(page))[0];
  expect(half).toBeGreaterThan(0.35);
  expect(half).toBeLessThan(0.75);
  // tô tiếp nửa còn lại (nhấc tay rồi tô tiếp vẫn được)
  await drag(page, O_RING.slice(15));
  expect(await filled(page)).toEqual([1]);
  await expect(stage).toHaveAttribute('data-traced', '1');
  await expect(line(page)).toHaveAttribute('data-line', 'alpha.great');
  await page.click('[data-a=clear]');
  await expect(stage).not.toHaveAttribute('data-ink', /./);
  await expect(stage).not.toHaveAttribute('data-traced', /./);
  expect(await filled(page)).toEqual([0]);
});

test('con tập viết: tô lần lượt từng nét — tô nét 2 trước thì chưa tô màu; xong nét 1 thì Cú nói "Nét hai", sáng chấm số 2', async ({ page }) => {
  await openBoard(page);
  await page.click('.alpha-tile[data-ch="t"]'); // t thường: nét 1 dọc (46,30 → 46,92 → móc), nét 2 ngang (32,55 → 64,55)
  await page.click('[data-mode=trace]');
  const stage = page.locator('.write-stage');
  await drag(page, [[32, 55], [40, 55], [48, 55], [56, 55], [64, 55]]); // nét ngang trước
  expect(await filled(page)).toEqual([0, 0]);
  await expect(page.locator('.write-svg.trace .start.on')).toHaveAttribute('data-k', '0');
  await drag(page, [[46, 30], [46, 40], [46, 50], [46, 60], [46, 70], [46, 80], [46, 90], [48, 97], [54, 100], [62, 100]]);
  await expect(stage).toHaveAttribute('data-strokes-done', '1');
  await expect(line(page)).toHaveAttribute('data-line', 'alpha.stroke+num.2');
  await expect(page.locator('.write-svg.trace .start.on')).toHaveAttribute('data-k', '1');
  await drag(page, [[32, 55], [40, 55], [48, 55], [56, 55], [64, 55]]);
  expect(await filled(page)).toEqual([1, 1]);
  await expect(stage).toHaveAttribute('data-traced', '1');
});

test('◀ ▶ không quay vòng: ở chữ a nút ◀ tắt, ở chữ y nút ▶ tắt', async ({ page }) => {
  await openBoard(page);
  await page.click('.alpha-tile[data-ch="a"]');
  await expect(page.locator('[aria-label="Chữ trước"]')).toBeDisabled();
  await expect(page.locator('[aria-label="Chữ sau"]')).toBeEnabled();
  await page.click('#btn-back');
  await page.click('.alpha-tile[data-ch="y"]');
  await expect(page.locator('[aria-label="Chữ sau"]')).toBeDisabled();
  await expect(page.locator('[aria-label="Chữ trước"]')).toBeEnabled();
});

test('offline: tắt mạng vẫn mở được bảng chữ, học chữ, có hình các từ', async ({ page, context }) => {
  await page.goto('./');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    for (let i = 0; i < 150 && !(await caches.match('js/alphabet.js')); i++) await new Promise((r) => setTimeout(r, 100));
  });
  await page.reload();
  await context.setOffline(true);
  await openBoard(page);
  await expect(page.locator('.alpha-tile')).toHaveCount(29);
  await page.click('.alpha-tile[data-ch="g"]');
  await expect(page.locator('.write-svg .strokes path')).toHaveCount(2);
  await expect(page.locator('.word-card')).toHaveCount(4);
  const broken = await page.locator('.word-card img').evaluateAll((imgs) => Promise.all(imgs.map((i) => i.decode().then(() => 0, () => 1))));
  expect(broken.reduce((a, b) => a + b, 0)).toBe(0);
});

test('từ có chữ này: 4 hình, chữ được tô màu; chạm hình Cú đọc tên; ◀ ▶ sang chữ khác', async ({ page }) => {
  await openBoard(page);
  await page.click('.alpha-tile[data-ch="đ"]');
  await expect(page.locator('.word-card')).toHaveCount(4);
  await expect(page.locator('.word-card').first()).toHaveAttribute('data-item', 'clock');
  await expect(page.locator('.word-card .hl')).toHaveCount(4);
  await page.click('.word-card[data-item=clock]');
  await expect(line(page)).toHaveAttribute('data-line', 'item.clock');
  await page.click('[data-go="e"]');
  await expect(page.locator('#title')).toHaveText('Chữ e E');
  await page.click('[data-go="đ"]');
  await expect(page.locator('#title')).toHaveText('Chữ đ Đ');
  await page.click('#btn-back');
  await expect(page.locator('#title')).toHaveText('Bảng chữ cái');
});

for (const [label, w, h] of [['điện thoại', 390, 844], ['iPad dọc', 820, 1180], ['iPad ngang', 1180, 820]]) {
  test(`${label}: bảng chữ và màn học chữ nằm gọn, không tràn`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await openBoard(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    for (const t of await page.locator('.alpha-tile').all()) {
      const box = await t.boundingBox();
      expect(box.width).toBeGreaterThanOrEqual(64);
      expect(box.x + box.width).toBeLessThanOrEqual(w + 1);
    }
    await page.click('.alpha-tile[data-ch="ơ"]');
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    const stage = await page.locator('.write-stage').boundingBox();
    expect(stage.width).toBeGreaterThanOrEqual(180);
  });
}

test('bé chạm hình từ lúc Cú đang giới thiệu chữ: Cú đọc từ đó, KHÔNG tự vẽ mẫu nói đè lên', async ({ page }) => {
  await openBoard(page);
  await page.click('.alpha-tile[data-ch="b"]');
  await page.locator('.word-card').first().click();
  const id = await page.locator('.word-card').first().getAttribute('data-item');
  await expect(line(page)).toHaveAttribute('data-line', `item.${id}`);
  await page.waitForTimeout(4000);
  await expect(line(page)).toHaveAttribute('data-line', `item.${id}`);
  await expect(page.locator('.write-svg.anim')).toHaveCount(0);
});

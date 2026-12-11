// 🏅 Thử thách — mốc O-5 (SPEC-timo H): O9 Đề luyện.
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const line = (page) => page.locator('#bubble');
const OPENED = Object.fromEntries(['O1', 'O2', 'O3', 'O4', 'O5', 'O6', 'O7', 'O8'].map((id) => [id, { level: 3, rounds: 1, demoSeen: true }]));

async function start(page, games = OPENED, extra = {}, settings = {}) {
  await page.goto('./');
  await page.evaluate(([g, x, s]) => localStorage.setItem('beVuiHoc', JSON.stringify({ schemaVersion: 1, settings: { age: 5, tab: 'challenge', ...s }, games: g, ...x })), [games, extra, settings]);
  await page.reload();
  await page.click('#start');
}
const curQ = async (page) => JSON.parse(await page.locator('.exam').getAttribute('data-q'));
/** Trả lời câu hiện tại: đúng hoặc sai; chạm 1 lần (Cú đọc) rồi bấm ✔. */
async function answer(page, right) {
  const q = await curQ(page);
  const j = q.choices.findIndex((c) => (String(c) === String(q.answer)) === right);
  const before = await page.locator('.exam-n').textContent();
  await page.click(`.exam-card[data-i="${j}"]`);
  await page.click('.exam-ok');
  return before;
}

test('thẻ Đề luyện: khoá khi chưa đủ 5 trò / 3 nhóm, Cú nói còn thiếu gì; đủ thì mở', async ({ page }) => {
  await start(page, { O1: { rounds: 1 }, O2: { rounds: 1 }, O3: { rounds: 1 }, O4: { rounds: 1 } });
  await expect(page.locator('.game-card[data-id=O9]')).toContainText('Chưa mở');
  await page.click('.game-card[data-id=O9]');
  await expect(line(page)).toHaveAttribute('data-line', 'o9.locked+o9.need1+num.1+o9.need2+o9.needGroup.share');
  await expect(page.locator('.exam')).toHaveCount(0);
  await start(page);
  await expect(page.locator('.game-card[data-id=O9]')).toContainText('Đề hôm nay');
  await page.click('.game-card[data-id=O9]');
  await expect(page.locator('.exam-card')).toHaveCount(4);
  await expect(page.locator('.exam-n')).toHaveText('Câu 1/10');
});

test('bé 4 tuổi không thấy Đề luyện', async ({ page }) => {
  await start(page, OPENED, {}, { age: 4 });
  await expect(page.locator('.game-card[data-id=O9]')).toHaveCount(0);
});

test('chạm 1 lần: Cú đọc lựa chọn, thẻ sáng; chạm lại: chọn và sang câu kế, không báo đúng / sai', async ({ page }) => {
  await start(page);
  await page.click('.game-card[data-id=O9]');
  await expect(page.locator('.exam-ok')).toBeDisabled();
  await page.click('.exam-card[data-i="1"]');
  await expect(page.locator('.exam-card[data-i="1"]')).toHaveClass(/picked/);
  await expect(page.locator('.exam-ok')).toBeEnabled();
  await expect(line(page)).toHaveAttribute('data-line', /^(num\.\d+|o5\.n\.\w+|item\.\w+|o6\.(ord|day)\.\d)$/);
  await page.click('.exam-card[data-i="1"]');
  await expect(page.locator('.exam-n')).toHaveText('Câu 2/10');
  await expect(page.locator('.is-right, .shake')).toHaveCount(0);
  await expect(page.locator('.exam-dots i.done')).toHaveCount(1);
});

test('làm hết đề: "Con đúng 7/10 câu!" 2 sao, lưu kết quả; thẻ hiện kết quả hôm nay; làm lại câu sai (3 câu, có gợi ý như trong trò)', async ({ page }) => {
  test.setTimeout(180_000);
  await start(page);
  await page.click('.game-card[data-id=O9]');
  for (let k = 0; k < 10; k++) {
    await expect(page.locator('.exam-n')).toHaveText(`Câu ${k + 1}/10`);
    await answer(page, k >= 3);
  }
  await expect(page.locator('.exam-end')).toHaveAttribute('data-score', '7');
  await expect(page.locator('.exam-end h2')).toHaveText('Con đúng 7/10 câu!');
  await expect(page.locator('.exam-stars span.on')).toHaveCount(2);
  await expect(line(page)).toHaveAttribute('data-line', 'o9.result1+num.7+o9.result2+o9.retryTip');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('beVuiHoc')).exam);
  expect(saved.score).toBe(7);
  expect(saved.total).toBe(10);
  await page.click('#exam-retry');
  await expect(page.locator('.round')).toBeVisible();
  await expect(page.locator('.progress5 i')).toHaveCount(3);
  await expect(page.locator('.round')).not.toHaveClass(/demo/);
  await page.click('#btn-home');
  await expect(page.locator('.game-card[data-id=O9]')).toContainText('Hôm nay: 7/10');
});

test('cùng ngày mở lại → cùng đề; Làm lại đề bắt đầu lại từ câu 1', async ({ page }) => {
  await start(page);
  await page.click('.game-card[data-id=O9]');
  const first = await curQ(page);
  await answer(page, true);
  await page.click('#btn-home');
  await page.click('.game-card[data-id=O9]');
  expect(await curQ(page)).toEqual(first);
  await expect(page.locator('.exam-n')).toHaveText('Câu 1/10');
});

test('tiếng Anh: tên trò, nút và lời Cú', async ({ page }) => {
  await start(page, OPENED, {}, { lang: 'en' });
  await expect(page.locator('.game-card[data-id=O9] .name')).toHaveText('Practice test');
  await page.click('.game-card[data-id=O9]');
  await expect(page.locator('.exam-n')).toHaveText('Question 1/10');
  await expect(line(page)).toContainText("Today's practice test has ten questions.");
  await expect(page.locator('.exam-ok')).toContainText('Choose');
});

test('Góc bố mẹ: dòng Đề luyện hiện kết quả đề gần nhất', async ({ page }) => {
  await start(page, OPENED, { exam: { date: '2026-12-10', score: 9, total: 10 } });
  await page.waitForSelector('body[data-ready=true]');
  const box = await page.locator('#parents').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(3200);
  await page.mouse.up();
  const ans = await page.locator('.overlay').getAttribute('data-answer');
  await page.locator(`.overlay [data-n="${ans}"]`).click();
  await expect(page.locator('tr[data-game=O9]')).toContainText('đúng 9/10', { timeout: 10000 });
});

for (const [label, w, h] of [['điện thoại', 390, 844], ['iPad dọc', 820, 1180], ['iPad ngang', 1180, 820]]) {
  test(`${label}: 10 câu đề nằm gọn, không tràn; thẻ đủ to`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: w, height: h });
    await start(page);
    await page.click('.game-card[data-id=O9]');
    for (let k = 0; k < 10; k++) {
      await expect(page.locator('.exam-n')).toHaveText(`Câu ${k + 1}/10`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), `câu ${k + 1}`).toBe(false);
      for (const b of await page.locator('.exam-card, .exam-ok').all()) {
        const box = await b.boundingBox();
        expect(box.width, `câu ${k + 1} rộng`).toBeGreaterThanOrEqual(56);
        expect(box.height).toBeGreaterThanOrEqual(56);
        expect(box.x + box.width).toBeLessThanOrEqual(w + 1);
        expect(box.y + box.height, `câu ${k + 1} (${(await curQ(page)).kind}) nằm trong màn hình`).toBeLessThanOrEqual(h + 1);
      }
      await answer(page, true);
    }
    await expect(page.locator('.exam-end')).toHaveAttribute('data-score', '10');
  });
}

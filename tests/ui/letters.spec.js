// Chữ C1–C4 (SPEC 4.3, 13 — mốc V-3).
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const line = (page) => page.locator('#bubble');
const round = (page) => page.locator('.round');
const Q = async (page) => JSON.parse(await round(page).getAttribute('data-q'));
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('beVuiHoc')));
const idle = async (page) => { await expect(round(page)).not.toHaveAttribute('data-busy', 'true', { timeout: 20000 }); await page.waitForTimeout(450); };

async function openGame(page, id, { age = 5, level = 1, letters } = {}) {
  await page.goto('./');
  const data = { schemaVersion: 1, settings: { age, tab: 'letters' }, games: { [id]: { level, demoSeen: true } } };
  if (letters) data.letters = { open: letters, practiced: {} };
  await page.evaluate((d) => localStorage.setItem('beVuiHoc', JSON.stringify(d)), data);
  await page.reload();
  await page.click('#start');
  await page.click(`.game-card[data-id=${id}]`);
  await expect(round(page)).toBeVisible();
}

async function solve(page, id) {
  const q = await Q(page);
  if (id === 'C1') { await page.click('.big-letter'); await page.click('.next-btn'); return; }
  if (id === 'C2' || id === 'C3') return page.click(`.letter-card[data-k="${q.answer}"]`);
  for (const ch of q.left) {
    await page.locator(`[data-side=L][data-ch="${ch}"]`).click();
    await page.locator(`[data-side=R][data-ch="${ch}"]`).click();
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
  await expect(page.locator('.overlay.round-end')).toBeVisible({ timeout: 8000 });
}

test('tab Chữ: 4 trò đã mở (5 tuổi); chữ dùng font Andika (a một tầng)', async ({ page }) => {
  await openGame(page, 'C1');
  const font = await page.locator('.big-letter .lower').evaluate((el) => getComputedStyle(el).fontFamily);
  expect(font).toMatch(/^Andika/);
  expect(await page.evaluate(async () => (await document.fonts.load('700 40px Andika', 'ăg')).length > 0)).toBe(true);
  await page.click('#btn-home');
  for (const id of ['C1', 'C2', 'C3', 'C4']) await expect(page.locator(`.game-card[data-id=${id}]`)).not.toHaveClass(/soon/);
});

test('C1 Làm quen: chạm chữ → Cú đọc tên chữ + từ ví dụ, chữ trong từ tô sáng; nút ▶ hiện sau khi nghe', async ({ page }) => {
  await openGame(page, 'C1', { age: 3 });
  await expect(page.locator('.next-btn')).toBeHidden();
  const q = await Q(page);
  expect(['a', 'ă', 'â']).toContain(q.ch); // 3 tuổi: nhóm mới nhất là nhóm 2 (a ă â)
  await page.click('.big-letter');
  await expect(line(page)).toHaveAttribute('data-line', /^c1\.this\+letter\.\d+\+c1\.in\+item\.[a-z-]+$/);
  await expect(page.locator('.phrase .hl')).toHaveCount(1);
  await expect(page.locator('.next-btn')).toBeVisible({ timeout: 10000 });
  await page.click('.next-btn');
  await expect(page.locator('.progress5 i.done')).toHaveCount(1);
});

test('C1: chơi đủ 3 lượt với nhóm mới nhất → tự mở nhóm tiếp theo', async ({ page }) => {
  test.setTimeout(240_000);
  await openGame(page, 'C1', { age: 3 });
  for (let r = 0; r < 3; r++) {
    await playRound(page, 'C1');
    await page.click('.overlay [data-a=again]');
  }
  expect((await saved(page)).letters.open).toBe(3);
  const q = await Q(page);
  expect(['e', 'ê']).toContain(q.ch); // nhóm 3 mới mở
});

for (const id of ['C2', 'C3', 'C4']) {
  test(`${id}: chơi hết một lượt đúng hết → "Giỏi quá!"`, async ({ page }) => {
    await openGame(page, id, { level: 3 });
    await playRound(page, id);
    await expect(round(page)).toHaveAttribute('data-first-try', '5');
  });
}

test('C2 bé 3 tuổi: chỉ chữ nhóm đã mở (o ô ơ a ă â), 2 thẻ; sai 2 lần → hình ví dụ của chữ', async ({ page }) => {
  await openGame(page, 'C2', { age: 3, level: 1 });
  const q = await Q(page);
  expect(q.cards.length).toBe(2);
  for (const c of q.cards) expect(['o', 'ô', 'ơ', 'a', 'ă', 'â']).toContain(c.ch);
  const wrong = q.answer === 0 ? 1 : 0;
  await page.click(`.letter-card[data-k="${wrong}"]`);
  await idle(page);
  await page.click(`.letter-card[data-k="${wrong}"]`);
  await expect(page.locator('.hint-box img')).toBeVisible();
  await expect(line(page)).toHaveAttribute('data-line', /^c2\.hint2\+item\./);
});

test('C3: chữ đầu để trống; chọn đúng → điền chữ, Cú khen "Đúng rồi, chữ …"', async ({ page }) => {
  await openGame(page, 'C3', { level: 2 });
  await expect(page.locator('.c3 .blank')).toHaveText('_');
  const q = await Q(page);
  await page.click(`.letter-card[data-k="${q.answer}"]`);
  await expect(page.locator('.c3 .blank.filled')).toHaveText([...q.word][0]);
  await expect(line(page)).toHaveAttribute('data-line', /^praise\.\d\+c3\.yes\+letter\.\d+$/);
});

test('C4: nối sai → một lần thử; nối đúng → cùng màu', async ({ page }) => {
  await openGame(page, 'C4', { level: 1 });
  const q = await Q(page);
  await page.locator(`[data-side=L][data-ch="${q.left[0]}"]`).click();
  await page.locator(`[data-side=R][data-ch="${q.left[1]}"]`).click();
  await expect(line(page)).toHaveAttribute('data-line', 'common.tryAgain');
  await idle(page);
  await page.locator(`[data-side=L][data-ch="${q.left[0]}"]`).click();
  await page.locator(`[data-side=R][data-ch="${q.left[0]}"]`).click();
  await expect(page.locator('.c4 .matched')).toHaveCount(2);
});

test('Góc bố mẹ: mục Chữ cái hiện nhóm đã mở; "Mở nhóm tiếp theo" / "Mở tất cả"', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => localStorage.setItem('beVuiHoc', JSON.stringify({ schemaVersion: 1, settings: { age: 3 } })));
  await page.reload();
  await page.click('#start');
  await page.waitForSelector('body[data-ready=true]');
  const box = await page.locator('#parents').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(3200);
  await page.mouse.up();
  const ans = await page.locator('.overlay').getAttribute('data-answer');
  await page.locator(`.overlay [data-n="${ans}"]`).click();
  await expect(page.locator('#letters-open')).toHaveText('2');
  await expect(page.locator('.letter-groups .lg.on')).toHaveCount(2);
  await page.click('#open-next');
  await expect(page.locator('#letters-open')).toHaveText('3');
  await page.click('#open-all');
  await expect(page.locator('#letters-open')).toHaveText('12');
  await expect(page.locator('#open-all')).toBeDisabled();
});

for (const [label, w, h] of [['điện thoại', 390, 844], ['iPad dọc', 820, 1180]]) {
  test(`${label}: các trò Chữ nằm gọn trong màn hình`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    for (const [id, sel, level] of [['C1', '.big-letter, .example', 1], ['C2', '.letter-card', 4], ['C3', '.letter-card, .c3 .pic', 3], ['C4', '.letter-card', 3]]) {
      await openGame(page, id, { level });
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

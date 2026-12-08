// Toán T1–T4 + khung lượt chơi (SPEC 3.2–3.4, 4.1, 7, 13 — mốc V-1).
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const line = (page) => page.locator('#bubble');
const round = (page) => page.locator('.round');
const answer = async (page) => JSON.parse(await round(page).getAttribute('data-answer'));
/** Chờ Cú nói xong gợi ý (lúc đó app bỏ qua chạm) + hết khoá chống chạm đúp. */
const idle = async (page) => { await expect(round(page)).not.toHaveAttribute('data-busy', 'true', { timeout: 20000 }); await page.waitForTimeout(450); };
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('beVuiHoc')));

/** Mở một trò; games = tiến độ ghi sẵn (mặc định: đã xem hướng dẫn mẫu). */
async function openGame(page, id, { age = 4, games } = {}) {
  await page.goto('./');
  const g = games ?? { [id]: { level: 0, rounds: 0, recent: [], lastPlayed: null, demoSeen: true } };
  await page.evaluate(([age, games]) => localStorage.setItem('beVuiHoc', JSON.stringify({ schemaVersion: 1, settings: { age, tab: 'math' }, games })), [age, g]);
  await page.reload();
  await page.click('#start');
  await page.click(`.game-card[data-id=${id}]`);
  await expect(round(page)).toBeVisible();
}

/** Trả lời đúng câu hiện tại của trò `id`. */
async function solve(page, id) {
  const a = await answer(page);
  if (id === 'T2') {
    for (let k = 0; k < a; k++) await page.locator('.t2 .tray .thing').first().click();
    await page.click('.done-btn');
  } else if (id === 'T3') await page.click(`[data-side=${a}]`);
  else await page.click(`[data-n="${a}"]`);
}

async function playRound(page, id) {
  for (let k = 0; k < 5; k++) {
    // Cú khen + đọc câu sau: thời gian tuỳ giọng đọc → chờ tới 20 s
    await expect(page.locator('.progress5 i.done')).toHaveCount(k, { timeout: 20000 });
    await expect(page.locator('.progress5 i').nth(k)).toHaveClass(/now/, { timeout: 20000 }); // câu mới đã hiện
    await expect(round(page)).not.toHaveAttribute('data-busy', 'true', { timeout: 20000 });
    await solve(page, id);
  }
  await expect(page.locator('.overlay.round-end')).toBeVisible({ timeout: 15000 });
}

for (const id of ['T1', 'T2', 'T3', 'T4']) {
  test(`${id}: chơi hết một lượt đúng hết → pháo giấy, màn "Giỏi quá!", lưu số lượt; Chơi tiếp mở lượt mới`, async ({ page }) => {
    await openGame(page, id);
    await playRound(page, id);
    await expect(round(page)).toHaveAttribute('data-first-try', '5');
    await expect(line(page)).toHaveAttribute('data-line', /^round\.done\+sticker\.new\+item\./); // + sticker mới (V-5)
    expect((await saved(page)).games[id].rounds).toBe(1);
    await page.click('.overlay [data-a=again]');
    await expect(page.locator('.progress5 i.done')).toHaveCount(0);
    await page.click('#btn-home');
    await expect(page.locator(`.game-card[data-id=${id}] .dots i.on`)).toHaveCount(1);
  });
}

test('T1 sai 1 → 2 → 3 → 4 lần: động viên, sáng từng quả, Cú đếm cùng, đáp án sáng viền; không tự qua câu', async ({ page }) => {
  await openGame(page, 'T1');
  const a = await answer(page);
  const wrong = page.locator(`.num-btn:not([data-n="${a}"])`).first();
  await wrong.click();
  await expect(line(page)).toHaveAttribute('data-line', 'common.tryAgain');
  await idle(page);
  await wrong.click();
  await expect(line(page)).toHaveAttribute('data-line', 't1.hint2');
  await expect(page.locator('.t1 .thing').first()).toHaveClass(/glow/);
  // bé chạm quả đang sáng → đếm 1, quả sau sáng lên
  await page.locator('.t1 .thing').first().click();
  await expect(page.locator('.t1 .thing').first()).toHaveAttribute('data-c', '1');
  await idle(page);
  await wrong.click();
  await expect(line(page)).toHaveAttribute('data-line', /^t1\.there\+num\.\d+\+item\.[a-z-]+\+t1\.tap\+num\.\d+\+t1\.tapEnd$/, { timeout: 30000 }); // Cú đếm cùng bé: lâu khi máy bận
  await expect(page.locator('.t1 .thing.counted')).toHaveCount(a);
  await expect(page.locator('.num-btn.glow')).toHaveCount(0); // lần 3 chưa chỉ sẵn đáp án
  await idle(page);
  await wrong.click();
  await expect(page.locator(`.num-btn[data-n="${a}"]`)).toHaveClass(/glow/);
  await idle(page); // chờ Cú nói xong gợi ý (trong lúc Cú nói, app bỏ qua chạm) — không phụ thuộc độ dài giọng
  await page.waitForTimeout(1500);
  await expect(page.locator('.progress5 i.done')).toHaveCount(0); // không tự chuyển câu
  await page.click(`.num-btn[data-n="${a}"]`);
  await expect(page.locator('.progress5 i.done')).toHaveCount(1);
  const st = await saved(page);
  expect(Object.values(st.stats.T1.misses).reduce((x, y) => x + y, 0)).toBe(1);
});

test('T1: chạm lại đồ đã đếm không đếm lặp', async ({ page }) => {
  await openGame(page, 'T1');
  const first = page.locator('.t1 .thing').first();
  await first.click();
  await first.click();
  await expect(first).toHaveAttribute('data-c', '1');
  await expect(page.locator('.t1 .thing.counted')).toHaveCount(1);
});

test('chạm đáp án đúng hai lần thật nhanh chỉ tính một câu', async ({ page }) => {
  await openGame(page, 'T4');
  const a = await answer(page);
  await page.locator(`[data-n="${a}"]`).dblclick();
  await page.waitForTimeout(1500);
  await expect(page.locator('.progress5 i.done')).toHaveCount(1);
});

test('lần đầu chơi: Cú làm mẫu (có nút Bỏ qua sau 2 giây), rồi "đến lượt con"; lần sau không làm mẫu', async ({ page }) => {
  await openGame(page, 'T1', { games: {} });
  await expect(round(page)).toHaveClass(/demo/);
  await expect(line(page)).toHaveAttribute('data-line', /round\.demo|num\.\d+|t1\.there/);
  await expect(page.locator('.skip-demo')).toBeVisible({ timeout: 4000 });
  await expect(line(page)).toHaveAttribute('data-line', 'round.yourTurn', { timeout: 30000 });
  await expect(round(page)).not.toHaveClass(/demo/);
  expect((await saved(page)).games.T1.demoSeen).toBe(true);
  await expect(page.locator('.progress5 i.done')).toHaveCount(0);
  await page.click('#btn-home');
  await page.click('.game-card[data-id=T1]');
  await expect(round(page)).not.toHaveClass(/demo/);
});

test('hướng dẫn mẫu: bấm Bỏ qua thì vào lượt chơi ngay', async ({ page }) => {
  await openGame(page, 'T3', { games: {} });
  await page.click('.skip-demo', { timeout: 5000 });
  await expect(round(page)).not.toHaveClass(/demo/);
  await expect(line(page)).toHaveAttribute('data-line', /^t3\./);
  await solve(page, 'T3');
  await expect(page.locator('.progress5 i.done')).toHaveCount(1);
});

test('T2: chạm đồ cho vào giỏ / lấy ra; Xong khi giỏ trống → Cú nhắc; lấy sai số → gợi ý số trong giỏ', async ({ page }) => {
  await openGame(page, 'T2');
  const a = await answer(page);
  await page.click('.done-btn');
  await expect(line(page)).toHaveAttribute('data-line', 't2.empty');
  await expect(page.locator('.progress5 i.done')).toHaveCount(0);
  const tray = page.locator('.t2 .tray .thing');
  for (let k = 0; k <= a; k++) await tray.first().click(); // lấy thừa một
  await expect(page.locator('.t2')).toHaveAttribute('data-count', String(a + 1));
  await expect(page.locator('.basket .pips i')).toHaveCount(a + 1);
  await page.click('.done-btn');
  await expect(line(page)).toHaveAttribute('data-line', 'common.tryAgain');
  await idle(page);
  await page.click('.done-btn');
  await expect(line(page)).toHaveAttribute('data-line', /^t2\.inBasket\+num\.\d+\+t2\.need\+num\.\d+\+t2\.less$/);
  await idle(page);
  await page.locator('.basket .in .thing').first().click(); // bỏ bớt
  await expect(page.locator('.t2')).toHaveAttribute('data-count', String(a));
  await page.click('.done-btn');
  await expect(page.locator('.progress5 i.done')).toHaveCount(1);
});

test('T3 bậc 1 (3 tuổi): hai hàng 1 và 3 đối diện; bậc 4 (5 tuổi lên bậc cao) có nút "="', async ({ page }) => {
  await openGame(page, 'T3', { age: 3, games: { T3: { level: 1, demoSeen: true } } });
  await expect(page.locator('.t3.rows .side-box')).toHaveCount(2);
  const counts = await page.locator('.side-box').evaluateAll((els) => els.map((e) => e.querySelectorAll('img').length).sort());
  expect(counts).toEqual([1, 3]);
  await expect(page.locator('.eq-btn')).toHaveCount(0);
  await openGame(page, 'T3', { age: 5, games: { T3: { level: 4, demoSeen: true } } });
  await expect(page.locator('.t3.boxes')).toBeVisible();
  await expect(page.locator('.eq-btn')).toHaveCount(1);
  await expect(page.locator('.side-box.boxes').first().locator('.cell')).toHaveCount(12);
});

test('bậc tự tăng: 2 lượt liền đúng hết → bậc tiếp theo (âm thầm, bé không thấy)', async ({ page }) => {
  await openGame(page, 'T4', { age: 4 });
  await expect(round(page)).toHaveAttribute('data-level', '2');
  await playRound(page, 'T4');
  expect((await saved(page)).games.T4.level).toBe(2);
  await page.click('.overlay [data-a=again]');
  await playRound(page, 'T4');
  expect((await saved(page)).games.T4.level).toBe(3);
  await page.click('.overlay [data-a=again]');
  await expect(round(page)).toHaveAttribute('data-level', '3');
});

test('🔊 Nghe lại và chạm Cú: nhắc lại câu hỏi', async ({ page }) => {
  await openGame(page, 'T4');
  const first = await line(page).getAttribute('data-line');
  await page.click('.home-tab, #repeat');
  await expect(line(page)).toHaveAttribute('data-line', first);
  await page.click('#owl');
  await expect(line(page)).toHaveAttribute('data-line', first);
});

for (const [label, w, h] of [['điện thoại', 390, 844], ['iPad dọc', 820, 1180]]) {
  test(`${label}: các trò Toán nằm gọn trong màn hình, nút ≥ 64 px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    for (const [id, sel] of [['T1', '.num-btn'], ['T2', '.done-btn'], ['T3', '.side-box'], ['T4', '[data-n]']]) {
      await openGame(page, id, { age: 5, games: { [id]: { level: 4, demoSeen: true } } });
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), id).toBe(false);
      for (const b of await page.locator(sel).all()) {
        const box = await b.boundingBox();
        expect(box.height, `${id} ${sel}`).toBeGreaterThanOrEqual(64);
        expect(box.x + box.width, id).toBeLessThanOrEqual(w + 1);
        expect(box.y + box.height, `${id} nằm trong màn hình`).toBeLessThanOrEqual(h + 1);
      }
    }
  });
}

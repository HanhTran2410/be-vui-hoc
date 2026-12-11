// 🏅 Thử thách — mốc O-3 (SPEC-timo F, G): O5 Hai cái cân, O6 Thứ mấy?
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const round = (page) => page.locator('.round');
const line = (page) => page.locator('#bubble');
const idle = async (page) => { await expect(round(page)).not.toHaveAttribute('data-busy', 'true', { timeout: 30000 }); await page.waitForTimeout(450); };

async function start(page, settings = {}, games = {}) {
  await page.goto('./');
  await page.evaluate(([s, g]) => localStorage.setItem('beVuiHoc', JSON.stringify({ schemaVersion: 1, settings: { age: 5, tab: 'challenge', ...s }, games: g })), [settings, games]);
  await page.reload();
  await page.click('#start');
}
async function openGame(page, id, level, extra = {}) {
  await start(page, {}, { [id]: { level, demoSeen: true, ...extra } });
  await page.click(`.game-card[data-id=${id}]`);
  await expect(round(page)).toBeVisible();
}
async function nextQ(page, prev) {
  if (prev) await expect(round(page)).not.toHaveAttribute('data-q', prev, { timeout: 20000 });
  return round(page).getAttribute('data-q');
}
/** Chạm đáp án đúng. */
function answerSel(q) {
  if (q.kind === 'order') return `.o5-pick[data-s="${q.answer}"]`;
  if (q.choices) return `.o5 .num-btn[data-n="${q.answer}"]`;
  if (q.kind === 'place') return `.o6-ord[data-n="${q.answer}"]`;
  if (q.level === 3) return `.o6-day[data-d="${q.answer}"]`;
  return `.o6-friend[data-a="${q.answer}"]`;
}
function wrongSel(q) {
  if (q.kind === 'order') return `.o5-pick:not([data-s="${q.answer}"])`;
  if (q.choices) return `.o5 .num-btn:not([data-n="${q.answer}"])`;
  if (q.kind === 'place') return `.o6-ord:not([data-n="${q.answer}"])`;
  if (q.level === 3) return `.o6-day:not([data-d="${q.answer}"])`;
  return `.o6-friend:not([data-a="${q.answer}"])`;
}
async function playRound(page) {
  let prev = null;
  for (let k = 0; k < 5; k++) {
    await expect(page.locator('.progress5 i.done')).toHaveCount(k, { timeout: 20000 });
    prev = await nextQ(page, prev);
    await idle(page);
    await page.locator(answerSel(JSON.parse(prev))).first().click();
  }
  await expect(page.locator('.overlay.round-end')).toBeVisible({ timeout: 15000 });
}
async function wrongTo(page, n, from = 0) {
  for (let k = from; k < from + n; k++) {
    await idle(page);
    const q = JSON.parse(await round(page).getAttribute('data-q'));
    await page.locator(wrongSel(q)).first().click();
    await expect(round(page)).toHaveAttribute('data-attempts', String(k + 1), { timeout: 15000 });
  }
}

for (const level of [1, 2, 3]) {
  test(`O5 b${level}: chơi hết lượt 5 câu`, async ({ page }) => {
    test.setTimeout(150_000);
    await openGame(page, 'O5', level);
    await playRound(page);
  });
  test(`O6 b${level}: chơi hết lượt 5 câu`, async ({ page }) => {
    test.setTimeout(150_000);
    await openGame(page, 'O6', level, { rounds: 1 });
    await playRound(page);
  });
}

test('O5 b1: cân lệch đúng chiều dữ liệu; sai 2 lần Cú đọc từng cân, lần 3 ba khối xếp hàng nặng → nhẹ', async ({ page }) => {
  test.setTimeout(150_000);
  await openGame(page, 'O5', 1);
  const q = JSON.parse(await round(page).getAttribute('data-q'));
  await expect(page.locator('.o5-scale-svg[data-tilt="0"]')).toHaveCount(0);
  await wrongTo(page, 2);
  await expect(line(page)).toHaveAttribute('data-line', /^o5\.n\.\w+\+o5\.heavier\+o5\.end\.\w+$/, { timeout: 20000 });
  await wrongTo(page, 1, 2); // lần 3
  await expect(page.locator('.o5-order')).toBeVisible({ timeout: 30000 });
  await expect(page.locator('.o5-order .o5-o')).toHaveCount(3);
  expect(await page.locator('.o5-order .o5-o').evaluateAll((els) => els.map((e) => e.dataset.s))).toEqual(q.chain);
});

test('O5 b3: cân thăng bằng (đòn ngang); sai 2 lần Cú thay từng khối, cân vẫn thăng bằng; lần 3 đếm đủ khối', async ({ page }) => {
  test.setTimeout(150_000);
  await openGame(page, 'O5', 3);
  const q = JSON.parse(await round(page).getAttribute('data-q'));
  await expect(page.locator('.o5-scale-svg[data-tilt="0"]')).toHaveCount(2);
  await wrongTo(page, 2);
  const pan = page.locator('.o5-scale[data-i="0"] .pan[data-side=R] .blk');
  await expect(pan).toHaveCount(q.answer, { timeout: 40000 });
  await expect(page.locator(`.o5-scale[data-i="0"] .pan[data-side=R] .blk[data-s="${q.b}"]`)).toHaveCount(q.answer);
  await expect(page.locator('.o5-scale-svg[data-tilt="0"]')).toHaveCount(2);
  await idle(page);
  const wrong = q.choices.find((n) => n !== q.answer);
  await page.click(`.o5 .num-btn[data-n="${wrong}"]`);
  await expect(line(page)).toHaveAttribute('data-line', `o4.total+num.${q.answer}+o5.e.${q.b}`, { timeout: 60000 });
  await expect(page.locator('.o5 .blk.lit')).toHaveCount(q.answer);
});

test('O6 b1: sai 2 lần Cú đếm theo mũi tên, số hiện trên đầu từng bạn', async ({ page }) => {
  test.setTimeout(150_000);
  let q;
  for (let k = 0; k < 12; k++) {
    await openGame(page, 'O6', 1);
    q = JSON.parse(await round(page).getAttribute('data-q'));
    if (q.kind === 'place') break;
  }
  expect(q.kind).toBe('place');
  await idle(page);
  const wrong = q.answer === 1 ? 2 : 1;
  await page.click(`.o6-ord[data-n="${wrong}"]`);
  await expect(round(page)).toHaveAttribute('data-attempts', '1', { timeout: 15000 });
  await idle(page);
  await page.click(`.o6-ord[data-n="${wrong}"]`);
  await expect(round(page)).toHaveAttribute('data-attempts', '2', { timeout: 15000 });
  await expect(page.locator('.o6-tag:visible')).toHaveCount(5, { timeout: 40000 });
  // bạn gần cờ nhất là "1"
  await expect(page.locator(`.o6-friend[data-a="${q.line[0]}"] .o6-tag`)).toHaveText('1');
});

test('O6 b3: lượt đầu không hỏi qua cuối tuần; sai 2 lần hiện mũi tên hôm qua / ngày mai quanh ô hôm nay', async ({ page }) => {
  test.setTimeout(150_000);
  await openGame(page, 'O6', 3);
  const q = JSON.parse(await round(page).getAttribute('data-q'));
  expect(q.kind === 'yesterday' ? q.today > 0 : q.today < 6).toBe(true);
  await expect(page.locator('.o6-day')).toHaveCount(7);
  await expect(page.locator('.o6-day.today')).toHaveAttribute('data-d', String(q.today));
  await expect(page.locator('.o6-day').first()).toContainText('Thứ Hai');
  await expect(page.locator('.o6-day').last()).toContainText('Chủ Nhật');
  await wrongTo(page, 2);
  await expect(page.locator(q.kind === 'yesterday' ? '.dir.prev' : '.dir.next')).toBeVisible({ timeout: 20000 });
});

test('tiếng Anh: tên trò O5, O6 và lời Cú', async ({ page }) => {
  await start(page, { lang: 'en' }, { O6: { level: 3, demoSeen: true } });
  await expect(page.locator('.game-card[data-id=O5] .name')).toHaveText('Two scales');
  await expect(page.locator('.game-card[data-id=O6] .name')).toHaveText('Order and days');
  await page.click('.game-card[data-id=O6]');
  await expect(line(page)).toHaveText(/^Today is \w+day\. What day (was yesterday|is tomorrow)\?$/);
  await expect(page.locator('.o6-day').first()).toContainText('Monday');
});

test('O5: làm mẫu lần đầu (b2) chạy hết rồi đến lượt bé', async ({ page }) => {
  test.setTimeout(120_000);
  await start(page, {}, { O5: { level: 2 } });
  await page.click('.game-card[data-id=O5]');
  await expect(round(page)).toHaveClass(/demo/);
  await expect(round(page)).not.toHaveClass(/demo/, { timeout: 90000 });
  await expect(page.locator('.o5-scale')).toHaveCount(2);
});

for (const [label, w, h] of [['điện thoại', 390, 844], ['iPad dọc', 820, 1180], ['iPad ngang', 1180, 820]]) {
  test(`${label}: các màn O5, O6 nằm gọn, không tràn; nút đủ to`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: w, height: h });
    for (const [id, level, sel] of [['O5', 1, '.o5-pick, .o5-scale'], ['O5', 2, '.num-btn, .o5-scale'], ['O5', 3, '.num-btn, .o5-scale'], ['O6', 1, '.o6-friend, .o6-ord'], ['O6', 2, '.o6-friend'], ['O6', 3, '.o6-day']]) {
      await openGame(page, id, level);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), `${id} b${level}`).toBe(false);
      for (const b of await page.locator(sel).all()) {
        const box = await b.boundingBox();
        expect(box.width, `${id} b${level} rộng`).toBeGreaterThanOrEqual(56);
        expect(box.height, `${id} b${level} cao`).toBeGreaterThanOrEqual(40);
        expect(box.x + box.width, `${id} b${level}`).toBeLessThanOrEqual(w + 1);
        expect(box.y + box.height, `${id} b${level} nằm trong màn hình`).toBeLessThanOrEqual(h + 1);
      }
    }
  });
}

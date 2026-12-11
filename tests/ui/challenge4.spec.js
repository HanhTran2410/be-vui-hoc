// 🏅 Thử thách — mốc O-4 (SPEC-timo G): O7 Chia đều, O8 Có mấy cách?
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const round = (page) => page.locator('.round');
const line = (page) => page.locator('#bubble');
const idle = async (page) => { await expect(round(page)).not.toHaveAttribute('data-busy', 'true', { timeout: 60000 }); await page.waitForTimeout(450); };
const Q = async (page) => JSON.parse(await round(page).getAttribute('data-q'));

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

/** b1–b2: chạm đồ vật trong khay rồi chạm đĩa, chia lần lượt. */
async function shareEvenly(page, q) {
  for (let k = 0; k < q.total; k++) {
    await page.click(`.o7-tray .o7-it[data-k="${k}"]`);
    await page.click(`.o7-plate[data-p="${k % q.friends}"]`);
  }
  await page.click('.o7-done');
}
/** b3: chạm từng viên của Gấu cho đến khi bằng nhau, bấm ✔ rồi chọn số. */
async function giveEqual(page, q) {
  if (!q.model) {
    for (let k = 0; k < q.answer; k++) await page.locator('.o7-plate[data-p="0"] .o7-it').first().click();
    await page.click('.o7-done');
  }
  await expect(page.locator('.o7-choices')).toBeVisible({ timeout: 30000 });
  await idle(page);
  await page.click(`.o7-choices .num-btn[data-n="${q.answer}"]`);
}
const OPT = (side, i) => `.o8-opt[data-side="${side}"][data-i="${i}"]`;
async function solveO8(page, q) {
  if (q.kind === 'grid') {
    await page.click(OPT('a', 0)); await page.click(OPT('b', 0));
    await page.click(OPT('a', 1)); await page.click(OPT('b', 0));
    await expect(page.locator('.o8-choices')).toBeVisible({ timeout: 15000 });
    await idle(page);
    return page.click(`.o8-choices .num-btn[data-n="${q.answer}"]`);
  }
  const nums = [];
  for (const x of q.cards) for (const y of q.cards) if (x !== y && x !== 0) nums.push([x, y]);
  for (const [x, y] of nums) { await page.click(`.o8-card[data-d="${x}"]`); await page.click(`.o8-card[data-d="${y}"]`); await page.waitForTimeout(350); }
  await expect(page.locator('.o8.full')).toBeVisible({ timeout: 15000 });
  await idle(page);
  await page.click(`.o8-num[data-n="${q.answer}"]`);
}
async function playRound(page, id) {
  let prev = null;
  for (let k = 0; k < 5; k++) {
    await expect(page.locator('.progress5 i.done')).toHaveCount(k, { timeout: 30000 });
    prev = await nextQ(page, prev);
    await idle(page);
    const q = JSON.parse(prev);
    if (id === 'O7') await (q.kind === 'give' ? giveEqual(page, q) : shareEvenly(page, q));
    else await solveO8(page, q);
  }
  await expect(page.locator('.overlay.round-end')).toBeVisible({ timeout: 15000 });
}

for (const level of [1, 2, 3]) {
  test(`O7 b${level}: chơi hết lượt 5 câu`, async ({ page }) => {
    test.setTimeout(240_000);
    await openGame(page, 'O7', level);
    await playRound(page, 'O7');
  });
  test(`O8 b${level}: chơi hết lượt 5 câu`, async ({ page }) => {
    test.setTimeout(300_000);
    await openGame(page, 'O8', level, { rounds: 1 });
    await playRound(page, 'O8');
  });
}

test('O7: ✔ chỉ bấm được khi khay hết; chạm đồ trên đĩa thì về khay; đĩa lệch thì đĩa nhiều hơn nghiêng; sai lần 2 hiện số đếm', async ({ page }) => {
  test.setTimeout(150_000);
  await openGame(page, 'O7', 1);
  const q = await Q(page);
  await idle(page);
  await expect(page.locator('.o7-done')).toBeDisabled();
  // dồn hết vào đĩa 0
  for (let k = 0; k < q.total; k++) { await page.click(`.o7-tray .o7-it[data-k="${k}"]`); await page.click('.o7-plate[data-p="0"]'); }
  await expect(page.locator('.o7')).toHaveAttribute('data-counts', `${q.total},0`);
  // chạm đồ trên đĩa → về khay, ✔ tắt
  await page.click('.o7-plate[data-p="0"] .o7-it[data-k="0"]');
  await expect(page.locator('.o7-tray .o7-it')).toHaveCount(1);
  await expect(page.locator('.o7-done')).toBeDisabled();
  await page.click('.o7-tray .o7-it[data-k="0"]');
  await page.click('.o7-plate[data-p="0"]');
  await expect(page.locator('.o7-done')).toBeEnabled();
  await page.click('.o7-done');
  await expect(page.locator('.o7-plate[data-p="0"].tilt')).toHaveCount(1);
  await expect(line(page)).toHaveAttribute('data-line', 'o7.more', { timeout: 10000 });
  await expect(page.locator('.o7-count:visible')).toHaveCount(0);
  await idle(page);
  await page.click('.o7-done');
  await expect(round(page)).toHaveAttribute('data-attempts', '2');
  await expect(page.locator('.o7-count:visible')).toHaveCount(2, { timeout: 15000 });
});

test('O7: kéo thả — kéo vào đĩa thì nằm trên đĩa, thả ra ngoài thì về khay', async ({ page }) => {
  test.setTimeout(90_000);
  await openGame(page, 'O7', 1);
  await idle(page);
  const drag = async (from, to) => {
    const a = await page.locator(from).boundingBox();
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(a.x + a.width / 2 + 20, a.y + a.height / 2 + 5, { steps: 3 });
    await page.mouse.move(to.x, to.y, { steps: 8 });
    await page.mouse.up();
  };
  const plate = await page.locator('.o7-plate[data-p="1"]').boundingBox();
  await drag('.o7-it[data-k="0"]', { x: plate.x + plate.width / 2, y: plate.y + plate.height / 2 });
  await expect(page.locator('.o7-plate[data-p="1"] .o7-it[data-k="0"]')).toHaveCount(1);
  await drag('.o7-it[data-k="0"]', { x: 5, y: 700 });
  await expect(page.locator('.o7-tray .o7-it[data-k="0"]')).toHaveCount(1);
});

test('O7 b3: câu đầu Cú làm mẫu (tự chuyển từng viên, hai bạn bằng nhau) rồi hỏi số viên đã cho', async ({ page }) => {
  test.setTimeout(120_000);
  await openGame(page, 'O7', 3);
  const q = await Q(page);
  expect(q.model).toBe(true);
  await expect(page.locator('.o7-choices')).toBeVisible({ timeout: 60000 });
  await expect(page.locator('.o7')).toHaveAttribute('data-counts', `${q.has[0] - q.answer},${q.has[1] + q.answer}`);
  await expect(page.locator('.o7-it.given')).toHaveCount(q.answer);
});

test('O8 lưới: bộ trùng thì ô lắc, Cú "có rồi"; thử 2 bộ thì Cú hỏi; sai 2 lần Cú lấp từng hàng, lần 3 đếm ô', async ({ page }) => {
  test.setTimeout(150_000);
  await openGame(page, 'O8', 2);
  const q = await Q(page);
  await idle(page);
  await page.click(OPT('a', 0)); await page.click(OPT('b', 1));
  await expect(page.locator('.o8-cell[data-i="0"][data-j="1"].filled')).toHaveCount(1);
  await page.click(OPT('a', 0)); await page.click(OPT('b', 1));
  await expect(line(page)).toHaveAttribute('data-line', 'o8.dup', { timeout: 10000 });
  await expect(page.locator('.o8-choices')).toBeHidden();
  await page.click(OPT('a', 2)); await page.click(OPT('b', 0));
  await expect(page.locator('.o8-choices')).toBeVisible();
  await expect(line(page)).toHaveAttribute('data-line', `o8.howMany.${q.theme}`, { timeout: 10000 });
  const wrong = q.choices.find((n) => n !== q.answer);
  for (let k = 1; k <= 2; k++) { await idle(page); await page.click(`.o8-choices .num-btn[data-n="${wrong}"]`); await expect(round(page)).toHaveAttribute('data-attempts', String(k)); }
  await expect(page.locator('.o8-cell.filled')).toHaveCount(6, { timeout: 60000 });
  await idle(page);
  await page.click(`.o8-choices .num-btn[data-n="${wrong}"]`);
  await expect(line(page)).toHaveAttribute('data-line', `o4.total+num.6+o8.total.${q.theme}`, { timeout: 60000 });
  await expect(page.locator('.o8-n:visible')).toHaveCount(6);
});

test('O8 lập số: số trùng lắc; 0 đứng đầu không ghép được; đầy bảng mới hỏi; gợi ý xếp theo chữ số đầu', async ({ page }) => {
  test.setTimeout(180_000);
  let q;
  for (let k = 0; k < 15; k++) {
    await openGame(page, 'O8', 3, { rounds: 1 });
    q = await Q(page);
    if (q.cards.includes(0)) break;
  }
  expect(q.cards).toContain(0);
  await idle(page);
  await page.click('.o8-card[data-d="0"]');
  await expect(line(page)).toHaveAttribute('data-line', 'o8.zeroFirst', { timeout: 10000 });
  await expect(page.locator('.o8-num')).toHaveCount(0);
  const [x, y] = q.cards.filter((d) => d !== 0);
  await idle(page);
  await page.click(`.o8-card[data-d="${x}"]`); await page.click(`.o8-card[data-d="${y}"]`);
  await expect(page.locator('.o8-num')).toHaveCount(1);
  await page.waitForTimeout(400);
  await page.click(`.o8-card[data-d="${x}"]`); await page.click(`.o8-card[data-d="${y}"]`);
  await expect(line(page)).toHaveAttribute('data-line', 'o8.dupNum', { timeout: 10000 });
  await expect(page.locator('.o8-num')).toHaveCount(1);
  await expect(page.locator('.o8.full')).toHaveCount(0);
  for (const [a, b] of [[x, 0], [y, x], [y, 0]]) { await page.waitForTimeout(400); await page.click(`.o8-card[data-d="${a}"]`); await page.click(`.o8-card[data-d="${b}"]`); }
  await expect(page.locator('.o8.full')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('.o8-num')).toHaveCount(4);
  const wrong = [10 * x, 10 * y, 10 * x + y, 10 * y + x].find((v) => v !== q.answer);
  for (let k = 1; k <= 2; k++) { await idle(page); await page.click(`.o8-num[data-n="${wrong}"]`); await expect(round(page)).toHaveAttribute('data-attempts', String(k)); }
  await expect(page.locator('.o8-board.sorted .o8-group')).toHaveCount(2, { timeout: 15000 });
});

test('tiếng Anh: tên trò O7, O8', async ({ page }) => {
  await start(page, { lang: 'en' }, { O8: { level: 1, demoSeen: true } });
  await expect(page.locator('.game-card[data-id=O7] .name')).toHaveText('Fair shares');
  await expect(page.locator('.game-card[data-id=O8] .name')).toHaveText('How many ways?');
  await page.click('.game-card[data-id=O8]');
  await expect(line(page)).toHaveText(/^Pick (a shirt|an ice cream)/);
});

test('O8: làm mẫu lần đầu (lưới) chạy hết rồi đến lượt bé', async ({ page }) => {
  test.setTimeout(150_000);
  await start(page, {}, { O8: { level: 1 } });
  await page.click('.game-card[data-id=O8]');
  await expect(round(page)).toHaveClass(/demo/);
  await expect(round(page)).not.toHaveClass(/demo/, { timeout: 120000 });
  await expect(page.locator('.o8-cell')).toHaveCount(4);
});

for (const [label, w, h] of [['điện thoại', 390, 844], ['iPad dọc', 820, 1180], ['iPad ngang', 1180, 820]]) {
  test(`${label}: các màn O7, O8 nằm gọn, không tràn; nút đủ to`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: w, height: h });
    for (const [id, level, sel] of [['O7', 1, '.o7-done, .o7-plate, .o7-tray'], ['O7', 2, '.o7-done, .o7-plate'], ['O7', 3, '.o7-done, .o7-plate'], ['O8', 2, '.o8-opt, .o8-cell'], ['O8', 3, '.o8-card, .o8-slot']]) {
      await openGame(page, id, level);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), `${id} b${level}`).toBe(false);
      for (const b of await page.locator(sel).all()) {
        const box = await b.boundingBox();
        expect(box.width, `${id} b${level} rộng`).toBeGreaterThanOrEqual(56);
        expect(box.x + box.width, `${id} b${level}`).toBeLessThanOrEqual(w + 1);
        expect(box.y + box.height, `${id} b${level} nằm trong màn hình`).toBeLessThanOrEqual(h + 1);
      }
      // b2 có 12 quả trên khay: mọi quả đều chạm được (≥ 36 px, trong màn hình)
      for (const it of await page.locator('.o7-it').all()) {
        const box = await it.boundingBox();
        expect(box.width).toBeGreaterThanOrEqual(36);
        expect(box.y + box.height).toBeLessThanOrEqual(h + 1);
      }
    }
  });
}

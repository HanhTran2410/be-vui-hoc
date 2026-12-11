// 🏅 Thử thách — mốc O-1 (SPEC-timo A, B, C, I): tab, nhóm thẻ, Góc bố mẹ, O1 Dãy số bí ẩn, O2 Ô số bí ẩn.
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const round = (page) => page.locator('.round');
const line = (page) => page.locator('#bubble');
const Q = async (page) => JSON.parse(await round(page).getAttribute('data-q'));
const idle = async (page) => { await expect(round(page)).not.toHaveAttribute('data-busy', 'true', { timeout: 30000 }); await page.waitForTimeout(450); };
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('beVuiHoc')));

async function start(page, settings = {}, games = {}) {
  await page.goto('./');
  await page.evaluate(([s, g]) => localStorage.setItem('beVuiHoc', JSON.stringify({ schemaVersion: 1, settings: { age: 5, tab: 'challenge', ...s }, games: g })), [settings, games]);
  await page.reload();
  await page.click('#start');
}
async function openGame(page, id, level, settings = {}) {
  await start(page, settings, { [id]: { level, demoSeen: true } });
  await page.click(`.game-card[data-id=${id}]`);
  await expect(round(page)).toBeVisible();
}
async function solve(page, id) {
  const q = await Q(page);
  if (id === 'O2' && q.kind === 'which') return page.click(`.combo[data-ops="${q.answer}"]`);
  return page.click(`.${id.toLowerCase()} .num-btn[data-n="${q.answer}"]`);
}
async function playRound(page, id) {
  for (let k = 0; k < 5; k++) {
    await expect(page.locator('.progress5 i.done')).toHaveCount(k, { timeout: 20000 });
    await idle(page);
    await solve(page, id);
  }
  await expect(page.locator('.overlay.round-end')).toBeVisible({ timeout: 15000 });
}
/** Mở Góc bố mẹ (nhấn giữ 3 giây + câu hỏi phép nhân). */
async function openParents(page) {
  await page.waitForSelector('body[data-ready=true]');
  const box = await page.locator('#parents').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(3200);
  await page.mouse.up();
  const ans = await page.locator('.overlay').getAttribute('data-answer');
  await page.locator(`.overlay [data-n="${ans}"]`).click();
  await expect(page.locator('#challenge-box')).toBeVisible();
}

test('tab 🏅 Thử thách: bé 4–5 tuổi thấy (tab thứ 4), nhóm "Số và phép tính" có O1–O3, nhóm Hình có O4–O6; bé 3 tuổi mặc định không thấy', async ({ page }) => {
  await start(page, { age: 4 });
  await expect(page.locator('.home-tab')).toHaveCount(4);
  await expect(page.locator('.home-tab').nth(3)).toHaveAttribute('data-tab', 'challenge');
  await expect(page.locator('.home-tab.on')).toContainText('Thử thách');
  await expect(page.locator('.grid-group[data-group=num]')).toContainText('Số và phép tính');
  await expect(page.locator('.game-card')).toHaveCount(7); // O8 chỉ 5 tuổi
  await expect(page.locator('.grid-group[data-group=share]')).toContainText('Chia và tìm cách');
  await expect(page.locator('.grid-group[data-group=shape]')).toBeVisible();
  await expect(page.locator('.game-card[data-id=O1] .name')).toHaveText('Dãy số bí ẩn');
  await expect(page.locator('.game-card[data-id=O2] .name')).toHaveText('Ô số bí ẩn');
  await start(page, { age: 3 });
  await expect(page.locator('.home-tab')).toHaveCount(3);
  await expect(page.locator('.home-tab.on')).toHaveAttribute('data-tab', 'math'); // tab đã lưu bị ẩn → về Toán
});

test('Góc bố mẹ: bật tab cho bé 3 tuổi; tắt tab cho bé 5 tuổi', async ({ page }) => {
  await start(page, { age: 3, tab: 'math' });
  await openParents(page);
  await expect(page.locator('#challenge-tab')).not.toBeChecked();
  await page.locator('#challenge-tab').check();
  expect((await saved(page)).settings.challengeTab).toBe(true);
  await page.click('#btn-home');
  await page.click('.home-tab[data-tab=challenge]');
  await expect(page.locator('.game-card[data-id=O1]')).toBeVisible();
  await start(page, { age: 5, tab: 'math' });
  await openParents(page);
  await page.locator('#challenge-tab').uncheck();
  await page.click('#btn-home');
  await expect(page.locator('.home-tab[data-tab=challenge]')).toHaveCount(0);
});

test('"Mở mọi bậc": có nút chọn bậc trong màn chơi; bé 4 tuổi chọn được bậc 4; không bật thì không có nút', async ({ page }) => {
  await openGame(page, 'O1', 1, { age: 4 });
  await expect(page.locator('.lv-btn')).toHaveCount(0);
  await openGame(page, 'O1', 1, { age: 4, challengeAll: true });
  await expect(page.locator('.lv-btn')).toHaveCount(4);
  await page.click('.lv-btn[data-lv="4"]');
  await expect(round(page)).toHaveAttribute('data-level', '4');
  expect([5, 10]).toContain((await Q(page)).step);
});

for (const level of [1, 2, 3, 4]) {
  test(`O1 bậc ${level}: chơi hết một lượt → "Giỏi quá!"`, async ({ page }) => {
    test.setTimeout(180_000);
    await openGame(page, 'O1', level);
    await playRound(page, 'O1');
  });
}

test('O1: 5 toa, đúng một toa "?"; sai 2 lần → hiện bước "+…" giữa các toa; sai 3 lần → Cú đọc các toa, hiện số lượng; đúng → toa "?" thành số', async ({ page }) => {
  await openGame(page, 'O1', 3);
  const q = await Q(page);
  await expect(page.locator('.o1 .car')).toHaveCount(5);
  await expect(page.locator('.o1 .car.blank .cv')).toHaveText('?');
  await expect(line(page)).toHaveAttribute('data-line', 'o1.ask');
  const wrong = q.choices.find((c) => c !== q.answer);
  await idle(page);
  await page.click(`.o1 .num-btn[data-n="${wrong}"]`);
  await idle(page);
  await page.click(`.o1 .num-btn[data-n="${wrong}"]`);
  await expect(page.locator('.o1 .step-tag:visible')).toHaveCount(4);
  await expect(page.locator('.o1 .step-tag').first()).toHaveText(`+${q.step}`);
  await expect(line(page)).toHaveAttribute('data-line', `o1.up+num.${q.step}+o1.up2`);
  await idle(page);
  await page.click(`.o1 .num-btn[data-n="${wrong}"]`);
  await expect(page.locator('.o1 .car.show-amount')).toHaveCount(5, { timeout: 30000 });
  await expect(page.locator('.o1 .car.blank .amount i')).toHaveCount(q.answer);
  await idle(page);
  await page.click(`.o1 .num-btn[data-n="${q.answer}"]`);
  await expect(page.locator('.o1 .car.blank .cv')).toHaveText(String(q.answer));
});

for (const level of [1, 2, 3, 4, 5]) {
  test(`O2 bậc ${level}: chơi hết một lượt → "Giỏi quá!"`, async ({ page }) => {
    test.setTimeout(240_000);
    await openGame(page, 'O2', level);
    await playRound(page, 'O2');
  });
}

test('O2 b3: khay đủ c ô, a ô có táo, ô thiếu viền nét đứt có "?"; sai 2 lần → hiện táo mờ trong ô trống', async ({ page }) => {
  await openGame(page, 'O2', 3);
  const q = await Q(page);
  await expect(page.locator('.o2 .tslot')).toHaveCount(q.c);
  await expect(page.locator('.o2 .tslot.full')).toHaveCount(q.a);
  await expect(page.locator('.o2 .tslot.empty b')).toHaveCount(q.answer);
  await expect(line(page)).toHaveAttribute('data-line', `o2.tray1+num.${q.a}+o2.tray2+num.${q.c}+o2.tray3`);
  const wrong = q.choices.find((c) => c !== q.answer);
  for (let k = 0; k < 2; k++) { await idle(page); await page.click(`.o2 .num-btn[data-n="${wrong}"]`); }
  await expect(page.locator('.o2 .tslot.empty.show')).toHaveCount(q.answer);
});

test('O2 b4: chạm thẻ → Cú ĐỌC thẻ đó rồi mới chấm; thẻ sai lắc, không tính đúng; sai 3 lần → kết quả thật dưới mỗi thẻ', async ({ page }) => {
  await openGame(page, 'O2', 4);
  const q = await Q(page);
  await expect(page.locator('.o2 .combo')).toHaveCount(3);
  const wrong = q.cards.find((c) => c !== q.answer);
  await idle(page);
  await page.click(`.combo[data-ops="${wrong}"]`);
  const sym = (o) => (o === '+' ? 'op.plus' : 'op.minus');
  await expect(line(page)).toHaveAttribute('data-line', `num.${q.x}+${sym(wrong[0])}+num.${q.y}+${sym(wrong[1])}+num.${q.z}+op.eq+num.${q.result}`);
  await expect(line(page)).toHaveAttribute('data-line', 'common.tryAgain', { timeout: 15000 });
  await expect(page.locator('.progress5 i.done')).toHaveCount(0);
  for (let k = 0; k < 2; k++) { await idle(page); await page.click(`.combo[data-ops="${wrong}"]`); await expect(round(page)).toHaveAttribute('data-attempts', String(k + 2), { timeout: 15000 }); }
  await expect(page.locator('.combo .real:visible')).toHaveCount(3, { timeout: 15000 });
  await expect(page.locator('.combo.match')).toHaveCount(1);
  await expect(page.locator(`.combo[data-ops="${q.answer}"]`)).toHaveClass(/match/);
});

test('O2 b5: Cú kể toán lời từng câu (bé chưa chạm được lúc kể); bài "nhiều hơn" có tấm vải che hàng của Mèo, đúng thì vải mở', async ({ page }) => {
  test.setTimeout(180_000);
  await openGame(page, 'O2', 5);
  let prev = null;
  for (let k = 0; k < 5; k++) {
    await expect(page.locator('.progress5 i.done')).toHaveCount(k, { timeout: 20000 });
    if (prev) await expect(round(page)).not.toHaveAttribute('data-q', prev, { timeout: 20000 }); // câu mới đã hiện
    prev = await round(page).getAttribute('data-q');
    const q = JSON.parse(prev);
    if (q.tpl === 'more') {
      await expect(page.locator('.hidden-row .cloth')).toBeVisible();
      await expect(page.locator('.pic.mine.extra')).toHaveCount(q.b, { timeout: 30000 }); // Cú nói lại bằng hình
      await idle(page);
      await page.click(`.o2 .num-btn[data-n="${q.answer}"]`);
      await expect(page.locator('.hidden-row')).toHaveClass(/open/);
      return;
    }
    await idle(page);
    await page.click(`.o2 .num-btn[data-n="${q.answer}"]`);
  }
});

test('O2: làm mẫu lần đầu (bậc 4 "phép nào đúng") chạy hết rồi đến lượt bé', async ({ page }) => {
  test.setTimeout(120_000);
  await start(page, {}, { O2: { level: 4 } });
  await page.click('.game-card[data-id=O2]');
  await expect(round(page)).toHaveClass(/demo/);
  await expect(round(page)).not.toHaveClass(/demo/, { timeout: 90000 });
  await expect(page.locator('.o2 .combo')).toHaveCount(3);
});

test('tiếng Anh: tên tab, tên trò, lời Cú của O1 bằng tiếng Anh', async ({ page }) => {
  await start(page, { lang: 'en' }, { O1: { level: 1, demoSeen: true } });
  await expect(page.locator('.home-tab[data-tab=challenge]')).toContainText('Challenges');
  await expect(page.locator('.game-card[data-id=O1] .name')).toHaveText('Number train');
  await page.click('.game-card[data-id=O1]');
  await page.waitForSelector('.round');
  await expect(line(page)).toHaveText(/The train carries numbers in order/);
});

for (const [label, w, h] of [['điện thoại', 390, 844], ['iPad dọc', 820, 1180], ['iPad ngang', 1180, 820]]) {
  test(`${label}: 4 tab và các màn O1, O2 nằm gọn, không tràn; nút đủ to`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: w, height: h });
    await start(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    for (const t of await page.locator('.home-tab').all()) { const b = await t.boundingBox(); expect(b.x + b.width).toBeLessThanOrEqual(w + 1); }
    for (const [id, level, sel] of [['O1', 4, '.num-btn, .car'], ['O2', 2, '.num-btn, .term'], ['O2', 3, '.num-btn, .tray'], ['O2', 4, '.combo'], ['O2', 5, '.num-btn, .story']]) {
      await openGame(page, id, level);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), `${id} b${level}`).toBe(false);
      for (const b of await page.locator(sel).all()) {
        const box = await b.boundingBox();
        expect(box.width, `${id} b${level} rộng`).toBeGreaterThanOrEqual(48);
        expect(box.x + box.width, `${id} b${level}`).toBeLessThanOrEqual(w + 1);
        expect(box.y + box.height, `${id} b${level} nằm trong màn hình`).toBeLessThanOrEqual(h + 1);
      }
    }
  });
}

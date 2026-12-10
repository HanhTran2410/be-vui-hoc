// 🏅 Thử thách — mốc O-2 (SPEC-timo D, E): O3 Số nào đây?, O4 Đếm hình ẩn.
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
async function openGame(page, id, level, settings = {}) {
  await start(page, settings, { [id]: { level, demoSeen: true } });
  await page.click(`.game-card[data-id=${id}]`);
  await expect(round(page)).toBeVisible();
}
/** Câu hiện tại — chờ câu mới thay câu trước (trong lúc khen, data-q vẫn là câu cũ). */
async function nextQ(page, prev) {
  if (prev) await expect(round(page)).not.toHaveAttribute('data-q', prev, { timeout: 20000 });
  return round(page).getAttribute('data-q');
}
async function solve(page, id, q) {
  if (id === 'O3' && q.kind === 'sort') { for (const n of q.order) await page.click(`.o3-card[data-n="${n}"]`); return; }
  if (id === 'O3' && q.kind === 'oneDigit') { for (const n of q.answer) await page.click(`.o3-card[data-n="${n}"]`); await page.click('.o3-done'); return; }
  if (id === 'O3') return page.click(`.o3-card[data-n="${q.answer}"]`);
  return page.click(`.o4 .num-btn[data-n="${q.answer}"]`);
}
async function playRound(page, id) {
  let prev = null;
  for (let k = 0; k < 5; k++) {
    await expect(page.locator('.progress5 i.done')).toHaveCount(k, { timeout: 20000 });
    prev = await nextQ(page, prev);
    await idle(page);
    await solve(page, id, JSON.parse(prev));
  }
  await expect(page.locator('.overlay.round-end')).toBeVisible({ timeout: 15000 });
}

for (const level of [1, 2, 3, 4]) {
  test(`O3 b${level}: chơi hết lượt 5 câu (một dạng câu mỗi lượt)`, async ({ page }) => {
    test.setTimeout(150_000);
    await openGame(page, 'O3', level);
    await playRound(page, 'O3');
  });
}
for (const level of [1, 2, 3, 4, 5]) {
  test(`O4 b${level}: chơi hết lượt 5 câu`, async ({ page }) => {
    test.setTimeout(150_000);
    await openGame(page, 'O4', level);
    await playRound(page, 'O4');
  });
}

test('O3 chọn nhiều: chọn nhầm số hai chữ số thì thẻ tự bỏ chọn, Cú giải thích; thiếu thì nhắc; lần 2 thẻ còn thiếu nhấp nháy', async ({ page }) => {
  test.setTimeout(150_000);
  // b2 có 3 dạng; mở lại đến khi gặp lượt "chọn các số có một chữ số"
  let q;
  for (let k = 0; k < 15; k++) {
    await openGame(page, 'O3', 2);
    q = JSON.parse(await round(page).getAttribute('data-q'));
    if (q.kind === 'oneDigit') break;
  }
  expect(q.kind).toBe('oneDigit');
  await idle(page);
  const two = q.cards.find((n) => n >= 10);
  await page.click(`.o3-card[data-n="${q.answer[0]}"]`);
  await page.click(`.o3-card[data-n="${two}"]`);
  await expect(page.locator('.o3-card.picked')).toHaveCount(2);
  await page.click('.o3-done');
  await expect(line(page)).toHaveAttribute('data-line', new RegExp(`^o3\\.two1\\+num\\.${two}\\+`), { timeout: 10000 });
  await expect(page.locator('.o3-card.picked')).toHaveCount(1);
  await idle(page);
  await page.click('.o3-done'); // còn thiếu
  await expect(round(page)).toHaveAttribute('data-attempts', '2');
  await expect(line(page)).toHaveAttribute('data-line', 'o3.more', { timeout: 10000 });
  await expect(page.locator('.o3-card.blink')).toHaveCount(q.answer.length - 1);
  await idle(page);
  for (const n of q.answer.slice(1)) await page.click(`.o3-card[data-n="${n}"]`);
  await page.click('.o3-done');
  await expect(page.locator('.progress5 i.done')).toHaveCount(1, { timeout: 15000 });
});

test('O3 gợi ý: sai 2 lần → các thẻ lên tia số (hoặc xếp chấm thành cặp ở bài chẵn – lẻ)', async ({ page }) => {
  test.setTimeout(120_000);
  await openGame(page, 'O3', 1);
  const q = JSON.parse(await round(page).getAttribute('data-q'));
  const wrong = q.cards.find((n) => n !== q.answer);
  for (let k = 0; k < 2; k++) { await idle(page); await page.click(`.o3-card[data-n="${wrong}"]`); await expect(round(page)).toHaveAttribute('data-attempts', String(k + 1), { timeout: 15000 }); }
  await expect(page.locator('.nline')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('.nl-mark')).toHaveCount(q.cards.length);
});

test('O4 gợi ý: sai 2 lần → Cú tô lần lượt từng hình (nhỏ trước, to sau) và đếm đủ; lần 3 hiện từng hình nhỏ có số', async ({ page }) => {
  test.setTimeout(150_000);
  await openGame(page, 'O4', 3);
  const q = JSON.parse(await round(page).getAttribute('data-q'));
  const wrong = q.choices.find((n) => n !== q.answer);
  await idle(page);
  await page.click(`.o4 .num-btn[data-n="${wrong}"]`);
  await idle(page);
  await page.click(`.o4 .num-btn[data-n="${wrong}"]`);
  await expect(line(page)).toHaveAttribute('data-line', /^o4\.total\+num\.\d+\+o4\.total\.fig$/, { timeout: 60000 });
  await expect(page.locator('.o4 .o4-pic .fig-hi.done')).toHaveCount(q.answer);
  await expect(line(page)).toHaveAttribute('data-line', `o4.total+num.${q.answer}+o4.total.fig`);
  await idle(page);
  await page.click(`.o4 .num-btn[data-n="${wrong}"]`);
  await expect(page.locator('.o4 .o4-part:visible')).toHaveCount(q.answer, { timeout: 60000 });
});

test('O4: làm mẫu lần đầu (đếm cạnh) chạy hết rồi đến lượt bé', async ({ page }) => {
  test.setTimeout(120_000);
  await start(page, {}, { O4: { level: 4 } });
  await page.click('.game-card[data-id=O4]');
  await expect(round(page)).toHaveClass(/demo/);
  await expect(round(page)).not.toHaveClass(/demo/, { timeout: 90000 });
  await expect(page.locator('.o4 .edge')).not.toHaveCount(0);
});

test('tiếng Anh: tên trò O3, O4 và lời Cú', async ({ page }) => {
  await start(page, { lang: 'en' }, { O4: { level: 5, demoSeen: true } });
  await expect(page.locator('.game-card[data-id=O3] .name')).toHaveText('Which number?');
  await expect(page.locator('.game-card[data-id=O4] .name')).toHaveText('Hidden shapes');
  await expect(page.locator('.grid-group[data-group=shape]')).toBeVisible();
  await page.click('.game-card[data-id=O4]');
  await expect(line(page)).toHaveText('How many cubes are there?');
});

for (const [label, w, h] of [['điện thoại', 390, 844], ['iPad dọc', 820, 1180], ['iPad ngang', 1180, 820]]) {
  test(`${label}: các màn O3, O4 nằm gọn, không tràn; nút đủ to`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: w, height: h });
    for (const [id, level, sel] of [['O3', 2, '.o3-card, .o3-done'], ['O3', 4, '.o3-card, .o3-slot'], ['O4', 1, '.num-btn, .o4-pic'], ['O4', 3, '.num-btn, .o4-pic'], ['O4', 5, '.num-btn, .o4-pic']]) {
      await openGame(page, id, level);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), `${id} b${level}`).toBe(false);
      for (const b of await page.locator(sel).all()) {
        const box = await b.boundingBox();
        expect(box.width, `${id} b${level} rộng`).toBeGreaterThanOrEqual(56);
        expect(box.x + box.width, `${id} b${level}`).toBeLessThanOrEqual(w + 1);
        expect(box.y + box.height, `${id} b${level} nằm trong màn hình`).toBeLessThanOrEqual(h + 1);
      }
    }
  });
}

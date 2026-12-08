// Tiếng Việt / tiếng Anh (SPEC-v6 mục D, E.4): nút VI | EN ngoài màn hình, đổi ngay, không mất câu đang chơi.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const READY = `__ready-${JSON.parse(readFileSync('package.json', 'utf8')).version}`;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const line = (page) => page.locator('#bubble');
const round = (page) => page.locator('.round');
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('beVuiHoc')));
const langBtn = (page) => page.locator('#btn-lang');
const idle = async (page) => { await expect(round(page)).not.toHaveAttribute('data-busy', 'true', { timeout: 20000 }); await page.waitForTimeout(450); };

async function start(page, settings = {}, games = {}) {
  await page.goto('./');
  await page.evaluate(([s, g]) => localStorage.setItem('beVuiHoc', JSON.stringify({ schemaVersion: 1, settings: { age: 4, tab: 'math', ...s }, games: g })), [settings, games]);
  await page.reload();
  await page.click('#start');
}
const seen = (id) => ({ [id]: { level: 1, rounds: 0, recent: [], lastPlayed: null, demoSeen: true } });

test('nút VI | EN ở thanh trên cùng (ngoài màn hình): chạm → chữ và lời Cú sang tiếng Anh; tải lại vẫn nhớ', async ({ page }) => {
  await start(page);
  await expect(langBtn(page)).toBeVisible();
  await expect(langBtn(page).locator('span.on')).toHaveText('VI');
  await expect(page.locator('.home-tab[data-tab=math]')).toContainText('Toán');
  await page.click('#btn-lang');
  await expect(langBtn(page).locator('span.on')).toHaveText('EN');
  await expect(page.locator('.home-tab[data-tab=math]')).toContainText('Math');
  await expect(page.locator('.game-card[data-id=T1] .name')).toHaveText('Counting');
  await expect(line(page)).toHaveAttribute('data-line', 'common.lang', { timeout: 5000 });
  await expect(line(page)).toHaveText("Let's speak English!");
  expect((await saved(page)).settings.lang).toBe('en');
  await page.reload();
  await page.click('#start');
  await expect(page.locator('.game-card[data-id=T1] .name')).toHaveText('Counting');
  await expect(line(page)).toContainText('Hello');
  // đổi lại tiếng Việt
  await page.click('#btn-lang');
  await expect(page.locator('.game-card[data-id=T1] .name')).toHaveText('Đếm');
  await expect(line(page)).toHaveText('Mình nói tiếng Việt nhé!', { timeout: 5000 });
});

test('giữa câu hỏi đổi tiếng: KHÔNG làm lại câu, không mất tiến độ; Cú hỏi lại bằng tiếng Anh (đúng số nhiều)', async ({ page }) => {
  await start(page, {}, seen('T1'));
  await page.click('.game-card[data-id=T1]');
  await expect(round(page)).toBeVisible();
  await idle(page);
  const q1 = await round(page).getAttribute('data-q');
  await expect(line(page)).toHaveAttribute('data-line', /^t1\.ask\+item\.[a-z-]+\+t1\.ask2$/);
  await page.click('#btn-lang');
  await expect(page.locator('#title')).toHaveText('Counting');
  await expect(page.locator('#repeat')).toContainText('Listen again');
  await expect(line(page)).toHaveAttribute('data-line', /^t1\.ask\+item\.[a-z-]+\.pl\+t1\.ask2$/, { timeout: 5000 });
  await expect(line(page)).toContainText(/^How many .+ are there\?/);
  expect(await round(page).getAttribute('data-q')).toBe(q1); // vẫn đúng câu đó
  await expect(page.locator('.progress5 i.now')).toHaveCount(1);
  await expect(page.locator('.progress5 i').first()).toHaveClass(/now/);
});

test('đổi tiếng lúc Cú đang khen: chỉ dừng tiếng, không hỏi lại câu cũ; câu sau hỏi bằng tiếng mới', async ({ page }) => {
  await start(page, {}, seen('T4'));
  await page.click('.game-card[data-id=T4]');
  await idle(page);
  const a = JSON.parse(await round(page).getAttribute('data-answer'));
  await page.click(`[data-n="${a}"]`);
  await expect(line(page)).toHaveAttribute('data-line', /^praise\./);
  await page.click('#btn-lang');
  await page.waitForTimeout(600);
  await expect(line(page)).not.toHaveAttribute('data-line', /^t4\./); // không hỏi lại câu vừa làm xong
  await expect(page.locator('.progress5 i').nth(1)).toHaveClass(/now/, { timeout: 20000 });
  await expect(line(page)).toHaveAttribute('data-line', /^t4\./, { timeout: 20000 });
  await expect(line(page)).toContainText(/number|group/i);
});

test('bấm đổi tiếng liên tục nhiều lần: chỉ lần cuối có hiệu lực, Cú hỏi lại đúng một lần', async ({ page }) => {
  await start(page, {}, seen('T4'));
  await page.click('.game-card[data-id=T4]');
  await idle(page);
  await page.evaluate(() => {
    window.__lines = [];
    new MutationObserver(() => window.__lines.push(document.getElementById('bubble').dataset.line))
      .observe(document.getElementById('bubble'), { attributes: true, attributeFilter: ['data-line'] });
  });
  for (let k = 0; k < 3; k++) { await langBtn(page).click(); await page.waitForTimeout(60); }
  await page.waitForTimeout(1200);
  await expect(langBtn(page).locator('span.on')).toHaveText('EN');
  const lines = await page.evaluate(() => window.__lines);
  expect(lines.filter((l) => /^t4\./.test(l)).length).toBe(1);
  await expect(line(page)).toContainText(/number|group/i);
});

test('tab Chữ khi chọn tiếng Anh: vẫn dạy chữ cái tiếng Việt (tên trò, lời Cú), có ghi chú "Vietnamese letters"', async ({ page }) => {
  await start(page, { lang: 'en', tab: 'letters', age: 5 }, seen('C1'));
  await expect(page.locator('.home-tab[data-tab=letters] .tab-note')).toHaveText('Vietnamese letters');
  await expect(page.locator('.game-card[data-id=C1] .name')).toHaveText('Làm quen chữ');
  await page.click('.game-card[data-id=C1]');
  await expect(line(page)).toHaveAttribute('data-line', 'c1.ask');
  await expect(line(page)).toHaveText('Con chạm vào chữ để nghe Cú đọc nhé!');
  await page.click('#btn-home');
  await page.click('.home-tab[data-tab=math]');
  await expect(line(page)).toHaveText("Let's play Math!");
});

test('Góc bố mẹ: chọn tiếng; tắt "Hiện nút đổi tiếng" → bé không thấy nút, bố mẹ vẫn đổi được', async ({ page }) => {
  await start(page);
  await page.waitForSelector('body[data-ready=true]');
  const box = await page.locator('#parents').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(3200);
  await page.mouse.up();
  const ans = await page.locator('.overlay').getAttribute('data-answer');
  await page.locator(`.overlay [data-n="${ans}"]`).click();
  await expect(page.locator('#lang-box')).toBeVisible();
  await page.locator('#lang-btn-on').uncheck();
  await expect(langBtn(page)).toBeHidden();
  expect((await saved(page)).settings.langBtn).toBe(false);
  await page.click('.lang-pick[data-lang=en]');
  await expect(page.locator('#title')).toHaveText('For parents');
  await expect(page.locator('#lang-box h3')).toContainText('Language');
  await page.click('#btn-home');
  await expect(langBtn(page)).toBeHidden();
  await expect(page.locator('.home-tab[data-tab=math]')).toContainText('Math');
});

for (const [label, w, h] of [['điện thoại', 390, 844], ['iPad dọc', 820, 1180]]) {
  test(`${label}: thanh trên cùng có nút VI | EN vẫn gọn, không tràn; nút đủ to (≥ 48 px)`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await start(page, {}, seen('T1'));
    await page.click('.game-card[data-id=T1]');
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    const b = await langBtn(page).boundingBox();
    expect(b.height).toBeGreaterThanOrEqual(48);
    expect(b.width).toBeGreaterThanOrEqual(48);
    expect(b.x + b.width).toBeLessThanOrEqual(w);
  });
}

test('tiếng Anh dùng giọng Ana có sẵn (MP3 trong audio/en/), câu ghép phát đúng mảnh số nhiều', async ({ page }) => {
  await page.goto('./');
  await page.waitForSelector('body[data-ready=true]');
  const played = await page.evaluate(async () => {
    const sp = await import('./js/speech.js');
    await sp.loadManifest();
    sp.setLang('en');
    const out = [];
    const orig = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { out.push(new URL(this.src).pathname.split('/audio/')[1]); return orig.call(this); };
    await sp.say(['t7.have', 'num.3', 'item.rabbit']);
    return out;
  });
  expect(played).toEqual(['en/t7-have-pl.mp3', 'en/num-3.mp3', 'en/item-rabbit-pl.mp3']);
});

test('offline: đã tải app một lần, tắt mạng, chơi tiếng Anh vẫn có đủ tiếng Ana', async ({ page, context }) => {
  await page.goto('./');
  await page.evaluate(async (ready) => {
    await navigator.serviceWorker.ready;
    for (let i = 0; i < 300 && !(await caches.match(ready)); i++) await new Promise((r) => setTimeout(r, 100));
  }, READY);
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  const res = await page.evaluate(async () => {
    const m = await (await fetch('audio/en/manifest.json')).json();
    const files = Object.values(m);
    let ok = 0;
    for (const f of files) { const r = await fetch(`audio/en/${f}`); if (r.ok && (await r.arrayBuffer()).byteLength > 1000) ok++; }
    return { n: files.length, ok };
  });
  expect(res.n).toBeGreaterThan(400);
  expect(res.ok).toBe(res.n);
});

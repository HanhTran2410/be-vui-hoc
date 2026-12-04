// Bé Vui Học — điều hướng màn hình, trang chủ 3 tab, Góc bố mẹ (SPEC mục 3, 12).
// Số phiên bản ghi ở 3 chỗ: đây, sw.js, package.json (test build.test.js kiểm tra).
export const APP_VERSION = '1.1.0';

import { createStore, AGES } from './storage.js';
import * as speech from './speech.js';
import { Sound } from './sound.js';
import { GAMES, TABS, gamesFor } from './games/index.js';
import { itemImg } from './items.js';
import { createRound } from './round.js';
import { LETTER_GROUPS, ROUNDS_TO_UNLOCK } from './letters.js';
import { SETS, stickerId, countIn, isDone, currentSet, nextSticker, ALL_STICKERS } from './stickers.js';
import { topMisses } from './misses.js';
import { boardHtml as alphaBoard, renderLetter } from './alphabet.js';
import { MODULES } from './games/modules.js';
import { notices, onNotices, checkUpdate, applyUpdate, startNotices } from './notices.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const $screen = $('#screen'), $title = $('#title'), $back = $('#btn-back'), $home = $('#btn-home'), $soundBtn = $('#btn-sound');
const $bell = $('#btn-bell'), $bubble = $('#bubble'), $owl = $('#owl'), $side = $('#side-actions');

let storage;
try { storage = window.localStorage; } catch { storage = null; }
const store = createStore(storage ?? { getItem: () => null, setItem: () => { throw new Error('no storage'); } });

// ---------- Tiếng ----------
function applySound() {
  Sound.setEnabled(store.sound);
  speech.setEnabled(store.sound && store.speech);
  speech.setMode(store.voice);
  $soundBtn.textContent = store.sound ? '🔊' : '🔇';
  $soundBtn.setAttribute('aria-pressed', String(store.sound));
}
$soundBtn.onclick = () => {
  store.sound = !store.sound;
  applySound();
  if (store.sound) { Sound.click(); speech.say('common.soundOn'); }
};
applySound();

speech.setOnLine((text, id, source) => {
  $bubble.dataset.source = source;
  $bubble.textContent = text;
  $bubble.dataset.line = id;
  $bubble.classList.add('show');
  $owl.classList.remove('talk');
  void $owl.offsetWidth;
  $owl.classList.add('talk');
});
$owl.onclick = () => { Sound.click(); if (current?.repeat) current.repeat(); else speech.repeat(); };

// ---------- Điều hướng ----------
let stack = [];
let current = null;
let navLock = false; // chặn chạm liên tiếp lúc chuyển màn

function render() {
  current?.destroy?.();
  current = null;
  speech.stop();
  $$('.overlay').forEach((o) => o.remove());
  const { name, args } = stack[stack.length - 1];
  $back.hidden = stack.length <= 1;
  $home.hidden = name === 'home' || name === 'splash';
  document.body.dataset.screen = name;
  $screen.innerHTML = '';
  $side.innerHTML = '';
  $bubble.classList.remove('show');
  Screens[name](...args);
  updateBell();
  if (breakDue() && name !== 'splash' && name !== 'parents') showBreak();
  navLock = true;
  document.body.dataset.ready = 'false';
  setTimeout(() => { navLock = false; document.body.dataset.ready = 'true'; }, 250);
}
function go(name, ...args) { if (navLock) return; stack.push({ name, args }); render(); }
$back.onclick = () => { if (navLock || stack.length <= 1) return; Sound.click(); stack.pop(); render(); };
$home.onclick = () => { if (navLock) return; Sound.click(); stack = [{ name: 'home', args: [] }]; render(); };
const setTitle = (t) => { $title.textContent = t; };

/** Nút chỉ bấm được một lần (chống bé chạm liên tục). */
function once(el, fn) {
  el.addEventListener('click', () => { if (el.disabled) return; el.disabled = true; fn(); });
}

// ---------- Các màn hình ----------
const Screens = {
  splash() {
    setTitle('');
    $screen.innerHTML = `
      <div class="splash">
        <div class="splash-pics" aria-hidden="true">${['apple', 'duck', 'balloon', 'star', 'car'].map((id) => itemImg(id, 'float')).join('')}</div>
        <h1 class="logo">Bé Vui Học</h1>
        <p class="sub">Toán · Tư duy · Chữ cái — cùng bạn Cú</p>
        <p class="app-version" id="app-version">v${APP_VERSION}</p>
        <button class="btn huge primary" id="start">▶ Bắt đầu</button>
      </div>`;
    // Trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên → cần nút Bắt đầu.
    once($('#start'), () => {
      Sound.unlock();
      Sound.click();
      stack = [{ name: 'home', args: [] }];
      render();
      speech.say(['common.welcome', 'common.chooseTab']);
    });
  },

  home() {
    setTitle('Bé Vui Học');
    const tab = store.tab;
    document.body.dataset.tab = tab;
    const tabs = TABS.map((t) => `
      <button type="button" role="tab" class="home-tab tab-${t.id} ${t.id === tab ? 'on' : ''}" data-tab="${t.id}" aria-selected="${t.id === tab}">
        <span class="tab-ic" aria-hidden="true">${t.icon}</span> ${t.name}</button>`).join('');
    const cards = gamesFor(tab, store.age).map((g) => {
      const rounds = store.game(g.id).rounds;
      return `
        <button class="game-card ${g.ready ? '' : 'soon'}" data-id="${g.id}">
          ${itemImg(g.icon, 'card-ic')}
          <span class="name">${g.name}</span>
          ${g.screen ? `<span class="soon-tag">${store.seenLetters.length}/29 chữ</span>` : g.ready ? `<span class="dots" aria-label="${rounds} lượt">${Array.from({ length: 5 }, (_, i) => `<i class="${i < rounds ? 'on' : ''}"></i>`).join('')}</span>`
            : '<span class="soon-tag">Sắp có</span>'}
        </button>`;
    }).join('');
    $screen.innerHTML = `<div class="home"><div class="home-tabs" role="tablist">${tabs}</div><div class="game-grid" data-tab="${tab}">${cards}</div></div>`;
    $$('.home-tab').forEach((b) => b.onclick = () => {
      if (b.dataset.tab === store.tab) return;
      Sound.click();
      store.tab = b.dataset.tab;
      navLock = false;
      render();
      speech.say(`common.tab.${store.tab}`);
    });
    $$('.game-card').forEach((b) => b.onclick = () => {
      Sound.click();
      const g = GAMES.find((x) => x.id === b.dataset.id);
      if (!g.ready) { b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); speech.say('common.comingSoon'); return; }
      go(g.screen ?? 'game', g.id);
    });
    const have = store.stickers.have.length;
    $side.innerHTML = `<button class="btn album-btn" id="album" aria-label="Album sticker">🎁 Album <span class="count">${have}/${ALL_STICKERS.length}</span></button>
      <button class="btn ghost" id="parents" aria-label="Góc bố mẹ: nhấn giữ 3 giây">🔒 Góc bố mẹ</button>
      <span class="app-version" id="app-version">v${APP_VERSION}</span>`;
    parentGate($('#parents'));
    $('#album').onclick = () => { Sound.click(); go('album'); };
  },

  /** Album sticker (SPEC 3.5): 5 bộ; ô sticker tiếp theo hiện bóng mờ "?"; chạm sticker nghe tên. */
  album(setId) {
    setTitle('Album sticker');
    const have = store.stickers.have;
    const cur = currentSet(have, store.stickers.current);
    const set = SETS.find((x) => x.id === setId) ?? cur ?? SETS[0];
    const next = nextSticker(have, store.stickers.current);
    const tabs = SETS.map((x) => `<button type="button" class="set-tab ${x.id === set.id ? 'on' : ''} ${isDone(have, x) ? 'done' : ''}" data-set="${x.id}">${itemImg(x.icon)}<span>${x.name}</span><small>${countIn(have, x)}/12${isDone(have, x) ? ' ✨' : ''}</small></button>`).join('');
    const cells = set.items.map((it) => {
      const id = stickerId(set.id, it);
      if (have.includes(id)) return `<button type="button" class="sticker have" data-item="${it}">${itemImg(it)}</button>`;
      if (next?.id === id) return `<button type="button" class="sticker next" data-next="1">${itemImg(it, 'shadow')}<b>?</b></button>`;
      return '<span class="sticker empty"></span>';
    }).join('');
    const canChoose = !isDone(have, set) && cur?.id !== set.id;
    $screen.innerHTML = `
      <div class="album">
        <div class="set-tabs">${tabs}</div>
        <div class="sticker-grid" data-set="${set.id}">${cells}</div>
        ${canChoose ? '<button class="btn primary big" id="choose-set">⭐ Sưu tập bộ này</button>' : ''}
      </div>`;
    $$('.set-tab').forEach((b) => b.onclick = () => { Sound.click(); stack[stack.length - 1].args = [b.dataset.set]; navLock = false; render(); });
    $$('.sticker.have').forEach((b) => b.onclick = () => { Sound.click(); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); speech.say(`item.${b.dataset.item}`); });
    $$('.sticker.next').forEach((b) => b.onclick = () => { Sound.click(); speech.say('album.next'); });
    $$('.sticker.empty').forEach((b) => b.onclick = () => speech.say('album.empty'));
    const ch = $('#choose-set');
    if (ch) ch.onclick = () => { Sound.click(); store.chooseSet(set.id); navLock = false; render(); speech.say('album.choose'); };
    if (!setId) speech.say(isDone(have, set) ? 'album.done' : 'album.open');
  },

  /** Bảng chữ cái (SPEC-bang-chu): 29 ô, chọn chữ bất kỳ. */
  alphabet() {
    setTitle('Bảng chữ cái');
    document.body.dataset.tab = 'letters';
    $screen.innerHTML = alphaBoard(store.seenLetters);
    $$('.alpha-tile').forEach((b) => b.onclick = () => { Sound.click(); go('letter', b.dataset.ch); });
    speech.say('alpha.pick');
  },

  /** Học một chữ: thường + hoa, cách viết, tập viết, từ có chữ đó. */
  letter(ch) {
    setTitle(`Chữ ${ch} ${ch.toUpperCase()}`);
    document.body.dataset.tab = 'letters';
    current = renderLetter($screen, ch, {
      speech, sound: Sound, store,
      onNav: (to) => { stack[stack.length - 1].args = [to]; navLock = false; render(); },
    });
  },

  game(id) {
    const g = GAMES.find((x) => x.id === id);
    setTitle(g.name);
    document.body.dataset.tab = g.tab;
    $side.innerHTML = '<button class="btn" id="repeat" aria-label="Nghe lại câu hỏi">🔊 Nghe lại</button>';
    const round = createRound($screen, {
      id, mod: MODULES[id], store, speech, sound: Sound,
      onExit: (to) => {
        if (to === 'again') { navLock = false; render(); return; }
        stack = [{ name: 'home', args: [] }];
        navLock = false;
        render();
      },
    });
    current = round;
    $('#repeat').onclick = () => { Sound.click(); round.repeat(); };
  },

  parents() {
    setTitle('Góc bố mẹ');
    const v = speech.voiceInfo();
    const device = v.deviceVoice
      ? `Máy này có giọng tiếng Việt: <b>${v.deviceVoice}</b>${v.deviceVoiceOnline ? ' (chỉ chạy khi có mạng — lúc không có mạng sẽ dùng giọng Cú có sẵn)' : ''}.`
      : 'Máy này chưa có giọng tiếng Việt, nên bạn Cú dùng giọng có sẵn trong app.';
    const rows = GAMES.filter((g) => g.ages[store.age]).map((g) => {
      const s = store.game(g.id);
      const info = g.screen ? `đã xem ${store.seenLetters.length}/29 chữ` : g.ready ? `bậc ${s.level} · ${s.rounds} lượt` : 'Sắp có';
      return `<tr data-game="${g.id}"><td>${itemImg(g.icon, 'tiny')} ${g.name}</td><td>${info}</td></tr>`;
    }).join('');
    $screen.innerHTML = `
      <div class="parents">
        <section id="age-box"><h3>🎂 Tuổi của bé</h3>
          <p>App chọn trò và độ khó theo tuổi. Bé luôn bắt đầu rất dễ, rồi khó dần theo khả năng của bé.</p>
          <div class="age-pick" role="radiogroup" aria-label="Tuổi của bé">${AGES.map((a) =>
            `<button type="button" class="btn age-btn ${store.age === a ? 'primary' : ''}" data-age="${a}" aria-pressed="${store.age === a}">${a} tuổi</button>`).join('')}</div>
        </section>
        <section><h3>⭐ Tiến độ của bé</h3><table class="progress">${rows}</table>
          ${store.checkWritable() ? '' : '<p class="warn" id="no-save">⚠️ Máy này không lưu được tiến độ (có thể đang ở chế độ ẩn danh).</p>'}
        </section>
        <section id="misses-box"><h3>🧐 Điều bé hay nhầm</h3>${(() => {
          const list = topMisses(store.data.stats);
          if (!list.length) return '<p>Chưa có gì đáng chú ý. Bé nhầm một điều từ 2 lần trở lên thì sẽ hiện ở đây.</p>';
          return '<ul class="misses">' + list.map((m) => `<li data-game="${m.game}"><b>${m.name}:</b> ${m.items.map((x) => `${x.text} (${x.n} lần)`).join(', ')}</li>`).join('') + '</ul><p class="sub-q">Chỉ bố mẹ thấy mục này. Bé không bao giờ thấy số lần sai.</p>';
        })()}</section>
        <section id="break-box"><h3>⏰ Nhắc nghỉ</h3>
          <p>Chơi đủ thời gian, bạn Cú nhắc bé nghỉ mắt và màn hình khoá lại; bố mẹ nhấn giữ 3 giây để mở.</p>
          <div class="age-pick" role="radiogroup" aria-label="Nhắc nghỉ">${[0, 10, 15, 20].map((m) =>
            `<button type="button" class="btn break-btn ${store.breakMinutes === m ? 'primary' : ''}" data-min="${m}" aria-pressed="${store.breakMinutes === m}">${m ? `${m} phút` : 'Tắt'}</button>`).join('')}</div>
        </section>
        <section id="letters-box"><h3>🔤 Chữ cái</h3>
          <p>Bé học dần 12 nhóm chữ. Chơi "Làm quen chữ" và "Tìm chữ" đủ ${ROUNDS_TO_UNLOCK} lượt với nhóm mới nhất thì nhóm tiếp theo tự mở. Đang mở <b id="letters-open">${store.lettersOpen()}</b>/12 nhóm.</p>
          <div class="letter-groups letter-font">${LETTER_GROUPS.map((g, k) => `<span class="lg ${k < store.lettersOpen() ? 'on' : ''}">${g.join(' ')}</span>`).join('')}</div>
          <div class="row" style="justify-content:flex-start">
            <button class="btn" id="open-next" ${store.lettersOpen() >= 12 ? 'disabled' : ''}>Mở nhóm tiếp theo</button>
            <button class="btn" id="open-all" ${store.lettersOpen() >= 12 ? 'disabled' : ''}>Mở tất cả</button>
          </div>
        </section>
        <section><h3>🔊 Âm thanh và giọng bạn Cú</h3>
          <p>${device}</p>
          <div class="voice-pick" role="radiogroup" aria-label="Giọng bạn Cú">
            <label><input type="radio" name="voice" value="device" ${store.voice === 'device' ? 'checked' : ''}> <b>Giọng của máy</b> (mặc định) — máy không có giọng tiếng Việt thì tự dùng giọng Cú có sẵn</label>
            <label><input type="radio" name="voice" value="files" ${store.voice === 'files' ? 'checked' : ''}> <b>Giọng Cú có sẵn</b> — giống nhau trên mọi máy, luôn chạy được khi không có mạng (${v.files} câu)</label>
          </div>
          <label class="check"><input type="checkbox" id="speech-on" ${store.speech ? 'checked' : ''}> Bạn Cú nói (tắt thì chỉ hiện chữ, vẫn có tiếng hiệu ứng)</label>
          <button class="btn" id="test-voice">🔊 Nghe thử</button>
        </section>
        <section><h3>📶 Chơi không cần mạng</h3><p id="offline-status">Đang kiểm tra…</p></section>
        <section><h3>👨‍👩‍👧 Gợi ý chơi cùng con</h3><ul>
          <li>Mỗi ngày 10–15 phút là đủ. Dừng khi bé còn đang vui.</li>
          <li>Vài buổi đầu ngồi cạnh bé. Đừng chỉ hộ ngay — bạn Cú sẽ gợi ý dần.</li>
          <li>Không có điểm, không có "sai": bé cứ thử, Cú sẽ cùng làm với bé.</li>
        </ul></section>
        <section><h3>♻️ Xoá dữ liệu</h3><button class="btn danger" id="reset">Xoá toàn bộ tiến độ và sticker</button></section>
        <section id="update-box"><h3>🔄 Phiên bản</h3><p>Đang dùng bản <b>${APP_VERSION}</b>.</p><p id="update-status"></p>
          <button class="btn" id="check-update">Kiểm tra bản mới</button></section>
        <section class="credits"><h3>ℹ️ Thông tin</h3>
          <p>Bé Vui Học ${APP_VERSION} — miễn phí, không quảng cáo, không tài khoản, không gửi dữ liệu đi đâu. Tiến độ chỉ lưu trên máy này.</p>
          <p>Hình: Fluent Emoji của Microsoft (giấy phép MIT). Font Nunito (OFL). Giọng đọc tạo bằng Piper (dữ liệu VAIS-1000, CC BY 4.0). Ứng dụng phát hành theo giấy phép MIT.</p>
        </section>
      </div>`;
    $$('.age-btn').forEach((b) => b.onclick = () => {
      Sound.click();
      store.age = Number(b.dataset.age);
      $$('.age-btn').forEach((x) => { const on = x === b; x.classList.toggle('primary', on); x.setAttribute('aria-pressed', on); });
      navLock = false;
      render();
    });
    $$('.break-btn').forEach((b) => b.onclick = () => { Sound.click(); store.breakMinutes = Number(b.dataset.min); playedMs = 0; navLock = false; render(); });
    $('#open-next').onclick = () => { Sound.click(); store.openLetters(store.lettersOpen() + 1); navLock = false; render(); };
    $('#open-all').onclick = () => { Sound.click(); store.openLetters(12); navLock = false; render(); };
    $('#reset').onclick = () => {
      if (!confirm('Xoá toàn bộ tiến độ, bậc của các trò và sticker của bé? Cài đặt (tuổi, âm thanh) được giữ lại.')) return;
      if (!confirm('Chắc chắn xoá? Không lấy lại được đâu.')) return;
      store.resetProgress();
      render();
    };
    $$('input[name=voice]').forEach((r) => r.onchange = () => { store.voice = r.value; applySound(); speech.say('common.welcome'); });
    $('#speech-on').onchange = (e) => { store.speech = e.target.checked; applySound(); if (store.speech) speech.say('common.soundOn'); };
    $('#test-voice').onclick = () => { Sound.click(); speech.say('common.welcome'); };
    checkOffline($('#offline-status'));
    const showStatus = () => {
      const nv = notices().update;
      const el = $('#update-status');
      if (!el) return;
      el.innerHTML = nv ? `Có bản mới <b>${nv}</b>. <button class="btn primary" id="update-now">Cập nhật ngay</button>` : '';
      if (nv) $('#update-now').onclick = (e) => { e.currentTarget.disabled = true; e.currentTarget.textContent = 'Đang cập nhật…'; applyUpdate(swReg); };
    };
    showStatus();
    $('#check-update').onclick = async (e) => {
      const b = e.currentTarget;
      b.disabled = true; b.textContent = 'Đang kiểm tra…';
      const nv = await checkUpdate(APP_VERSION);
      b.disabled = false; b.textContent = 'Kiểm tra bản mới';
      if (!nv && $('#update-status')) $('#update-status').textContent = navigator.onLine === false ? 'Đang không có mạng, chưa kiểm tra được.' : '✅ Đang dùng bản mới nhất.';
      else showStatus();
    };
  },
};

// ---------- Nhắc nghỉ (SPEC 12) ----------
// Chỉ đếm thời gian app đang mở trên màn hình. Đủ giờ thì nhắc ở lần chuyển màn tiếp theo (không cắt ngang câu đang chơi).
let playedMs = 0;
const TICK = 5000;
setInterval(() => { if (document.visibilityState === 'visible' && stack.at(-1)?.name !== 'splash') playedMs += TICK; }, TICK);
const breakDue = () => store.breakMinutes > 0 && playedMs >= store.breakMinutes * 60_000;
function showBreak() {
  const ov = document.createElement('div');
  ov.className = 'overlay break';
  ov.innerHTML = `
    <div class="win-card" role="dialog" aria-label="Nghỉ mắt">
      <div class="break-pic">${itemImg('night')}</div>
      <h2>Nghỉ mắt một chút nhé!</h2>
      <p class="sub-q">Bố mẹ nhấn giữ nút dưới đây 3 giây để chơi tiếp.</p>
      <button class="btn" id="break-hold">🔒 Nhấn giữ để mở</button>
    </div>`;
  document.body.appendChild(ov);
  setTimeout(() => speech.say('break.time'), 60); // nói sau câu của màn vừa mở (vd 'Mình cùng chơi Tư duy nhé')
  holdButton($('#break-hold', ov), () => { playedMs = 0; ov.remove(); });
}
/** Nút nhấn giữ 3 giây (cho bố mẹ). */
function holdButton(btn, onDone) {
  let t = null;
  const cancel = () => { clearTimeout(t); t = null; btn.classList.remove('holding'); };
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); btn.classList.add('holding'); t = setTimeout(() => { cancel(); onDone(); }, HOLD_MS); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, cancel));
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
}

// Góc bố mẹ: nhấn giữ 3 giây → câu hỏi phép nhân chọn 1 trong 4 (như Bé Học Cờ).
const HOLD_MS = 3000;
function parentGate(btn) {
  let t = null;
  const cancel = () => { clearTimeout(t); t = null; btn.classList.remove('holding'); };
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    btn.classList.add('holding');
    t = setTimeout(() => { cancel(); askParent(); }, HOLD_MS);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, cancel));
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
}

function askParent() {
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
  const ans = a * b;
  const wrongs = [ans - a, ans + b, ans + 10, ans - 10].sort(() => Math.random() - 0.5).slice(0, 3);
  const list = [ans, ...wrongs].sort(() => Math.random() - 0.5);
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.innerHTML = `
    <div class="win-card gate" role="dialog" aria-label="Dành cho bố mẹ">
      <h2>Dành cho bố mẹ</h2>
      <p class="q">${a} × ${b} = ?</p>
      <div class="row">${list.map((n) => `<button class="btn" data-n="${n}">${n}</button>`).join('')}</div>
      <button class="btn ghost" data-a="close">Đóng</button>
    </div>`;
  ov.dataset.answer = String(ans);
  document.body.appendChild(ov);
  $$('[data-n]', ov).forEach((b) => b.onclick = () => {
    if (ov.dataset.picked) return;
    const right = +b.dataset.n === ans;
    ov.dataset.picked = '1';
    b.classList.add('picked', right ? 'right' : 'wrong');
    $$('[data-n]', ov).forEach((x) => { x.disabled = x !== b; });
    setTimeout(() => { ov.remove(); if (right) { navLock = false; go('parents'); } }, 450);
  });
  $('[data-a=close]', ov).onclick = () => ov.remove();
}

async function checkOffline(el) {
  if (!('serviceWorker' in navigator) || !('caches' in window)) { el.textContent = '❌ Trình duyệt này không hỗ trợ chơi offline.'; return; }
  try {
    const ok = await caches.match(`__ready-${APP_VERSION}`);
    el.textContent = ok ? '✅ Đã sẵn sàng chơi không cần mạng.' : '⏳ Đang tải để chơi không cần mạng… Hãy mở app khi có mạng thêm một lúc.';
  } catch { el.textContent = '❌ Không kiểm tra được.'; }
}

// ---------- Bản mới (như Bé Học Cờ) ----------
let swReg = null;
async function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http') || new URLSearchParams(location.search).has('nosw')) return;
  try {
    const hadController = Boolean(navigator.serviceWorker.controller);
    swReg = await navigator.serviceWorker.register('sw.js');
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloading || !hadController) return;
      reloading = true;
      location.reload();
    });
    if (swReg.waiting && navigator.serviceWorker.controller) swReg.waiting.postMessage({ type: 'SKIP_WAITING' });
  } catch { /* không có service worker: app vẫn chạy khi có mạng */ }
}

function updateBell() {
  const name = stack[stack.length - 1]?.name;
  const nv = notices().update;
  $bell.hidden = !(nv && ['splash', 'home', 'parents'].includes(name));
  if (nv) $bell.setAttribute('aria-label', `Có bản mới ${nv}`);
}
onNotices(updateBell);
$bell.onclick = () => {
  Sound.click();
  const nv = notices().update;
  if (!nv) return;
  const ov = document.createElement('div');
  ov.className = 'overlay update-panel';
  ov.innerHTML = `
    <div class="win-card" role="dialog" aria-label="Có bản mới">
      <div class="bell-big" aria-hidden="true">🔔</div>
      <h2>Có bản mới ${nv}</h2>
      <p class="sub-q">Đang dùng bản ${APP_VERSION}. Cập nhật mất vài giây, tiến độ của bé vẫn giữ nguyên.</p>
      <div class="row">
        <button class="btn" data-a="later">Để sau</button>
        <button class="btn primary big" data-a="update">Cập nhật ngay</button>
      </div>
    </div>`;
  document.body.appendChild(ov);
  once($('[data-a=later]', ov), () => { Sound.click(); ov.remove(); });
  once($('[data-a=update]', ov), () => { $('[data-a=update]', ov).textContent = 'Đang cập nhật…'; applyUpdate(swReg); });
};

registerServiceWorker();
startNotices(APP_VERSION);
speech.loadManifest();
stack = [{ name: 'splash', args: [] }];
render();

// Bé Vui Học — điều hướng màn hình, trang chủ 3 tab, Góc bố mẹ (SPEC mục 3, 12).
// Số phiên bản ghi ở 3 chỗ: đây, sw.js, package.json (test build.test.js kiểm tra).
export const APP_VERSION = '1.13.0';

import { createStore, AGES } from './storage.js';
import * as speech from './speech.js';
import { Sound } from './sound.js';
import { GAMES, TABS, GROUPS, gamesFor, challengeShown, challengeGames, rangeFor } from './games/index.js';
import { itemImg } from './items.js';
import { createRound } from './round.js';
import { LETTER_GROUPS, ROUNDS_TO_UNLOCK } from './letters.js';
import { SETS, stickerId, countIn, isDone, currentSet, nextSticker, ALL_STICKERS } from './stickers.js';
import { topMisses } from './misses.js';
import { boardHtml as alphaBoard, renderLetter } from './alphabet.js';
import { toneBoardHtml, renderTone } from './tones.js';
import { MODULES } from './games/modules.js';
import { notices, onNotices, checkUpdate, applyUpdate, startNotices } from './notices.js';
import { t, setLang as setUiLang, gameName } from './i18n.js';
import { renderExam, retryModule, unlockInfo, lockedLines } from './exam.js';

/** Ngày hôm nay theo giờ máy (YYYY-MM-DD) — mỗi ngày một đề luyện. */
const localDate = () => new Date().toLocaleDateString('sv');
const progressMap = () => Object.fromEntries(GAMES.map((g) => [g.id, store.game(g.id)]));
/** Chữ trên thẻ Đề luyện: còn khoá / đề hôm nay / kết quả hôm nay. */
function examTag() {
  if (!unlockInfo(progressMap()).ok) return t('card.locked');
  const e = store.exam;
  return e && e.date === localDate() ? t('card.examDone', { k: e.score, n: e.total }) : t('card.examToday');
}

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const $screen = $('#screen'), $title = $('#title'), $back = $('#btn-back'), $home = $('#btn-home'), $soundBtn = $('#btn-sound');
const $bell = $('#btn-bell'), $bubble = $('#bubble'), $owl = $('#owl'), $side = $('#side-actions'), $lang = $('#btn-lang');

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

// ---------- Tiếng Việt / tiếng Anh (SPEC-v6 D) ----------
/** Màn dạy chữ tiếng Việt (tab Chữ): Cú luôn nói tiếng Việt dù đang chọn EN. */
function speechLangFor(name, args) {
  if (['alphabet', 'letter', 'tones', 'tone'].includes(name)) return 'vi';
  if (name === 'game') return GAMES.find((g) => g.id === args[0])?.tab === 'letters' ? 'vi' : store.lang;
  return store.lang;
}
/** Áp tiếng đang chọn cho phần khung (thanh trên cùng, Cú). */
function applyLang() {
  setUiLang(store.lang);
  $lang.hidden = !store.langBtn;
  $$('span', $lang).forEach((x) => x.classList.toggle('on', x.dataset.l === store.lang));
  $lang.setAttribute('aria-label', t('hdr.lang'));
  $back.setAttribute('aria-label', t('hdr.back'));
  $home.setAttribute('aria-label', t('hdr.home'));
  $soundBtn.setAttribute('aria-label', t('hdr.sound'));
  $owl.setAttribute('aria-label', t('owl.aria'));
}
/** Đổi chữ của các phần tử có data-t (nút trong trò, màn hết lượt…) mà không vẽ lại màn. */
const translateDom = (root = document) => $$('[data-t]', root).forEach((el) => { el.textContent = t(el.dataset.t); });
let langTimer = null;
$lang.onclick = () => {
  if (navLock) return;
  Sound.click();
  store.lang = store.lang === 'vi' ? 'en' : 'vi';
  applyLang();
  const top = stack[stack.length - 1];
  speech.setLang(speechLangFor(top.name, top.args)); // dừng ngay câu đang nói (không nói chồng hai giọng)
  clearTimeout(langTimer);
  if (top.name === 'game') {
    // Giữa lượt chơi: KHÔNG vẽ lại (giữ nguyên câu, tiến độ); chỉ đổi chữ; Cú hỏi lại nếu đang ở câu hỏi.
    const g = GAMES.find((x) => x.id === top.args[0]);
    setTitle(gameName(g));
    translateDom();
    const rb = $('#repeat');
    if (rb) { rb.textContent = t('side.repeat'); rb.setAttribute('aria-label', t('side.repeatAria')); }
    langTimer = setTimeout(() => current?.relang?.(), 300); // bấm liên tục: chỉ lần cuối có hiệu lực
    return;
  }
  navLock = false;
  render();
  if (!['splash', 'alphabet', 'letter'].includes(top.name)) langTimer = setTimeout(() => speech.say('common.lang'), 300);
};
applyLang();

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
  speech.setLang(speechLangFor(name, args));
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

/** Thẻ trò của một tab theo tuổi; Bảng dấu thanh hiện cho bé 3 tuổi khi bố mẹ bật (SPEC-dau-thanh 2). */
function cardsFor(tab) {
  if (tab === 'challenge') return challengeGames(store.age);
  const list = gamesFor(tab, store.age);
  if (tab === 'letters' && store.age === 3 && store.tonesFor3) list.splice(1, 0, GAMES.find((g) => g.id === 'C5'));
  return list;
}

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
        <h1 class="logo">${t('app.name')}</h1>
        <p class="sub">${t('splash.sub')}</p>
        <p class="app-version" id="app-version">v${APP_VERSION}</p>
        <button class="btn huge primary" id="start">${t('splash.start')}</button>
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
    setTitle(t('app.name'));
    const showChallenge = challengeShown(store.age, store.challengeTab);
    if (store.tab === 'challenge' && !showChallenge) store.tab = 'math';
    const tab = store.tab;
    document.body.dataset.tab = tab;
    const tabs = TABS.filter((tb) => tb.id !== 'challenge' || showChallenge).map((tb) => `
      <button type="button" role="tab" class="home-tab tab-${tb.id} ${tb.id === tab ? 'on' : ''}" data-tab="${tb.id}" aria-selected="${tb.id === tab}">
        <span class="tab-ic" aria-hidden="true">${tb.icon}</span> ${t(`tab.${tb.id}`)}${tb.id === 'letters' && t('tab.lettersNote') ? `<small class="tab-note">${t('tab.lettersNote')}</small>` : ''}</button>`).join('');
    let lastGroup = null;
    const cards = cardsFor(tab).map((g) => {
      const rounds = store.game(g.id).rounds;
      // Tab Thử thách: thẻ chia nhóm có tiêu đề (SPEC-timo A) để bé không bị ngợp.
      let head = '';
      if (g.group && g.group !== lastGroup) {
        lastGroup = g.group;
        head = `<h3 class="grid-group" data-group="${g.group}"><span aria-hidden="true">${GROUPS.find((x) => x.id === g.group)?.icon ?? ''}</span> ${t(`group.${g.group}`)}</h3>`;
      }
      return `${head}
        <button class="game-card ${g.ready ? '' : 'soon'}" data-id="${g.id}">
          ${itemImg(g.icon, 'card-ic')}
          <span class="name">${gameName(g)}</span>
          ${g.screen ? `<span class="soon-tag">${g.screen === 'exam' ? examTag() : g.screen === 'tones' ? t('card.tones', { n: store.seenTones.length }) : t('card.letters', { n: store.seenLetters.length })}</span>` : g.ready ? `<span class="dots" aria-label="${t('card.rounds', { n: rounds })}">${Array.from({ length: 5 }, (_, i) => `<i class="${i < rounds ? 'on' : ''}"></i>`).join('')}</span>`
            : `<span class="soon-tag">${t('card.soon')}</span>`}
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
      if (g.screen === 'exam') {
        const info = unlockInfo(progressMap());
        if (!info.ok) { b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); speech.say(lockedLines(info)); return; }
      }
      go(g.screen ?? 'game', g.id);
    });
    const have = store.stickers.have.length;
    $side.innerHTML = `<button class="btn album-btn" id="album" aria-label="${t('side.albumAria')}">${t('side.album')} <span class="count">${have}/${ALL_STICKERS.length}</span></button>
      <button class="btn ghost" id="parents" aria-label="${t('side.parentsAria')}">${t('side.parents')}</button>
      <span class="app-version" id="app-version">v${APP_VERSION}</span>`;
    parentGate($('#parents'));
    $('#album').onclick = () => { Sound.click(); go('album'); };
  },

  /** Album sticker (SPEC 3.5): 5 bộ; ô sticker tiếp theo hiện bóng mờ "?"; chạm sticker nghe tên. */
  album(setId) {
    setTitle(t('album.title'));
    const have = store.stickers.have;
    const cur = currentSet(have, store.stickers.current);
    const set = SETS.find((x) => x.id === setId) ?? cur ?? SETS[0];
    const next = nextSticker(have, store.stickers.current);
    const tabs = SETS.map((x) => `<button type="button" class="set-tab ${x.id === set.id ? 'on' : ''} ${isDone(have, x) ? 'done' : ''}" data-set="${x.id}">${itemImg(x.icon)}<span>${t(`set.${x.id}`)}</span><small>${countIn(have, x)}/12${isDone(have, x) ? ' ✨' : ''}</small></button>`).join('');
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
        ${canChoose ? `<button class="btn primary big" id="choose-set">${t('album.collect')}</button>` : ''}
      </div>`;
    $$('.set-tab').forEach((b) => b.onclick = () => { Sound.click(); stack[stack.length - 1].args = [b.dataset.set]; navLock = false; render(); });
    $$('.sticker.have').forEach((b) => b.onclick = () => { Sound.click(); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); speech.say(`item.${b.dataset.item}`); });
    $$('.sticker.next').forEach((b) => b.onclick = () => { Sound.click(); speech.say('album.next'); });
    $$('.sticker.empty').forEach((b) => b.onclick = () => speech.say('album.empty'));
    const ch = $('#choose-set');
    if (ch) ch.onclick = () => { Sound.click(); store.chooseSet(set.id); navLock = false; render(); speech.say('album.choose'); };
    if (!setId) speech.say(isDone(have, set) ? 'album.done' : 'album.open');
  },

  /** Bảng dấu thanh (SPEC-dau-thanh): 6 ô, chọn dấu bất kỳ. */
  tones() {
    setTitle('Bảng dấu thanh');
    document.body.dataset.tab = 'letters';
    $screen.innerHTML = toneBoardHtml(store.seenTones);
    $$('.tone-tile').forEach((b) => b.onclick = () => { Sound.click(); go('tone', b.dataset.tone); });
    speech.say('tone.pick');
  },

  /** Học một dấu: tên, dấu vào chữ a, nghe hai hàng tiếng, tô dấu, từ có dấu này. */
  tone(id) {
    setTitle({ ngang: 'Thanh ngang', huyen: 'Dấu huyền', sac: 'Dấu sắc', hoi: 'Dấu hỏi', nga: 'Dấu ngã', nang: 'Dấu nặng' }[id]);
    document.body.dataset.tab = 'letters';
    current = renderTone($screen, id, {
      speech, sound: Sound, store,
      onNav: (to) => { stack[stack.length - 1].args = [to]; navLock = false; render(); },
    });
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
    setTitle(gameName(g));
    document.body.dataset.tab = g.tab;
    const range = rangeFor(g, store.age, { challengeAll: store.challengeAll });
    // "Mở mọi bậc Thử thách" (Góc bố mẹ): nút chọn bậc nhỏ bên cạnh; chọn bậc → chơi lại từ bậc đó.
    const picker = g.tab === 'challenge' && store.challengeAll
      ? `<div class="level-pick" role="group" aria-label="${t('side.level')}"><span>${t('side.level')}</span>${Array.from({ length: g.levels }, (_, k) => `<button type="button" class="btn lv-btn ${store.game(id).level === k + 1 ? 'primary' : ''}" data-lv="${k + 1}" aria-label="${t('side.levelAria', { n: k + 1 })}">${k + 1}</button>`).join('')}</div>`
      : '';
    $side.innerHTML = `<button class="btn" id="repeat" aria-label="${t('side.repeatAria')}">${t('side.repeat')}</button>${picker}`;
    $$('.lv-btn').forEach((b) => b.onclick = () => { Sound.click(); store.saveGame(id, { level: Number(b.dataset.lv), recent: [] }); navLock = false; render(); });
    const round = createRound($screen, {
      id, mod: MODULES[id], store, speech, sound: Sound, range,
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

  /** O9 Đề luyện (SPEC-timo H): đề 10 câu mỗi ngày, không tính giờ, không báo đúng / sai từng câu. */
  exam() {
    const g = GAMES.find((x) => x.id === 'O9');
    setTitle(gameName(g));
    document.body.dataset.tab = 'challenge';
    $side.innerHTML = `<button class="btn" id="repeat" aria-label="${t('side.repeatAria')}">${t('side.repeat')}</button>`;
    const ex = renderExam($screen, {
      store, speech, sound: Sound, date: localDate(),
      onRetry: (list) => { navLock = false; go('examRetry', list); },
      onAgain: () => { navLock = false; render(); },
      onHome: () => { stack = [{ name: 'home', args: [] }]; navLock = false; render(); },
    });
    current = ex;
    $('#repeat').onclick = () => { Sound.click(); ex.repeat(); };
  },

  /** Làm lại câu sai của đề: chơi lại từng câu bằng khung lượt thường (có gợi ý từng bước như trong trò). */
  examRetry(list) {
    setTitle(t('o9.retry'));
    document.body.dataset.tab = 'challenge';
    store.saveGame('O9', { demoSeen: true });
    $side.innerHTML = `<button class="btn" id="repeat" aria-label="${t('side.repeatAria')}">${t('side.repeat')}</button>`;
    const round = createRound($screen, {
      id: 'O9', mod: retryModule(list), store, speech, sound: Sound, range: [1, 1],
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
    setTitle(t('p.title'));
    const v = speech.voiceInfo();
    const device = v.deviceVoice
      ? t('p.deviceHas', { v: v.deviceVoice, online: v.deviceVoiceOnline ? t('p.deviceOnline') : '' })
      : t('p.deviceNone');
    const showChallenge = challengeShown(store.age, store.challengeTab);
    const rows = GAMES.filter((g) => (g.tab === 'challenge' ? showChallenge && challengeGames(store.age).includes(g) : g.ages[store.age] || (g.screen === 'tones' && store.age === 3 && store.tonesFor3))).map((g) => {
      const s = store.game(g.id);
      const info = g.screen === 'exam' ? (store.exam ? t('p.exam', { d: store.exam.date, k: store.exam.score, n: store.exam.total }) : t('p.examNone')) : g.screen === 'tones' ? t('p.tonesSeen', { n: store.seenTones.length }) : g.screen ? t('p.lettersSeen', { n: store.seenLetters.length }) : g.ready ? t('p.level', { lv: s.level, n: s.rounds }) : t('card.soon');
      return `<tr data-game="${g.id}"><td>${itemImg(g.icon, 'tiny')} ${gameName(g)}</td><td>${info}</td></tr>`;
    }).join('');
    $screen.innerHTML = `
      <div class="parents">
        <section id="age-box"><h3>${t('p.age')}</h3>
          <p>${t('p.ageText')}</p>
          <div class="age-pick" role="radiogroup" aria-label="${t('p.age')}">${AGES.map((a) =>
            `<button type="button" class="btn age-btn ${store.age === a ? 'primary' : ''}" data-age="${a}" aria-pressed="${store.age === a}">${t('p.ageN', { n: a })}</button>`).join('')}</div>
        </section>
        <section id="lang-box"><h3>${t('p.lang')}</h3>
          <p>${t('p.langText')}</p>
          <div class="age-pick" role="radiogroup" aria-label="${t('p.lang')}">${['vi', 'en'].map((l) =>
            `<button type="button" class="btn lang-pick ${store.lang === l ? 'primary' : ''}" data-lang="${l}" aria-pressed="${store.lang === l}">${t(l === 'vi' ? 'p.langVi' : 'p.langEn')}</button>`).join('')}</div>
          <label class="check"><input type="checkbox" id="lang-btn-on" ${store.langBtn ? 'checked' : ''}> ${t('p.langBtn')}</label>
        </section>
        <section><h3>${t('p.progress')}</h3><table class="progress">${rows}</table>
          ${store.checkWritable() ? '' : `<p class="warn" id="no-save">${t('p.noSave')}</p>`}
        </section>
        <section id="misses-box"><h3>${t('p.misses')}</h3>${(() => {
          const list = topMisses(store.data.stats, { lang: store.lang });
          if (!list.length) return `<p>${t('p.missesNone')}</p>`;
          return '<ul class="misses">' + list.map((m) => `<li data-game="${m.game}"><b>${m.name}:</b> ${m.items.map((x) => `${x.text} (${t('p.missesTimes', { n: x.n })})`).join(', ')}</li>`).join('') + `</ul><p class="sub-q">${t('p.missesNote')}</p>`;
        })()}</section>
        <section id="break-box"><h3>${t('p.break')}</h3>
          <p>${t('p.breakText')}</p>
          <div class="age-pick" role="radiogroup" aria-label="${t('p.break')}">${[0, 10, 15, 20].map((m) =>
            `<button type="button" class="btn break-btn ${store.breakMinutes === m ? 'primary' : ''}" data-min="${m}" aria-pressed="${store.breakMinutes === m}">${m ? t('p.breakMin', { n: m }) : t('p.off')}</button>`).join('')}</div>
        </section>
        <section id="letters-box"><h3>${t('p.letters')}</h3>
          <p>${t('p.lettersText', { r: ROUNDS_TO_UNLOCK, n: store.lettersOpen() })}</p>
          <div class="letter-groups letter-font">${LETTER_GROUPS.map((g, k) => `<span class="lg ${k < store.lettersOpen() ? 'on' : ''}">${g.join(' ')}</span>`).join('')}</div>
          <div class="row" style="justify-content:flex-start">
            <button class="btn" id="open-next" ${store.lettersOpen() >= 12 ? 'disabled' : ''}>${t('p.openNext')}</button>
            <button class="btn" id="open-all" ${store.lettersOpen() >= 12 ? 'disabled' : ''}>${t('p.openAll')}</button>
          </div>
          <label class="check"><input type="checkbox" id="tones-for-3" ${store.tonesFor3 ? 'checked' : ''}> ${t('p.tonesFor3')}</label>
        </section>
        <section id="challenge-box"><h3>${t('p.challenge')}</h3>
          <p>${t('p.challengeText')}</p>
          <label class="check"><input type="checkbox" id="challenge-tab" ${showChallenge ? 'checked' : ''}> ${t('p.challengeTab')}</label>
          <label class="check"><input type="checkbox" id="challenge-all" ${store.challengeAll ? 'checked' : ''}> ${t('p.challengeAll')}</label>
        </section>
        <section><h3>${t('p.sound')}</h3>
          <p>${device}</p>
          <div class="voice-pick" role="radiogroup" aria-label="${t('p.sound')}">
            <label><input type="radio" name="voice" value="device" ${store.voice === 'device' ? 'checked' : ''}> ${t('p.voiceDevice')}</label>
            <label><input type="radio" name="voice" value="files" ${store.voice === 'files' ? 'checked' : ''}> ${t('p.voiceFiles', { n: v.files })}</label>
          </div>
          <label class="check"><input type="checkbox" id="speech-on" ${store.speech ? 'checked' : ''}> ${t('p.speechOn')}</label>
          <button class="btn" id="test-voice">${t('p.test')}</button>
        </section>
        <section><h3>${t('p.offline')}</h3><p id="offline-status">${t('p.checking')}</p></section>
        <section><h3>${t('p.tips')}</h3><ul>
          <li>${t('p.tip1')}</li>
          <li>${t('p.tip2')}</li>
          <li>${t('p.tip3')}</li>
        </ul></section>
        <section><h3>${t('p.reset')}</h3><button class="btn danger" id="reset">${t('p.resetBtn')}</button></section>
        <section id="update-box"><h3>${t('p.version')}</h3><p>${t('p.using', { v: APP_VERSION })}</p><p id="update-status"></p>
          <button class="btn" id="check-update">${t('p.checkUpdate')}</button></section>
        <section class="credits"><h3>${t('p.info')}</h3>
          <p>${t('p.infoText', { v: APP_VERSION })}</p>
          <p>${t('p.credits')}</p>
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
    $('#tones-for-3').onchange = (e) => { store.tonesFor3 = e.target.checked; navLock = false; render(); };
    $('#challenge-tab').onchange = (e) => { store.challengeTab = e.target.checked; navLock = false; render(); };
    $('#challenge-all').onchange = (e) => { store.challengeAll = e.target.checked; navLock = false; render(); };
    $('#reset').onclick = () => {
      if (!confirm(t('p.resetQ1'))) return;
      if (!confirm(t('p.resetQ2'))) return;
      store.resetProgress();
      render();
    };
    $$('input[name=voice]').forEach((r) => r.onchange = () => { store.voice = r.value; applySound(); speech.say('common.welcome'); });
    $('#speech-on').onchange = (e) => { store.speech = e.target.checked; applySound(); if (store.speech) speech.say('common.soundOn'); };
    $('#test-voice').onclick = () => { Sound.click(); speech.say('common.welcome'); };
    $$('.lang-pick').forEach((b) => b.onclick = () => { Sound.click(); store.lang = b.dataset.lang; applyLang(); navLock = false; render(); speech.say('common.lang'); });
    $('#lang-btn-on').onchange = (e) => { store.langBtn = e.target.checked; applyLang(); };
    checkOffline($('#offline-status'));
    const showStatus = () => {
      const nv = notices().update;
      const el = $('#update-status');
      if (!el) return;
      el.innerHTML = nv ? `${t('p.hasUpdate', { v: nv })} <button class="btn primary" id="update-now">${t('update.now')}</button>` : '';
      if (nv) $('#update-now').onclick = (e) => { e.currentTarget.disabled = true; e.currentTarget.textContent = t('update.doing'); applyUpdate(swReg); };
    };
    showStatus();
    $('#check-update').onclick = async (e) => {
      const b = e.currentTarget;
      b.disabled = true; b.textContent = t('p.checkingUpdate');
      const nv = await checkUpdate(APP_VERSION);
      b.disabled = false; b.textContent = t('p.checkUpdate');
      if (!nv && $('#update-status')) $('#update-status').textContent = navigator.onLine === false ? t('p.noNet') : t('p.latest');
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
    <div class="win-card" role="dialog" aria-label="${t('break.aria')}">
      <div class="break-pic">${itemImg('night')}</div>
      <h2 data-t="break.title">${t('break.title')}</h2>
      <p class="sub-q" data-t="break.sub">${t('break.sub')}</p>
      <button class="btn" id="break-hold" data-t="break.hold">${t('break.hold')}</button>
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
    <div class="win-card gate" role="dialog" aria-label="${t('gate.title')}">
      <h2>${t('gate.title')}</h2>
      <p class="q">${a} × ${b} = ?</p>
      <div class="row">${list.map((n) => `<button class="btn" data-n="${n}">${n}</button>`).join('')}</div>
      <button class="btn ghost" data-a="close">${t('gate.close')}</button>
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
  if (!('serviceWorker' in navigator) || !('caches' in window)) { el.textContent = t('p.offNoSupport'); return; }
  try {
    const ok = await caches.match(`__ready-${APP_VERSION}`);
    el.textContent = ok ? t('p.offReady') : t('p.offLoading');
  } catch { el.textContent = t('p.offError'); }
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
  if (nv) $bell.setAttribute('aria-label', t('update.title', { v: nv }));
}
onNotices(updateBell);
$bell.onclick = () => {
  Sound.click();
  const nv = notices().update;
  if (!nv) return;
  const ov = document.createElement('div');
  ov.className = 'overlay update-panel';
  ov.innerHTML = `
    <div class="win-card" role="dialog" aria-label="${t('update.title', { v: nv })}">
      <div class="bell-big" aria-hidden="true">🔔</div>
      <h2>${t('update.title', { v: nv })}</h2>
      <p class="sub-q">${t('update.sub', { cur: APP_VERSION })}</p>
      <div class="row">
        <button class="btn" data-a="later">${t('update.later')}</button>
        <button class="btn primary big" data-a="update">${t('update.now')}</button>
      </div>
    </div>`;
  document.body.appendChild(ov);
  once($('[data-a=later]', ov), () => { Sound.click(); ov.remove(); });
  once($('[data-a=update]', ov), () => { $('[data-a=update]', ov).textContent = t('update.doing'); applyUpdate(swReg); });
};

registerServiceWorker();
startNotices(APP_VERSION);
speech.loadManifest();
stack = [{ name: 'splash', args: [] }];
render();

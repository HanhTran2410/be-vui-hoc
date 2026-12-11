// Tiến độ + cài đặt (SPEC mục 10), lưu trong localStorage khoá "beVuiHoc".
// Không bao giờ làm app treo: dữ liệu hỏng / lạ → về mặc định; không ghi được → bé vẫn chơi, Góc bố mẹ báo.

import { OPEN_BY_AGE, ROUNDS_TO_UNLOCK, LETTER_INFO } from './letters.js';
const LETTER_LIST = LETTER_INFO.map((x) => x.ch);
import { award, ALL_STICKERS, SETS } from './stickers.js';
const TONE_LIST = ['ngang', 'huyen', 'sac', 'hoi', 'nga', 'nang'];

export const KEY = 'beVuiHoc';
export const SCHEMA_VERSION = 1;
export const AGES = [3, 4, 5];
const TAB_IDS = ['math', 'logic', 'letters', 'challenge'];
const GAME_ID = /^[TLCO]\d$/;

export const defaults = () => ({
  schemaVersion: SCHEMA_VERSION,
  settings: { age: 4, voice: 'device', speech: true, sound: true, breakMinutes: 0, tab: 'math', lang: 'vi', langBtn: true, tonesFor3: false, challengeTab: null, challengeAll: false },
  games: {},
  letters: { open: 0, practiced: {}, seen: [] },
  tones: { seen: [] },
  stickers: { have: [], current: null },
  exam: null, // O9 Đề luyện: { date, score, total } của đề gần nhất
  stats: {},
});

const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
const nat = (x) => Number.isInteger(x) && x >= 0;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Chuẩn hoá dữ liệu đọc được (mọi phiên bản cũ / hỏng) về đúng định dạng hiện tại. */
export function migrate(raw) {
  const d = defaults();
  if (!isObj(raw)) return d;
  if (typeof raw.schemaVersion !== 'number' || raw.schemaVersion > SCHEMA_VERSION) return d; // bản lạ / mới hơn → không đoán
  const s = isObj(raw.settings) ? raw.settings : {};
  if (AGES.includes(s.age)) d.settings.age = s.age;
  if (['device', 'files'].includes(s.voice)) d.settings.voice = s.voice;
  if (typeof s.speech === 'boolean') d.settings.speech = s.speech;
  if (typeof s.sound === 'boolean') d.settings.sound = s.sound;
  if ([0, 10, 15, 20].includes(s.breakMinutes)) d.settings.breakMinutes = s.breakMinutes;
  if (TAB_IDS.includes(s.tab)) d.settings.tab = s.tab;
  if (['vi', 'en'].includes(s.lang)) d.settings.lang = s.lang;
  if (typeof s.langBtn === 'boolean') d.settings.langBtn = s.langBtn;
  if (typeof s.tonesFor3 === 'boolean') d.settings.tonesFor3 = s.tonesFor3;
  if (typeof s.challengeTab === 'boolean') d.settings.challengeTab = s.challengeTab;
  if (typeof s.challengeAll === 'boolean') d.settings.challengeAll = s.challengeAll;
  if (isObj(raw.tones) && Array.isArray(raw.tones.seen)) d.tones.seen = [...new Set(raw.tones.seen.filter((x) => TONE_LIST.includes(x)))];
  if (isObj(raw.games)) {
    for (const [id, g] of Object.entries(raw.games)) {
      if (!GAME_ID.test(id) || !isObj(g)) continue;
      d.games[id] = {
        level: Number.isInteger(g.level) && g.level >= 1 ? g.level : 1,
        rounds: nat(g.rounds) ? g.rounds : 0,
        recent: Array.isArray(g.recent) ? g.recent.filter((x) => Number.isInteger(x) && x >= 0 && x <= 5).slice(-2) : [],
        lastPlayed: typeof g.lastPlayed === 'string' && DATE.test(g.lastPlayed) ? g.lastPlayed : null,
        demoSeen: g.demoSeen === true,
      };
    }
  }
  if (isObj(raw.letters)) {
    if (Array.isArray(raw.letters.seen)) d.letters.seen = [...new Set(raw.letters.seen.filter((x) => LETTER_LIST.includes(x)))];
    if (Number.isInteger(raw.letters.open) && raw.letters.open >= 0 && raw.letters.open <= 12) d.letters.open = raw.letters.open;
    if (isObj(raw.letters.practiced)) {
      for (const [k, v] of Object.entries(raw.letters.practiced)) if (/^([1-9]|1[0-2])$/.test(k) && nat(v)) d.letters.practiced[k] = v;
    }
  }
  if (isObj(raw.exam) && typeof raw.exam.date === 'string' && DATE.test(raw.exam.date) && nat(raw.exam.score) && nat(raw.exam.total) && raw.exam.score <= raw.exam.total) {
    d.exam = { date: raw.exam.date, score: raw.exam.score, total: raw.exam.total };
  }
  if (isObj(raw.stickers)) {
    // Chỉ giữ sticker có thật (đổi bộ sticker ở bản sau thì sticker lạ bị bỏ, không làm hỏng album).
    if (Array.isArray(raw.stickers.have)) d.stickers.have = [...new Set(raw.stickers.have.filter((x) => ALL_STICKERS.includes(x)))];
    if (SETS.some((s) => s.id === raw.stickers.current)) d.stickers.current = raw.stickers.current;
  }
  if (isObj(raw.stats)) {
    for (const [id, st] of Object.entries(raw.stats)) if (GAME_ID.test(id) && isObj(st)) d.stats[id] = st;
  }
  return d;
}

export function createStore(storage) {
  let ok = true;
  let data;
  try {
    const text = storage.getItem(KEY);
    data = migrate(text ? JSON.parse(text) : null);
  } catch {
    data = defaults();
  }
  function save() {
    try { storage.setItem(KEY, JSON.stringify(data)); ok = true; } catch { ok = false; }
  }
  const game = (id) => data.games[id] ?? { level: 1, rounds: 0, recent: [], lastPlayed: null, demoSeen: false };

  return {
    get data() { return data; },
    get canSave() { return ok; },
    checkWritable() { save(); return ok; },

    get age() { return data.settings.age; },
    set age(v) { data.settings.age = AGES.includes(v) ? v : 4; save(); },
    get voice() { return data.settings.voice; },
    set voice(v) { data.settings.voice = v === 'files' ? 'files' : 'device'; save(); },
    /** Tiếng giao diện + giọng Cú (SPEC-v6 D): 'vi' | 'en'. */
    get lang() { return data.settings.lang; },
    set lang(v) { data.settings.lang = v === 'en' ? 'en' : 'vi'; save(); },
    /** Hiện nút VI | EN cho bé (bố mẹ tắt được trong Góc bố mẹ). */
    get langBtn() { return data.settings.langBtn; },
    set langBtn(v) { data.settings.langBtn = !!v; save(); },
    get speech() { return data.settings.speech; },
    set speech(v) { data.settings.speech = !!v; save(); },
    get sound() { return data.settings.sound; },
    set sound(v) { data.settings.sound = !!v; save(); },
    get tab() { return data.settings.tab; },
    set tab(v) { data.settings.tab = TAB_IDS.includes(v) ? v : 'math'; save(); },
    /** Tab Thử thách: null = theo tuổi (4–5 tuổi hiện), true / false = bố mẹ chọn (SPEC-timo A). */
    get challengeTab() { return data.settings.challengeTab; },
    set challengeTab(v) { data.settings.challengeTab = typeof v === 'boolean' ? v : null; save(); },
    /** "Mở mọi bậc Thử thách": bỏ giới hạn tuổi, có nút chọn bậc trong màn chơi. */
    get challengeAll() { return data.settings.challengeAll; },
    set challengeAll(v) { data.settings.challengeAll = !!v; save(); },

    /** Tiến độ một trò (bản sao, sửa qua saveGame). */
    game,
    saveGame(id, g) { data.games[id] = { ...game(id), ...g }; save(); },

    /** Bảng chữ cái: chữ bé đã xem (dấu ✓). */
    get seenLetters() { return data.letters.seen; },
    /** Bảng dấu thanh: dấu đã xem (ghi ngay khi mở), bố mẹ bật cho bé 3 tuổi. */
    get seenTones() { return data.tones.seen; },
    markToneSeen(id) { if (TONE_LIST.includes(id) && !data.tones.seen.includes(id)) { data.tones.seen.push(id); save(); } },
    get tonesFor3() { return data.settings.tonesFor3; },
    /** O9 Đề luyện: kết quả đề gần nhất. */
    get exam() { return data.exam; },
    saveExam(e) { data.exam = { date: e.date, score: e.score, total: e.total }; save(); },
    set tonesFor3(v) { data.settings.tonesFor3 = !!v; save(); },
    markLetterSeen(ch) { if (LETTER_LIST.includes(ch) && !data.letters.seen.includes(ch)) { data.letters.seen.push(ch); save(); } },
    /** Album sticker (SPEC 3.5). */
    get stickers() { return data.stickers; },
    /** Trao sticker sau một lượt → { got: {set, item, id} | null, setDone }. */
    awardSticker() {
      const r = award(data.stickers);
      data.stickers = { have: r.have, current: r.current };
      save();
      return { got: r.got, setDone: r.setDone };
    },
    /** Bé chọn bộ muốn sưu tập tiếp (chỉ bộ chưa xong). */
    chooseSet(id) { data.stickers.current = id; save(); },
    /** Nhắc nghỉ: 0 (tắt) / 10 / 15 / 20 phút. */
    get breakMinutes() { return data.settings.breakMinutes; },
    set breakMinutes(v) { data.settings.breakMinutes = [0, 10, 15, 20].includes(v) ? v : 0; save(); },
    /** Số nhóm chữ đang mở: theo tuổi, hoặc nhiều hơn nếu bé đã học / bố mẹ đã mở (SPEC 4.3). */
    lettersOpen(age = data.settings.age) { return Math.min(12, Math.max(OPEN_BY_AGE[age] ?? 2, data.letters.open)); },
    openLetters(n) { data.letters.open = Math.min(12, Math.max(0, n)); save(); },
    /** Bé chơi xong một lượt Làm quen / Tìm chữ với nhóm mới nhất: đủ lượt thì tự mở nhóm tiếp. Trả về true nếu vừa mở nhóm mới. */
    practiceLetters() {
      const open = this.lettersOpen();
      if (open >= 12) return false;
      const p = data.letters.practiced;
      p[open] = (p[open] ?? 0) + 1;
      const unlocked = p[open] >= ROUNDS_TO_UNLOCK;
      if (unlocked) data.letters.open = open + 1;
      save();
      return unlocked;
    },
    /** Ghi một lần bé chưa đúng ngay (cho Góc bố mẹ "điều bé hay nhầm"): stats[trò].misses[khoá]++. */
    recordMiss(id, key) {
      const st = (data.stats[id] ??= {});
      const m = (st.misses ??= {});
      m[key] = (m[key] ?? 0) + 1;
      save();
    },
    stats(id) { return data.stats[id] ?? {}; },
    /** Xoá toàn bộ tiến độ, bậc, sticker (giữ cài đặt). */
    resetProgress() { const s = data.settings; data = defaults(); data.settings = s; save(); },
  };
}

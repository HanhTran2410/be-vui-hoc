// Tiến độ + cài đặt (SPEC mục 10), lưu trong localStorage khoá "beVuiHoc".
// Không bao giờ làm app treo: dữ liệu hỏng / lạ → về mặc định; không ghi được → bé vẫn chơi, Góc bố mẹ báo.

export const KEY = 'beVuiHoc';
export const SCHEMA_VERSION = 1;
export const AGES = [3, 4, 5];

export const defaults = () => ({
  schemaVersion: SCHEMA_VERSION,
  settings: { age: 4, voice: 'device', speech: true, sound: true, breakMinutes: 0, tab: 'math' },
  games: {},
  letters: { open: 0, practiced: {} },
  stickers: { have: [], current: null },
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
  if (['math', 'logic', 'letters'].includes(s.tab)) d.settings.tab = s.tab;
  if (isObj(raw.games)) {
    for (const [id, g] of Object.entries(raw.games)) {
      if (!/^[TLC]\d$/.test(id) || !isObj(g)) continue;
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
    if (Number.isInteger(raw.letters.open) && raw.letters.open >= 0 && raw.letters.open <= 12) d.letters.open = raw.letters.open;
    if (isObj(raw.letters.practiced)) {
      for (const [k, v] of Object.entries(raw.letters.practiced)) if (/^([1-9]|1[0-2])$/.test(k) && nat(v)) d.letters.practiced[k] = v;
    }
  }
  if (isObj(raw.stickers)) {
    if (Array.isArray(raw.stickers.have)) d.stickers.have = [...new Set(raw.stickers.have.filter((x) => typeof x === 'string'))];
    if (typeof raw.stickers.current === 'string') d.stickers.current = raw.stickers.current;
  }
  if (isObj(raw.stats)) {
    for (const [id, st] of Object.entries(raw.stats)) if (/^[TLC]\d$/.test(id) && isObj(st)) d.stats[id] = st;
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
    get speech() { return data.settings.speech; },
    set speech(v) { data.settings.speech = !!v; save(); },
    get sound() { return data.settings.sound; },
    set sound(v) { data.settings.sound = !!v; save(); },
    get tab() { return data.settings.tab; },
    set tab(v) { data.settings.tab = ['math', 'logic', 'letters'].includes(v) ? v : 'math'; save(); },

    /** Tiến độ một trò (bản sao, sửa qua saveGame). */
    game,
    saveGame(id, g) { data.games[id] = { ...game(id), ...g }; save(); },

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

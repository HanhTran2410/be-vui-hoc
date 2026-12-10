// CHỮ GIAO DIỆN hai thứ tiếng (SPEC-v6 mục D). Lời Cú nằm ở lines.js / lines.en.js.
// t('key', { n: 3 }) → chữ theo tiếng đang chọn; thiếu bản tiếng Anh thì dùng tiếng Việt (test bảo đảm không thiếu).
// Tab Chữ (chữ cái, Bảng chữ cái) dạy tiếng Việt: tên trò và nội dung của tab này giữ tiếng Việt.

export const LANGS = ['vi', 'en'];
let lang = 'vi';
export const getLang = () => lang;
export function setLang(l) { lang = LANGS.includes(l) ? l : 'vi'; if (typeof document !== 'undefined') document.documentElement.lang = lang; }

const UI = {
  vi: {
    'app.name': 'Bé Vui Học',
    'splash.sub': 'Toán · Tư duy · Chữ cái — cùng bạn Cú',
    'splash.start': '▶ Bắt đầu',
    'tab.math': 'Toán', 'tab.logic': 'Tư duy', 'tab.letters': 'Chữ', 'tab.challenge': 'Thử thách', 'o3.done': 'Xong',
    'group.num': 'Số và phép tính', 'group.shape': 'Hình và suy luận', 'group.share': 'Chia và tìm cách',
    'side.level': 'Bậc', 'side.levelAria': 'Chọn bậc {n}',
    'tab.lettersNote': '',
    'card.soon': 'Sắp có',
    'card.rounds': '{n} lượt',
    'card.letters': '{n}/29 chữ',
    'card.tones': '{n}/6 dấu',
    'side.album': '🎁 Album', 'side.albumAria': 'Album sticker',
    'side.parents': '🔒 Góc bố mẹ', 'side.parentsAria': 'Góc bố mẹ: nhấn giữ 3 giây',
    'side.repeat': '🔊 Nghe lại', 'side.repeatAria': 'Nghe lại câu hỏi',
    'hdr.back': 'Quay lại', 'hdr.home': 'Về trang chủ', 'hdr.sound': 'Bật/tắt tiếng', 'hdr.bell': 'Có bản mới', 'hdr.lang': 'Đổi tiếng: Việt / Anh',
    'owl.aria': 'Bạn Cú — chạm để nghe lại',
    'album.title': 'Album sticker', 'album.collect': '⭐ Sưu tập bộ này',
    'set.animals': 'Con vật', 'set.fruits': 'Trái cây', 'set.vehicles': 'Xe cộ', 'set.toys': 'Đồ chơi', 'set.sea': 'Biển xanh',
    'round.progress': 'Tiến độ', 'round.skip': '⏭ Bỏ qua', 'round.win': 'Giỏi quá!', 'round.winAria': 'Xong một lượt',
    'round.newSticker': 'Sticker mới', 'round.setDone': ' — đủ cả bộ! ✨', 'round.again': '🔁 Chơi tiếp', 'round.other': '🎮 Trò khác',
    't2.done': '✔ Xong',
    'break.title': 'Nghỉ mắt một chút nhé!', 'break.sub': 'Bố mẹ nhấn giữ nút dưới đây 3 giây để chơi tiếp.', 'break.hold': '🔒 Nhấn giữ để mở', 'break.aria': 'Nghỉ mắt',
    'gate.title': 'Dành cho bố mẹ', 'gate.close': 'Đóng',
    'update.title': 'Có bản mới {v}', 'update.sub': 'Đang dùng bản {cur}. Cập nhật mất vài giây, tiến độ của bé vẫn giữ nguyên.',
    'update.later': 'Để sau', 'update.now': 'Cập nhật ngay', 'update.doing': 'Đang cập nhật…',
    // Góc bố mẹ
    'p.title': 'Góc bố mẹ',
    'p.age': '🎂 Tuổi của bé', 'p.ageText': 'App chọn trò và độ khó theo tuổi. Bé luôn bắt đầu rất dễ, rồi khó dần theo khả năng của bé.', 'p.ageN': '{n} tuổi',
    'p.lang': '🌏 Tiếng', 'p.langText': 'Chữ và giọng Cú ở tab Toán, Tư duy theo tiếng đã chọn. Tab Chữ luôn dạy chữ cái tiếng Việt.',
    'p.langVi': 'Tiếng Việt', 'p.langEn': 'Tiếng Anh', 'p.langBtn': 'Hiện nút đổi tiếng VI | EN cho bé',
    'p.progress': '⭐ Tiến độ của bé', 'p.level': 'bậc {lv} · {n} lượt', 'p.lettersSeen': 'đã xem {n}/29 chữ', 'p.tonesSeen': 'đã xem {n}/6 dấu', 'p.tonesFor3': 'Hiện "Bảng dấu thanh" cho bé 3 tuổi (mặc định chỉ hiện cho bé 4–5 tuổi)', 'p.noSave': '⚠️ Máy này không lưu được tiến độ (có thể đang ở chế độ ẩn danh).',
    'p.misses': '🧐 Điều bé hay nhầm', 'p.missesNone': 'Chưa có gì đáng chú ý. Bé nhầm một điều từ 2 lần trở lên thì sẽ hiện ở đây.',
    'p.missesTimes': '{n} lần', 'p.missesNote': 'Chỉ bố mẹ thấy mục này. Bé không bao giờ thấy số lần sai.',
    'p.break': '⏰ Nhắc nghỉ', 'p.breakText': 'Chơi đủ thời gian, bạn Cú nhắc bé nghỉ mắt và màn hình khoá lại; bố mẹ nhấn giữ 3 giây để mở.', 'p.breakMin': '{n} phút', 'p.off': 'Tắt',
    'p.letters': '🔤 Chữ cái', 'p.lettersText': 'Bé học dần 12 nhóm chữ. Chơi "Làm quen chữ" và "Tìm chữ" đủ {r} lượt với nhóm mới nhất thì nhóm tiếp theo tự mở. Đang mở <b id="letters-open">{n}</b>/12 nhóm.',
    'p.openNext': 'Mở nhóm tiếp theo', 'p.openAll': 'Mở tất cả',
    'p.challenge': '🏅 Thử thách', 'p.challengeText': 'Các dạng toán tư duy kiểu TIMO (dãy số, ô số bí ẩn…), làm theo cách chơi của app: Cú đọc mọi câu, không tính giờ. Mặc định hiện cho bé 4–5 tuổi. Mọi bé bắt đầu ở bậc 1, làm tốt thì tự lên bậc.',
    'p.challengeTab': 'Hiện tab "Thử thách"', 'p.challengeAll': 'Mở mọi bậc Thử thách (bỏ giới hạn theo tuổi; trong màn chơi có nút chọn bậc)',
    'p.sound': '🔊 Âm thanh và giọng bạn Cú',
    'p.deviceHas': 'Máy này có giọng tiếng Việt: <b>{v}</b>{online}.', 'p.deviceOnline': ' (chỉ chạy khi có mạng — lúc không có mạng sẽ dùng giọng Cú có sẵn)',
    'p.deviceNone': 'Máy này chưa có giọng tiếng Việt, nên bạn Cú dùng giọng có sẵn trong app.',
    'p.voiceDevice': '<b>Giọng của máy</b> (mặc định) — máy không có giọng tiếng Việt thì tự dùng giọng Cú có sẵn',
    'p.voiceFiles': '<b>Giọng Cú có sẵn</b> — giống nhau trên mọi máy, luôn chạy được khi không có mạng ({n} câu)',
    'p.speechOn': 'Bạn Cú nói (tắt thì chỉ hiện chữ, vẫn có tiếng hiệu ứng)', 'p.test': '🔊 Nghe thử',
    'p.offline': '📶 Chơi không cần mạng', 'p.checking': 'Đang kiểm tra…',
    'p.offNoSupport': '❌ Trình duyệt này không hỗ trợ chơi offline.', 'p.offReady': '✅ Đã sẵn sàng chơi không cần mạng.',
    'p.offLoading': '⏳ Đang tải để chơi không cần mạng… Hãy mở app khi có mạng thêm một lúc.', 'p.offError': '❌ Không kiểm tra được.',
    'p.tips': '👨‍👩‍👧 Gợi ý chơi cùng con', 'p.tip1': 'Mỗi ngày 10–15 phút là đủ. Dừng khi bé còn đang vui.',
    'p.tip2': 'Vài buổi đầu ngồi cạnh bé. Đừng chỉ hộ ngay — bạn Cú sẽ gợi ý dần.', 'p.tip3': 'Không có điểm, không có "sai": bé cứ thử, Cú sẽ cùng làm với bé.',
    'p.reset': '♻️ Xoá dữ liệu', 'p.resetBtn': 'Xoá toàn bộ tiến độ và sticker',
    'p.resetQ1': 'Xoá toàn bộ tiến độ, bậc của các trò và sticker của bé? Cài đặt (tuổi, âm thanh) được giữ lại.', 'p.resetQ2': 'Chắc chắn xoá? Không lấy lại được đâu.',
    'p.version': '🔄 Phiên bản', 'p.using': 'Đang dùng bản <b>{v}</b>.', 'p.checkUpdate': 'Kiểm tra bản mới', 'p.checkingUpdate': 'Đang kiểm tra…',
    'p.hasUpdate': 'Có bản mới <b>{v}</b>.', 'p.noNet': 'Đang không có mạng, chưa kiểm tra được.', 'p.latest': '✅ Đang dùng bản mới nhất.',
    'p.info': 'ℹ️ Thông tin', 'p.infoText': 'Bé Vui Học {v} — miễn phí, không quảng cáo, không tài khoản, không gửi dữ liệu đi đâu. Tiến độ chỉ lưu trên máy này.',
    'p.credits': 'Hình: Fluent Emoji của Microsoft (giấy phép MIT). Font Nunito, Andika (OFL). Giọng đọc: Microsoft Edge (HoaiMy, Ana). Ứng dụng phát hành theo giấy phép MIT.',
  },
  en: {
    'app.name': 'Bé Vui Học',
    'splash.sub': 'Math · Thinking · Letters — with Owl',
    'splash.start': '▶ Start',
    'tab.math': 'Math', 'tab.logic': 'Thinking', 'tab.letters': 'Chữ', 'tab.challenge': 'Challenges', 'o3.done': 'Done',
    'group.num': 'Numbers and sums', 'group.shape': 'Shapes and reasoning', 'group.share': 'Sharing and ways',
    'side.level': 'Level', 'side.levelAria': 'Choose level {n}',
    'tab.lettersNote': 'Vietnamese letters',
    'card.soon': 'Coming soon',
    'card.rounds': '{n} rounds',
    'card.letters': '{n}/29 letters',
    'card.tones': '{n}/6 tones',
    'side.album': '🎁 Album', 'side.albumAria': 'Sticker album',
    'side.parents': '🔒 For parents', 'side.parentsAria': 'For parents: press and hold for 3 seconds',
    'side.repeat': '🔊 Listen again', 'side.repeatAria': 'Listen to the question again',
    'hdr.back': 'Back', 'hdr.home': 'Home', 'hdr.sound': 'Sound on/off', 'hdr.bell': 'New version available', 'hdr.lang': 'Language: Vietnamese / English',
    'owl.aria': 'Owl — tap to listen again',
    'album.title': 'Sticker album', 'album.collect': '⭐ Collect this set',
    'set.animals': 'Animals', 'set.fruits': 'Fruits', 'set.vehicles': 'Vehicles', 'set.toys': 'Toys', 'set.sea': 'Under the sea',
    'round.progress': 'Progress', 'round.skip': '⏭ Skip', 'round.win': 'Great job!', 'round.winAria': 'Round finished',
    'round.newSticker': 'New sticker', 'round.setDone': ' — full set! ✨', 'round.again': '🔁 Play again', 'round.other': '🎮 Other games',
    't2.done': '✔ Done',
    'break.title': "Let's rest our eyes!", 'break.sub': 'Grown-ups: press and hold the button below for 3 seconds to keep playing.', 'break.hold': '🔒 Press and hold', 'break.aria': 'Eye break',
    'gate.title': 'For grown-ups', 'gate.close': 'Close',
    'update.title': 'New version {v}', 'update.sub': 'You are using version {cur}. Updating takes a few seconds, and progress is kept.',
    'update.later': 'Later', 'update.now': 'Update now', 'update.doing': 'Updating…',
    'p.title': 'For parents',
    'p.age': "🎂 Child's age", 'p.ageText': 'The app picks games and difficulty by age. Your child always starts easy, then it gets harder as they improve.', 'p.ageN': '{n} years',
    'p.lang': '🌏 Language', 'p.langText': 'Text and Owl’s voice in Math and Thinking follow the chosen language. The Chữ tab always teaches Vietnamese letters.',
    'p.langVi': 'Vietnamese', 'p.langEn': 'English', 'p.langBtn': 'Show the VI | EN switch to the child',
    'p.progress': "⭐ Your child's progress", 'p.level': 'level {lv} · {n} rounds', 'p.lettersSeen': 'seen {n}/29 letters', 'p.tonesSeen': 'seen {n}/6 tones', 'p.tonesFor3': 'Show "Bảng dấu thanh" (Vietnamese tone marks) to 3-year-olds (shown to 4–5-year-olds by default)', 'p.noSave': '⚠️ This device cannot save progress (maybe private browsing).',
    'p.misses': '🧐 Common mix-ups', 'p.missesNone': 'Nothing to note yet. Anything your child mixes up 2 or more times will show here.',
    'p.missesTimes': '{n} times', 'p.missesNote': 'Only grown-ups see this. Your child never sees how many mistakes they made.',
    'p.break': '⏰ Break reminder', 'p.breakText': 'After the set time, Owl reminds your child to rest their eyes and the screen locks; press and hold for 3 seconds to unlock.', 'p.breakMin': '{n} min', 'p.off': 'Off',
    'p.letters': '🔤 Vietnamese letters', 'p.lettersText': 'Your child learns 12 groups of letters step by step. After {r} rounds of "Làm quen chữ" and "Tìm chữ" with the newest group, the next group opens. Open: <b id="letters-open">{n}</b>/12 groups.',
    'p.openNext': 'Open next group', 'p.openAll': 'Open all',
    'p.challenge': '🏅 Challenges', 'p.challengeText': 'TIMO-style thinking maths (number patterns, mystery numbers…), played the app way: Owl reads every question, no timer. Shown to 4–5-year-olds by default. Every child starts at level 1 and moves up when doing well.',
    'p.challengeTab': 'Show the "Challenges" tab', 'p.challengeAll': 'Open all Challenge levels (no age limit; a level picker appears in the game)',
    'p.sound': "🔊 Sound and Owl's voice",
    'p.deviceHas': 'This device has a Vietnamese voice: <b>{v}</b>{online}.', 'p.deviceOnline': ' (works online only — offline, Owl uses the built-in voice)',
    'p.deviceNone': "This device has no Vietnamese voice, so Owl uses the app's built-in voice.",
    'p.voiceDevice': "<b>Device voice</b> (default) — if the device has no voice for the language, Owl's built-in voice is used",
    'p.voiceFiles': "<b>Owl's built-in voice</b> — the same on every device, always works offline ({n} lines)",
    'p.speechOn': 'Owl talks (when off, only text is shown; sound effects stay on)', 'p.test': '🔊 Test voice',
    'p.offline': '📶 Play offline', 'p.checking': 'Checking…',
    'p.offNoSupport': '❌ This browser cannot play offline.', 'p.offReady': '✅ Ready to play offline.',
    'p.offLoading': '⏳ Downloading for offline play… Keep the app open online for a little while.', 'p.offError': '❌ Could not check.',
    'p.tips': '👨‍👩‍👧 Tips for playing together', 'p.tip1': '10–15 minutes a day is enough. Stop while your child is still having fun.',
    'p.tip2': "Sit with your child for the first few times. Don't show the answer right away — Owl gives hints step by step.", 'p.tip3': 'No scores, no "wrong": your child just tries, and Owl helps.',
    'p.reset': '♻️ Delete data', 'p.resetBtn': 'Delete all progress and stickers',
    'p.resetQ1': "Delete all of your child's progress, game levels and stickers? Settings (age, sound) are kept.", 'p.resetQ2': 'Are you sure? This cannot be undone.',
    'p.version': '🔄 Version', 'p.using': 'You are using version <b>{v}</b>.', 'p.checkUpdate': 'Check for updates', 'p.checkingUpdate': 'Checking…',
    'p.hasUpdate': 'New version <b>{v}</b> is available.', 'p.noNet': 'No internet connection, could not check.', 'p.latest': '✅ You have the latest version.',
    'p.info': 'ℹ️ About', 'p.infoText': 'Bé Vui Học {v} — free, no ads, no accounts, no data sent anywhere. Progress is saved only on this device.',
    'p.credits': 'Pictures: Microsoft Fluent Emoji (MIT license). Fonts: Nunito, Andika (OFL). Voices: Microsoft Edge (HoaiMy, Ana). The app is released under the MIT license.',
  },
};

/** Tên trò tiếng Anh (trò tab Chữ giữ tên tiếng Việt). */
export const GAME_NAMES_EN = {
  T1: 'Counting', T2: 'Fill the basket', T3: 'More or fewer', T4: 'Numbers', T5: 'Big and small', T6: 'Shapes', T7: 'Add and take away',
  T8: 'Heavy and light', T9: 'Tall and short', L1: 'Odd one out', L2: 'Patterns', L3: 'Matching', L4: 'Sorting', L5: 'Shadows', L6: 'Put in order', L7: 'Memory',
  O1: 'Number train', O2: 'Mystery numbers', O3: 'Which number?', O4: 'Hidden shapes',
};

/** Chữ giao diện theo tiếng đang chọn (hoặc tiếng `l`), thay {biến}. */
export function t(key, vars = {}, l = lang) {
  const s = UI[l]?.[key] ?? UI.vi[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}
/** Tên trò theo tiếng: trò tab Chữ luôn tiếng Việt. */
export const gameName = (g, l = lang) => (l === 'en' && GAME_NAMES_EN[g.id]) || g.name;

export const UI_KEYS = { vi: Object.keys(UI.vi), en: Object.keys(UI.en) };

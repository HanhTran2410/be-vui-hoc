// 29 CHỮ CÁI tiếng Việt (SPEC 4.3): tên chữ (Cú đọc), từ ví dụ có hình, nhóm học (12 nhóm theo thứ tự mầm non).
// Bảng này là bản DUYỆT TAY: đổi từ ví dụ chỉ cần sửa dữ liệu ở đây (+ chạy gen-audio nếu tên đổi).
// - name: tên chữ Cú đọc (bê, xê, dê…) — dùng trong MỌI trò (không dạy âm vị).
// - item: hình ví dụ (mã trong items.js); phrase: chữ hiện dưới hình; hi: vị trí chữ được tô sáng trong phrase.
// - inside: chữ nằm giữa từ (ă, i, ư) → không dùng trong trò Chữ đầu tiên.

const L = (ch, name, item, phrase, hi, inside = false) => ({ ch, name, item, phrase, hi, inside });

export const LETTER_INFO = [
  L('a', 'a', 'tshirt', 'cái áo', 4),
  L('ă', 'á', 'moon', 'mặt trăng', 6, true),
  L('â', 'ớ', 'teapot', 'cái ấm', 4),
  L('b', 'bê', 'balloon', 'bóng bay', 0),
  L('c', 'xê', 'fish', 'con cá', 4),
  L('d', 'dê', 'goat', 'con dê', 4),
  L('đ', 'đê', 'clock', 'đồng hồ', 0),
  L('e', 'e', 'baby', 'em bé', 0),
  L('ê', 'ê', 'frog', 'con ếch', 4),
  L('g', 'giê', 'chicken', 'con gà', 4),
  L('h', 'hát', 'flower', 'bông hoa', 5),
  L('i', 'i', 'monkey', 'con khỉ', 6, true),
  L('k', 'ca', 'candy', 'cái kẹo', 4),
  L('l', 'e-lờ', 'leaf', 'chiếc lá', 6),
  L('m', 'em-mờ', 'cat', 'con mèo', 4),
  L('n', 'en-nờ', 'grapes', 'quả nho', 4),
  L('o', 'o', 'bee', 'con ong', 4),
  L('ô', 'ô', 'umbrella', 'cái ô', 4),
  L('ơ', 'ơ', 'pepper', 'quả ớt', 4),
  L('p', 'pê', 'battery', 'cục pin', 4),
  L('q', 'quy', 'gift', 'hộp quà', 4),
  L('r', 'e-rờ', 'turtle', 'con rùa', 4),
  L('s', 'ét-sì', 'star', 'ngôi sao', 5),
  L('t', 'tê', 'apple', 'quả táo', 4),
  L('u', 'u', 'boot', 'đôi ủng', 4),
  L('ư', 'ư', 'egg', 'quả trứng', 6, true),
  L('v', 'vê', 'duck', 'con vịt', 4),
  L('x', 'ích-xì', 'car', 'xe ô tô', 0),
  L('y', 'i dài', 'nurse', 'cô y tá', 3),
];

/** 12 nhóm học dần (SPEC 4.3). */
export const LETTER_GROUPS = [
  ['o', 'ô', 'ơ'], ['a', 'ă', 'â'], ['e', 'ê'], ['u', 'ư'], ['i', 't', 'c'], ['b', 'd', 'đ'],
  ['l', 'm', 'n'], ['h', 'k'], ['p', 'q'], ['g', 'y'], ['s', 'x'], ['v', 'r'],
];
/** Số nhóm mở sẵn theo tuổi. */
export const OPEN_BY_AGE = { 3: 2, 4: 6, 5: 12 };
/** Chữ dễ nhầm hình dạng (chỉ cho cùng xuất hiện từ bậc 3 của trò Tìm chữ). */
export const CONFUSABLE = [['b', 'd', 'đ'], ['p', 'q'], ['o', 'ô', 'ơ'], ['m', 'n'], ['a', 'ă', 'â'], ['e', 'ê'], ['u', 'ư']];
/** Số lượt Làm quen + Tìm chữ với nhóm mới nhất để tự mở nhóm tiếp theo. */
export const ROUNDS_TO_UNLOCK = 3;

const BY = new Map(LETTER_INFO.map((x) => [x.ch, x]));
export const letterInfo = (ch) => BY.get(ch);
export const groupOf = (ch) => LETTER_GROUPS.findIndex((g) => g.includes(ch)) + 1;
export const confusable = (a, b) => a !== b && CONFUSABLE.some((g) => g.includes(a) && g.includes(b));
/** Mã câu đọc tên chữ (file riêng từng chữ: đổi giọng dễ). */
export const letterLine = (ch) => `letter.${LETTER_INFO.findIndex((x) => x.ch === ch)}`;
/** Các chữ của n nhóm đầu. */
export const openLetters = (n) => LETTER_GROUPS.slice(0, Math.max(1, n)).flat();
export const upper = (ch) => ch.toUpperCase();

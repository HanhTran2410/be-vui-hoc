// CÂU THOẠI của bạn Cú (SPEC mục 6). Mỗi mã câu có một file MP3 (scripts/gen-audio.py tạo).
// Câu dài được ghép từ mảnh: say(['t1.ask', 'num.4', 'item.apple', 'common.please']).

import { ITEMS } from './items.js';

export const NUMBER_WORDS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười',
  'mười một', 'mười hai', 'mười ba', 'mười bốn', 'mười lăm', 'mười sáu', 'mười bảy', 'mười tám', 'mười chín', 'hai mươi'];

export const LINES = {
  'common.welcome': 'Chào con! Mình là bạn Cú. Hôm nay mình cùng chơi và học nhé!',
  'common.chooseTab': 'Con muốn chơi Toán, Tư duy hay Chữ nào?',
  'common.tab.math': 'Mình cùng chơi Toán nhé!',
  'common.tab.logic': 'Mình cùng chơi Tư duy nhé!',
  'common.tab.letters': 'Mình cùng chơi với Chữ cái nhé!',
  'common.comingSoon': 'Trò này sắp có rồi! Con chơi trò khác nhé.',
  'common.soundOn': 'Cú nói được rồi nè!',
  'common.tryAgain': 'Con thử lại nhé!',
  'common.idle': 'Con ơi, mình chơi tiếp nhé!',
  'common.roundDone': 'Con chơi giỏi quá! Xong một lượt rồi!',
  'common.age': 'Bố mẹ đã chọn tuổi cho con rồi nhé!',
  'praise.1': 'Giỏi quá!',
  'praise.2': 'Đúng rồi!',
  'praise.3': 'Tuyệt vời!',
  'praise.4': 'Con làm hay lắm!',
  'praise.5': 'Hoan hô!',
  'praise.6': 'Chính xác!',
  ...Object.fromEntries(NUMBER_WORDS.map((w, n) => [`num.${n}`, w])),
  ...Object.fromEntries(ITEMS.map((x) => [`item.${x.id}`, x.name])),
};

export const PRAISE = ['praise.1', 'praise.2', 'praise.3', 'praise.4', 'praise.5', 'praise.6'];

/** File MP3 của một câu (đường dẫn tương đối, chạy được dưới /be-vui-hoc/). */
export const audioFile = (id) => `audio/${id.replace(/\./g, '-')}.mp3`;

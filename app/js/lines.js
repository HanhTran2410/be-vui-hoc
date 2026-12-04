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
  // Khung lượt chơi (SPEC 3.2–3.4)
  'round.demo': 'Cú làm mẫu cho con xem nhé!',
  'round.yourTurn': 'Bây giờ đến lượt con!',
  'round.done': 'Con chơi giỏi quá! Xong một lượt rồi!',
  'round.again': 'Mình chơi tiếp nhé!',
  'round.look': 'Con nhìn chỗ sáng lên nhé!',
  // T1 Đếm
  't1.ask': 'Có bao nhiêu',
  't1.ask2': 'nhỉ? Con chạm từng cái để đếm, rồi chọn số nhé!',
  't1.hint2': 'Mình cùng đếm nhé! Con chạm vào từng cái đang sáng.',
  't1.there': 'Có',
  't1.tap': 'Con chạm số',
  't1.tapEnd': 'nhé!',
  'common.letsCount': 'Mình cùng đếm nhé!',
  // T2 Lấy cho đủ
  't2.ask': 'Con cho',
  't2.ask2': 'vào giỏ nhé! Xong thì bấm nút Xong.',
  't2.askNum': 'Con lấy số đồ vật bằng số này vào giỏ nhé! Xong thì bấm nút Xong.',
  't2.inBasket': 'Trong giỏ đang có',
  't2.need': 'Con cần',
  't2.more': 'Con lấy thêm nhé!',
  't2.less': 'Nhiều quá rồi, con bỏ bớt ra nhé!',
  't2.empty': 'Giỏ còn trống. Con chạm vào đồ vật để cho vào giỏ nhé!',
  't2.pressDone': 'Đủ rồi! Con bấm nút Xong nhé!',
  // T3 Nhiều hơn – ít hơn
  't3.more': 'Bên nào nhiều hơn?',
  't3.fewer': 'Bên nào ít hơn?',
  't3.orSame': 'Nếu hai bên bằng nhau thì con chạm dấu bằng ở giữa nhé.',
  't3.ask2': 'Con chạm vào bên đó nhé!',
  't3.hint2': 'Mình xếp từng cặp một nhé! Bên nào còn thừa ra thì bên đó nhiều hơn.',
  't3.thisSide': 'Bên này có',
  't3.otherSide': 'bên kia có',
  't3.sameSay': 'Hai bên bằng nhau.',
  // T4 Chữ số
  't4.find': 'Số',
  't4.find2': 'đâu nhỉ? Con chạm vào số',
  't4.group': 'Nhóm nào có số đồ vật bằng số này?',
  't4.looksLike': 'trông như thế này nè.',
  't4.hint2': 'Con nhìn các chấm dưới mỗi số nhé!',
  't4.countGroups': 'Mình cùng đếm từng nhóm nhé!',
  ...Object.fromEntries(NUMBER_WORDS.map((w, n) => [`num.${n}`, w])),
  ...Object.fromEntries(ITEMS.map((x) => [`item.${x.id}`, x.name])),
};

export const PRAISE = ['praise.1', 'praise.2', 'praise.3', 'praise.4', 'praise.5', 'praise.6'];
export const num = (n) => `num.${n}`;

/** File MP3 của một câu (đường dẫn tương đối, chạy được dưới /be-vui-hoc/). */
export const audioFile = (id) => `audio/${id.replace(/\./g, '-')}.mp3`;

// CÂU THOẠI của bạn Cú (SPEC mục 6). Mỗi mã câu có một file MP3 (scripts/gen-audio.py tạo).
// Câu dài được ghép từ mảnh: say(['t1.ask', 'num.4', 'item.apple', 'common.please']).

import { ITEMS } from './items.js';
import { LETTER_INFO } from './letters.js';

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
  // Tên nhóm, màu, thuộc tính (dùng trong câu ghép của các trò Tư duy)
  'group.animal': 'con vật', 'group.fruit': 'trái cây', 'group.veg': 'rau củ', 'group.food': 'đồ ăn', 'group.toy': 'đồ chơi',
  'group.vehicle': 'xe cộ', 'group.thing': 'đồ dùng', 'group.clothes': 'quần áo', 'group.nature': 'thiên nhiên',
  'color.red': 'màu đỏ', 'color.orange': 'màu cam', 'color.yellow': 'màu vàng', 'color.green': 'màu xanh lá', 'color.blue': 'màu xanh dương',
  'color.purple': 'màu tím', 'color.pink': 'màu hồng', 'color.brown': 'màu nâu', 'color.white': 'màu trắng', 'color.black': 'màu đen', 'color.gray': 'màu xám',
  'tag.fly': 'biết bay', 'tag.swim': 'biết bơi',
  // L1 Tìm bạn khác
  'l1.ask': 'Bạn nào khác các bạn còn lại? Con chạm vào bạn đó nhé!',
  'l1.hintSame': 'Có những bạn giống hệt nhau. Con tìm bạn không giống nhé!',
  'l1.hintAll': 'Các bạn còn lại đều là',
  'l1.hintAll2': ', chỉ có một bạn thì không.',
  'l1.hintColor': 'Các bạn còn lại đều',
  'l1.hintTag': 'Các bạn còn lại đều',
  'l1.together': 'Mình cùng nhìn nhé! Đây là',
  // L2 Quy luật
  'l2.ask': 'Tiếp theo là hình gì nhỉ? Con chạm vào hình đúng nhé!',
  'l2.hint2': 'Mình cùng đọc dãy hình nhé!',
  'l2.next': 'Tiếp theo là gì nhỉ?',
  'l2.dots': 'chấm',
  // L3 Ghép đôi
  'l3.same': 'Con nối các hình giống nhau nhé! Chạm một hình bên này, rồi chạm hình giống nó bên kia.',
  'l3.food': 'Mỗi bạn thích ăn gì nhỉ? Con nối bạn với món ăn nhé!',
  'l3.together': 'Cái gì đi cùng với cái gì nhỉ? Con nối từng cặp nhé!',
  'l3.hint2.same': 'Con tìm hình giống hệt nhau nhé!',
  'l3.hint2.food': 'Con nghĩ xem bạn ấy thích ăn gì nhé!',
  'l3.hint2.together': 'Con nghĩ xem hai cái nào hay dùng cùng nhau nhé!',
  'l3.with': 'đi với',
  'l3.likes': 'thích ăn',
  'l3.goOn': 'Con nối tiếp nhé!',
  // L4 Phân loại
  'l4.color': 'Con cho đồ vào đúng giỏ cùng màu nhé! Chạm đồ vật, rồi chạm giỏ.',
  'l4.group': 'Con vật vào một giỏ, đồ ăn vào một giỏ nhé! Chạm đồ vật, rồi chạm giỏ.',
  'l4.tag.fly': 'Con nào biết bay thì vào giỏ có con chim, con nào không biết bay thì vào giỏ có con ốc sên nhé!',
  'l4.tag.swim': 'Con nào biết bơi thì vào giỏ có con cá, con nào không biết bơi thì vào giỏ có con thỏ nhé!',
  'l4.hint2': 'Con nhìn hình trên mỗi giỏ nhé!',
  'l4.goesTo': 'vào giỏ này nè.',
  'l4.goOn': 'Con làm tiếp nhé!',
  'l4.pickFirst': 'Con chạm vào một đồ vật trước nhé!',
  // L5 Tìm bóng
  'l5.ask': 'Đâu là cái bóng của',
  'l5.ask2': 'nhỉ? Con chạm vào cái bóng đúng nhé!',
  'l5.hint2': 'Con nhìn kỹ hình dáng nhé: đầu, đuôi, chân, cánh…',
  'l5.try': 'Mình thử đặt hình lên từng cái bóng nhé!',
  'l5.fits': 'Vừa khít!',
  // C1 Làm quen chữ
  'c1.ask': 'Con chạm vào chữ để nghe Cú đọc nhé!',
  'c1.this': 'Đây là chữ',
  'c1.in': ', có trong',
  'c1.next': 'Con bấm mũi tên để sang chữ tiếp theo nhé!',
  // C2 Tìm chữ
  'c2.find': 'Chữ',
  'c2.find2': 'đâu nhỉ?',
  'c2.balloon': 'Con chạm vào quả bóng có chữ',
  'c2.balloon2': 'nhé!',
  'c2.hint2': 'Chữ này có trong',
  'c2.looks': 'Chữ đó trông như thế này nè.',
  // C3 Chữ đầu tiên
  'c3.ask': 'Đây là',
  'c3.ask2': '. Chữ đầu tiên là chữ nào nhỉ?',
  'c3.hint2': 'Con nhìn chữ đầu tiên đang trống nhé!',
  'c3.looks': 'Chữ đầu tiên trông như thế này nè.',
  'c3.yes': 'Đúng rồi, chữ',
  // C4 Chữ hoa – chữ thường
  'c4.ask': 'Con nối chữ to với chữ nhỏ giống nó nhé!',
  'c4.hint2': 'Chữ to và chữ nhỏ của cùng một chữ đọc giống nhau đấy!',
  'c4.pair': 'đi với',
  'c4.goOn': 'Con nối tiếp nhé!',
  ...Object.fromEntries(LETTER_INFO.map((x, k) => [`letter.${k}`, x.name])),
  ...Object.fromEntries(NUMBER_WORDS.map((w, n) => [`num.${n}`, w])),
  ...Object.fromEntries(ITEMS.map((x) => [`item.${x.id}`, x.name])),
};

export const PRAISE = ['praise.1', 'praise.2', 'praise.3', 'praise.4', 'praise.5', 'praise.6'];
export const num = (n) => `num.${n}`;

/** File MP3 của một câu (đường dẫn tương đối, chạy được dưới /be-vui-hoc/). */
export const audioFile = (id) => `audio/${id.replace(/\./g, '-')}.mp3`;

// "Điều bé hay nhầm" cho Góc bố mẹ (SPEC 12): đổi khoá ghi lỗi của từng trò thành câu dễ hiểu.
// Chỉ bố mẹ xem; bé không bao giờ thấy số lần sai.

import { gameById } from './games/index.js';
import { gameName } from './i18n.js';

const SHAPE = { circle: 'hình tròn', square: 'hình vuông', triangle: 'hình tam giác', rect: 'hình chữ nhật', star: 'hình ngôi sao', heart: 'hình trái tim', oval: 'hình bầu dục',
  trapezoid: 'hình thang', rhombus: 'hình thoi', pentagon: 'hình ngũ giác', hexagon: 'hình lục giác', semicircle: 'nửa hình tròn' };
const T5 = { bigger: 'to hơn', smaller: 'nhỏ hơn', biggest: 'to nhất', smallest: 'nhỏ nhất', tallest: 'cao nhất', shortest: 'thấp nhất', longest: 'dài nhất', shortLen: 'ngắn nhất', order: 'xếp từ nhỏ đến to' };
const L1 = { same: 'tìm hình khác (hai hình giống hệt)', group: 'tìm hình khác nhóm', color: 'tìm hình khác màu', tag: 'tìm con vật biết bay / biết bơi' };
const L3 = { same: 'nối hình giống nhau', food: 'nối con vật với món ăn', together: 'nối đồ đi cùng nhau' };
const L4 = { color: 'phân loại theo màu', group: 'phân loại con vật / đồ ăn', fly: 'phân loại biết bay', swim: 'phân loại biết bơi' };
const L5 = { animal: 'bóng con vật', vehicle: 'bóng xe cộ', fruit: 'bóng trái cây', veg: 'bóng rau củ', toy: 'bóng đồ chơi', thing: 'bóng đồ dùng', clothes: 'bóng quần áo' };
const O3 = { max: 'tìm số lớn nhất', min: 'tìm số bé nhất', oneDigit: 'chọn các số có một chữ số', second: 'tìm số lớn thứ hai', even: 'tìm số chẵn', odd: 'tìm số lẻ', maxOne: 'số lớn nhất có một chữ số', minTwo: 'số bé nhất có hai chữ số', sort: 'xếp số từ bé đến lớn' };
const O7 = { share2: 'chia đều cho 2 bạn', share3: 'chia đều cho 3 bạn', give: 'cho để hai bạn bằng nhau' };
const O8 = { grid2x2: 'đếm số cách chọn 2 × 2', grid3x2: 'đếm số cách chọn 3 × 2', 'digits-min': 'số bé nhất ghép từ 3 thẻ', 'digits-max': 'số lớn nhất ghép từ 3 thẻ' };
const O5 = { 'order-heavy': 'tìm khối nặng nhất qua hai cân', 'order-light': 'tìm khối nhẹ nhất qua hai cân', times: 'cân thăng bằng: gấp lên', swap: 'hai cân thăng bằng: thay khối' };
const O6 = { place: 'bạn về thứ mấy', who: 'bạn nào về thứ …', before: 'bạn đứng ngay trước', after: 'bạn đứng ngay sau', yesterday: 'hôm qua là thứ mấy', tomorrow: 'ngày mai là thứ mấy' };
const O4 = { 'loose-tri': 'đếm tam giác rời nhau', 'loose-rect': 'đếm chữ nhật rời nhau', edges: 'đếm cạnh của hình', cubes: 'đếm khối lập phương' };
const O2 = { add: 'phép cộng', sub: 'phép trừ', missing: 'tìm số còn thiếu (3 + ? = 7)', which: 'chọn phép tính đúng', 'story-add': 'toán lời: thêm', 'story-sub': 'toán lời: bớt', 'story-more': 'toán lời: nhiều hơn' };
const L6 = { size: 'xếp nhỏ → to', chicken: 'chuyện con gà', plant: 'chuyện cái cây', person: 'chuyện lớn lên', day: 'buổi trong ngày' };

/** Một khoá lỗi → câu cho bố mẹ (tiếng Việt, hoặc tiếng Anh khi lang = 'en'). */
export function describeMiss(id, key, lang = 'vi') {
  if (lang === 'en') return describeMissEn(id, key);
  switch (id) {
    case 'T1': return `đếm ${key}`;
    case 'T2': return `lấy đủ ${key}`;
    case 'T3': return { more: 'bên nào nhiều hơn', fewer: 'bên nào ít hơn', same: 'hai bên bằng nhau' }[key] ?? key;
    case 'T4': return `nhận số ${key}`;
    case 'T5': return T5[key] ?? key;
    case 'T6': return key.startsWith('count-') ? `đếm ${SHAPE[key.slice(6)] ?? key} trong tranh` : SHAPE[key] ?? key;
    case 'T7': return key === '+' ? 'phép thêm' : 'phép bớt';
    case 'T9': return { taller: 'cái nào cao hơn', shorter: 'cái nào thấp hơn', tallest: 'cao nhất', shortest: 'thấp nhất', bigNotTall: 'cao khác to', count: 'đếm khối của tháp', order: 'xếp từ thấp đến cao' }[key] ?? key;
    case 'T8': return { compare: 'so nặng – nhẹ', 'read-heavier': 'đọc cân: bên nặng hơn', 'read-lighter': 'đọc cân: bên nhẹ hơn', bigLight: 'to chưa chắc đã nặng', blocks: 'cân bằng khối' }[key] ?? key;
    case 'L1': return L1[key] ?? key;
    case 'L2': return key === 'grow' ? 'dãy chấm lớn dần' : `quy luật ${key}`;
    case 'L3': return L3[key] ?? key;
    case 'L4': return L4[key] ?? key;
    case 'L5': return L5[key] ?? key;
    case 'L6': return L6[key] ?? key;
    case 'L7': return `nhớ ${key} thẻ`;
    case 'O1': return `dãy số ${key.startsWith('-') ? 'bớt' : 'thêm'} ${key.replace(/^[+-]/, '')} mỗi toa`;
    case 'O2': return O2[key] ?? key;
    case 'O3': return O3[key] ?? key;
    case 'O4': return O4[key] ?? `đếm hình ghép ${key}`;
    case 'O5': return O5[key] ?? key;
    case 'O6': return O6[key] ?? key;
    case 'O7': return O7[key] ?? key;
    case 'O8': return O8[key] ?? key;
    case 'C2': { const [want, got] = key.split('-'); return got ? `nhầm chữ ${want} với ${got}` : `tìm chữ ${want}`; }
    case 'C3': return `chữ đầu "${key}"`;
    case 'C4': return 'nối chữ hoa – chữ thường';
    default: return key;
  }
}

const EN = {
  shape: { circle: 'circle', square: 'square', triangle: 'triangle', rect: 'rectangle', star: 'star', heart: 'heart', oval: 'oval',
    trapezoid: 'trapezoid', rhombus: 'rhombus', pentagon: 'pentagon', hexagon: 'hexagon', semicircle: 'semicircle' },
  T3: { more: 'which side has more', fewer: 'which side has fewer', same: 'both sides the same' },
  T5: { bigger: 'bigger', smaller: 'smaller', biggest: 'biggest', smallest: 'smallest', tallest: 'tallest', shortest: 'shortest', longest: 'longest', shortLen: 'shortest pencil', order: 'order from small to big' },
  L1: { same: 'odd one out (two identical)', group: 'odd one out by group', color: 'odd one out by color', tag: 'animals that fly / swim' },
  L3: { same: 'matching the same pictures', food: 'matching animals with food', together: 'matching things that go together' },
  L4: { color: 'sorting by color', group: 'sorting animals / food', fly: 'sorting: can fly', swim: 'sorting: can swim' },
  L5: { animal: 'animal shadows', vehicle: 'vehicle shadows', fruit: 'fruit shadows', veg: 'vegetable shadows', toy: 'toy shadows', thing: 'shadows of things', clothes: 'clothes shadows' },
  O3: { max: 'finding the biggest number', min: 'finding the smallest number', oneDigit: 'picking one-digit numbers', second: 'finding the second biggest', even: 'finding the even number', odd: 'finding the odd number', maxOne: 'biggest one-digit number', minTwo: 'smallest two-digit number', sort: 'ordering numbers small to big' },
  O7: { share2: 'sharing equally between 2 friends', share3: 'sharing equally among 3 friends', give: 'giving to make it equal' },
  O8: { grid2x2: 'counting 2 × 2 choices', grid3x2: 'counting 3 × 2 choices', 'digits-min': 'smallest number from 3 cards', 'digits-max': 'biggest number from 3 cards' },
  O5: { 'order-heavy': 'finding the heaviest block on two scales', 'order-light': 'finding the lightest block on two scales', times: 'balanced scale: times more', swap: 'two balanced scales: swapping blocks' },
  O6: { place: 'which place', who: 'who came in a given place', before: 'just in front', after: 'just behind', yesterday: 'what day was yesterday', tomorrow: 'what day is tomorrow' },
  O4: { 'loose-tri': 'counting separate triangles', 'loose-rect': 'counting separate rectangles', edges: 'counting sides', cubes: 'counting cubes' },
  O2: { add: 'adding', sub: 'taking away', missing: 'finding the missing number (3 + ? = 7)', which: 'picking the right sum', 'story-add': 'word problems: adding', 'story-sub': 'word problems: taking away', 'story-more': 'word problems: “more than”' },
  L6: { size: 'small → big', chicken: 'the chicken story', plant: 'the plant story', person: 'the growing-up story', day: 'times of the day' },
};
function describeMissEn(id, key) {
  switch (id) {
    case 'T1': return 'counting ' + key;
    case 'T2': return 'putting in ' + key;
    case 'T3': return EN.T3[key] ?? key;
    case 'T4': return 'number ' + key;
    case 'T5': return EN.T5[key] ?? key;
    case 'T6': return key.startsWith('count-') ? `counting ${EN.shape[key.slice(6)] ?? key}s in a picture` : EN.shape[key] ?? key;
    case 'T7': return key === '+' ? 'adding' : 'taking away';
    case 'T9': return { taller: 'which is taller', shorter: 'which is shorter', tallest: 'the tallest', shortest: 'the shortest', bigNotTall: 'tall is not the same as big', count: 'counting blocks in a tower', order: 'ordering from short to tall' }[key] ?? key;
    case 'T8': return { compare: 'heavy or light', 'read-heavier': 'reading the scale: heavier side', 'read-lighter': 'reading the scale: lighter side', bigLight: 'big is not always heavy', blocks: 'balancing with blocks' }[key] ?? key;
    case 'L1': return EN.L1[key] ?? key;
    case 'L2': return key === 'grow' ? 'growing dot patterns' : 'pattern ' + key;
    case 'L3': return EN.L3[key] ?? key;
    case 'L4': return EN.L4[key] ?? key;
    case 'L5': return EN.L5[key] ?? key;
    case 'L6': return EN.L6[key] ?? key;
    case 'L7': return 'remembering ' + key + ' cards';
    case 'O1': return `number train: ${key.startsWith('-') ? 'down' : 'up'} by ${key.replace(/^[+-]/, '')}`;
    case 'O2': return EN.O2[key] ?? key;
    case 'O3': return EN.O3[key] ?? key;
    case 'O4': return EN.O4[key] ?? `counting shapes in figure ${key}`;
    case 'O5': return EN.O5[key] ?? key;
    case 'O6': return EN.O6[key] ?? key;
    case 'O7': return EN.O7[key] ?? key;
    case 'O8': return EN.O8[key] ?? key;
    default: return describeMiss(id, key, 'vi'); // tab Chữ: tiếng Việt
  }
}

/** Danh sách điều bé hay nhầm: [{ game, name, items: [{ text, n }] }], mỗi trò tối đa `top` điều, chỉ điều nhầm ≥ `min` lần. */
export function topMisses(stats, { top = 3, min = 2, lang = 'vi' } = {}) {
  const out = [];
  for (const [id, st] of Object.entries(stats ?? {})) {
    const g = gameById(id);
    if (!g || !st?.misses) continue;
    const items = Object.entries(st.misses).filter(([, n]) => n >= min).sort((a, b) => b[1] - a[1]).slice(0, top)
      .map(([k, n]) => ({ text: describeMiss(id, k, lang), n }));
    if (items.length) out.push({ game: id, name: gameName(g, lang), items });
  }
  return out;
}

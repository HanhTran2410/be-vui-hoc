// ALBUM STICKER (SPEC 3.5): 5 bộ × 12 sticker. Mỗi lượt xong bé nhận 1 sticker THEO THỨ TỰ trong bộ đang sưu tập
// (biết trước sticker tiếp theo, không ngẫu nhiên, không sticker hiếm). Xong một bộ → sang bộ chưa xong kế tiếp.
// Sticker không bao giờ mất (trừ khi bố mẹ xoá toàn bộ dữ liệu). Hàm thuần, có test.

export const SETS = [
  { id: 'animals', name: 'Con vật', icon: 'lion', items: ['dog', 'cat', 'rabbit', 'bear', 'panda', 'tiger', 'lion', 'elephant', 'giraffe', 'zebra', 'monkey', 'fox'] },
  { id: 'fruits', name: 'Trái cây', icon: 'strawberry', items: ['apple', 'banana', 'grapes', 'strawberry', 'watermelon', 'orange', 'lemon', 'pineapple', 'cherries', 'peach', 'mango', 'kiwi'] },
  { id: 'vehicles', name: 'Xe cộ', icon: 'car', items: ['car', 'bus', 'bicycle', 'scooter', 'fire-engine', 'ambulance', 'police-car', 'taxi', 'truck', 'train', 'airplane', 'rocket'] },
  { id: 'toys', name: 'Đồ chơi', icon: 'teddy', items: ['teddy', 'ball', 'balloon', 'kite', 'yoyo', 'dolls', 'robot', 'gift', 'drum', 'guitar', 'trumpet', 'puzzle'] },
  { id: 'sea', name: 'Biển xanh', icon: 'whale', items: ['fish', 'tropical-fish', 'blowfish', 'dolphin', 'whale', 'shark', 'octopus', 'crab', 'shrimp', 'seal', 'shell', 'coral'] },
];
export const stickerId = (set, item) => `${set}:${item}`;
export const setById = (id) => SETS.find((s) => s.id === id);
export const ALL_STICKERS = SETS.flatMap((s) => s.items.map((it) => stickerId(s.id, it)));

/** Số sticker đã có của một bộ. */
export const countIn = (have, set) => set.items.filter((it) => have.includes(stickerId(set.id, it))).length;
export const isDone = (have, set) => countIn(have, set) === set.items.length;

/** Bộ đang sưu tập: bộ bé chọn nếu chưa xong, không thì bộ chưa xong đầu tiên (null nếu đã đủ hết). */
export function currentSet(have, current) {
  const chosen = setById(current);
  if (chosen && !isDone(have, chosen)) return chosen;
  return SETS.find((s) => !isDone(have, s)) ?? null;
}

/** Sticker sẽ nhận ở lượt tiếp theo (để hiện ô "?"), hoặc null. */
export function nextSticker(have, current) {
  const set = currentSet(have, current);
  if (!set) return null;
  const item = set.items.find((it) => !have.includes(stickerId(set.id, it)));
  return { set: set.id, item, id: stickerId(set.id, item) };
}

/** Trao sticker sau một lượt: trả về { have, current, got, setDone } mới (không sửa dữ liệu cũ). */
export function award({ have, current }) {
  const next = nextSticker(have, current);
  if (!next) return { have, current, got: null, setDone: false };
  const h = [...have, next.id];
  const set = setById(next.set);
  const setDone = isDone(h, set);
  return { have: h, current: setDone ? currentSet(h, null)?.id ?? null : next.set, got: next, setDone };
}

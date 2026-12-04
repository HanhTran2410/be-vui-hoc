// Phần dùng chung của các trò (dựng nút, thẻ số, hàng chấm…). Không đụng DOM khi chỉ import (test node chạy được).

import { ITEMS, itemImg } from '../items.js';
import { num } from '../lines.js';

/** Đồ vật dùng để đếm / so sánh: rõ ràng, quen thuộc, không quá to (không mây, cầu vồng, nhà…). */
export const COUNTABLE = ITEMS.filter((x) => ['fruit', 'veg', 'food', 'toy'].includes(x.group) || (x.group === 'animal' && x.size <= 3))
  .filter((x) => !['hatching', 'bone', 'puzzle', 'greens', 'rice', 'milk', 'honey'].includes(x.id))
  .map((x) => x.id);

/** Màu chữ số / thẻ (tươi, dễ phân biệt). */
export const NUM_COLORS = ['#ff6b6b', '#4c9be8', '#2fb36b', '#f4a024', '#a66cff', '#ff8fb1', '#22b8cf', '#f76707'];
export const numColor = (n) => NUM_COLORS[n % NUM_COLORS.length];

export const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

/** Nút một đồ vật (để chạm / đếm). */
export const thingHtml = (id, k, extra = '') => `<button type="button" class="thing ${extra}" data-k="${k}" aria-label="${id}">${itemImg(id)}</button>`;

/** Nút chữ số to. */
export const numBtnHtml = (n, extra = '') =>
  `<button type="button" class="num-btn ${extra}" data-n="${n}" style="--c:${numColor(n)}" aria-label="số ${n}"><span class="digit">${n}</span><span class="pips"></span></button>`;

/** Hàng chấm tròn (gợi ý số lượng): tối đa 10 chấm một hàng. */
export const pipsHtml = (n) => Array.from({ length: n }, () => '<i></i>').join('');

/** Đếm to lần lượt 1..n (nhịp đếm), gọi each(k) trước khi nói số k. */
export async function countAloud(api, n, each, from = 1) {
  for (let k = from; k <= n; k++) {
    if (api.gone()) return;
    each?.(k);
    api.sound.click();
    await api.say(num(k), { gap: 0 });
    await api.wait(180);
  }
}

/** Nhấp nháy nhẹ một phần tử (lớp CSS tạm). */
export function flashEl(el, cls = 'pop', ms = 500) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms);
}

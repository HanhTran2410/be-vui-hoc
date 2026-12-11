// O7 Chia đều (SPEC-timo G): kéo thả đồ vật vào đĩa của từng bạn.
// b1 4 / 6 / 8 quả cho 2 bạn · b2 6 / 9 / 12 quả cho 3 bạn — mỗi đồ vật CHỈ ở một chỗ (khay chung hoặc một đĩa);
//    thả ra ngoài đĩa thì về khay; chạm đồ vật trên đĩa thì về khay; ✔ Xong chỉ bấm được khi khay đã hết.
// b3 CHO ĐỂ BẰNG NHAU: "Gấu có 8 kẹo, Thỏ có 2 kẹo. Gấu cho Thỏ mấy kẹo để hai bạn bằng nhau?"
//    Câu đầu mỗi lượt là màn mẫu (Cú tự chuyển từng viên); từ câu 2 bé kéo / chạm từng viên từ Gấu sang Thỏ,
//    số đếm dưới mỗi bạn cập nhật theo từng viên; bấm ✔ khi bằng nhau rồi chọn số viên đã cho.

import { makeRng, pick, shuffle, uniqueQuestions } from '../rng.js';
import { num } from '../lines.js';
import { itemImg } from '../items.js';
import { t } from '../i18n.js';
import { numBtnHtml, flashEl } from './common.js';

export const FRUITS = ['apple', 'strawberry', 'peach', 'pear', 'cookie'];
export const FRIENDS = ['bear', 'rabbit', 'cat'];
export const LEVELS = { 1: { friends: 2, totals: [4, 6, 8] }, 2: { friends: 3, totals: [6, 9, 12] }, 3: { give: true } };
/** b3: (Gấu, Thỏ) — tổng chẵn, chênh lệch chẵn (SPEC). */
export const GIVE_PAIRS = [[8, 2], [7, 3], [9, 1], [6, 2], [10, 4]];

export function generate({ level, seed, count }) {
  const lv = LEVELS[level] ? level : 1;
  const L = LEVELS[lv];
  const rng = makeRng(seed);
  if (L.give) {
    const qs = uniqueQuestions(rng, count, (r) => {
      const [a, b] = pick(r, GIVE_PAIRS);
      const answer = (a - b) / 2;
      const near = shuffle(r, [answer - 1, answer + 1, answer + 2, a - b]).filter((x) => x >= 1 && x !== answer);
      return { level: lv, kind: 'give', has: [a, b], answer, choices: shuffle(r, [answer, ...[...new Set(near)].slice(0, 2)]) };
    }, (q) => q.has.join());
    return qs.map((q, i) => (i === 0 ? { ...q, model: true } : q));
  }
  return uniqueQuestions(rng, count, (r) => {
    const total = pick(r, L.totals);
    return { level: lv, kind: 'share', item: pick(r, FRUITS), total, friends: L.friends, answer: total / L.friends };
  }, (q) => q.item + q.total);
}

/** Đúng khi mọi đĩa bằng nhau (b1–b2); b3: đúng số viên đã cho. */
export function check(q, a) {
  if (q.kind === 'give') return Number(a) === q.answer && !Array.isArray(a);
  return Array.isArray(a) && a.length === q.friends && a.every((n) => n === q.answer);
}
export function ask(q) {
  if (q.kind === 'give') return { ids: ['o7.has.bear', num(q.has[0]), 'o7.candies', 'o7.has.rabbit', num(q.has[1]), 'o7.candies', 'o7.giveQ'] };
  return { ids: ['o7.share', num(q.total), `item.${q.item}`, q.friends === 2 ? 'o7.for2' : 'o7.for3'] };
}
export const missKey = (q) => (q.kind === 'give' ? 'give' : `share${q.friends}`);

// ---------- trạng thái (hàm thuần, có test): loc[k] = 'tray' | số thứ tự đĩa ----------
/** Đưa đồ vật k tới `to` ('tray' hoặc đĩa i). Trả về mảng mới — tổng đồ vật không đổi, mỗi đồ vật một chỗ. */
export const moveTo = (loc, k, to) => loc.map((x, i) => (i === k ? to : x));
export const countsOf = (loc, n) => Array.from({ length: n }, (_, p) => loc.filter((x) => x === p).length);
export const trayEmpty = (loc) => loc.every((x) => x !== 'tray');
/** Vị trí ban đầu: b1–b2 mọi thứ ở khay; b3 Gấu (đĩa 0) có has[0] viên, Thỏ (đĩa 1) has[1] viên. */
export const startLoc = (q) => (q.kind === 'give' ? [...Array(q.has[0]).fill(0), ...Array(q.has[1]).fill(1)] : Array(q.total).fill('tray'));

export function render(root, q, api) {
  const give = q.kind === 'give';
  const n = give ? 2 : q.friends;
  const item = give ? 'candy' : q.item;
  let loc = startLoc(q);
  const given = new Set(); // b3: viên Gấu đã cho Thỏ (viền sáng)
  root.innerHTML = `
    <div class="o7 k-${q.kind} f${n}">
      <div class="o7-plates">${Array.from({ length: n }, (_, p) => `
        <div class="o7-friend" data-p="${p}">
          <span class="o7-ani">${itemImg(FRIENDS[p])}</span>
          <div class="o7-plate o7-zone" data-p="${p}"><div class="o7-items"></div></div>
          <b class="o7-count"${give ? '' : ' hidden'}>0</b>
        </div>`).join('')}</div>
      ${give ? '' : '<div class="o7-tray o7-zone" data-p="tray"><div class="o7-items"></div></div>'}
      <button type="button" class="btn primary big o7-done" data-t="o3.done">✔ ${t('o3.done')}</button>
      ${give ? `<div class="choices o7-choices" hidden>${q.choices.map((x) => numBtnHtml(x)).join('')}</div>` : ''}
    </div>`;
  const box = root.querySelector('.o7');
  const zone = (p) => box.querySelector(`.o7-zone[data-p="${p}"] .o7-items`);
  const plates = [...box.querySelectorAll('.o7-plate')];
  const friends = [...box.querySelectorAll('.o7-friend')];
  const done = box.querySelector('.o7-done');
  const choices = box.querySelector('.o7-choices');
  const btns = [...box.querySelectorAll('.num-btn')];
  const btn = (x) => btns.find((b) => Number(b.dataset.n) === Number(x));
  const items = loc.map((p, k) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'o7-it';
    el.dataset.k = String(k);
    el.innerHTML = itemImg(item);
    zone(p).appendChild(el);
    return el;
  });
  let picked = null; // b1–b2: đồ vật đang chọn trong khay (chạm khay rồi chạm đĩa)
  let frozen = false; // b3: đã bằng nhau, đang chọn số

  function sync() {
    const c = countsOf(loc, n);
    friends.forEach((f, p) => { f.querySelector('.o7-count').textContent = String(c[p]); });
    plates.forEach((pl) => pl.classList.remove('tilt'));
    done.disabled = !give && !trayEmpty(loc);
    box.dataset.counts = c.join(); // cho test giao diện
  }
  function put(k, to) {
    if (loc[k] === to) return;
    loc = moveTo(loc, k, to);
    items[k].classList.remove('picked');
    zone(to).appendChild(items[k]);
    if (give) items[k].classList.toggle('given', to === 1 && given.has(k));
    flashEl(items[k], 'pop');
    api.sound.click();
    sync();
  }
  /** b3: chạm viên của Gấu → sang Thỏ; chạm viên Gấu đã cho → về lại Gấu. Viên vốn của Thỏ không chuyển. */
  function giveTap(k) {
    if (loc[k] === 0) { given.add(k); put(k, 1); } else if (given.has(k)) { given.delete(k); put(k, 0); }
  }
  const canTouch = () => !api.isDemo() && !api.locked() && !frozen;

  // chạm
  items.forEach((el, k) => el.addEventListener('click', () => {
    if (dragged) { dragged = false; return; }
    if (!canTouch()) return;
    if (give) return giveTap(k);
    if (loc[k] === 'tray') { picked = picked === k ? null : k; items.forEach((x, i) => x.classList.toggle('picked', i === picked)); }
    else if (picked === null) put(k, 'tray'); // chạm đồ vật trên đĩa → về khay (đang cầm một quả thì chạm vào đĩa nào cũng là đặt vào đĩa đó)
  }));
  plates.forEach((pl, p) => pl.addEventListener('click', (e) => {
    if (give || picked === null || !canTouch()) return;
    const k = picked;
    picked = null;
    put(k, p);
  }));

  // kéo thả
  let drag = null, dragged = false;
  items.forEach((el, k) => el.addEventListener('pointerdown', (e) => {
    if (!canTouch()) return;
    if (give && !(loc[k] === 0 || given.has(k))) return;
    drag = { k, x: e.clientX, y: e.clientY, moved: false };
  }));
  const onMove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 8) return;
    drag.moved = true;
    const el = items[drag.k];
    el.classList.add('dragging');
    el.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const onUp = (e) => {
    if (!drag) return;
    const { k, moved } = drag;
    drag = null;
    if (!moved) return;
    dragged = true;
    setTimeout(() => { dragged = false; }, 50);
    const el = items[k];
    const under = document.elementFromPoint(e.clientX, e.clientY)?.closest('.o7-zone'); // trước khi trả đồ vật về chỗ cũ
    el.classList.remove('dragging');
    el.style.transform = '';
    const to = under ? (under.dataset.p === 'tray' ? 'tray' : Number(under.dataset.p)) : null;
    if (give) {
      if (to === 1 && loc[k] === 0) giveTap(k);
      else if (to === 0 && given.has(k)) giveTap(k);
    } else put(k, to === null ? 'tray' : to); // thả ra ngoài đĩa → về khay
  };
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);

  done.addEventListener('click', () => {
    if (api.isDemo() || done.disabled || frozen) return;
    const c = countsOf(loc, n);
    if (give && c[0] === c[1]) return askGiven();
    api.submit(c);
  });
  btns.forEach((b) => b.addEventListener('click', () => { if (!api.isDemo()) api.submit(Number(b.dataset.n)); }));

  /** b3: hai bạn bằng nhau → hỏi số viên đã cho. */
  async function askGiven() {
    frozen = true;
    done.hidden = true;
    choices.hidden = false;
    flashEl(choices, 'pop');
    await api.say('o7.gaveQ');
  }
  const showCounts = () => friends.forEach((f) => { const c = f.querySelector('.o7-count'); c.hidden = false; flashEl(c, 'pop'); });

  let wrongTimes = 0;
  /** Đĩa nhiều hơn nghiêng (SPEC G); Cú không chỉ đáp án. */
  function tiltMore(c) {
    const lo = Math.min(...c);
    plates.forEach((pl, p) => pl.classList.toggle('tilt', c[p] > lo));
  }
  /** Cú chia lần lượt "mỗi bạn một quả" (b1–b2). */
  async function deal() {
    picked = null;
    items.forEach((el, k) => { if (loc[k] !== 'tray') { loc = moveTo(loc, k, 'tray'); zone('tray').appendChild(el); } });
    sync();
    await api.say('o7.deal');
    for (let k = 0; k < items.length; k++) {
      if (api.gone()) return;
      put(k, k % n);
      await api.wait(260);
    }
    showCounts();
    await api.say(['o7.each', num(q.answer), `item.${q.item}`]);
  }
  /** b3: Cú chuyển từng viên từ Gấu sang Thỏ, đếm to, đến khi bằng nhau. */
  async function giveAll() {
    for (const k of [...given]) { given.delete(k); loc = moveTo(loc, k, 0); zone(0).appendChild(items[k]); items[k].classList.remove('given'); }
    sync();
    let moved = 0;
    while (countsOf(loc, 2)[0] > countsOf(loc, 2)[1]) {
      if (api.gone()) return;
      const k = loc.findIndex((x) => x === 0);
      given.add(k);
      put(k, 1);
      moved++;
      await api.say(num(moved), { gap: 0 });
      await api.wait(200);
    }
    await api.say('o7.equalNow');
  }
  /** b3, đang chọn số: Cú đếm các viên đã cho (có viền sáng). */
  async function countGiven() {
    const els = [...given].map((k) => items[k]);
    for (const [i, el] of els.entries()) {
      if (api.gone()) return;
      el.classList.add('lit');
      api.sound.click();
      await api.say(num(i + 1), { gap: 0 });
      await api.wait(150);
    }
  }

  sync();
  const view = {
    async hint(h) {
      if (give && frozen) {
        if (h === 2) await countGiven();
        else if (h === 3) { await countGiven(); btn(q.answer)?.classList.add('glow'); }
        else { btn(q.answer)?.classList.add('glow'); await api.say('round.look'); }
        return;
      }
      if (h === 2) { showCounts(); await api.say(give ? 'o7.giveRule' : 'o7.countPlates'); }
      else if (h === 3) {
        if (give) { await giveAll(); await askGiven(); } else { await deal(); done.classList.add('glow'); await api.say('o7.pressDone'); }
      } else { (give && frozen ? btn(q.answer) : done)?.classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      if (give) {
        await giveAll();
        frozen = true; done.hidden = true; choices.hidden = false;
        await api.wait(300);
        const b = btn(q.answer);
        b?.classList.add('glow');
        await api.wait(500);
        flashEl(b, 'press');
        api.submit(q.answer);
      } else {
        await deal();
        done.classList.add('glow');
        await api.wait(500);
        flashEl(done, 'press');
        api.submit(countsOf(loc, n));
      }
      await api.wait(900);
    },
    correct(a) {
      if (give) btn(a)?.classList.add('is-right');
      else { done.classList.add('is-right'); plates.forEach((p) => p.classList.add('ok')); }
    },
    shake(a) {
      if (Array.isArray(a)) {
        tiltMore(a);
        wrongTimes++;
        if (wrongTimes === 1) api.wait(60).then(() => api.say(give ? 'o7.notEqual' : 'o7.more')); // thay lời "thử lại"
      } else flashEl(btn(a), 'shake');
    },
    destroy() {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    },
  };
  // b3 câu đầu: màn mẫu — Cú tự chuyển từng viên rồi hỏi bé số viên đã cho.
  if (give && q.model) {
    view.intro = async () => {
      const a = ask(q);
      await api.say(a.ids);
      await api.say('o7.watch');
      await giveAll();
      await askGiven();
    };
  }
  return view;
}

// O6 Thứ mấy? (SPEC-timo G): hai phần tách riêng, không trộn trong một lượt.
// b1 THỨ TỰ: 5 bạn chạy về cờ đích bên phải; mũi tên to chỉ hướng đếm, bắt đầu từ bạn gần cờ nhất.
//    "Bạn thỏ về thứ mấy?" (chọn thẻ thứ nhất … thứ năm) hoặc "Bạn nào về thứ ba?" (chạm bạn đó) — mỗi lượt một dạng.
// b2 NGAY TRƯỚC / NGAY SAU: hàng chờ xe buýt, mũi tên chỉ hướng xe tới; "trước" là phía mũi tên.
// b3 THỜI GIAN: lịch tuần Thứ Hai → Chủ Nhật, ô "hôm nay" có mặt trời; hỏi hôm qua / ngày mai.
//    Lượt đầu tiên không hỏi qua cuối tuần (Chủ Nhật ↔ Thứ Hai); từ lượt 2 mới có.

import { makeRng, int, pick, sample, uniqueQuestions } from '../rng.js';
import { itemImg } from '../items.js';
import { t } from '../i18n.js';
import { flashEl } from './common.js';

/** Các bạn (ảnh nhìn ngang, quay mặt sang trái — lật lại cho chạy sang phải). */
export const FRIENDS = ['rabbit', 'cat', 'dog', 'pig', 'duck', 'chick', 'mouse', 'tiger'];
export const LEVELS = { 1: ['place', 'who'], 2: ['before', 'after'], 3: ['yesterday', 'tomorrow'] };
const N = 5;

function makeQuestion(r, lv, kind, wrap) {
  if (lv === 3) {
    // d = 0 (Thứ Hai) … 6 (Chủ Nhật)
    const d = wrap ? int(r, 0, 6) : kind === 'yesterday' ? int(r, 1, 6) : int(r, 0, 5);
    return { kind, today: d, answer: (d + (kind === 'yesterday' ? 6 : 1)) % 7 };
  }
  const line = sample(r, FRIENDS, N); // line[0] là bạn về nhất / đứng đầu hàng (gần cờ / gần xe nhất)
  if (kind === 'place') { const k = int(r, 0, N - 1); return { kind, line, target: line[k], answer: k + 1 }; }
  if (kind === 'who') { const k = int(r, 0, N - 1); return { kind, line, place: k + 1, answer: line[k] }; }
  const k = kind === 'before' ? int(r, 1, N - 1) : int(r, 0, N - 2);
  return { kind, line, target: line[k], answer: line[kind === 'before' ? k - 1 : k + 1] };
}

export function generate({ level, seed, count, rounds = 0 }) {
  const lv = LEVELS[level] ? level : 1;
  const rng = makeRng(seed);
  const wrap = lv === 3 && rounds >= 1;
  // b1: một lượt một dạng (thứ mấy / bạn nào). b2, b3: trước / sau, hôm qua / ngày mai đổi theo từng câu.
  const kinds = lv === 1 ? [pick(rng, LEVELS[1])] : LEVELS[lv];
  return uniqueQuestions(rng, count, (r) => ({ level: lv, ...makeQuestion(r, lv, pick(r, kinds), wrap) }),
    (q) => JSON.stringify([q.kind, q.target ?? q.place ?? q.today, lv === 3 ? '' : q.line.slice().sort()]));
}

export const check = (q, a) => (typeof q.answer === 'number' ? Number(a) === q.answer : a === q.answer);
export function ask(q) {
  if (q.kind === 'place') return { ids: [`o6.q.place.${q.target}`] };
  if (q.kind === 'who') return { ids: [`o6.q.who.${q.place}`] };
  if (q.kind === 'before' || q.kind === 'after') return { ids: [`o6.q.${q.kind}.${q.target}`] };
  return { ids: [`o6.today.${q.today}`, q.kind === 'yesterday' ? 'o6.yest' : 'o6.tmr'] };
}
export const missKey = (q) => q.kind;
/** Câu có qua cuối tuần không (Chủ Nhật ↔ Thứ Hai). */
export const wraps = (q) => (q.kind === 'yesterday' && q.today === 0) || (q.kind === 'tomorrow' && q.today === 6);

const friendBtn = (a, k) => `<button type="button" class="o6-friend" data-a="${a}" data-k="${k}" aria-label="${a}"><b class="o6-tag" hidden>${k + 1}</b>${itemImg(a)}</button>`;

export function render(root, q, api) {
  if (q.level === 3) return renderWeek(root, q, api);
  const race = q.level === 1;
  // hàng bạn: line[0] ở sát cờ / xe (bên phải) — vẽ bằng row-reverse
  root.innerHTML = `
    <div class="o6 ${race ? 'race' : 'queue'}">
      <div class="o6-scene">
        <div class="o6-arrow ${race ? 'to-left' : 'to-right'}" aria-hidden="true"><span>${race ? '' : t('o6.l.front')}</span></div>
        <div class="o6-lane">
          <span class="o6-goal">${itemImg(race ? 'flag' : 'bus')}</span>
          ${q.line.map((a, k) => friendBtn(a, k)).join('')}
        </div>
      </div>
      ${q.kind === 'place' ? `<div class="o6-ords">${Array.from({ length: N }, (_, k) => `<button type="button" class="o6-ord" data-n="${k + 1}"><b>${k + 1}</b><small>${t(`o6.l.ord.${k + 1}`)}</small></button>`).join('')}</div>` : ''}
    </div>`;
  const friends = [...root.querySelectorAll('.o6-friend')];
  const friend = (a) => friends.find((f) => f.dataset.a === a);
  const ords = [...root.querySelectorAll('.o6-ord')];
  const ord = (n) => ords.find((b) => Number(b.dataset.n) === Number(n));
  let reading = false;
  if (q.kind === 'place') {
    // Cú đọc thẻ khi chạm ("thứ ba"), rồi mới tính là chọn
    ords.forEach((b) => b.addEventListener('click', async () => {
      if (api.isDemo() || api.locked() || reading) return;
      reading = true;
      flashEl(b, 'press');
      await api.say(`o6.ord.${b.dataset.n}`, { gap: 0 });
      reading = false;
      api.submit(Number(b.dataset.n));
    }));
  } else friends.forEach((f) => f.addEventListener('click', () => { if (!api.isDemo() && !api.locked()) api.submit(f.dataset.a); }));
  const answerEl = () => (q.kind === 'place' ? ord(q.answer) : friend(q.answer));

  let run = 0;
  /** Cú đếm lần lượt theo mũi tên; bạn được đếm có số trên đầu (SPEC G). */
  async function countAlong() {
    const my = ++run;
    friends.forEach((f) => { f.classList.remove('lit'); f.querySelector('.o6-tag').hidden = true; });
    await api.say(race ? 'o6.arrowRace' : 'o6.arrowBus');
    for (const [k, f] of friends.entries()) {
      if (api.gone() || my !== run) return false;
      friends.forEach((x) => x.classList.toggle('lit', x === f));
      const tag = f.querySelector('.o6-tag');
      tag.hidden = false;
      flashEl(tag, 'pop');
      api.sound.click();
      await api.say(`o6.ord.${k + 1}`, { gap: 0 });
      await api.wait(150);
    }
    friends.forEach((x) => x.classList.remove('lit'));
    return my === run;
  }
  async function pointOut() {
    if (q.kind === 'before' || q.kind === 'after') {
      friend(q.target)?.classList.add('mark');
      await api.say(q.kind === 'before' ? 'o6.beforeRule' : 'o6.afterRule');
    } else if (q.kind === 'place') { friend(q.target)?.classList.add('mark'); await api.say(`o6.ord.${q.answer}`); }
    else { friend(q.answer)?.querySelector('.o6-tag')?.classList.add('big'); await api.say(`o6.ord.${q.place}`); }
  }

  return {
    async hint(n) {
      if (n === 2) await countAlong();
      else if (n === 3) { if (await countAlong()) await pointOut(); }
      else { answerEl()?.classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      await countAlong();
      await pointOut();
      const el = answerEl();
      el?.classList.add('glow');
      await api.wait(500);
      flashEl(el, 'press');
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) { (q.kind === 'place' ? ord(a) : friend(a))?.classList.add('is-right'); },
    shake(a) { flashEl(q.kind === 'place' ? ord(a) : friend(a), 'shake'); },
  };
}

function renderWeek(root, q, api) {
  root.innerHTML = `
    <div class="o6 week">
      <div class="o6-days">
        ${q.today > 0 ? `<span class="dir prev" style="--i:${q.today - 1}" hidden>${t('o6.l.yest')}</span>` : ''}
        ${q.today < 6 ? `<span class="dir next" style="--i:${q.today + 1}" hidden>${t('o6.l.tmr')}</span>` : ''}
        ${Array.from({ length: 7 }, (_, d) => `<button type="button" class="o6-day${d === q.today ? ' today' : ''}${d >= 5 ? ' weekend' : ''}" data-d="${d}" style="--i:${d}">
        ${d === q.today ? `<span class="o6-sun">${itemImg('sun')}</span>` : ''}
        <b>${t(`o6.l.day.${d}`)}</b></button>`).join('')}</div>
    </div>`;
  const days = [...root.querySelectorAll('.o6-day')];
  const day = (d) => days[Number(d)];
  let reading = false;
  days.forEach((b) => b.addEventListener('click', async () => {
    if (api.isDemo() || api.locked() || reading) return;
    reading = true;
    flashEl(b, 'press');
    await api.say(`o6.day.${b.dataset.d}`, { gap: 0 }); // Cú đọc tên ô khi chạm
    reading = false;
    api.submit(Number(b.dataset.d));
  }));

  const arrows = () => {
    root.querySelectorAll('.dir').forEach((x) => { x.hidden = false; });
    flashEl(day(q.today), 'pop');
  };
  const ruleLine = () => (wraps(q) ? (q.kind === 'yesterday' ? 'o6.wrapBack' : 'o6.wrapNext') : q.kind === 'yesterday' ? 'o6.yestIs' : 'o6.tmrIs');
  /** Cú đọc cả tuần, ô đang đọc sáng lên. */
  async function readWeek() {
    for (const [d, b] of days.entries()) {
      if (api.gone()) return;
      days.forEach((x) => x.classList.toggle('lit', x === b));
      api.sound.click();
      await api.say(`o6.day.${d}`, { gap: 0 });
      await api.wait(120);
    }
    days.forEach((x) => x.classList.remove('lit'));
  }

  return {
    async hint(n) {
      if (n === 2) { arrows(); await api.say(ruleLine()); }
      else if (n === 3) { arrows(); await readWeek(); await api.say(ruleLine()); }
      else { day(q.answer).classList.add('glow'); await api.say('round.look'); }
    },
    async demo() {
      arrows();
      await api.say(ruleLine());
      const b = day(q.answer);
      b.classList.add('glow');
      await api.wait(500);
      flashEl(b, 'press');
      await api.say(`o6.day.${q.answer}`, { gap: 0 });
      api.submit(q.answer);
      await api.wait(900);
    },
    correct(a) { day(a)?.classList.add('is-right'); },
    shake(a) { flashEl(day(a), 'shake'); },
  };
}


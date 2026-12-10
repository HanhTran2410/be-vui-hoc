// Dữ liệu hình cho O4 "Đếm hình ẩn" (SPEC-timo E) + thuật toán đếm.
// App vẽ CHỈ từ dữ liệu ở đây; đáp án do countFigures tính, không ghi tay.
// Hệ toạ độ 0–100 (SVG viewBox), y hướng xuống.

/** Hình ghép (bậc 2–3). ask: 'tri' (tam giác) | 'rect' (hình chữ nhật). */
export const FIGURES = {
  F1: { // tam giác + 1 đoạn từ đỉnh xuống giữa đáy
    ask: 'tri',
    points: { A: [50, 12], B: [10, 88], C: [90, 88], D: [50, 88] },
    segments: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['A', 'D']],
  },
  F2: { // tam giác + 2 đoạn từ đỉnh xuống đáy
    ask: 'tri',
    points: { A: [50, 12], B: [8, 88], C: [92, 88], D: [36, 88], E: [64, 88] },
    segments: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['A', 'D'], ['A', 'E']],
  },
  F3: { // hình chữ nhật chia đôi bằng 1 đoạn dọc
    ask: 'rect',
    points: { A: [10, 22], B: [90, 22], C: [90, 78], D: [10, 78], E: [50, 22], F: [50, 78] },
    segments: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['E', 'F']],
  },
  F4: { // hình chữ nhật chia 3 dải dọc
    ask: 'rect',
    points: { A: [8, 24], B: [92, 24], C: [92, 76], D: [8, 76], E: [36, 24], F: [36, 76], G: [64, 24], H: [64, 76] },
    segments: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['E', 'F'], ['G', 'H']],
  },
  F5: { // hình vuông + 1 đường chéo
    ask: 'tri',
    points: { A: [15, 15], B: [85, 15], C: [85, 85], D: [15, 85] },
    segments: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C']],
  },
  F6: { // hình vuông + 2 đường chéo (O là giao điểm)
    ask: 'tri',
    points: { A: [15, 15], B: [85, 15], C: [85, 85], D: [15, 85], O: [50, 50] },
    segments: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C'], ['B', 'D']],
  },
  F7: { // ngôi nhà: thân vuông + mái tam giác
    ask: 'tri',
    points: { E: [50, 8], A: [20, 45], B: [80, 45], C: [80, 92], D: [20, 92] },
    segments: [['E', 'A'], ['E', 'B'], ['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']],
  },
};

/** Hình dùng ở từng bậc (SPEC-timo E.3). F8 (cửa sổ 2×2) không dùng. */
export const FIGURE_LEVELS = { 2: ['F1', 'F3', 'F5', 'F7'], 3: ['F2', 'F4', 'F6'] };

/** Bậc 4 — đa giác 4–8 cạnh (đếm cạnh). Không tự cắt, không có 3 đỉnh liền nhau thẳng hàng. */
export const POLYGONS = {
  P4: [[15, 25], [85, 15], [80, 85], [25, 75]],
  P5: [[50, 8], [90, 40], [75, 90], [25, 90], [10, 40]],
  P6: [[10, 15], [50, 15], [50, 50], [90, 50], [90, 88], [10, 88]], // chữ L
  P7: [[8, 38], [55, 38], [55, 12], [92, 50], [55, 88], [55, 62], [8, 62]], // mũi tên
  P8: [[10, 10], [90, 10], [90, 35], [63, 35], [63, 90], [37, 90], [37, 35], [10, 35]], // chữ T
  P5b: [[20, 15], [80, 15], [92, 60], [50, 90], [8, 60]],
  P6b: [[30, 10], [70, 10], [92, 50], [70, 90], [30, 90], [8, 50]],
  P4b: [[30, 15], [90, 15], [70, 85], [10, 85]], // hình bình hành
};

/** Bậc 5 — khối lập phương xếp thành cột trên một hàng: mọi khối đều thấy. Số = chiều cao từng cột. */
export const CUBE_STACKS = [
  [1, 2], [2, 1], [3], [1, 1, 1], [2, 2], [1, 3], [3, 1], [1, 2, 1], [2, 1, 1],
  [3, 2], [2, 3], [1, 2, 2], [1, 1, 3], [2, 1, 2], [3, 3], [1, 2, 3], [3, 2, 1], [2, 2, 2], [1, 1, 2, 2],
];
export const cubeCount = (stack) => stack.reduce((a, b) => a + b, 0);

// ---------- hình học ----------
const EPS = 1e-6;
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const collinear = (a, b, c) => Math.abs(cross(a, b, c)) < EPS;
/** Tham số t của điểm p chiếu trên đoạn a→b (a=0, b=1). */
const param = (a, b, p) => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  return ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
};

/** Hai điểm "nối được": cả đoạn giữa chúng nằm trọn trên các đoạn đã vẽ (thẳng hàng). */
export function connected(fig, p, q) {
  const P = fig.points[p], Q = fig.points[q];
  const spans = [];
  for (const [u, v] of fig.segments) {
    const U = fig.points[u], V = fig.points[v];
    if (!collinear(P, Q, U) || !collinear(P, Q, V)) continue;
    const t1 = param(P, Q, U), t2 = param(P, Q, V);
    spans.push([Math.min(t1, t2), Math.max(t1, t2)]);
  }
  spans.sort((a, b) => a[0] - b[0]);
  let reach = 0;
  for (const [s, e] of spans) {
    if (s > reach + EPS) break;
    reach = Math.max(reach, e);
    if (reach >= 1 - EPS) return true;
  }
  return false;
}

const area = (pts) => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
function strictlyInside(poly, p) { // đa giác lồi (tam giác, chữ nhật)
  let sign = 0;
  for (let i = 0; i < poly.length; i++) {
    const c = cross(poly[i], poly[(i + 1) % poly.length], p);
    if (Math.abs(c) < EPS) return false;
    const s = Math.sign(c);
    if (sign && s !== sign) return false;
    sign = s;
  }
  return true;
}
/** Hình "nhỏ": không có đoạn nào đi qua bên trong. */
function isSmall(fig, poly) {
  const names = Object.keys(fig.points);
  for (const [u, v] of fig.segments) {
    const U = fig.points[u], V = fig.points[v];
    const ts = names.map((n) => fig.points[n]).filter((p) => collinear(U, V, p)).map((p) => param(U, V, p)).filter((t) => t > -EPS && t < 1 + EPS).sort((a, b) => a - b);
    for (let i = 0; i + 1 < ts.length; i++) {
      const t = (ts[i] + ts[i + 1]) / 2;
      if (strictlyInside(poly, [U[0] + t * (V[0] - U[0]), U[1] + t * (V[1] - U[1])])) return false;
    }
  }
  return !names.some((n) => strictlyInside(poly, fig.points[n]));
}

function combos(arr, k, start = 0, cur = [], out = []) {
  if (cur.length === k) { out.push([...cur]); return out; }
  for (let i = start; i < arr.length; i++) { cur.push(arr[i]); combos(arr, k, i + 1, cur, out); cur.pop(); }
  return out;
}

/**
 * Đếm mọi tam giác / hình chữ nhật (cạnh song song trục) trong hình.
 * Trả về danh sách hình, mỗi hình: { pts: tên đỉnh theo thứ tự vòng, area, small }, xếp nhỏ → to.
 */
export function countFigures(fig, kind = fig.ask) {
  const names = Object.keys(fig.points);
  const at = (n) => fig.points[n];
  const found = [];
  if (kind === 'tri') {
    for (const [a, b, c] of combos(names, 3)) {
      if (collinear(at(a), at(b), at(c))) continue;
      if (connected(fig, a, b) && connected(fig, b, c) && connected(fig, a, c)) found.push([a, b, c]);
    }
  } else {
    for (const pair of combos(names, 2)) { // 2 góc chéo nhau: a = trên trái, b = dưới phải
      const [a, b] = at(pair[0])[0] < at(pair[1])[0] ? pair : [pair[1], pair[0]];
      const [x1, y1] = at(a), [x2, y2] = at(b);
      if (Math.abs(x1 - x2) < EPS || !(y1 < y2 - EPS)) continue;
      const c = names.find((n) => Math.abs(at(n)[0] - x2) < EPS && Math.abs(at(n)[1] - y1) < EPS);
      const d = names.find((n) => Math.abs(at(n)[0] - x1) < EPS && Math.abs(at(n)[1] - y2) < EPS);
      if (!c || !d) continue;
      if (connected(fig, a, c) && connected(fig, c, b) && connected(fig, b, d) && connected(fig, d, a)) found.push([a, c, b, d]);
    }
  }
  return found
    .map((pts) => { const poly = pts.map(at); return { pts, area: area(poly), small: isSmall(fig, poly) }; })
    .sort((p, q) => p.area - q.area || p.pts.join().localeCompare(q.pts.join()));
}

/** Mọi giao điểm của các đoạn đã vẽ đều phải có tên trong points (để thuật toán thấy). Trả về các giao điểm thiếu. */
export function missingIntersections(fig) {
  const miss = [];
  const segs = fig.segments.map(([u, v]) => [fig.points[u], fig.points[v]]);
  for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) {
    const [p, p2] = segs[i], [q, q2] = segs[j];
    const r = [p2[0] - p[0], p2[1] - p[1]], s = [q2[0] - q[0], q2[1] - q[1]];
    const den = r[0] * s[1] - r[1] * s[0];
    if (Math.abs(den) < EPS) continue;
    const t = ((q[0] - p[0]) * s[1] - (q[1] - p[1]) * s[0]) / den;
    const u = ((q[0] - p[0]) * r[1] - (q[1] - p[1]) * r[0]) / den;
    if (t < -EPS || t > 1 + EPS || u < -EPS || u > 1 + EPS) continue;
    const X = [p[0] + t * r[0], p[1] + t * r[1]];
    if (!Object.values(fig.points).some((P) => Math.hypot(P[0] - X[0], P[1] - X[1]) < 1e-3)) miss.push(X);
  }
  return miss;
}

// ---------- vẽ (chỉ từ dữ liệu) ----------
const pt = (p) => `${p[0]},${p[1]}`;
/** SVG của hình ghép. hi: danh sách hình (từ countFigures) để tô; mỗi hình một màu. */
export function figureSvg(fig, { hi = [], flip = false, stroke = '#3a3a5a' } = {}) {
  const P = (n) => { const [x, y] = fig.points[n]; return [flip ? 100 - x : x, y]; };
  const fills = hi.map((f, i) => `<polygon class="fig-hi" data-i="${i}" points="${f.pts.map((n) => pt(P(n))).join(' ')}" fill="${HI_COLORS[i % HI_COLORS.length]}" fill-opacity=".45" stroke="${HI_COLORS[i % HI_COLORS.length]}" stroke-width="5" stroke-linejoin="round"/>`).join('');
  const lines = fig.segments.map(([u, v]) => `<line x1="${P(u)[0]}" y1="${P(u)[1]}" x2="${P(v)[0]}" y2="${P(v)[1]}"/>`).join('');
  return `<svg class="figure" viewBox="-4 -4 108 108" aria-hidden="true">${fills}<g stroke="${stroke}" stroke-width="3.5" stroke-linecap="round">${lines}</g></svg>`;
}
export const HI_COLORS = ['#ff6b6b', '#4dabf7', '#51cf66', '#fcc419', '#cc5de8', '#ff922b', '#20c997', '#f06595'];

/** SVG đa giác; colorEdges: mỗi cạnh một màu (gợi ý), numbers: ghi số vào cạnh. */
export function polygonSvg(poly, { colorEdges = false, numbers = false } = {}) {
  const edges = poly.map((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const col = colorEdges ? HI_COLORS[i % HI_COLORS.length] : '#3a3a5a';
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    const num = numbers ? `<text x="${mx}" y="${my}" class="edge-n" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="700" fill="#fff" stroke="${col}" stroke-width="7" paint-order="stroke">${i + 1}</text>` : '';
    return `<line class="edge" data-i="${i}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${col}"/>${num}`;
  }).join('');
  return `<svg class="figure poly" viewBox="-4 -4 108 108" aria-hidden="true"><polygon points="${poly.map(pt).join(' ')}" fill="#e7f5ff"/><g stroke-width="4" stroke-linecap="round">${edges}</g></svg>`;
}

/** SVG khối lập phương xếp cột (nhìn chéo). numbers: ghi số vào từng khối. */
export function cubesSvg(stack, { numbers = false } = {}) {
  const s = 22, d = 9; // cạnh khối, độ lệch chiều sâu
  const maxH = Math.max(...stack);
  const W = stack.length * s + d, H = maxH * s + d;
  let k = 0, out = '';
  stack.forEach((h, col) => {
    for (let r = 0; r < h; r++) {
      const x = col * s, y = H - (r + 1) * s;
      k++;
      out += `<g class="cube" data-i="${k - 1}">`
        + `<polygon points="${x},${y} ${x + d},${y - d} ${x + s + d},${y - d} ${x + s},${y}" fill="#ffe8a3" stroke="#8a6d1f" stroke-width="1.2" stroke-linejoin="round"/>`
        + `<polygon points="${x + s},${y} ${x + s + d},${y - d} ${x + s + d},${y + s - d} ${x + s},${y + s}" fill="#e0b44c" stroke="#8a6d1f" stroke-width="1.2" stroke-linejoin="round"/>`
        + `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#ffd35c" stroke="#8a6d1f" stroke-width="1.2"/>`
        + (numbers ? `<text x="${x + s / 2}" y="${y + s / 2}" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="700" fill="#5a3d00">${k}</text>` : '')
        + '</g>';
    }
  });
  return `<svg class="figure cubes" viewBox="-2 -2 ${W + 4} ${H + 4}" aria-hidden="true">${out}</svg>`;
}

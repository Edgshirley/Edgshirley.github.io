import { MOVES } from './maths.js?v=12251142';
// Small looping pixel pictures for the project cards. Illustrations only, except the price moves, which are the real data.
const P = { night: '#0d2226', deep: '#14332f', moss: '#1c4738', leaf: '#2a5e3f', green: '#417a43', lime: '#9aba50', pale: '#cbd766', wheat: '#e4b848', cream: '#fbe79a', white: '#f4faf5', red: '#c8503a', dark: '#8c2f2f', orange: '#ee8a55', sky: '#4289c3', navy: '#1b4d89', ice: '#9ac6d4', bark: '#4a2f26' };
const h = (x, y = 0) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
const n1 = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h(i) * (1 - u) + h(i + 1) * u; };
// the market pictures: order book depth, candlesticks and an order book heatmap, all following the same made up price
const M = { bg: '#0f1c36', grid: '#1b2c50', bid: '#3f74c4', bid2: '#1f3d72', pale: '#8cc4f4', ask: '#e08a4e', ask2: '#6e3c34', gold: '#ffd76a', white: '#ffffff' };
const market2 = document.createElement('canvas'), walk = (i, H) => H * (.48 + .15 * Math.sin(i * .07) + .087 * Math.sin(i * .19 + 1) + .043 * Math.sin(i * .47));
const board = (W, H, r) => { r(M.bg, 0, 0, W, H); for (let y = 9; y < H; y += 12) for (let x = 2; x < W; x += 4) r(M.grid, x, y, 1, 1); };
const VIEWS = [
  (W, H, t, r) => { board(W, H, r); const m = (W >> 1) + Math.round((5 * Math.sin(t * .7) + 3 * Math.sin(t * 1.9)) * Math.min(1, W / 88)); for (let x = 0; x < W; x += 2) { const L = x < m, k = Math.floor(Math.abs(x - m) / 6), y = Math.round(Math.max(2, Math.min(40, 3 + k * 4.4 * Math.max(1, 66 / W) + 3 * Math.sin(t * 1.6 + k * 2.1 + (L ? 0 : 9)) + h(k + (L ? 0 : 50)) * 4)) * H / 46); r(L ? M.bid2 : M.ask2, x, H - y, 2, y); r(L ? M.bid : M.ask, x, H - y, 2, 2); } for (let y = 4; y < H; y += 4) r(M.gold, m, y, 1, 2); r(M.gold, m - 1, H - 6 - (t * 2 % 1) * H * .65, 3, 3); },
  (W, H, t, r) => { board(W, H, r); const q = t * 7, i0 = Math.floor(q / 6), f = q % 6, v = H / 46, C = i => walk(i * 4, H) + (h(i) - .5) * 7 * v; for (let k = 0; k < W / 6 + 2; k++) { const i = k + i0, x = Math.round(k * 6 - f) - 2, a = C(i), b = C(i + 1), up = b < a, y = Math.round(Math.min(a, b)), d = Math.max(2, Math.round(Math.abs(a - b))); r(up ? M.bid : M.ask2, x + 1, y - (2 + h(i + 9) * 4) * v, 1, d + (5 + h(i + 4) * 5) * v); r(up ? M.pale : M.ask, x, y, 4, d); } for (let x = 0; x < W; x++) { const p = (x + f) / 6 + i0; let a = 0; for (let k = -3; k < 4; k++) a += walk((p + k) * 4, H); r(M.gold, x, a / 7 + 1, 1, 1); } },
  (W, H, t, r) => { r(M.bg, 0, 0, W, H); const i0 = Math.floor(t * 9), v = 46 / H; for (let x = 0; x < W; x += 2) { const w = ((x + i0) >> 1) * 2, m = walk(w, H); for (let y = 0; y < H; y += 2) { const d = Math.abs(y - m) * v; if (d < 3) continue; const n = h(Math.floor(y / 4) * 17 + Math.floor(w / 22)) * 1.05 - Math.abs(d - 13) / 30 - .12; if (n > .36) r(y < m ? (n > .62 ? M.ask : M.ask2) : n > .62 ? M.bid : M.bid2, x, y, 2, 2); } } for (let x = 0; x < W; x++) r(M.white, x, walk(((x + i0) >> 1) * 2, H), 1, 2); for (let j = Math.floor(i0 / 19); j < i0 / 19 + W / 19 + 1; j++) r(M.gold, j * 19 - i0, walk(j * 19, H) - 1, 3, 3); },
];
// ace, king, queen, jack, ten, each in a different suit from the one before
const RANK = [['.#.', '#.#', '###', '#.#', '#.#'], ['#.#', '#.#', '##.', '#.#', '#.#'], ['###', '#.#', '#.#', '###', '..#'], ['..#', '..#', '..#', '#.#', '###'], ['###', '.#.', '.#.', '.#.', '.#.']];
const PIP = [['...#...', '..###..', '.#####.', '#######', '#######', '##.#.##', '...#...', '..###..'], ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...'], ['..###..', '..###..', '..###..', '#######', '#######', '##.#.##', '...#...', '..###..'], ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...']];
const art = {
  battle(g, W, H, t, r) {
    const S = 8; for (let y = 0; y < H / S; y++) for (let x = 0; x < W / S; x++) { const v = h(x, y); r(v > .86 ? P.leaf : (x + y) % 2 ? P.deep : P.moss, x * S, y * S, S, S); if (v > .93) { r(P.green, x * S + 1, y * S + 1, 6, 6); r(P.lime, x * S + 2, y * S + 1, 3, 2); } }
    const unit = (x, y, a, b) => { x |= 0; y |= 0; r(P.night, x, y + 6, 7, 1); r(a, x + 1, y, 5, 6); r(b, x + 2, y + 1, 3, 2); r(P.night, x + 2, y + 4, 1, 1); r(P.night, x + 4, y + 4, 1, 1); };
    for (let i = 0; i < 9; i++) for (const side of [0, 1]) { const lane = 6 + i * (H - 14) / 9, k = (t * .07 + h(i, side)) % 1, reach = W * (.30 + .16 * h(i, 5 + side)), a = side ? W - 10 - reach * Math.min(1, k * 1.5) : 3 + reach * Math.min(1, k * 1.5); unit(a, lane + Math.sin(k * 20 + i) * 1.5, side ? P.red : P.sky, side ? P.orange : P.ice); if (k > .66 && Math.floor(t * 6 + i) % 3 === 0) { const s = ((k * 40) % 1) * W * .2; r(side ? P.cream : P.white, side ? a - 4 - s : a + 10 + s, lane + 3, 3, 1); } }
    for (const [x, c, d] of [[2, P.sky, P.navy], [W - 12, P.red, P.dark]]) { r(d, x, H / 2 - 8, 10, 16); r(c, x + 1, H / 2 - 7, 8, 6); r(P.cream, x + 4, H / 2 + 2, 2, 3); }
  },
  market(g, W, H, t, r) {                                    // three views of a market taking turns, with a pixel dissolve between them
    const every = 3, u = Math.max(0, t - 4) / every, k = Math.floor(u), f = (u - k) * every - (every - .5);
    VIEWS[k % 3](W, H, t, r); if (f <= 0) return;
    const o = market2.getContext('2d'); if (market2.width !== W || market2.height !== H) { market2.width = W; market2.height = H; }
    VIEWS[(k + 1) % 3](W, H, t, (c, x, y, w, d) => { o.fillStyle = c; o.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(d)); });
    g.save(); g.beginPath(); for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (h(x + 3, y + 7) < f * 2) g.rect(x, y, 2, 2); g.clip(); g.drawImage(market2, 0, 0); g.restore();
  },
  tails(g, W, H, t, r) {                                     // the real thing: osmium's moves on a log scale, orange where they beat the normal by ten to one, with the normal in yellow
    r(P.navy, 0, 0, W, H); const D = MOVES.osmium, M = W < 100 ? Math.min(21, (W - 1) >> 1) : 22, bw = Math.floor(W / (2 * M + 1)), x0 = Math.round((W - bw * (2 * M + 1)) / 2), up = p => Math.max(0, 1 + Math.log10(p) / 5.2) * (H - 8), k = Math.min(1, (t % 12) * .5);
    D.k.forEach((m, i) => { if (Math.abs(m) > M) return; const q = Math.exp(-(m * m) / (2 * 14.888)) / 9.672, a = Math.round(up(D.p[i]) * Math.min(1, Math.max(0, k * 2.2 - Math.abs(m) / 20))); r(D.p[i] > q * 10 ? P.orange : P.ice, x0 + (m + M) * bw, H - 4 - a, Math.max(1, bw - 1), a); const n = up(q); if (n > 0) r(P.cream, x0 + (m + M) * bw, H - 4 - n, Math.max(1, bw - 1), 1); }); r(P.white, 0, H - 4, W, 1);
  },
  cards(g, W, H, t, r) {
    r(P.moss, 0, 0, W, H); for (let y = 0; y < H; y += 2) for (let x = (y / 2) % 2 * 2; x < W; x += 4) r(P.leaf, x, y, 1, 1);
    const n = Math.max(1, Math.min(5, Math.floor((W - 6) / 21))), cw = 17, gap = 4, x0 = Math.round((W - n * cw - (n - 1) * gap) / 2), y0 = Math.round(H / 2 - 12), cyc = t % 9;
    for (let i = 0; i < n; i++) { const k = Math.max(0, Math.min(1, (cyc - .5 - i * .7) * 2.4, (9 - cyc) * 2.4)), w = Math.max(1, Math.round(cw * Math.abs(Math.cos(k * Math.PI)))), x = x0 + i * (cw + gap) + ((cw - w) >> 1), y = y0 - Math.round(Math.sin(k * Math.PI) * 4); r(P.night, x + 1, y + 1, w, 25); r(k > .5 ? P.white : P.navy, x, y, w, 25);
      if (k < .5) { if (w > 8) for (let b = 2; b < 23; b += 3) for (let a = 2; a < w - 2; a += 3) r(P.sky, x + a, y + b, 1, 1); } else if (w > 12) { const c = i % 2 ? P.red : P.night, dot = (rows, a, b) => rows.forEach((l, v) => { for (let u = 0; u < l.length; u++) if (l[u] === '#') r(c, a + u, b + v, 1, 1); }); dot(PIP[i % 4], x + 5, y + 10); dot(RANK[i], x + 2, y + 2); dot(RANK[i], x + 12, y + 18); } }
    if (W > 150) for (const [x, c, d, m] of [[8, P.red, P.dark, 5], [22, P.wheat, P.orange, 3], [W - 22, P.sky, P.navy, 6]]) for (let i = 0; i < m; i++) { r(d, x, H - 8 - i * 3, 12, 3); r(c, x, H - 9 - i * 3, 12, 2); r(P.white, x + 5, H - 9 - i * 3, 2, 1); }
  },
  book(g, W, H, t, r) {                                      // each bid is tighter than the last, until one closes the spread and makes the market
    board(W, H, r); const rows = Math.max(3, Math.floor((H - 3) / 7)), c = t % 7, k = Math.min(rows - 1, Math.floor(c / (2.4 / rows))), mid = W >> 1, wide = mid - 8, tight = 5, half = i => Math.round(wide + (tight - wide) * i / (rows - 1)), top = (H - rows * 7 + 2) >> 1;
    for (let i = 0; i <= k; i++) { const q = half(i), y = top + i * 7, on = i === k; r(on ? '#4a5f86' : M.grid, mid - q, y + 2, q * 2, 1); r(on ? M.bid : M.bid2, mid - q - 6, y, 5, 5); r(on ? M.pale : M.bid, mid - q - 1, y, 1, 5); r(on ? M.ask : M.ask2, mid + q + 1, y, 5, 5); r(on ? '#f6b27a' : M.ask, mid + q, y, 1, 5); }
    if (c < 2.7) return; const y = top + k * 7; r(M.gold, mid - tight, y, tight * 2, 5); const s = Math.sin(t * 8); for (let i = 0; i < 8; i++) { const v = i * Math.PI / 4 + .39; r(M.white, mid + Math.cos(v) * (17 + s * 2), y + 2 + Math.sin(v) * (6 + s), 1, 1); }
  },
  forecast(g, W, H, t, r) {
    r(P.night, 0, 0, W, H); for (let y = 10; y < H; y += 14) for (let x = 0; x < W; x += 4) r(P.deep, x, y, 1, 1);
    const f = x => H * .58 - (n1(x * .05 + 2) - .5) * H * .5 - (n1(x * .19) - .5) * 7 - Math.exp(-((((x / W) - .34) / .09) ** 2)) * H * .22, cut = Math.round(W * (.42 + .36 * (((t * .06) % 1))));
    for (let x = 0; x < W; x++) { const y = Math.round(f(x)); if (x < cut) { r(P.moss, x, y + 2, 1, H); r(P.lime, x, y, 1, 2); } else { const s = Math.sqrt(x - cut) * 1.9; for (let k = -s; k <= s; k++) if ((x + Math.round(y + k)) % 2 === 0) r(P.navy, x, y + k, 1, 1); if (x % 5 < 3) r(P.wheat, x, y * .4 + f(cut) * .6, 1, 2); } }
    for (let y = 0; y < H; y += 4) r(P.ice, cut, y, 1, 2);
  },
};
export function drawArt(c, t) {
  const s = 2, W = Math.ceil(c.clientWidth / s), H = Math.ceil(c.clientHeight / s); if (!W) return; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const g = c.getContext('2d'); art[c.dataset.art](g, W, H, t, (col, x, y, w, k) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(k)); });
}

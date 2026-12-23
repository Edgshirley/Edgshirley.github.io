import { MOVES } from './maths.js';
// Small looping pixel pictures for the project cards. Illustrations only, except the price moves, which are the real data.
const P = { night: '#0d2226', deep: '#14332f', moss: '#1c4738', leaf: '#2a5e3f', green: '#417a43', lime: '#9aba50', pale: '#cbd766', wheat: '#e4b848', cream: '#fbe79a', white: '#f4faf5', red: '#c8503a', dark: '#8c2f2f', orange: '#ee8a55', sky: '#4289c3', navy: '#1b4d89', ice: '#9ac6d4', bark: '#4a2f26' };
const h = (x, y = 0) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
const n1 = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h(i) * (1 - u) + h(i + 1) * u; };
const art = {
  battle(g, W, H, t, r) {
    const S = 8; for (let y = 0; y < H / S; y++) for (let x = 0; x < W / S; x++) { const v = h(x, y); r(v > .86 ? P.leaf : (x + y) % 2 ? P.deep : P.moss, x * S, y * S, S, S); if (v > .93) { r(P.green, x * S + 1, y * S + 1, 6, 6); r(P.lime, x * S + 2, y * S + 1, 3, 2); } }
    const unit = (x, y, a, b) => { x |= 0; y |= 0; r(P.night, x, y + 6, 7, 1); r(a, x + 1, y, 5, 6); r(b, x + 2, y + 1, 3, 2); r(P.night, x + 2, y + 4, 1, 1); r(P.night, x + 4, y + 4, 1, 1); };
    for (let i = 0; i < 9; i++) for (const side of [0, 1]) { const lane = 6 + i * (H - 14) / 9, k = (t * .07 + h(i, side)) % 1, reach = W * (.30 + .16 * h(i, 5 + side)), a = side ? W - 10 - reach * Math.min(1, k * 1.5) : 3 + reach * Math.min(1, k * 1.5); unit(a, lane + Math.sin(k * 20 + i) * 1.5, side ? P.red : P.sky, side ? P.orange : P.ice); if (k > .66 && Math.floor(t * 6 + i) % 3 === 0) { const s = ((k * 40) % 1) * W * .2; r(side ? P.cream : P.white, side ? a - 4 - s : a + 10 + s, lane + 3, 3, 1); } }
    for (const [x, c, d] of [[2, P.sky, P.navy], [W - 12, P.red, P.dark]]) { r(d, x, H / 2 - 8, 10, 16); r(c, x + 1, H / 2 - 7, 8, 6); r(P.cream, x + 4, H / 2 + 2, 2, 3); }
  },
  market(g, W, H, t, r) {
    r(P.night, 0, 0, W, H); for (let y = 8; y < H; y += 12) for (let x = 0; x < W; x += 4) r(P.deep, x, y, 1, 1);
    const f = x => H * .5 + (n1((x + t * 9) * .035) - .5) * H * .34 + (n1((x + t * 9) * .15) - .5) * 5;
    for (let x = 0; x < W; x++) { const y = Math.round(f(x)); r(P.moss, x, y - 7, 1, 14); r(P.lime, x, y, 1, 2); if ((x + Math.floor(t * 9)) % 9 === 0) { r(P.leaf, x, y - 9, 2, 1); r(P.leaf, x, y + 9, 2, 1); } }
    const o = Math.floor(t * 9) % 58; for (let k = -1; k < W / 58 + 1; k++) { const x = k * 58 - o + 40, a = f(x) - H * .32, b = f(x + 7) + H * .32, on = Math.floor(t * 3 + k) % 4; r(P.wheat, x - 2, a - 2, 5, 5); r(P.cream, x - 1, a - 1, 2, 2); r(P.orange, x + 5, b - 2, 5, 5); r(P.cream, x + 6, b - 1, 2, 2); if (on) for (let y = a + 5; y < b - 4; y += 4) r(P.bark, x + 2, y, 1, 2); }
  },
  tails(g, W, H, t, r) {                                     // the real thing: osmium's moves on a log scale, orange where they beat the normal by ten to one, with the normal in yellow
    r(P.navy, 0, 0, W, H); const D = MOVES.osmium, M = W < 100 ? Math.min(21, (W - 1) >> 1) : 22, bw = Math.floor(W / (2 * M + 1)), x0 = Math.round((W - bw * (2 * M + 1)) / 2), up = p => Math.max(0, 1 + Math.log10(p) / 5.2) * (H - 8), k = Math.min(1, (t % 12) * .5);
    D.k.forEach((m, i) => { if (Math.abs(m) > M) return; const q = Math.exp(-(m * m) / (2 * 14.888)) / 9.672, a = Math.round(up(D.p[i]) * Math.min(1, Math.max(0, k * 2.2 - Math.abs(m) / 20))); r(D.p[i] > q * 10 ? P.orange : P.ice, x0 + (m + M) * bw, H - 4 - a, Math.max(1, bw - 1), a); const n = up(q); if (n > 0) r(P.cream, x0 + (m + M) * bw, H - 4 - n, Math.max(1, bw - 1), 1); }); r(P.white, 0, H - 4, W, 1);
  },
  cards(g, W, H, t, r) {
    r(P.moss, 0, 0, W, H); for (let y = 0; y < H; y += 2) for (let x = (y / 2) % 2 * 2; x < W; x += 4) r(P.leaf, x, y, 1, 1);
    const n = Math.max(1, Math.min(5, Math.floor((W - 6) / 21))), cw = 17, gap = 4, x0 = Math.round((W - n * cw - (n - 1) * gap) / 2), y0 = Math.round(H / 2 - 12), cyc = t % 9;
    for (let i = 0; i < n; i++) { const k = Math.max(0, Math.min(1, (cyc - i * .7) * 2.4)) * (cyc > 8.4 ? 0 : 1), flip = Math.abs(Math.cos(k * Math.PI)), w = Math.max(1, Math.round(cw * flip)), x = x0 + i * (cw + gap) + ((cw - w) >> 1), y = y0 - Math.round(Math.sin(k * Math.PI) * 4); r(P.night, x + 1, y + 1, w, 25); r(k > .5 ? P.white : P.navy, x, y, w, 25);
      if (k < .5) { if (w > 8) for (let b = 2; b < 23; b += 3) for (let a = 2; a < w - 2; a += 3) r(P.sky, x + a, y + b, 1, 1); } else if (w > 12) { const red = i % 2, c = red ? P.red : P.night, m = x + 8, q = y + 12; r(c, x + 2, y + 2, 3, 4); if (red) { r(c, m - 3, q - 3, 3, 3); r(c, m + 1, q - 3, 3, 3); r(c, m - 3, q - 1, 7, 2); r(c, m - 2, q + 1, 5, 1); r(c, m - 1, q + 2, 3, 1); r(c, m, q + 3, 1, 1); } else { r(c, m, q - 4, 1, 1); r(c, m - 1, q - 3, 3, 1); r(c, m - 2, q - 2, 5, 1); r(c, m - 3, q - 1, 7, 3); r(c, m, q + 1, 1, 3); r(c, m - 1, q + 4, 3, 1); } r(c, x + 12, y + 19, 3, 4); } }
    if (W > 150) for (const [x, c, d, m] of [[8, P.red, P.dark, 5], [22, P.wheat, P.orange, 3], [W - 22, P.sky, P.navy, 6]]) for (let i = 0; i < m; i++) { r(d, x, H - 8 - i * 3, 12, 3); r(c, x, H - 9 - i * 3, 12, 2); r(P.white, x + 5, H - 9 - i * 3, 2, 1); }
  },
  book(g, W, H, t, r) {
    r(P.night, 0, 0, W, H); const rows = Math.floor(H / 7), mid = W >> 1;
    for (let i = 0; i < rows; i++) { const y = 3 + i * 7, d = i / rows, a = (n1(i * 3.1 + t * .5) * .55 + d * .45) * mid * .84, b = (n1(i * 2.7 + 40 + t * .45) * .55 + d * .45) * mid * .84; r(P.leaf, mid - 4 - a, y, a, 5); r(P.green, mid - 4 - a * .55, y, a * .55, 5); r(P.lime, mid - 6, y, 2, 5); r(P.dark, mid + 4, y, b, 5); r(P.red, mid + 4, y, b * .55, 5); r(P.orange, mid + 4, y, 2, 5); }
    const k = Math.floor(t * 1.4) % rows, q = (t * 1.4) % 1; if (q < .5) { r(P.cream, mid - 3, 3 + k * 7, 6, 5); r(P.white, mid - 1, 4 + k * 7, 2, 3); }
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

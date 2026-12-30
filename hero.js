// The opening screen: a few lines of code type out in the sky, then run one at a time while a ring of candlesticks is drawn around the peak.
// Everything is drawn in the photo's own pixels (2400 x 1500), so it stays fixed to the mountain at any size.
import { SKY } from './sky.js?v=11';
import { MOVES } from './data.js?v=11';
const { sin, cos, abs, max, min, floor, PI } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), ease = x => x * x * (3 - 2 * x);
const rnd = i => { const s = sin(i * 127.1 + 11.7) * 43758.5; return s - floor(s); }, CX = 1136, CY = 985, R = 830, INK = '#17191a', RUST = '#a8432a', PALE = '#ffffff', MONO = 'ui-monospace,Menlo,Consolas,monospace';
const outline = x => { const u = clamp(x / 8, 0, SKY.length - 1.001), i = floor(u); return SKY[i] + (SKY[i + 1] - SKY[i]) * (u - i); };
const behind = (g, f) => { g.save(); g.beginPath(); g.moveTo(-9999, -9999); g.lineTo(-9999, SKY[0]); SKY.forEach((y, i) => g.lineTo(i * 8, y + 2)); g.lineTo(9999, SKY[SKY.length - 1]); g.lineTo(9999, -9999); g.clip(); f(); g.restore(); };
const seg = (g, x, y, a, b) => { g.beginPath(); g.moveTo(x, y); g.lineTo(a, b); g.stroke(); };

// The same thing in both languages: draw moves from the measured table, add them up, and cut the price into 96 candles of 20 moves each
const CODE = [['# Python', "df['move'] = df.groupby(['product', 'day'])['mid'].diff()", "table = clean['move_ht'].value_counts(normalize=True)", '', 'moves = rng.choice(table.index, size=96 * 20, p=table)', 'price = pd.Series(moves.cumsum() / 2)', 'candles = price.groupby(price.index // 20).ohlc()'],
  ['// C++', 'for (auto& c : candles) {', '    c.open = c.high = c.low = price;', '    for (int i = 0; i < 20; ++i) {', '        price += k[draw(rng)] / 2.0;', '        c.high = std::max(c.high, price);', '        c.low = std::min(c.low, price);', '    }', '    c.close = price;', '}']];
const N = 96, TABLE = (() => { const D = MOVES.osmium, all = D.p.reduce((a, b) => a + b); let c = 0; return D.k.map((k, i) => [c += D.p[i] / all, k]); })(), move = i => { const u = rnd(i); return (TABLE.find(c => c[0] >= u) || TABLE[TABLE.length - 1])[1]; };
const made = {}; // for the ring to close, the price is tilted to end where it began, then fitted to the height available
function candles(seed) { if (made[seed]) return made[seed]; let p = 0; const C = []; for (let i = 0; i < N; i++) { const o = p; let h = p, l = p; for (let j = 0; j < 20; j++) { p += move(seed * 5000 + i * 20 + j + 1) / 2; h = max(h, p); l = min(l, p); } C.push([o, h, l, p]); } C.forEach((c, i) => { const a = p * i / N, b = p * (i + 1) / N; c[0] -= a; c[1] -= (a + b) / 2; c[2] -= (a + b) / 2; c[3] -= b; c[1] = max(c[0], c[1], c[3]); c[2] = min(c[0], c[2], c[3]); }); const lo = min(...C.map(c => c[2])), hi = max(...C.map(c => c[1])); return made[seed] = C.map(c => c.map(v => (v - lo) / (hi - lo))); }
const at = (a, r, z = 0) => { const s = sin(a), d = 1 + s * .3; return [CX + cos(a) * r * (1 + s * .1), CY + s * r * .2 * (1 + s * .25) - z * d, d]; }, angle = (i, t) => (i / N * 2 * PI + t * .05) % (2 * PI);

let layer;
function ring(g, C, t, tall, grown) { // grown(i): how far candle i has formed, 0 to 1
  const whole = grown(-1); const part = front => {
    for (const [r, w, a] of [[R, 2, .7], [R * 1.1, 1.5, .45]]) { g.strokeStyle = INK; g.globalAlpha = a * whole; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 90; i++) { const [x, y] = at((front ? 0 : PI) + i / 90 * PI, r); g[i ? 'lineTo' : 'moveTo'](x, y); } g.stroke(); }
    C.forEach((c, i) => { const a = angle(i, t), s = sin(a), on = grown(i); if ((s >= 0) !== front || on <= 0) return; const z = v => 34 + v * tall, up = c[3] >= c[0], col = up ? INK : RUST, d = 1 + s * .3, w = 21 * d * (.35 + .65 * abs(s)), [x, hi] = at(a, R, z(c[1])), [, lo] = at(a, R, z(c[2])), [, b1] = at(a, R, z(max(c[0], c[3]))), [, b0] = at(a, R, z(min(c[0], c[3]))), body = max(4, b0 - b1); g.globalAlpha = on * (front ? 1 : .8);
      if (front) { g.strokeStyle = g.fillStyle = PALE; g.lineWidth = 6.5; seg(g, x, hi - 1, x, lo + 1); g.fillRect(x - w / 2 - 2, b1 - 2, w + 4, body + 4); }
      g.strokeStyle = g.fillStyle = col; g.lineWidth = 2.6 * d; seg(g, x, hi, x, lo); g.fillRect(x - w / 2, b1, w, body); if (i % 8 === 0) { g.globalAlpha *= .6; g.strokeStyle = INK; g.lineWidth = 2; seg(g, ...at(a, R * 1.1).slice(0, 2), ...at(a, R * 1.15).slice(0, 2)); } }); };
  behind(g, () => part(false)); part(true); g.globalAlpha = 1;
}
// The code runs line by line where it stands, and the ring is drawn round as it goes. f runs from 0 to 1.
const RUN = {
  time: 1.8,
  grown: (f, i) => i < 0 ? ease(clamp((f - .62) * 3)) : ease(clamp((f - .05 - .85 * ((i + N / 2 - 20) % N) / N) / .08)),
  code(g, { L, f, x, y, gap, cw, size }) { const live = L.map((l, j) => j).filter(j => j && L[j].trim().length > 1), now = live[min(live.length - 1, floor(clamp(f / .66) * live.length))], out = 1 - clamp((f - .68) / .09); L.forEach((l, j) => { const on = j === now && f < .67; if (on) { g.globalAlpha = out; g.fillStyle = INK; g.fillRect(x - size * .5, y + j * gap - size * .26, l.length * cw + size, gap); } g.globalAlpha = out * (on ? 1 : j && j < now || f >= .67 ? .92 : .5); g.fillStyle = on ? PALE : INK; g.fillText(l, x, y + j * gap); }); g.globalAlpha = 1; },
};
const TYPE = 85, HOLD = .35, STAY = 17, OUT = 1.3;
export function drawHero(c, img, words, t, still) {
  const w = c.offsetWidth, h = c.offsetHeight, d = min(2, devicePixelRatio); if (!w || !h) return; if (c.width !== floor(w * d) || c.height !== floor(h * d)) { c.width = floor(w * d); c.height = floor(h * d); }
  const S = max(w / 2400, h / 1500), x0 = (w - 2400 * S) * parseFloat(getComputedStyle(img).objectPosition) / 100, y0 = h - 1500 * S, place = g => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(S * d, 0, 0, S * d, x0 * d, y0 * d); }, g = c.getContext('2d'); place(g);
  const left = words.getBoundingClientRect(), box = c.getBoundingClientRect(), under = (left.bottom - box.top - y0) / S, tall = clamp(CY - 125 - 34 - under - 14 / S, 40, 240);
  // which language is up, and whether there's room for it beside the mountain
  const size = clamp(w / 100, 12.5, 15) / S, gap = size * 1.5, x = (left.left - box.left - x0) / S, y = under + 26 / S, cw = size * .602, room = L => L.every((l, i) => y + (i + 1) * gap < outline(x + l.length * cw) - 6), fits = !still && w > 760 && CODE.every(room);
  const lap = L => { const typed = fits ? L.reduce((n, l) => n + l.length + 4, 0) / TYPE + HOLD : 0; return { typed, all: typed + RUN.time + STAY + OUT }; }, A = lap(CODE[0]), B = lap(CODE[1]), round = floor(t / (A.all + B.all)), r = t - round * (A.all + B.all), k = r < A.all ? 0 : 1, { typed, all } = k ? B : A, u = k ? r - A.all : r, L = CODE[k], C = candles(round * 2 + k), gone = still ? 1 : clamp((all - u) / OUT), f = still ? 1 : clamp((u - typed) / RUN.time);
  const spin = still ? 0 : u, grown = i => still ? 1 : RUN.grown(f, i);
  if (f > 0) { layer = layer || document.createElement('canvas'); if (layer.width !== c.width || layer.height !== c.height) { layer.width = c.width; layer.height = c.height; } const q = layer.getContext('2d'); place(q); ring(q, C, spin, tall, grown); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .58 * gone; g.drawImage(layer, 0, 0); g.restore(); }
  if (!fits || f >= 1) return;
  g.font = `${size}px ${MONO}`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = INK;
  if (f <= 0) { let budget = u * TYPE; L.forEach((l, j) => { if (budget < 0) return; const s = l.slice(0, floor(budget)), ty = y + j * gap; g.globalAlpha = j ? .92 : .6; g.fillText(s, x, ty); if (budget < l.length) g.fillRect(x + s.length * cw + 2, ty, size * .5, size); budget -= l.length + 4; }); g.globalAlpha = 1; return; }
  RUN.code(g, { L, f, x, y, gap, cw, size });
}

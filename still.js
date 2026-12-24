// The same places, painted without the graphics chip. It shows on every device straight away, so scrolling always takes you
// somewhere, and it stays on for any that cannot run the moving world smoothly.
import { palette, load, clamp, ease, VIEW, HEAD, WAY, words } from './scene.js?v=12241437';
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), W = 960, H = 360;
const NAMES = t => ['valley-' + t, t === 'winter' ? 'willow-bare' : 'willow', 'camp', 'summit', 'market', 'harbour', 'ship'];
const CAP = { 2: .56, 4: .78, 8: .70, 9: .74 };
export function createStill(box, season) {
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { alpha: false }); canvas.className = 'plain'; box.prepend(canvas);
  const want = { night: 0, dusk: 0, dawn: 0, snowy: 0, alp: .8, cover: .3, deep: 0 }, fall = { rain: 0, flakes: 0, wind: 0 }, st = { A: 0, B: 0, blend: 0, vw: 1, vh: 1, css: 1, phone: 0 }, maps = {}, shots = {}; let moon = { on: 0 }, sun = { x: .8, y: .5 }, mood = '', shown = '', off = false;
  const org = k => Math.round(clamp(160 + 640 * VIEW[k][st.phone] - st.vw / 2, 0, W - st.vw));
  const read = name => maps[name] ??= Promise.all(['-map', '-snow'].map(e => load(`assets/${name}${e}.png`).then(im => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); return x.getImageData(0, 0, W, H).data; }))).catch(e => { delete maps[name]; throw e; });
  function colours() {
    const day = 1 - want.night - want.dusk, a = palette('day', season), b = palette('sunset', season), e = palette('sunrise', season), c = palette('night', season), grey = clamp((want.cover - .6) / .4) * .8, out = new Uint8ClampedArray(a.length);
    for (let i = 0; i < a.length; i += 3) { const row = i / 48 | 0, v = [0, 1, 2].map(j => a[i + j] * day + (b[i + j] + (e[i + j] - b[i + j]) * want.dawn) * want.dusk + c[i + j] * want.night), l = v[0] * .3 + v[1] * .59 + v[2] * .11, g = grey * (row < 2 ? .85 : .32); for (let j = 0; j < 3; j++) out[i + j] = v[j] + (l * (row === 1 ? .84 : .9) + [0, 2, 6][j] - v[j]) * g; }
    return out; }
  async function paint(k) {
    const key = mood; const [map0, snow0] = await read(NAMES(season)[k]), ship = k === 5 ? await read('ship') : null; let map = map0, snow = snow0; if (key !== mood || off) return; if (ship) { map = map0.slice(); snow = snow0.slice(); for (let i = 0; i < map.length; i += 4) if (ship[0][i]) for (let j = 0; j < 3; j++) { map[i + j] = ship[0][i + j]; snow[i + j] = ship[1][i + j]; } }      // she is moored on top of the harbour
    const vh = st.vh, tall = Math.max(vh, H), up = tall - H, c = document.createElement('canvas'); c.width = W; c.height = tall; const x = c.getContext('2d'), img = x.createImageData(W, tall), d = img.data, col = colours(), level = k >= 2 ? want.alp : want.snowy, from = org(k);
    const sx = from + Math.floor(st.vw * sun.x), sy = Math.floor((vh - 150) * sun.y) + tall - vh, mx = from + Math.floor(st.vw * (moon.x ?? .8)), my = Math.floor((vh - 150) * (moon.y ?? .2)) + tall - vh, dark = want.night > .5, foot = tall - 150;
    for (let y = 0, o = 0; y < tall; y++) { if (y % 48 === 47) { await new Promise(ok => setTimeout(ok)); if (key !== mood || off) return; }      // a strip at a time, so a finger on the screen never has to wait
     for (let q = 0; q < W; q++, o += 4) {
      const i = y < up ? -1 : ((y - up) * W + q) * 4, r = i < 0 ? 0 : map[i], g = i < 0 ? 0 : map[i + 1], ramp = r >> 4, by = BAYER[(y & 3) * 4 + (q & 3)]; let s = r & 15, row = ramp, lit = 0; d[o + 3] = 255;
      if (ramp === 0) { s = clamp(Math.floor(Math.max(0, y / foot - .22) * 5.6 + by), 0, 6); const e = dark ? Math.hypot(q - mx, y - my) : Math.hypot(q - sx, y - sy); if (dark ? moon.on > .5 && e < 8.5 : sun.y < 1 && want.cover < .85 && e < 8.5) { d[o] = 255; d[o + 1] = dark ? 250 : 252; d[o + 2] = dark ? 226 : 214; continue; }
        if (dark && want.cover < .7) { const h = Math.abs(Math.sin(q * 127.1 + y * 311.7) * 43758.5453) % 1; if (h > .9965 && y < foot) lit = 60 + 170 * ((h - .9965) / .0035); } else if (!dark && sun.y < 1 && e < 26 && by > e / 26) lit = 26; }
      else { let need = level; if (ramp === 2 && g === 13) need = Math.min(need, .3); need = Math.min(need, 1 + ((CAP[g] ?? 1) - 1) * want.deep);
        if (k !== 4 && !(k === 5 && ramp !== 2 && ramp !== 7) && !(k === 3 && ramp > 12) && g !== 1 && snow[i] < 254.5 && snow[i] / 254 < need) { if (ramp !== 3) { s = snow[i + 1] > 20 ? Math.round(snow[i + 1] / 40) - 1 : ramp === 2 ? clamp((s * 5 + 1) / 7 | 0, 0, 4) : clamp(1 + (s * 4 / 6 | 0), 1, 4); row = 3; } }
        else row = ramp === 14 && (g === 12 || k >= 4) ? 21 : ramp === 13 && k >= 4 ? 22 : g === 8 ? 16 + (map[i + 2] >> 6) : g === 2 && ramp === 5 ? 20 : ramp; if (g === 14 && want.night + want.dusk > .5) { d[o] = 255; d[o + 1] = 199; d[o + 2] = 107; continue; } }
      const p = (row * 16 + clamp(s, 0, 15)) * 3; d[o] = col[p] + lit; d[o + 1] = col[p + 1] + lit; d[o + 2] = col[p + 2] + lit * .9; } }
    x.putImageData(img, 0, 0); shots[k] = c; shown = ''; draw(); }
  const busy = {}, need = k => { if (shots[k] || busy[k] === mood) return; busy[k] = mood; paint(k).catch(() => { busy[k] = ''; }); };
  function ahead() { if (off) return; const k = [0, 1, 2, 3, 4, 5, 6].find(k => !shots[k] && busy[k] !== mood && k !== 6); if (k !== undefined) { need(k); setTimeout(ahead, 180); } }
  function draw() {
    if (off) return; const { A, B, vw, vh } = st, b = ease(st.blend); need(A); need(B); const now = [A, B, b.toFixed(4), vw, vh, mood, !!shots[A], !!shots[B]].join(); if (now === shown) return; shown = now; ctx.imageSmoothingEnabled = false;
    const put = (k, ax, ay, s, tx, ty, alpha) => { const im = shots[k]; if (!im) return; ctx.globalAlpha = alpha; const top = im.height - H; ctx.drawImage(im, Math.round(tx - ax * s), Math.round(ty - (ay + top) * s), Math.ceil(W * s), Math.ceil(im.height * s)); const y0 = Math.round(ty - (ay + top) * s), y1 = y0 + Math.ceil(im.height * s); if (y0 > 0) ctx.drawImage(im, W / 2, 0, 1, 1, 0, 0, st.vw, y0); if (y1 < st.vh) ctx.drawImage(im, 0, im.height - 1, W, 1, Math.round(tx - ax * s), y1, Math.ceil(W * s), st.vh - y1); ctx.globalAlpha = 1; };
    const low = vh - H; if (A === B || b <= 0 || !shots[B]) return put(A, org(A), 0, 1, 0, low, 1); if (b >= 1) return put(B, org(B), 0, 1, 0, low, 1);
    const [h, c, K] = WAY[A] ?? WAY[0], cam = org(A) + (org(B) - org(A)) * b, tx = h[0] + (c[0] - h[0]) * b - cam, ty = h[1] + (c[1] - h[1]) * b + low, s = K ** b, wide = clamp(1 + Math.log((vw + 60) / 800) / Math.log(K), .35, .8);      // the same zoom as the moving one
    put(A, h[0], h[1], s, tx, ty, 1); put(B, c[0], c[1], s / K, tx, ty, clamp((b - wide) / (1 - wide) * 1.6)); }
  let clock = 0, drawn = 0;
  function weather() {                                   // rain and snow are a few hundred dots over the picture, fifteen times a second
    const { vw, vh } = st, some = i => Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1;
    if (fall.rain > .01) { ctx.fillStyle = want.night > .5 ? 'rgba(116,160,192,.45)' : 'rgba(205,226,240,.55)'; for (let i = 0, n = fall.rain * vw * vh / 900; i < n; i++) { const l = 4 + i % 4, y = (some(i) * vh + clock * (190 + 60 * some(i + 9))) % (vh + 12) - 12, x = (some(i + 500) * (vw + 80) + y * fall.wind * .35 + vw * 4) % vw; ctx.fillRect(x | 0, y | 0, 1, l); } }
    if (fall.flakes > .01) { ctx.fillStyle = want.night > .5 ? '#c8dcea' : '#fff'; for (let i = 0, n = fall.flakes * vw * vh / 700; i < n; i++) { const big = i % 5 === 0 ? 2 : 1, y = (some(i) * vh + clock * (12 + 9 * big + 6 * some(i + 9))) % vh, x = (some(i + 500) * vw + Math.sin(clock * .7 + i) * 3 + clock * fall.wind * 14 + vw * 9) % vw; ctx.fillRect(x | 0, y | 0, big, big); } } }
  function fit() { const r = box.getBoundingClientRect(), d = devicePixelRatio || 1, w = r.width * d, h = r.height * d; if (!w || !h) return; st.phone = +(r.width < 900); const n = Math.max(1, Math.ceil(w / W - .001), Math.min(Math.floor((h - words[+(h > w)] * d) / 255), Math.floor(h / 300))), vw = Math.ceil(w / n), vh = Math.ceil(h / n); st.css = n / d;
    if (vw !== st.vw || vh !== st.vh) { st.vw = vw; st.vh = vh; canvas.width = vw; canvas.height = vh; again(); } canvas.style.width = vw * n / d + 'px'; canvas.style.height = vh * n / d + 'px'; draw(); }
  function forget() { for (const k in shots) delete shots[k]; for (const k in busy) delete busy[k]; shown = ''; }
  function again() { mood = [season, st.vw, st.vh, ...Object.values(want).map(v => v.toFixed(2)), (moon.on > .5) + '', moon.x?.toFixed(2), moon.y?.toFixed(2), sun.x.toFixed(2), sun.y.toFixed(2)].join(); if (mood === again.was) return; again.was = mood; forget(); draw(); clearTimeout(again.t); again.t = setTimeout(ahead, 400); }
  const watch = new ResizeObserver(fit); watch.observe(box); fit();
  return { still: true, state: st, draw, launch() {}, unit: () => st.css, get season() { return season; },
    set(w) { if (w.season) season = w.season; if (w.moon) moon = w.moon; if (w.sun) sun = w.sun; for (const k in want) if (w[k] !== undefined) want[k] = w[k]; for (const k in fall) if (w[k] !== undefined) fall[k] = w[k]; shown = ''; again(); },
    go(A, B, blend) { st.A = A; st.B = B; st.blend = blend; }, step(dt, calm) { if ((fall.rain > .01 || fall.flakes > .01) && !calm && !off) { clock += dt; if (clock - drawn > .06) { drawn = clock; shown = ''; draw(); weather(); } else draw(); } else draw(); }, head(k) { const h = HEAD[k]; return { x: (h[0] - org(k)) * st.css, y: (h[1] - H + st.vh) * st.css }; },
    stop() { off = true; canvas.style.display = 'none'; clearTimeout(again.t); forget(); }, resume() { off = false; canvas.style.display = ''; again.was = ''; again(); } };
}

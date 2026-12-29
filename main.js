import { WORK, book } from './work.js?v=8';
import { drawPlate } from './plates.js?v=8';
import { drawHero } from './hero.js?v=8';
import { PEAK } from './data.js?v=8';
const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = x => x * x * (3 - 2 * x);
const N = WORK.length;

// Loading screen: index.html shows a short line of characters straight away. Here it opens out into the mountain, then gives way to the photo it was made from.
let stopLoad = () => {};
function intro() {
  const L = window.loading; if (!L || L.taken) return; L.taken = true; const { box, c } = L;
  const g = c.getContext('2d'), d = Math.min(2, devicePixelRatio), W = c.width = innerWidth * d, H = c.height = innerHeight * d, img = $('#top img'), r = img.getBoundingClientRect(), S = Math.max(r.width / 2400, r.height / 1500) * d, iw = 2400 * S, ih = 1500 * S, x0 = r.left * d + (r.width * d - iw) * parseFloat(getComputedStyle(img).objectPosition) / 100, y0 = r.bottom * d - ih, xl = r.left * d, xr = r.right * d, yb = r.top * d, gx = PEAK[0].length, gy = PEAK.length, cw = iw / gx, ch = ih / gy, mark = ' .:-=+*#%@', now0 = performance.now(), t0 = Math.max(L.start, now0 - 700); let out = false;
  const end = () => { if (out) return; out = true; box.style.opacity = 0; setTimeout(() => { box.remove(); stop = true; }, 720); }; let stop = false; stopLoad = () => { stop = true; out = true; box.remove(); }; box.onclick = end; addEventListener('wheel', end, { once: true, passive: true }); addEventListener('touchmove', end, { once: true, passive: true }); addEventListener('keydown', end, { once: true });
  const tick = now => { if (stop) return; const t = Math.max(0, now - t0) / 1000, wait = Math.max(0, now - L.start) / 1000, base = L.grow(wait), spread = ease(clamp((t - .75) / 1.1)), mid = H / 2; g.clearRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = `${Math.round(ch * 1.05)}px ui-monospace,Menlo,Consolas,monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const reach = ease(clamp(t / .7)) * (base + (1 - base) * spread);
    for (let y = 0; y < gy; y++) for (let x = 0; x < gx; x++) { const v = +PEAK[y][x]; if (!v) continue; const u = Math.abs(x0 + (x + .5) * cw - W / 2) / (W / 2); if (u > reach) continue; const px = x0 + (x + .5) * cw; if (px < xl || px > xr) continue; const py = mid + (y0 + (y + .5) * ch - mid) * spread; if (py < yb && spread > .9 || py > H + 20) continue; if (spread < .02 && y !== 60) continue;
      const k = spread > .95 ? v : clamp(Math.round(4 + 3 * Math.sin(x * .55 - wait * 9) * (1 - spread) + (v - 4) * spread), 1, 9); g.fillText(mark[k], x0 + (x + .5) * cw, py); }
    if (t > 2.15 && img.complete || t > 10) end(); requestAnimationFrame(tick); }; requestAnimationFrame(tick);
}

// The code and the ring over the mountain, once the loading screen has gone
const over = $('#over'); let sky = true, heroStart = 0, heroLast = 0; new IntersectionObserver(e => { sky = e[0].isIntersecting; }).observe(over);
const hero = now => { requestAnimationFrame(hero); if ($('#load')) { heroStart = now + 300; return; } if (!sky || now < heroStart || now - heroLast < (still.matches ? 400 : 30)) return; heroLast = now; drawHero(over, $('#top img'), $('#top div'), still.matches ? 0 : (now - heroStart) / 1000, still.matches); }; requestAnimationFrame(hero);

// The sideways run
const run = $('#run'), ticks = $('#ticks'), work = $('#work'), cap = $('#cap');
WORK.forEach((w, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `${w.title}: read more`); b.style.background = w.bg; w.c = document.createElement('canvas'); b.append(w.c); run.append(b); w.el = b; w.t = 5; b.onclick = () => i === cur ? show(i) : go(i);
  const k = document.createElement('button'); k.type = 'button'; k.setAttribute('aria-label', w.title); k.title = w.title; k.onclick = () => go(i); ticks.append(k); w.k = k;
});
let cur = -1, pos = 0, since = 0, size = {};
const measure = () => { const vw = innerWidth, h = run.clientHeight, small = vw <= 760; size = { vw, h, wide: Math.round(small ? vw * .66 : Math.min(vw * .47, h * 1.5)), thin: Math.round(small ? vw * .1 : vw * .055), gap: Math.round(small ? 8 : vw * .011) }; const st = $('#stage').style; st.setProperty('--x', (vw - size.wide) / 2 + 'px'); st.setProperty('--w', size.wide + 'px'); for (const w of WORK) { w.c.style.width = size.wide + 'px'; w.c.style.height = h + 'px'; paint(w); } place(); };
const target = () => { const r = work.getBoundingClientRect(), u = clamp(-r.top / (r.height - innerHeight)) * (N - 1), i = Math.min(N - 2, Math.floor(u)); return i + ease(clamp((u - i - .22) / .56)); };
function place() {
  const { wide, thin, gap, vw } = size, fs = WORK.map((_, i) => ease(clamp(1 - Math.abs(i - pos)))), ws = fs.map(f => thin + (wide - thin) * f); let x = 0, centre = 0; const xs = ws.map((w, i) => { const a = x; x += w + gap; return a; });
  const lo = Math.floor(pos), hi = Math.min(N - 1, lo + 1), m = i => xs[i] + ws[i] / 2; centre = m(lo) + (m(hi) - m(lo)) * (pos - lo);
  WORK.forEach((w, i) => { w.el.style.width = ws[i] + 'px'; w.el.style.transform = `translate3d(${vw * .5 - centre + xs[i]}px,0,0)`; });
  const n = Math.round(pos); if (n !== cur) { cur = n; since = performance.now(); const w = WORK[n]; cap.style.opacity = 0; clearTimeout(place.t); place.t = setTimeout(() => { cap.querySelector('h2').textContent = w.title; cap.querySelector('p').textContent = w.sum; cap.style.opacity = 1; }, still.matches ? 0 : 160); WORK.forEach((o, i) => o.k.setAttribute('aria-current', i === n)); }
}
const go = i => { const r = work.getBoundingClientRect(), top = r.top + scrollY; scrollTo({ top: top + (r.height - innerHeight) * i / (N - 1), behavior: still.matches ? 'auto' : 'smooth' }); };
function paint(w) { drawPlate(w.c, w.plate, w.t); }
const big = t => drawPlate(plate, WORK[shown].plate, t);
let foot = false; const fc = $('#contact canvas'); new IntersectionObserver(e => { foot = e[0].isIntersecting; }).observe($('#contact'));
let on = false, last = 0; new IntersectionObserver(e => { on = e[0].isIntersecting; }).observe($('#stage'));
const loop = now => { requestAnimationFrame(loop); $('#bar').classList.toggle('past', scrollY > innerHeight * .6); $('#bar').classList.toggle('solid', $('#experience').getBoundingClientRect().top < 90); const beat = now - last > 30;
  if (dlg.open) { if (!still.matches && beat) { last = now; big((now - t1) / 1000); } return; } if (foot && beat && !(still.matches && fc.width === fc.offsetWidth * 2)) { last = now; fc.width = fc.offsetWidth * 2; fc.height = fc.offsetHeight * 2; const g = fc.getContext('2d'); g.fillStyle = g.strokeStyle = '#8d9294'; if (fc.width) book(g, fc.width, fc.height, still.matches ? 0 : now / 1000); } if (!on) return;
  const to = target(), d = to - pos; if (Math.abs(d) > .0004) { pos = still.matches ? to : pos + d * .16; place(); }
  if (!still.matches && beat) { const w = WORK[cur]; w.t = (now - since) / 1000 + .6; paint(w); } if (beat) last = now; };

// A project, opened from its panel
const dlg = $('#open'), plate = $('#plate'); let shown = 0, t1 = 0;
function fill(i) { const w = WORK[i]; shown = i; t1 = performance.now(); dlg.style.setProperty('--b', w.bg); dlg.style.setProperty('--i', w.ink); $('#ot').textContent = w.title; dlg.querySelector('.lead').textContent = w.line; dlg.querySelector('.tools').textContent = w.tools; dlg.querySelector('.maths').replaceChildren(...(w.maths || []).map((s, n) => { const e = document.createElement(n ? 'p' : 'h3'); if (n === 1) e.className = 'fx'; e.textContent = s; return e; })); dlg.querySelector('.when').textContent = w.when; dlg.querySelector('.text').replaceChildren(...w.text.map(s => { const p = document.createElement('p'); p.textContent = s; return p; }));
  const l = dlg.querySelector('.lk'); l.replaceChildren(); if (w.link) { const a = document.createElement('a'); a.textContent = w.link[0]; a.href = w.link[1]; l.append(a); } plate.setAttribute('aria-label', w.alt);  dlg.scrollTop = 0; big(still.matches ? 5 : 0); }
function show(i) { dlg.showModal(); fill(i); document.documentElement.style.overflow = 'hidden'; if (still.matches) return; const r = WORK[i].el.getBoundingClientRect(); dlg.animate([{ clipPath: `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)` }, { clipPath: 'inset(0)' }], { duration: 620, easing: 'cubic-bezier(.7,0,.15,1)' }); dlg.querySelector('article').animate([{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: 1 }], { duration: 850 }); }
const step = k => { const i = (shown + k + N) % N; fill(i); scrollTo({ top: work.offsetTop + (work.offsetHeight - innerHeight) * i / (N - 1), behavior: 'instant' }); pos = i; place(); };
$('#more').onclick = () => show(cur); $('#shut').onclick = () => dlg.close(); $('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1); dlg.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k) return; if (dlg.open) step(k); else if (on) go(clamp(cur + k, 0, N - 1)); });
let ow = 0, oh = 0; new ResizeObserver(() => { if (run.clientWidth === ow && run.clientHeight === oh) return; ow = run.clientWidth; oh = run.clientHeight; measure(); }).observe(run); measure();
if (scrollY < 10) intro(); else window.loading?.off(); requestAnimationFrame(loop);

if (document.fonts) document.fonts.load("500 20px 'Libre Caslon Condensed'").then(() => WORK.forEach(paint));

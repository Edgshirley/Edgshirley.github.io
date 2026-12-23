import { createWorld, TIMES } from './scene.js';
import { CITIES, homeCity, sun, sunHeight, moon, season, snowFor, fromCode, FAIR, GROUND, weather, findCity, shower, starship } from './sky.js';
import { drawArt } from './art.js';
import { drawTrail, ground } from './trail.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement; root.classList.add('js');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---------- your place: season, light, weather and moon. Nothing here is ever saved ----------
const SKY = { clear: fromCode(0), cloud: fromCode(3, 14), wind: fromCode(2, 46), rain: fromCode(63, 22), storm: fromCode(95, 70), snow: fromCode(73, 10), fog: fromCode(45, 3) }, ask = new URLSearchParams(location.search);
const pick = { time: TIMES.includes(ask.get('time')) ? ask.get('time') : 'live', season: ['spring', 'summer', 'autumn', 'winter'].includes(ask.get('season')) ? ask.get('season') : 'live', sky: SKY[ask.get('sky')] ? ask.get('sky') : 'live', ground: GROUND[ask.get('ground')] ? ask.get('ground') : 'live', up: ['meteors', 'starship'].includes(ask.get('up')) ? ask.get('up') : 'live' }; let ship = { aloft: false, since: 0, next: 0 };
let place = homeCity(), live = FAIR, reached = null, info = {};
let world = null; root.classList.add('flat');       // a still picture until the living one is ready
createWorld($('#world'), pick.season === 'live' ? season(new Date(), place.lat) : pick.season).then(w => { if (!w) return; world = w; apply(); if (pick.up === 'starship') w.launch(calm.matches); root.classList.remove('flat'); }).catch(e => console.warn(e));
const clock = () => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: place.tz }).format(new Date());
const hour = () => +clock().slice(0, 2);
let dressed = '', dressTrail = () => {}, wet = false, bowEnds = 0;
const today = () => ask.get('day') ?? new Intl.DateTimeFormat('en-GB', { month: '2-digit', day: '2-digit', timeZone: place.tz }).formatToParts(new Date()).filter(p => p.type !== 'literal').reverse().map(p => p.value).join('-');   // as 12-25
function apply() {
  const date = new Date(), h = sunHeight(date, place), sky = pick.sky === 'live' ? live : SKY[pick.sky], s = pick.season === 'live' ? season(date, place.lat) : pick.season;
  let night = 1 - ss(-9, -2, h), dusk = Math.min(1 - night, 1 - ss(1, 8, h)); const real = sun(date, place); let dawn = +real.rising, disc = real;
  if (pick.time !== 'live') { night = +(pick.time === 'night'); dusk = +(pick.time === 'sunset' || pick.time === 'sunrise'); dawn = +(pick.time === 'sunrise'); disc = sunNear(date, pick.time); }
  const at = pick.time === 'night' && h > -6 ? nextNight(date) : date, m = moon(at, place), wide = innerWidth >= 900;
  const g = { snow: 0, frost: 0, ice: 0, flood: 0, ...(pick.ground === 'live' ? live.ground : GROUND[pick.ground]) }, lying = g.snow < .004 ? 0 : clamp(.40 + .62 * Math.pow(g.snow / .4, .42)), deep = clamp((g.snow - .08) / .26);      // 1cm is a dusting, 40cm buries the field
  if (pick.ground === 'live' && pick.season === 'summer') g.frost = g.ice = 0;
  const alp = Math.max({ winter: .8, spring: .46, summer: .1, autumn: .27 }[s], sky.flakes ? .72 + .2 * sky.flakes : 0, lying ? .55 + .42 * lying : 0);
  const snowy = clamp(Math.max(pick.season === 'live' ? snowFor(s, place.lat) : snowFor(s, 50), sky.flakes ? .5 + .22 * sky.flakes : 0, lying));
  // little things that only happen when they really would
  const day = today(), out = night < .5 && !sky.storm && sky.rain < .5 && sky.flakes < .3 && g.flood < .3 && deep < .3, dark = night > .5, clear = sky.cover < .75 && !sky.storm; if (sky.rain > .05) { wet = true; bowEnds = 0; } else if (wet) { wet = false; bowEnds = Date.now() + 7e4; setTimeout(apply, 7.1e4); }
  const rare = { bow: +(Date.now() < bowEnds && night + dusk < .5), wolf: +(dark && clear && m.on && m.lit > .97), yule: +(dark && !sky.storm && /^12-2[45]$/.test(day)), party: +(dark && !sky.storm && /^(12-31|01-01)$/.test(day)) };
  const dust = sky.rain < .05 && sky.flakes < .05 && !sky.storm ? clamp((sky.sea - .42) / .34) : 0;
  const real2 = shower(at, place, day), stars = pick.up === 'meteors' ? 1 : pick.up === 'live' && real2 && dark ? clamp(.07 + real2.hourly / 120) : 0, orbit = +(pick.up === 'starship' || (pick.up === 'live' && ship.aloft));
  world?.set({ meteors: stars, source: real2 && real2.at[1] < .95 ? real2.at : [.72, -.1], orbit, flood: g.flood, frost: g.frost, ice: g.ice, deep, row: +(night < .5 && !sky.storm && sky.rain < .7), dust, farm: +out, ...rare, season: s, night, dusk, dawn, sea: sky.sea, storm: sky.storm, sun: { x: wide ? .5 + .46 * disc.x : disc.x, y: disc.y }, snowy, alp, cover: sky.cover, rain: sky.rain, flakes: sky.flakes, fog: Math.max(sky.fog, dusk * dawn * .13), wind: sky.wind || .12, warm: +(s === 'summer'), aurora: clamp((Math.abs(place.lat) - 56) / 6), moon: { ...m, on: +(m.on && (night > .5 || m.alt > 7)), x: wide ? .56 + .37 * m.x : m.x } });
  root.dataset.light = night > .5 ? 'night' : 'day'; info = { sky, s, night, dusk, m, out, dust, g, deep, lying, day, ...rare, shower: stars && real2, orbit, tropic: Math.abs(place.lat) < 23.4 }; if (s !== dressed) { dressed = s; dressTrail(); }
  $('#status').textContent = innerWidth < 900 ? [place.name, live.name && pick.sky === 'live' ? `${live.temp}°C` : null].filter(Boolean).join(', ') : [place.name, pick.time === 'live' ? clock() : pick.time, pick.sky === 'live' ? (live.name ? `${live.temp}°C, ${live.name}` : null) : pick.sky].filter(Boolean).join(', ');
  for (const f of $$('fieldset')) $$('button', f).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === pick[f.dataset.set]));
}
function sunNear(d, want) {                              // where the sun stands at that time of day, here, today
  let best = sun(d, place), score = 1e9; for (let i = 0; i < 288; i++) { const s = sun(new Date(+d + (i - 144) * 3e5), place), miss = want === 'day' ? -s.alt : want === 'night' ? s.alt : Math.abs(s.alt - 2.5) + (s.rising === (want === 'sunrise') ? 0 : 1e3); if (miss < score) { score = miss; best = s; } } return best; }
function nextNight(d) { for (let i = 1; i < 144; i++) { const t = new Date(+d + i * 6e5); if (sunHeight(t, place) < -8) { for (let k = 0; k < 60; k++) { const u = new Date(+t + k * 6e5); if (sunHeight(u, place) > -8) break; if (moon(u, place).alt > 25) return u; } return t; } } return d; }
async function goTo(p, say) {
  place = p; live = FAIR; const mine = p; apply();
  try { const w = await weather(p); if (place !== mine) return; live = w; if (w.tz && !p.tz) place.tz = w.tz; reached = true; } catch { if (place !== mine) return; reached = false; }
  apply(); if (say) { $('#note').textContent = reached ? `${place.name}, ${live.temp}°C and ${live.name}.` : `Now showing ${place.name}. The live weather could not be reached, so it is set to fair.`; speak(lines.moved()); }
}
$('#cities').append(...CITIES.map(c => Object.assign(document.createElement('option'), { value: c.name })));
$('#find').addEventListener('submit', async e => { e.preventDefault(); const t = $('#city').value; if (!t.trim()) return $('#city').focus();
  try { const c = await findCity(t); c ? goTo({ ...c }, true) : $('#note').textContent = 'No city by that name. Try a bigger one nearby.'; } catch { $('#note').textContent = 'City search could not be reached. Pick one from the list instead.'; } });
$('#locate').addEventListener('click', () => { const no = () => $('#note').textContent = 'Your browser did not share a location. Type a city instead.'; if (!navigator.geolocation) return no();
  navigator.geolocation.getCurrentPosition(({ coords: c }) => goTo({ name: 'Your spot', lat: c.latitude, lon: c.longitude, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }, true), no, { timeout: 8000 }); });
$$('fieldset button').forEach(b => b.addEventListener('click', () => { const k = b.closest('fieldset').dataset.set; pick[k] = b.dataset.v; if (pick.up === 'meteors' && k === 'up') { pick.time = 'night'; pick.sky = 'clear'; } if (k === 'up' && b.dataset.v === 'starship') world?.launch(calm.matches); apply(); if (b.dataset.v !== 'live') speak(lines[b.dataset.v]); }));
const lookUp = () => starship().then(s => { ship = s; const wait = s.next - Date.now(), go = () => { if (pick.up === 'live' && world) { world.launch(calm.matches); speak('That’s a real one. Starship just left Texas.'); } setTimeout(lookUp, 9e5); };      // the page keeps the real countdown
  if (Date.now() - s.since < 18e4) go(); else if (wait > 0 && wait < 864e5) setTimeout(go, wait); apply(); }).catch(() => {});
setTimeout(lookUp, 2500);
const tune = $('#tune'), here = $('#here'), drawer = on => { tune.classList.toggle('open', on); tune.inert = !on; here.setAttribute('aria-expanded', on); };
here.addEventListener('click', () => { drawer(tune.inert); if (!tune.inert && innerWidth >= 900) $('#city').focus({ preventScroll: true }); });
addEventListener('pointerdown', e => { if (!tune.inert && !tune.contains(e.target) && !here.contains(e.target)) drawer(false); });

// ---------- the wizard ----------
const hello = () => { const h = pick.time === 'live' ? hour() : { sunrise: 7, day: 14, sunset: 19, night: 22 }[pick.time]; return h < 5 ? 'Still up?' : h < 12 ? 'Morning!' : h < 18 ? 'Afternoon!' : 'Evening!'; };
const lit = () => Math.round(info.m.lit * 100);
const lines = {
  sunrise: 'You’re up early. Best light there is.', wind: 'Hold on to your hat. I am.', storm: 'Batten everything down!',
  day: 'Ah, lovely. Good light for walking.', sunset: 'My favourite bit of the day.', night: 'Lights out. Look up!', spring: 'Blossom’s out! And someone’s planting.', summer: 'Hat stays on. It’s a wizard thing.', autumn: 'Harvest time. Mind the scythe.', winter: 'Brr. Good thing I packed a stew.',
  meteors: 'Make a wish. I’ve used all mine.', starship: 'Three, two, one… hold on to your hat!', dry: 'Back to plain old grass.', frost: 'Hard frost. Watch, you can see my breath.', dusting: 'Only a dusting. Still counts.', deep: 'Snow! Properly deep. Don’t eat the snowman.', flood: 'The Levels do this most winters. That fence is a field, really.',
  clear: 'Not a cloud up there.', cloud: 'I ordered the big fluffy ones.', rain: 'Great. This hat isn’t waterproof.', snow: 'Snow! Deeper up in the mountains.', fog: 'Mind your step. Can’t see my own beard.',
  moved: () => `${place.name}! It’s ${clock()} there. ${place.lat < -23.4 && info.s === 'summer' ? `Summer in ${new Intl.DateTimeFormat('en-GB', { month: 'long' }).format(new Date())}, very odd.` : info.night > .5 ? 'Bit dark, isn’t it.' : 'Nice spot.'}`,
  here: () => { const k = info.sky; return info.yule ? 'Merry Christmas! Keep an eye on the sky.' : info.party ? 'Happy New Year! Mind the bangs.' : info.bow ? 'Rainbow! Turn round and there’s the sun. Always.' : info.wolf ? 'Full moon. That wasn’t me howling.' : info.g.flood > .6 ? 'The river’s over the fields. If that’s you, stay safe out there.' : info.g.flood > .1 ? 'River’s creeping up. Boots by the door.' : info.deep > .4 ? 'Snow’s up to my knees. Mind you, I’m short.' : info.g.frost > .5 ? 'Hard frost. My beard crunches.' : info.lying ? 'Only a dusting. Still counts.' : info.night > .5 && info.orbit && k.cover < .75 ? 'See the steady light crossing over? That’s Starship.' : info.shower && k.cover < .75 ? `The ${info.shower.name} are about tonight. Keep looking up.` : k.storm ? 'Rough out there. Not a sailing day.' : k.sea > .6 ? 'Blowing a bit. Hats are at risk.' : k.flakes ? 'It’s snowing. Mind your boots.' : k.rain ? 'It’s raining, so I’ll keep this short.' : k.fog > .6 ? 'Foggy. I’m the one in the red hat.' : info.night > .5 ? (Math.abs(place.lat) > 58 && k.cover < .6 ? 'Look up! You get the lights where you are.' : info.m.alt > 3 ? `The moon’s ${lit()}% lit tonight. That’s the real one.` : 'No moon up yet. The real one’s below the horizon.') : { winter: 'Snow’s on the tops. Wrap up.', spring: 'Everything’s growing again.', summer: 'Proper wheat weather, this.', autumn: 'The woods are showing off.' }[info.s]; },
};
const chat = [
  [() => `${hello()} Edward’s busy, so you get me.`, () => !info.out && world && ('autumn spring'.includes(world.season) || info.g.flood > .5) ? info.night > .5 ? 'Farmer’s gone in for his supper. I’ve got my light.' : info.g.flood > .5 ? 'Farmer’s swapped the tractor for a boat.' : 'Farmer’s gone in. Sensible man.' : ({ autumn: '@Hello! Can’t stop, got a field to cut.', spring: '@Hello there! Wheat goes in today.' }[info.s] ?? lines.here()), () => lines.here(), () => 'Scroll on. I’ll walk you round.', () => 'Bottom right, you can pick your own weather.'],
  [() => 'Best tree in the valley, this.', () => 'Edward would rather be under the water than looking at it.', () => lines.here()],
  [() => 'Stew’s nearly done. Have a read while you wait.', () => 'One bot, simmered overnight. Season to taste.', () => 'The poker bot never helps with the washing up.', () => ({ winter: 'Don’t mind the reindeer. They’re after the stew.', spring: 'Snow’s melting. Mud next.', summer: 'Only the tops keep their snow in summer. Listen to those bees.', autumn: 'First snow’s creeping down. Good stew weather.' }[info.s])],
  [() => 'Made it! See the caravan, way down there?', () => 'Cold this side, desert that side. That’s a caravan, heading for the towns.', () => 'Thin air up here. Tight spreads, though.', () => 'My knees are 400 years old, you know.'],
  [() => info.dust > .5 ? 'Sandstorm! Somebody shut the books.' : 'Saffron, silk, and far too many books.', () => 'Everyone trades here. Finest order book for a thousand miles.', () => 'That road through the gate runs down to the port.', () => info.dust > .5 ? 'I’ll be finding sand in this beard for weeks.' : 'I came for cinnamon. I’m leaving with a library.'],
  [() => 'This is my ship. Say hello to Edward before you go!', () => info.sky.sea > .6 ? 'We’ll wait for this to blow over.' : 'Bound for wherever the wind’s going.', () => 'The camel’s staying. He gets seasick.', () => lines.here()],
];
const bubble = $('#bubble'), say = $('.say'); let stop = 0, turn = 0, spoken = '', shown = 0, wait = 1.2, words = '';
let who = '', shape = '';
function speak(t) { words = typeof t === 'function' ? t() : t; who = words[0] === '@' ? 'farmer' : ''; if (who) words = words.slice(1); if (who && world && (!info.out || world.season !== 'autumn' && world.season !== 'spring' || world.head(0, who).x > innerWidth - 24)) { who = ''; words = lines.here(); } shown = calm.matches ? words.length : 0; bubble.setAttribute('aria-label', `The ${who || 'wizard'} says: ${words} Press for another line.`); wait = 11; paintWords(); }
function paintWords() { const n = Math.floor(shown), key = words + n; if (key === spoken) return; spoken = key; const rest = document.createElement('span'); rest.className = 'rest'; rest.textContent = words.slice(n); say.replaceChildren(words.slice(0, n), rest); }
bubble.addEventListener('click', () => { turn++; speak(chat[stop][turn % chat[stop].length]); });
let tail = 40;
function puff() {                                          // a cloud made of overlapping circles, on the same pixel grid as the picture
  const u = world.unit(), w = Math.ceil(bubble.offsetWidth / u), h = Math.ceil(bubble.offsetHeight / u), at = Math.round(tail / u), key = [w, h, at, u].join(); if (key === shape || !w) return; shape = key;
  const M = 8, W = w + M * 2, H = h + M + 12, c = $('canvas', bubble), g = c.getContext('2d'), on = new Uint8Array(W * H), R = Math.min(11, h / 2 - 1), rnd = i => { const v = Math.sin(i * 91.7) * 4375.5; return v - Math.floor(v); };
  // flat underneath like a real cloud, with three or four low swells along the top
  const n = Math.max(2, Math.round(w / 40)), swell = x => 4 * Math.pow(Math.abs(Math.sin(Math.PI * (x / w * n + .12 * Math.sin(x / w * 5 + 1)))), .55);
  for (let x = 0; x < w; x++) { const e = Math.min(x, w - 1 - x), cut = e < R ? R - Math.sqrt(R * R - (R - e - .5) ** 2) : 0, up = Math.round(cut - swell(x) * Math.min(1, e / R + .15)), low = Math.round(cut * .8); for (let y = up; y < h - low; y++) on[(M + y) * W + M + x] = 1; }
  for (const [a, b, q] of [[0, 4, 1.9], [2, 8, .9]]) for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= q * q + .3) on[(M + h + b + y) * W + M + at + a + x] = 1;
  c.width = W; c.height = H; c.style.cssText = `left:${-M * u}px;top:${-M * u}px;width:${W * u}px;height:${H * u}px`; const im = g.createImageData(W, H), hit = (x, y) => x >= 0 && y >= 0 && x < W && y < H && on[y * W + x];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (hit(x, y)) im.data.set(!hit(x, y + 2) ? [214, 224, 238, 255] : [250, 251, 253, 255], i); else if (hit(x - 1, y) || hit(x + 1, y) || hit(x, y - 1) || hit(x, y + 1)) im.data.set([84, 104, 140, 255], i); }
  g.putImageData(im, 0, 0);
}
function wizard(dt, k, still) {
  if (k !== stop) { stop = k; turn = 0; words = ''; wait = .35; }
  if (!still || !world || innerWidth < 900 && dim < .5) { bubble.style.opacity = 0; bubble.style.visibility = 'hidden'; return; }
  if (who && !info.out) { who = ''; wait = 0; }
  wait -= dt; if (wait <= 0) { if (words) turn++; speak(chat[stop][turn % chat[stop].length]); }
  if (!words) { bubble.style.visibility = 'hidden'; return; } if (shown < words.length) { shown = Math.min(words.length, shown + dt * 38); paintWords(); }
  bubble.hidden = false; puff(); const p = world.head(k, who), w = bubble.offsetWidth, x = clamp(p.x - 40, 16, innerWidth - w - 16);
  bubble.style.transform = `translate(${Math.round(x)}px,${Math.round(p.y - bubble.offsetHeight - 12 * world.unit() - 4)}px)`; tail = clamp(p.x - x, 24, w - 24); bubble.style.opacity = 1; bubble.style.visibility = 'visible';
}

// ---------- scrolling is the journey ----------
const stops = $$('[data-scene]'), first = $('.first'), arts = $$('[data-art]').map(c => ({ c, t: 0, done: false, on: false }));
const see = new IntersectionObserver(es => es.forEach(e => { arts.find(a => a.c === e.target).on = e.isIntersecting; })); arts.forEach(a => see.observe(a.c));
let last = 0, eased = null;
function journey() { const H = innerHeight; for (let i = stops.length - 1; i > 0; i--) { const top = stops[i].getBoundingClientRect().top, t = i === 1 ? clamp((H * 2 - top) / (H * 1.7)) : i > 3 ? clamp((H * 1.45 - top) / (H * 1.32)) : clamp((H * 1.08 - top) / (H * .92)); if (t > 0) return i - 1 + t; } return 0; }
let dim = 1; const bye = $('#hello .plate');
const pages = $$('.place .col').map(c => [c.children[1], c.lastElementChild, c.closest('#hello, #about')]);
function reading() {                                       // how much of the view is words right now
  const H = innerHeight, phone = innerWidth < 900; let k = clamp(1 - eased / .25) * (phone ? .6 : .72), low = 1;
  for (const [a, z, open] of pages) { const t = a.getBoundingClientRect().top, b = z.getBoundingClientRect().bottom, n = clamp((H * (phone ? 1.06 : .95) - t) / (H * .3)) * clamp((b - H * .06) / (H * .22)) * (open ? .8 : 1); if (n > k) { k = n; low = open ? 1 : 0; } }
  dim += (low - dim) * .12; return k; }
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (ms - last) / 1000); if (dt < 1 / 75 || document.hidden) return; last = ms;
  const goal = journey(); eased = eased === null || calm.matches || Math.abs(goal - eased) > 1.5 ? goal : eased + (goal - eased) * (1 - Math.exp(-dt * 8)); if (Math.abs(goal - eased) < .001) eased = goal;
  const i = Math.min(stops.length - 2, Math.floor(eased)), t = calm.matches ? Math.round(eased - i) : eased - i, A = +stops[i].dataset.scene, B = +stops[i + 1].dataset.scene;
  if (world) { A === B ? world.go(A, A, 0) : world.go(A, B, t); world.step(dt, calm.matches); }
  reading(); const v = clamp(1 - eased / .2); first.style.opacity = v; first.style.visibility = v < .02 ? 'hidden' : 'visible'; first.style.transform = calm.matches ? '' : `translateY(${(1 - v) * -24}px)`;
  bye.style.opacity = clamp((eased - 4.84) / .12); bye.style.pointerEvents = eased > 4.9 ? '' : 'none'; hike(eased); const k = Math.round(eased), scene = k; wizard(dt, scene, A === B || Math.abs(eased - k) < .06);
  for (const a of arts) if (a.on && !(calm.matches && a.done)) { a.t += dt; if (Math.floor(a.t * 12) !== Math.floor((a.t - dt) * 12) || !a.done) { drawArt(a.c, calm.matches ? 6 : a.t); a.done = true; } }
}
goTo(place); if (ask.get('city')) findCity(ask.get('city')).then(c => c && goTo({ ...c })).catch(() => {}); setInterval(apply, 20000); setInterval(() => goTo(place), 9e5); requestAnimationFrame(frame);

const links = $$('.trail a');
const trail = $('.trail'), hat = $('.hiker'), stopsX = () => links.map(l => l.offsetLeft + l.offsetWidth / 2 + 0 - 9); let xs = stopsX(); const land = $('.land'), relief = () => { xs = stopsX(); drawTrail(land, xs.map(x => x + 9), info.s); }; new ResizeObserver(relief).observe(trail); document.fonts?.ready.then(relief); dressTrail = relief; relief();
function hike(v) { const all = [Math.max(3, xs[0] - 36), ...xs], i = Math.min(all.length - 2, Math.floor(v)), t = v - i; const x = all[i] + (all[i + 1] - all[i]) * t, hop = calm.matches || t === 0 ? 0 : 2 * Math.abs(Math.sin(t * Math.PI * 7)); hat.style.transform = `translate(${x.toFixed(1)}px, ${(-ground(x + 9) - hop).toFixed(1)}px)`; root.classList.toggle('at-start', v < .15); }
setInterval(() => { const mid = innerHeight * .5; let id = ''; for (const s of stops) if (s.getBoundingClientRect().top < mid) id = s.id; links.forEach(l => l.hash === '#' + id ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')); }, 250);
const rise = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.reveal').forEach(e => rise.observe(e));

const panel = $('#panel'), toggle = $('.toggle'); $$('li', panel).forEach((l, i) => l.style.setProperty('--i', i));
const open = on => { panel.classList.toggle('open', on); panel.inert = !on; toggle.setAttribute('aria-expanded', on); toggle.setAttribute('aria-label', on ? 'Close menu' : 'Open menu'); document.body.style.overflow = on ? 'hidden' : ''; };
toggle.addEventListener('click', () => open(!panel.classList.contains('open'))); $$('a', panel).forEach(a => a.addEventListener('click', () => open(false)));
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (panel.classList.contains('open')) { open(false); toggle.focus(); } else if (!tune.inert) { drawer(false); here.focus(); } });

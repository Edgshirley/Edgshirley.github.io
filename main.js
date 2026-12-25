import { createWorld, TIMES } from './scene.js?v=12252026';
import { CITIES, sun, sunHeight, moon, season, snowFor, fromCode, FAIR, GROUND, weather, findCity, shower, starship } from './sky.js?v=12252026';
import { createStill } from './still.js?v=12252026';
import { drawArt } from './art.js?v=12252026';
import { drawTrail, ground } from './trail.js?v=12252026';
import { maths } from './maths.js?v=12252026';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement; root.classList.add('js');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---------- your place: season, light, weather and moon. Nothing here is ever saved ----------
const SKY = { clear: fromCode(0), cloud: fromCode(3, 14), wind: fromCode(2, 46), rain: fromCode(63, 22), storm: fromCode(95, 70), snow: fromCode(73, 10), fog: fromCode(45, 3) }, ask = new URLSearchParams(location.search);
const pick = { time: TIMES.includes(ask.get('time')) ? ask.get('time') : 'live', season: ['spring', 'summer', 'autumn', 'winter'].includes(ask.get('season')) ? ask.get('season') : 'live', sky: SKY[ask.get('sky')] ? ask.get('sky') : 'live', ground: GROUND[ask.get('ground')] ? ask.get('ground') : 'live', up: ['meteors', 'starship'].includes(ask.get('up')) ? ask.get('up') : 'live' }; let ship = { aloft: false, since: 0, next: 0 };
let place = { ...CITIES.find(c => c.name === 'London') }, live = FAIR, reached = null, info = {};
const nowSeason = () => pick.season === 'live' ? season(new Date(), place.lat) : pick.season, small = innerWidth < 900 || matchMedia('(pointer: coarse)').matches;
const plain = createStill($('.world'), nowSeason()); let world = plain, slow = 0, seen = 0, engine = 'still pictures'; $('#world').style.visibility = 'hidden';      // painted places first, then the living world if this device is up to it
function fallBack(why) { if (world === plain) return; const w = world; world = plain; engine = 'still pictures: ' + why; $('#world').style.visibility = 'hidden'; plain.resume(); apply(); w.quit(); }
async function wake() {
  const began = performance.now(); try { const w = await createWorld($('#world'), nowSeason()); if (!w) { engine = 'still pictures: no WebGL2'; return; } const took = performance.now() - began;
    if (w.lost()) { engine = 'still pictures: graphics were lost while building'; return; } world = w; slow = seen = 0; apply(); world.go(plain.state.A, plain.state.B, plain.state.blend); world.step(0, true); if (pick.up === 'starship') w.launch(calm.matches);
    $('#world').addEventListener('webglcontextlost', e => { e.preventDefault(); fallBack('graphics were lost'); }); $('#world').style.visibility = ''; plain.stop(); engine = `moving, built in ${(took / 1000).toFixed(1)}s`; } catch (e) { engine = 'still pictures: ' + String(e.message ?? e).slice(0, 140); console.warn(e); } }
const start = () => setTimeout(wake, small ? 1200 : 60); document.readyState === 'complete' ? start() : addEventListener('load', start);
const clock = () => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: place.tz }).format(new Date());
const hour = () => +clock().slice(0, 2);
let dressed = '', dressTrail = () => {}, wet = false, bowEnds = 0;
const today = () => ask.get('day') ?? new Intl.DateTimeFormat('en-GB', { month: '2-digit', day: '2-digit', timeZone: place.tz }).formatToParts(new Date()).filter(p => p.type !== 'literal').reverse().map(p => p.value).join('-');   // as 12-25
// lights, lanterns, northern lights and the star from 1 December, the frozen lake from the 15th, then everything winds down over the first twelve days of January
function season12(day, s) { const [m, d] = day.split('-').map(Number), merry = m === 12 ? 1 : m === 1 ? clamp(1 - d / 13) : 0, frozen = s === 'winter' && (m === 1 || d >= 15) ? merry : 0; return { merry, frozen, skate: +(frozen > .6) }; }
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
  const day = today(), out = night < .5 && !sky.storm && sky.rain < .5 && sky.flakes < .3 && g.flood < .3 && deep < .3, dark = night > .5, clear = sky.cover < .75 && !sky.storm; if (sky.rain > .05) { wet = true; bowEnds = 0; } else if (wet) { wet = false; bowEnds = Date.now() + 6e3; setTimeout(apply, 6.1e3); }
  const rare = { bow: +(Date.now() < bowEnds && night + dusk < .5), wolf: +(dark && clear && m.on && m.lit > .97), yule: +(dark && !sky.storm && /^12-2[45]$/.test(day)), party: +(dark && !sky.storm && /^(12-31|01-01)$/.test(day)) };
  const fest = pick.season === 'live' || pick.season === 'winter' ? season12(day, s) : { merry: 0, frozen: 0, skate: 0 }; if (g.flood > .05) fest.frozen = fest.skate = 0;
  const dust = sky.rain < .05 && sky.flakes < .05 && !sky.storm ? clamp((sky.sea - .42) / .34) : 0;
  const real2 = shower(at, place, day), stars = pick.up === 'meteors' ? 1 : pick.up === 'live' && real2 && dark ? clamp(.07 + real2.hourly / 120) : 0, orbit = +(pick.up === 'starship' || (pick.up === 'live' && ship.aloft));
  world?.set({ meteors: stars, source: real2 && real2.at[1] < .95 ? real2.at : [.72, -.1], orbit, flood: g.flood, frost: g.frost, ice: Math.max(g.ice, 1.6 * fest.frozen), merry: fest.merry, skate: fest.skate, deep, row: +(night < .5 && !sky.storm && sky.rain < .7), dust, farm: +out, ...rare, season: s, night, dusk, dawn, sea: sky.sea, storm: sky.storm, sun: { x: wide ? .5 + .46 * disc.x : disc.x, y: disc.y }, snowy, alp, cover: sky.cover, rain: sky.rain, flakes: sky.flakes, fog: Math.max(sky.fog, dusk * dawn * .13), wind: sky.wind || .12, warm: +(s === 'summer'), aurora: clamp((Math.abs(place.lat) - 56) / 6), moon: { ...m, on: +(m.on && (night > .5 || m.alt > 7)), x: wide ? .56 + .37 * m.x : m.x } });
  root.dataset.light = night > .5 ? 'night' : 'day'; info = { sky, s, night, dusk, m, out, dust, g, deep, lying, day, ...rare, ...fest, shower: stars && real2, orbit, tropic: Math.abs(place.lat) < 23.4 }; if (s !== dressed) { dressed = s; dressTrail(); }
  const own = ['time', 'season', 'sky', 'ground', 'up'].filter(k => pick[k] !== 'live').map(k => pick[k] === 'up' ? '' : pick[k]), where = place.name === 'Your spot' ? 'where you are' : place.name, its = where + (where.endsWith('s') ? '’' : '’s');
  $('#status').textContent = own.length ? `Set to ${own.join(', ')}.` : reached === false ? `${place.name}, ${clock()}.` : `Live from ${where}, ${clock()}.`;
  $('#sofar').textContent = own.length ? `That is your choice of scene. Pick Now under Change place to go back to the live one.` : reached === false ? `The live weather could not be reached, so this is a fair sky with the real sun and moon.` : live.name ? `${live.temp}°C and ${live.name} there, so it is here too. The sun, moon and season behind this page are real as well.` : `Fetching the weather.`; $('.dot').classList.toggle('off', !!own.length || reached === false);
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
const tune = $('#tune'), here = $('#here'), here2 = $('#here2'), drawer = on => { tune.classList.toggle('open', on); tune.inert = !on; here.setAttribute('aria-expanded', on); };
for (const h of [here, here2]) h.addEventListener('click', () => { drawer(tune.inert); if (!tune.inert && innerWidth >= 900) $('#city').focus({ preventScroll: true }); });
addEventListener('pointerdown', e => { if (!tune.inert && !tune.contains(e.target) && !here.contains(e.target) && !here2.contains(e.target)) drawer(false); });

// ---------- the wizard ----------
const lit = () => Math.round(info.m.lit * 100);
const lines = {
  sunrise: 'You’re up early. Best light there is.', wind: 'Hold on to your hat. I am.', storm: 'Batten everything down!',
  day: 'Ah, lovely. Good light for walking.', sunset: 'My favourite bit of the day.', night: 'Lights out. Look up!', spring: 'Blossom’s out! And someone’s planting.', summer: 'Hat stays on. It’s a wizard thing.', autumn: 'Harvest time. Mind the scythe.', winter: 'Brr. Good thing I packed a stew.',
  meteors: 'Make a wish. I’ve used all mine.', starship: 'Three, two, one… hold on to your hat!', dry: 'Back to plain old grass.', frost: 'Hard frost. Watch, you can see my breath.', dusting: 'Only a dusting. Still counts.', deep: 'Snow! Properly deep. Don’t eat the snowman.', flood: 'The Levels do this most winters. That fence is a field, really.',
  clear: 'Not a cloud up there.', cloud: 'I ordered the big fluffy ones.', rain: 'Great. This hat isn’t waterproof.', snow: 'Snow! Deeper up in the mountains.', fog: 'Mind your step. Can’t see my own beard.',
  moved: () => `${place.name}! It’s ${clock()} there. ${place.lat < -23.4 && info.s === 'summer' ? `Summer in ${new Intl.DateTimeFormat('en-GB', { month: 'long' }).format(new Date())}, very odd.` : info.night > .5 ? 'Bit dark, isn’t it.' : 'Nice spot.'}`,
  here: () => { const k = info.sky; return info.yule ? 'Merry Christmas! Keep an eye on the sky.' : info.party ? 'Happy New Year! Mind the bangs.' : info.merry && !info.bow && info.g.flood <= .1 ? info.merry < .9 ? 'Lanterns are coming down, a few a night. Back to work soon.' : info.skate && Math.random() < .5 ? 'Lake’s frozen solid. I’m too old for skates.' : info.night > .5 ? 'See the willow? Took me all day to hang those lights.' : 'Come back after dark. The lights are worth it.' : info.bow ? 'Rainbow! Turn round and there’s the sun. Always.' : info.wolf ? 'Full moon. That wasn’t me howling.' : info.g.flood > .6 ? 'The river’s over the fields. If that’s you, stay safe out there.' : info.g.flood > .1 ? 'River’s creeping up. Boots by the door.' : info.deep > .4 ? 'Snow’s up to my knees. Mind you, I’m short.' : info.g.frost > .5 ? 'Hard frost. My beard crunches.' : info.lying ? 'Only a dusting. Still counts.' : info.night > .5 && info.orbit && k.cover < .75 ? 'See the steady light crossing over? That’s Starship.' : info.shower && k.cover < .75 ? `The ${info.shower.name} are about tonight. Keep looking up.` : k.storm ? 'Rough out there. Not a sailing day.' : k.sea > .6 ? 'Blowing a bit. Hats are at risk.' : k.flakes ? 'It’s snowing. Mind your boots.' : k.rain ? 'It’s raining, so I’ll keep this short.' : k.fog > .6 ? 'Foggy. I’m the one in the red hat.' : info.night > .5 ? (Math.abs(place.lat) > 58 && k.cover < .6 ? 'Look up! You get the lights where you are.' : info.m.alt > 3 ? `The moon’s ${lit()}% lit tonight. That’s the real one.` : 'No moon up yet. The real one’s below the horizon.') : { winter: 'Snow’s on the tops. Wrap up.', spring: 'Everything’s growing again.', summer: 'Proper wheat weather, this.', autumn: 'The woods are showing off.' }[info.s]; },
};
const chat = [
  [() => 'I’m the wizard.\nEdward does the maths.', () => !info.out && world && ('autumn spring'.includes(world.season) || info.g.flood > .5) ? info.night > .5 ? 'Farmer’s gone in for his supper. I’ve got my light.' : info.g.flood > .5 ? 'Farmer’s swapped the tractor for a boat.' : 'Farmer’s gone in. Sensible man.' : ({ autumn: '@Hello! Can’t stop, got a field to cut.', spring: '@Hello there! Wheat goes in today.' }[info.s] ?? lines.here()), () => lines.here(), () => 'Pick a place up top. I’ll walk you round.', () => 'You can pick your own weather up there.'],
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
function puff() {                                          // a dark panel with stepped corners and a pointer down to the hat, on the same pixel grid as the picture
  const u = world.unit(), w = Math.ceil(bubble.offsetWidth / u), h = Math.ceil(bubble.offsetHeight / u), at = Math.round(tail / u), key = [w, h, at, u].join(); if (key === shape || !w) return; shape = key;
  const M = 2, W = w + M * 2, H = h + M + 12, c = $('canvas', bubble), g = c.getContext('2d'), on = new Uint8Array(W * H), hit = (x, y) => x >= 0 && y >= 0 && x < W && y < H && on[y * W + x];
  for (let y = 0; y < h; y++) { const cut = [3, 2, 1][Math.min(y, h - 1 - y)] ?? 0; for (let x = cut; x < w - cut; x++) on[(M + y) * W + M + x] = 1; }
  for (let y = 0; y < 9; y++) { const wide = Math.round(5 * (1 - y / 9)); for (let x = -wide; x <= wide; x++) on[(M + h + y) * W + M + at + x] = 1; }
  c.width = W; c.height = H; c.style.cssText = `left:${-M * u}px;top:${-M * u}px;width:${W * u}px;height:${H * u}px`; const im = g.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (hit(x, y)) im.data.set([16, 28, 52, 236], i); else if (hit(x - 1, y) || hit(x + 1, y) || hit(x, y - 1) || hit(x, y + 1)) im.data.set([140, 196, 244, 255], i); }
  g.putImageData(im, 0, 0);
}
function wizard(dt, k, still) {
  if (k !== stop) { stop = k; turn = 0; words = ''; wait = .35; }
  if (!still || !world || !roaming) { bubble.style.opacity = 0; bubble.style.visibility = 'hidden'; return; }
  if (who && !info.out) { who = ''; wait = 0; }
  wait -= dt; if (wait <= 0) { if (words) turn++; speak(chat[stop][turn % chat[stop].length]); }
  if (!words) { bubble.style.visibility = 'hidden'; return; } if (shown < words.length) { shown = Math.min(words.length, shown + dt * (',.!?'.includes(words[Math.floor(shown) - 1] ?? ' ') ? 7 : 34)); paintWords(); }
  bubble.hidden = false; puff(); const p = world.head(k, who), w = bubble.offsetWidth, x = clamp(p.x - 40, 16, innerWidth - w - 16);
  bubble.style.transform = `translate(${Math.round(x)}px,${Math.round(p.y - bubble.offsetHeight - 12 * world.unit() - 4)}px)`; tail = clamp(p.x - x, 24, w - 24); bubble.style.opacity = 1; bubble.style.visibility = 'visible';
}

// ---------- the scenery moves on as you read, and the tour shows it with nothing in the way ----------
const arts = $$('[data-art]').map(c => ({ c, t: c.dataset.art === 'cards' && !calm.matches ? 0 : 6, done: false, on: false })); let nth = 0, held = -2.5, over = null, mover = null;   // one card moves at a time, top to bottom, so the eye is led down the list
arts.forEach(a => { const card = a.c.closest('.card'); card.addEventListener('pointerenter', () => over = a); card.addEventListener('pointerleave', () => { if (over === a) over = null; }); });
const see = new IntersectionObserver(es => es.forEach(e => { arts.find(a => a.c === e.target).on = e.isIntersecting; })); arts.forEach(a => see.observe(a.c));
let last = 0, eased = null, roaming = false, spot = 0;
const secs = ['maths', 'work', 'hello'].map(id => $('#' + id));
function journey() {                                       // valley behind the projects, past the lake to the camp for the maths, over the summit to the market, then the harbour
  if (roaming) return spot; const H = innerHeight, [m, w, h] = secs.map(e => e.getBoundingClientRect().top), left = document.documentElement.scrollHeight - H - scrollY, go = (top, a, b) => clamp((H * a - top) / (H * (a - b)));
  return 2 * go(m, .85, .1) + go(w, .9, .45) + go(w, .4, -.1) + Math.max(go(h, .95, .45), clamp(1 - left / (H * .25))); }
// only as many pictures a second as the moment needs: smooth while travelling, gentle while you read, barely ticking once you have looked away
let touched = performance.now(), away = false; for (const e of ['scroll', 'pointermove', 'pointerdown', 'keydown']) addEventListener(e, () => touched = performance.now(), { passive: true }); addEventListener('blur', () => away = true); addEventListener('focus', () => { away = false; touched = performance.now(); });
function pace(ms) { return eased === null || Math.abs(journey() - eased) > .002 ? 1 / 62 : away || ms - touched > 6e4 ? 1 / 5 : roaming ? 1 / 31 : 1 / 16; }
function frame(ms) {
  requestAnimationFrame(frame); if (document.hidden) return; const gap = (ms - last) / 1000; if (gap < 1 / 75) return; const beat = pace(ms); if (gap < beat - .002) return; const dt = Math.min(.25, gap); last = ms;
  if (world !== plain && ++seen > 20) { slow += ((gap > beat + .06) - slow) * .04; if (small && slow > .6) fallBack('too slow here'); }      // under about 13 frames a second for a couple of seconds: go back to the painted places
  const goal = journey(), pull = roaming ? 2.6 : 7; eased = eased === null || calm.matches ? goal : eased + (goal - eased) * (1 - Math.exp(-dt * pull)); if (Math.abs(goal - eased) < .002) eased = goal;
  const A = Math.min(4, Math.floor(eased)), t = calm.matches ? Math.round(eased - A) : eased - A; world.go(A, A + 1, t); world.step(dt, calm.matches);
  if (roaming) hike(eased); const k = Math.round(eased); wizard(dt, k, roaming && Math.abs(eased - k) < .03);
  const shown = arts.filter(a => a.on); if ((held += dt) > (shown.length && shown[nth % shown.length].c.dataset.art === 'market' ? 9 : 4)) { held = 0; nth++; } const lead = over ?? (held >= 0 ? shown[nth % shown.length] : null);
  for (const a of shown) if (!a.done || (a === lead && !calm.matches)) { if (a === lead) { if (mover !== a) { mover = a; if ('tails book'.includes(a.c.dataset.art)) a.t = 0; if (a.c.dataset.art === 'cards') a.t = a.t > .5 ? 8.5 : 0; } a.t += dt; } if (Math.floor(a.t * 12) !== Math.floor((a.t - dt) * 12) || !a.done) { drawArt(a.c, a.t); a.done = true; } }
}
goTo(place); if (ask.get('city')) findCity(ask.get('city')).then(c => c && goTo({ ...c })).catch(() => {}); setInterval(apply, 20000); setInterval(() => goTo(place), 9e5); requestAnimationFrame(frame);

const page = $('#page'), tour = $('#tour'), steps = $$('[data-go]'), trail = $('.trail'), hat = $('.hiker'), land = $('.land'), middle = () => steps.map(b => { const li = b.parentElement; return li.offsetLeft + li.offsetWidth / 2; }); let xs = [];
const relief = () => { xs = middle(); if (xs[1]) drawTrail(land, xs.slice(1), info.s); }; new ResizeObserver(relief).observe(trail); document.fonts?.ready.then(relief); dressTrail = relief;
function hike(v) { if (!xs[1]) return; const i = Math.min(4, Math.floor(v)), t = v - i, x = xs[i] + (xs[i + 1] - xs[i]) * t - 9, hop = calm.matches || t === 0 ? 0 : 2 * Math.abs(Math.sin(t * Math.PI * 7)); hat.style.transform = `translate(${x.toFixed(1)}px, ${(-ground(x + 9) - hop).toFixed(1)}px)`; }
const visit = n => { spot = clamp(n, 0, 5); steps.forEach((b, i) => i === spot ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
function explore(on) { if (on === roaming) return; roaming = on; root.classList.toggle('roaming', on); page.inert = on; tour.inert = !on; drawer(false); if (on) { visit(Math.round(eased)); relief(); wait = .6; words = ''; $('#back').focus({ preventScroll: true }); } else $('#roam').focus({ preventScroll: true }); }
$('#roam').addEventListener('click', () => explore(true)); $('#roam2').addEventListener('click', () => explore(true)); $('#back').addEventListener('click', () => explore(false)); steps.forEach((b, i) => b.addEventListener('click', () => visit(i)));
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!tune.inert) { drawer(false); (roaming ? here2 : here).focus(); } else if (roaming) explore(false); } else if (roaming && tune.inert && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) visit(spot + (e.key === 'ArrowRight' ? 1 : -1)); });
let turned = 0; addEventListener('wheel', e => { if (!roaming || !tune.inert || performance.now() - turned < 700 || Math.abs(e.deltaY) < 8) return; turned = performance.now(); visit(spot + Math.sign(e.deltaY)); }, { passive: true });
const mark = $('.mark'), links = $$('.side nav a'), marks = links.map(l => $(l.hash)); setInterval(() => { let k = 0; marks.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) k = i; }); if (document.documentElement.scrollHeight - innerHeight - scrollY < 8) k = marks.length - 1; links.forEach((l, i) => i === k ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')); mark.style.transform = `translateY(${links[k].offsetTop}px)`; }, 250);
$$('.more').forEach(b => { const card = b.parentElement, flip = () => { const on = card.classList.toggle('open'); b.setAttribute('aria-expanded', on); b.textContent = on ? 'Less' : 'More'; }; b.setAttribute('aria-label', `More about ${$('h3', card).textContent}`); card.addEventListener('click', e => { if (innerWidth <= 700 && !e.target.closest('a')) flip(); }); });
if (ask.has('explore')) explore(true); maths();

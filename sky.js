// Where the sun and moon really are, and what the weather is doing. Works out the sky itself; only the weather needs the internet.
const R = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), { sin, cos, atan2, asin } = Math;
export const CITIES = `London,51.5,-.1,Europe/London|Exeter,50.7,-3.5,Europe/London|Somerset Levels,51.1,-2.8,Europe/London|Edinburgh,55.95,-3.2,Europe/London|Dublin,53.3,-6.3,Europe/Dublin|Lisbon,38.7,-9.1,Europe/Lisbon|Madrid,40.4,-3.7,Europe/Madrid|Paris,48.9,2.35,Europe/Paris|Amsterdam,52.4,4.9,Europe/Amsterdam|Brussels,50.85,4.35,Europe/Brussels|Zurich,47.4,8.5,Europe/Zurich|Berlin,52.5,13.4,Europe/Berlin|Copenhagen,55.7,12.6,Europe/Copenhagen|Oslo,59.9,10.75,Europe/Oslo|Stockholm,59.3,18.1,Europe/Stockholm|Helsinki,60.2,24.9,Europe/Helsinki|Reykjavik,64.1,-21.9,Atlantic/Reykjavik|Rome,41.9,12.5,Europe/Rome|Vienna,48.2,16.4,Europe/Vienna|Prague,50.1,14.4,Europe/Prague|Warsaw,52.2,21,Europe/Warsaw|Athens,38,23.7,Europe/Athens|Istanbul,41,29,Europe/Istanbul|Cairo,30,31.2,Africa/Cairo|Lagos,6.5,3.4,Africa/Lagos|Nairobi,-1.3,36.8,Africa/Nairobi|Johannesburg,-26.2,28,Africa/Johannesburg|Cape Town,-33.9,18.4,Africa/Johannesburg|Dubai,25.2,55.3,Asia/Dubai|Mumbai,19.1,72.9,Asia/Kolkata|Delhi,28.6,77.2,Asia/Kolkata|Bangalore,13,77.6,Asia/Kolkata|Singapore,1.35,103.8,Asia/Singapore|Bangkok,13.75,100.5,Asia/Bangkok|Hong Kong,22.3,114.2,Asia/Hong_Kong|Shanghai,31.2,121.5,Asia/Shanghai|Beijing,39.9,116.4,Asia/Shanghai|Seoul,37.6,127,Asia/Seoul|Tokyo,35.7,139.7,Asia/Tokyo|Perth,-31.95,115.9,Australia/Perth|Sydney,-33.9,151.2,Australia/Sydney|Melbourne,-37.8,145,Australia/Melbourne|Brisbane,-27.5,153,Australia/Brisbane|Auckland,-36.85,174.8,Pacific/Auckland|Queenstown,-45,168.7,Pacific/Auckland|New York,40.7,-74,America/New_York|Boston,42.4,-71.1,America/New_York|Miami,25.8,-80.2,America/New_York|Toronto,43.7,-79.4,America/Toronto|Chicago,41.9,-87.6,America/Chicago|Denver,39.7,-105,America/Denver|San Francisco,37.8,-122.4,America/Los_Angeles|Los Angeles,34.05,-118.2,America/Los_Angeles|Vancouver,49.3,-123.1,America/Vancouver|Mexico City,19.4,-99.1,America/Mexico_City|Bogota,4.7,-74.1,America/Bogota|Lima,-12,-77,America/Lima|Sao Paulo,-23.55,-46.6,America/Sao_Paulo|Buenos Aires,-34.6,-58.4,America/Argentina/Buenos_Aires|Santiago,-33.45,-70.7,America/Santiago|Ushuaia,-54.8,-68.3,America/Argentina/Ushuaia`
  .split('|').map(l => { const [name, lat, lon, tz] = l.split(','); return { name, lat: +lat, lon: +lon, tz }; });
export const homeCity = () => { const tz = Intl.DateTimeFormat().resolvedOptions().timeZone; return CITIES.find(c => c.tz === tz) ?? CITIES[0]; };

const days = date => date / 864e5 - 10957.5, mod = v => ((v % 360) + 360) % 360;
function look(lon, lat, d, place) {          // a point in the sky, seen from a place on the ground
  const e = 23.439 * R, l = lon * R, b = lat * R, ra = atan2(sin(l) * cos(e) - Math.tan(b) * sin(e), cos(l)), dec = asin(sin(b) * cos(e) + cos(b) * sin(e) * sin(l));
  const H = (mod(280.46062 + 360.98564737 * d + place.lon)) * R - ra, p = place.lat * R, alt = asin(sin(p) * sin(dec) + cos(p) * cos(dec) * cos(H));
  return { alt, az: atan2(-cos(dec) * sin(H), sin(dec) * cos(p) - cos(dec) * cos(H) * sin(p)), turn: atan2(sin(H), Math.tan(p) * cos(dec) - sin(dec) * cos(H)) };
}
const sunLon = d => { const g = (357.529 + .98560028 * d) * R; return 280.459 + .98564736 * d + 1.915 * sin(g) + .02 * sin(2 * g); };
export function sun(date, place) {
  const d = days(date), s = look(sunLon(d), 0, d, place), later = look(sunLon(d), 0, d + .007, place), az = mod(s.az / R), x = place.lat >= 0 ? (az - 90) / 180 : ((az + 90) % 360) / 180;
  return { alt: s.alt / R, rising: later.alt > s.alt, x: clamp(.08 + .84 * x, .04, .96), y: clamp(1 - s.alt / R / 62, .08, 1.06) };
}
export const sunHeight = (date, place) => look(sunLon(days(date)), 0, days(date), place).alt / R;
export function moon(date, place) {
  const d = days(date), Ls = sunLon(d), M = 134.963 + 13.064993 * d, F = 93.272 + 13.22935 * d, L = 218.316 + 13.176396 * d, D = L - Ls;
  const lon = L + 6.289 * sin(M * R) + 1.274 * sin((2 * D - M) * R) + .658 * sin(2 * D * R), lat = 5.128 * sin(F * R);
  const s = look(Ls, 0, d, place), m = look(lon, lat, d, place), psi = Math.acos(clamp(cos((lon - Ls) * R) * cos(lat * R), -1, 1));
  const dx = cos(s.alt) * sin(s.az - m.az), dy = sin(s.alt) * cos(m.alt) - cos(s.alt) * sin(m.alt) * cos(s.az - m.az), k = Math.hypot(dx, dy) || 1;
  const az = mod(m.az / R), x = place.lat >= 0 ? (az - 90) / 180 : ((az + 90) % 360) / 180;        // face south up here, north down there
  return { lit: (1 - cos(psi)) / 2, growing: mod(lon - Ls) < 180, alt: m.alt / R, x: clamp(.08 + .84 * x, .06, .94), y: clamp(1 - m.alt / R / 62, .2, 1.02), on: +(m.alt / R > -1), turn: m.turn, sun: [sin(psi) * dx / k, sin(psi) * dy / k, -cos(psi)] };
}
// the year's meteor showers: where they come from (right ascension, declination), how many an hour, the peak, and how fast they fade. From the International Meteor Organization
const SHOWERS = `Quadrantids,230,49,110,01-03,.9|Lyrids,271,34,18,04-22,.22|Eta Aquariids,338,-1,50,05-06,.08|Delta Aquariids,340,-16,25,07-30,.07|Perseids,48,58,100,08-12,.2|Orionids,95,16,20,10-21,.12|Leonids,152,22,15,11-17,.35|Geminids,112,33,150,12-14,.4|Ursids,217,76,10,12-22,.6`.split('|').map(l => { const [name, ra, dec, rate, peak, fade] = l.split(','); return { name, ra: +ra, dec: +dec, rate: +rate, peak, fade: +fade }; });
export function shower(date, place, day) {     // the best one up tonight, if there is one
  const of = md => Date.UTC(2023, md.slice(0, 2) - 1, +md.slice(3)) / 864e5, d = days(date), p = place.lat * R; let best = null;
  for (const s of SHOWERS) { let gap = Math.abs(of(day) - of(s.peak)); gap = Math.min(gap, 365 - gap); const H = mod(280.46062 + 360.98564737 * d + place.lon - s.ra) * R, dec = s.dec * R, alt = asin(sin(p) * sin(dec) + cos(p) * cos(dec) * cos(H)), az = mod(atan2(-cos(dec) * sin(H), sin(dec) * cos(p) - cos(dec) * cos(H) * sin(p)) / R);
    const hourly = s.rate * 10 ** (-s.fade * gap) * Math.max(0, sin(alt)); if (hourly > 1 && !(best?.hourly > hourly)) { let x = place.lat >= 0 ? (az - 90) / 180 : (((az + 90) % 360) / 180); if (x > 1.25) x -= 2; best = { name: s.name, hourly, peak: gap < 1, at: [.08 + .84 * x, clamp(1 - alt / R / 62, -.6, 1)] }; } }
  return best; }
// Starship: when the next one goes, and whether one is up there now. The Space Devs keep the list
export async function starship() {
  const api = 'https://ll.thespacedevs.com/2.3.0/', now = Date.now(), iso = t => new Date(t).toISOString().slice(0, 19) + 'Z';
  const all = (await json(`${api}launches/?search=Starship&mode=list&limit=5&net__gte=${iso(now - 6 * 864e5)}&net__lte=${iso(now + 864e5)}`)).results ?? [], up = all.filter(l => +new Date(l.net) < now && [3, 6].includes(l.status?.id)), next = all.find(l => +new Date(l.net) > now && l.status?.id === 1 && (l.net_precision?.id ?? 9) <= 1);
  let aloft = false; if (up.length) aloft = ((await json(`${api}spacecraft/?search=Ship&in_space=true&limit=20`)).results ?? []).some(c => /^Ship \d+/.test(c.name) && c.in_space !== false);
  return { aloft, since: up.length ? Math.max(...up.map(l => +new Date(l.net))) : 0, next: next ? +new Date(next.net) : 0 };
}
export function season(date, lat) {
  if (Math.abs(lat) < 23.4) return 'summer'; const i = Math.floor(((date.getMonth() + 10) % 12) / 3); return ['spring', 'summer', 'autumn', 'winter'][(i + (lat < 0 ? 2 : 0)) % 4];
}
export const snowFor = (s, lat) => { const cold = clamp((Math.abs(lat) - 30) / 25); return { winter: .16 + .3 * cold, spring: .1 + .07 * cold, summer: .04, autumn: .06 + .06 * cold }[s]; };

const RAIN = { 51: .15, 53: .25, 55: .4, 56: .2, 57: .4, 61: .4, 63: .65, 65: 1, 66: .4, 67: .9, 80: .4, 81: .7, 82: 1, 95: .8, 96: .9, 99: 1 }, SNOW = { 71: .35, 73: .65, 75: 1, 77: .3, 85: .45, 86: 1 };
export function fromCode(code, kmh = 8, from = 270, cloud = null) {
  const rain = RAIN[code] ?? 0, flakes = SNOW[code] ?? 0, fog = code === 45 || code === 48 ? 1 : rain > .6 || flakes > .5 ? .3 : 0;
  const cover = code <= 3 ? cloud === null ? [0, .25, .55, 1][code] : clamp(cloud / 100) : 1, wind = clamp(-sin(from * R) * kmh / 45, -1, 1) || 0;
  return { rain, flakes, fog, cover, wind, sea: clamp(kmh / 55 + (code >= 95 ? .35 : 0)), storm: +(code >= 95), name: code >= 95 ? 'stormy' : flakes ? 'snow' : rain ? (rain < .3 ? 'light rain' : 'rain') : fog ? 'fog' : cover > .8 ? 'cloudy' : cover > .3 ? 'some cloud' : 'clear' };
}
export const FAIR = { ...fromCode(1), name: null };
// what is lying on the ground: snow in metres, frost, ice on the lake and flood water, each from 0 to 1 except the snow
export const GROUND = { dry: {}, frost: { frost: 1, ice: .3 }, dusting: { snow: .02, ice: .25 }, deep: { snow: .45, ice: .8 }, flood: { flood: 1 } };
const json = async (url, ms = 6000) => { const r = await fetch(url, { signal: AbortSignal.timeout(ms) }); if (!r.ok) throw Error(r.status); return r.json(); };
async function warnings(place) {              // England publishes its real flood warnings. 1 is danger to life, 2 flooding expected, 3 possible, 4 over
  if (place.lat < 49.9 || place.lat > 55.8 || place.lon < -6.4 || place.lon > 1.8) return null;
  try { const all = (await json(`https://environment.data.gov.uk/flood-monitoring/id/floods?lat=${place.lat.toFixed(1)}&long=${place.lon.toFixed(1)}&dist=12`, 5000)).items ?? [], worst = Math.min(9, ...all.filter(w => !w.isTidal && w.severityLevel < 4).map(w => w.severityLevel)); return { 1: 1, 2: .85, 3: .32 }[worst] ?? 0; } catch { return null; }
}
export async function weather(place) {        // rounded to about 10km before it leaves the page, and nothing is kept
  const base = `https://api.open-meteo.com/v1/forecast?latitude=${place.lat.toFixed(1)}&longitude=${place.lon.toFixed(1)}&timezone=auto&current=weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,temperature_2m,snow_depth`;
  const [j, warned] = await Promise.all([json(base + '&daily=precipitation_sum,temperature_2m_mean&past_days=7&forecast_days=1').catch(() => json(base)), warnings(place)]), c = j.current, sum = a => a.reduce((t, v) => t + (v ?? 0), 0);
  const wet = sum(j.daily?.precipitation_sum ?? []), days = (j.daily?.temperature_2m_mean ?? []).slice(-5).filter(v => v !== null), mean = days.length ? sum(days) / days.length : 9, t = c.temperature_2m ?? 9, snow = c.snow_depth ?? 0;
  const ground = { snow, frost: snow > .01 || c.wind_speed_10m > 28 ? 0 : clamp((1.6 - t) / 2.6) * (c.cloud_cover > 85 ? .55 : 1), ice: clamp((-.5 - mean) / 5), flood: warned ?? .6 * clamp((wet - 90) / 110) };      // no warnings to read? then a very wet week will do
  return { ...fromCode(c.weather_code, c.wind_speed_10m, c.wind_direction_10m, c.cloud_cover), temp: Math.round(t), ground, tz: j.timezone };
}
export async function findCity(text) {
  const t = text.trim().toLowerCase(), known = CITIES.find(c => c.name.toLowerCase() === t);
  if (known) return known;
  const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=10&language=en&name=' + encodeURIComponent(text.trim()), { signal: AbortSignal.timeout(6000) }); if (!r.ok) throw Error(r.status);
  const all = (await r.json()).results ?? [], mine = Intl.DateTimeFormat().resolvedOptions().timeZone, g = all.find(c => c.timezone === mine && !(all[0]?.population > 2e5)) ?? all[0]; return g ? { name: g.name, lat: g.latitude, lon: g.longitude, tz: g.timezone } : null;
}

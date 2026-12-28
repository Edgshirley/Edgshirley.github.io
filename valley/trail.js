// The menu's little landscape: the whole journey in miniature, drawn in 2px blocks under the links. The wizard walks along its surface.
const SKIN = { spring: ['78b048', '50903a'], summer: ['6f9b48', '417a43'], autumn: ['a79c48', '85843a'], winter: ['f0f5f4', 'bcd1df'] };
const U = 2, HIGH = [5, 3, 6, 8, 4, 4];                       // how high the ground stands at the start and at each stop
let stops = [], width = 0;
const hash = n => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
export function ground(px) {                                   // height of the path in px, at a point px along the menu
  const x = px / U; if (!stops.length) return 8; let i = 0; while (i < stops.length - 2 && x > stops[i + 1]) i++;
  const t = Math.max(0, Math.min(1, (x - stops[i]) / (stops[i + 1] - stops[i]))), e = t * t * (3 - 2 * t); return Math.round(HIGH[i] + (HIGH[i + 1] - HIGH[i]) * e + Math.sin(x * .19) * .6 * Math.sin(t * Math.PI)) * U;
}
export function drawTrail(canvas, centres, season = 'summer') {
  const W = Math.ceil(canvas.parentElement.offsetWidth / U), H = Math.ceil(canvas.parentElement.offsetHeight / U); if (!W || !centres.length) return; width = W; stops = [Math.max(6, centres[0] / U - 18), ...centres.map(c => c / U)];
  canvas.width = W; canvas.height = H; const g = canvas.getContext('2d'), p = (x, y, c, w = 1, h = 1) => { g.fillStyle = '#' + c; g.fillRect(Math.round(x), Math.round(H - y - h), w, h); }, G = x => ground(x * U) / U;
  const [, lake, camp, top, town, sea] = stops, [grass, dark] = SKIN[season], cold = season === 'winter', shore = town + (sea - town) * .5, dry = top + (town - top) * .45, mix = (x, a, w = 7) => (x - a) / w + .5 > hash(x * 3.7);
  // far peaks, pale so the links stay easy to read
  for (const [c, h, w] of [[camp - 20, 8, 17], [camp + 13, 11, 20], [top - 15, 13, 20], [top + 7, 16, 22], [top + 25, 10, 16]]) for (let x = -w; x <= w; x++) { const y = h * (1 - Math.abs(x) / w) + 3 + 1.5 * hash(c + x); for (let k = 0; k < y; k++) p(c + x, k, y - k < 3 + 2 * hash(x) ? 'f4f7fa' : x > 0 ? '9fb4c9' : 'b7c8d8'); }
  for (let x = 0; x < W; x++) {                                // the ground itself, changing as the site does
    const h = G(x), wet = Math.abs(x - lake) < 17, beach = x > shore; if (beach) { for (let y = 0; y < 3; y++) p(x, y, y === 2 ? hash(x + y) > .7 ? 'c3dfe4' : '518fab' : '387391'); continue; }
    const zone = mix(x, dry) ? 'sand' : mix(x, lake + (camp - lake) * .5) ? 'high' : 'low', [a, b] = zone === 'sand' ? ['f3d26a', 'cb9a34'] : zone === 'high' ? (season === 'summer' ? [grass, dark] : ['f0f5f4', 'bcd1df']) : [grass, dark];
    for (let y = 0; y < h; y++) p(x, y, wet && Math.abs(x - lake) > 4 ? y === h - 1 && hash(x * 2) > .7 ? '9ac6d4' : '387391' : y === h - 1 ? a : y > h - 3 && hash(x * 5 + y) > .5 ? a : b); }
  const pine = (x, h) => { const y = G(x) - 1; p(x, y, '4a2f26'); for (let k = 0; k < h; k++) { const w = Math.max(0, Math.round((h - k) * .42)); p(x - w, y + 1 + k, k === h - 1 && cold ? 'f0f5f4' : '2a5e3f', w * 2 + 1); } };
  const round = (x, c) => { const y = G(x) - 1; p(x, y, '4a2f26', 1, 3); if (cold) { p(x - 2, y + 3, '736355'); p(x + 2, y + 3, '736355'); p(x - 1, y + 2, '736355'); p(x + 1, y + 4, '736355'); } else { p(x - 2, y + 2, c, 5, 2); p(x - 1, y + 4, c, 3); } };
  const leaf = { spring: ['e3a5b4', '7cb84a'], summer: ['417a43', '6a9a45'], autumn: ['cb6428', 'e4b43a'], winter: ['', ''] }[season]; for (let i = 0, x = lake + 24; x < camp - 28; i++, x += 9 + 5 * hash(i)) i % 3 === 1 ? pine(x, 6) : round(x, leaf[i % 2]);
  { const x = lake + 10, y = G(x) - 1, c = cold ? 'b29a69' : { spring: 'bcd264', summer: '6a9a45', autumn: 'd2b848' }[season]; p(x - 2, y, dark, 6); p(x, y + 1, '4a2f26', 1, 3); p(x - 4, y + 3, c, 9, 3); p(x - 3, y + 6, c, 7); p(x - 1, y + 7, c, 3); for (const k of [-4, -2, 2, 4]) p(x + k, y + 1, c, 1, 2); }          // the willow on its island
  for (const [d, h] of [[-13, 7], [21, 7], [26, 9], [31, 6]]) pine(camp + d, h);
  { const x = camp + 11, y = G(x) - 1; for (let k = 0; k < 5; k++) p(x - 4 + k, y + k, k < 4 ? 'dccfb6' : 'f6ecd2', 9 - k * 2); p(x, y, 'ee8a55', 1, 3); p(camp - 9, y, 'ee8a55', 2); p(camp - 9, y + 1, 'f7c98f'); }                                                                                              // tent and campfire
  for (const [d, w, h] of [[-19, 6, 5], [-12, 5, 7], [9, 7, 5], [17, 5, 8]]) { const x = town + d, y = G(x) - 1; p(x, y, 'f6ecd2', w, h); p(x + w - 2, y, 'dccfb6', 2, h); p(x + 1, y + h - 2, '5a4420'); } { const x = town + 11, y = G(x) + 4; p(x, y, '518fab', 5, 2); p(x + 1, y + 2, '72abc2', 3); p(x + 2, y + 3, 'e4b848'); }      // white houses and a blue dome
  { const x = town - 25, y = G(x) - 1; p(x, y, '6e4631', 1, 5); p(x - 2, y + 5, '417a43', 5); p(x - 3, y + 4, '417a43', 2); p(x + 2, y + 4, '417a43', 2); }
  p(shore - 2, 3, 'bf8d5e', sea + 9 - shore); for (let x = shore + 2; x < sea + 7; x += 5) p(x, 0, '6e4631', 1, 3);                                                                                                                                                                                       // jetty, then the dhow
  { const x = sea + 14; p(x - 1, 2, '6e4631', 13); p(x, 1, '4a2f26', 11); p(x + 11, 4, '6e4631', 2); p(x - 1, 3, '966544', 13); p(x + 6, 4, '4a2f26', 1, 9); for (let k = 0; k < 8; k++) p(x + 1 + k * .3, 5 + k, 'f6ecd2', Math.max(1, 10 - k * 1.25)); }
}

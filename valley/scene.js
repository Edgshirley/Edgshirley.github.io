const hex = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
// The living world. Four hand built pixel maps (valley, willow, camp, summit) store WHAT each pixel is, not its colour:
// red = colour ramp and step, green = material, blue = how far it can sway (or which tree it is).
// A second map holds how much snow each pixel needs before it turns white. The shader moves, snows on and colours it all.
const DAY = [
"1b4d89 215d9d 2b6dae 4289c3 6baad6 98cbe3 c4e3ec e3f0ec",
"8fa9c6 adc3d8 cbdae6 e4ecee f6f7f0 ffffff",
"2c4560 3a5876 4c6d8b 6283a0 7c9ab3 98b2c6 b7cbd8",
"7b9dbb 9cb9cf bcd1df d9e6ec f0f5f4 ffffff",
"1d3b4c 284c5e 366072 4a7688 638d9d 80a5b2 9fbdc6 bfd3d7",
"0d2226 14332f 1c4738 2a5e3f 417a43 6a9a45 9aba50 cbd766",
"1a1416 2e1f1c 4a2f26 6e4631 966544 bf8d5e e0bb86",
"142c26 1f4433 2f5f3c 4a7d42 6f9b48 9bb652 c6cd66 e6e08a",
"1c4460 285a78 387391 518fab 72abc2 9ac6d4 c3dfe4 f4faf5",
"1a1a24 4a1f2a 8c2f2f c8503a ee8a55 f7c98f fff0cf 553628 94623c d49c5c",
"8a5a74 d8c0c8 f4e6e2 ffffff fff2b0 f2c23e",
"2c2444 46305c 68447a 8f5f98 b985b4 dcb0cc",
"5a2c24 8a4428 b8642e d98a3e efb45c",
"4a4450 7d7078 b0a298 dccfb6 f6ecd2",
"5a4420 7d5c22 a67a28 cb9a34 e4b848 f3d26a fbe79a",
"4a2c2c 6e4236 93603f b5824f d0a26c e4c190 f2dcb6"
];
const SPECIAL = {
  sunset: { 0: '2f3a6e 494a80 6d5a8e 97688f c47c86 e69a7c f6c084 fde3ae', 1: '8a7299 b08a9f d6a69f f2c5a2 ffe0b4 fff2d2', 2: '3a3560 504672 6c5a84 8f7296 b58e9f d6ac9f f0cda8', 3: '8f7fa6 b99bb0 dfb7b0 f6d3b4 ffe7c4 fff5dc', 4: '2b3050 3d4160 54536f 6f677e 8e7d8a ae9592 cdb09a e8ccaa', 8: '26305c 3a3f70 585487 7f6a95 ad8297 d7a08f f3c58f fff0c4' },
  sunrise: { 0: '34508a 4f68a2 7584b4 a09fc2 cfb2be f0c8b2 fcdfb4 fff2d2', 1: '8a92b6 b0b2c8 dac2ca f6d8ca ffeadc fff8ee', 2: '3c4a70 566388 737c9e 959ab2 bcb3c0 e0c6c2 f8dccb', 3: '8c9cc0 b4b8d2 dccfd8 f6e2dc ffeee4 fffaf2', 4: '2f4258 45586c 5d6e7f 788693 97a0a5 b6b4b0 d2c6ba e9d8c8', 8: '2c426e 40588a 5c73a0 8089b0 aca0b8 d9b6b8 f6d0b8 fff0d8' },
  night: { 0: '050818 090e2a 101640 1a2258 2a3474 46509a 6e70b8 a39cd0', 1: '16244a 22365f 344d78 4c6b94 6d8db0 9ab4cc', 2: '0d1730 142142 1d2e55 294069 395580 4f6f99 6d8db2', 3: '2c4268 3f5a84 587aa3 789bbf 9fbed6 c8dcea', 4: '08131f 0c1c2b 12283b 1a364c 24465f 315973 426f88 57879d', 8: '060e22 0a1834 102549 1a3762 284f7e 42719c 74a0c0 d2e4ee' },
};

// extra colour rows: 16 to 19 four kinds of broadleaf tree, 20 willow, 21 desert sand
const SAND = 'a26a2c c08436 d89e48 e9b85e f4cf7c fbe2a0 fdeec0', BROAD = { summer: Array(4).fill(DAY[5]),
  spring: ['123a24 1c5030 2f7038 4f9440 7cb84a a6d25c c8e478 e6f4a0', '143a20 23562c 3f7a34 66a03e 92c04c b8d85e d6ea84 eef6ae', '143a2a 1f5236 32743c 58983f 86ba4c aed45c cce680 e8f4a6', '5a2f4a 7e4562 a5627e c9839a e3a5b4 f2c4cc fbdfe0 fff2ef'],
  autumn: ['3a1612 5a2016 80301a a8461f cb6428 e58a36 f4b04e fcd67e', '3a2410 5a3814 80521a a87420 cb9428 e4b43a f3cf5a fbe68c', '2e2a14 484018 685a20 8c7a2a ae9a34 ccb84a e0d06a f0e698', '3a1016 56181c 7a2422 9c3426 bf4a2c dc6a38 ee8f52 f9bd80'],
  winter: ['1f1c1c 302a28 443a35 5a4d44 736355 8d7b69 a69684 c2b5a4', '1e1c1e 2f2b2c 443d3b 5b524d 736860 8d8176 a69b8f c2b8ac', '241c1a 372a25 4d3b33 664f43 7f6655 987f6c b19a87 cab7a5', '1b1f22 2a3033 3e4545 555c58 6e746c 888c82 a3a59a bfc0b4'] };
const SEASON = { summer: {}, spring: { 7: '16361f 21502a 34702f 50903a 78b048 a2cc58 c6e070 e6f2a0', 14: '3a5a22 4e7a2a 6a9834 8cb43e aecb50 cade6c e4ee98', 20: '1e4426 2f6230 4a803a 6e9e44 96ba50 bcd264 d8e484 eef4b0', 10: 'c0607e e890a4 f8c4cc ffffff fff2b0 f2c23e' },
  autumn: { 7: '1c2a1c 2e3f24 465429 646c30 85843a a79c48 c4b45c ddd084', 14: '4e3a20 6c5228 8c6c32 ab863e c6a150 dabb6c ead494', 20: '2c2c14 46421a 665c20 8c7a28 b29a34 d2b848 e8d06a f6e79c', 4: '3a4040 545148 706250 8e7558 ac8e68 c2a884 d2c0a4 e0d8c8' },
  winter: { 7: '1a2c28 26402f 37563a 4d6b45 67835a 859a6c a4b283 c4caa2', 14: '34382a 474a32 5c5a3c 726c4a 8b815c a69a76 c2b698', 20: '30291f 463a28 5f4e33 7a6641 967f52 b29a69 cbb486 e0cda4', 4: '1f3338 2c4348 3c5356 4f6466 667a7a 80918f a0adaa c2cbc8', 10: '7a6470 a8929c c8b8b8 d8d0cc cfc4a4 b0a070' } };

const LIME = '46425a 625b70 807685 9d9190 b8aa9c cfc0a8 e1d3b6 eee2c6 f8efd8 fffaea';
const ROWS = 23, PALS = {};
const TINT = {
  day: c => c,
  sunset: ([r, g, b]) => [r * 1.08 + 12, g * .84 + 2, b * .76 + 14],
  sunrise: ([r, g, b]) => [r * .98 + 14, g * .9 + 8, b * .86 + 20],
  night: ([r, g, b]) => { const l = r * .3 + g * .59 + b * .11; return [(r * .6 + l * .4) * .26 + 3, (g * .6 + l * .4) * .4 + 6, (b * .5 + l * .5) * .6 + 16]; },
};
export const TIMES = ['sunrise', 'day', 'sunset', 'night'];
export function palette(time, season) {
  return PALS[time + season] ??= (() => { const out = new Float32Array(16 * ROWS * 3), ramps = [...DAY, ...BROAD[season], DAY[5], SAND, LIME];
    for (let r = 0; r < ROWS; r++) { const own = SPECIAL[time]?.[r], cs = (own ?? SEASON[season][r] ?? ramps[r]).split(' ').map(hex).map(own ? c => c : TINT[time]);
      for (let i = 0; i < 16; i++) out.set(cs[Math.min(i, cs.length - 1)], (r * 16 + i) * 3); }
    return out; })();
}

// the lantern walk, from the wizard's rock round the lake and up into the forest: [x, y, how near]
export const LAMPS = [[266, 308, 2], [287, 303, 2], [309, 300, 2], [331, 298, 2], [353, 296, 1], [375, 294, 1], [397, 292, 1], [419, 290, 1], [440, 287, 1], [460, 282, 1], [478, 275, 1], [493, 268, 1], [503, 260, 0], [503, 252, 0], [500, 245, 0], [506, 238, 0], [517, 233, 0], [528, 228, 0], [538, 223, 0], [547, 218, 0]];
const FRAG = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArray;
uniform sampler2DArray maps, snows; uniform sampler2D pal, sprites; uniform vec2 view, orgA, orgB, birds[7], moon, sunAt, H, C;
uniform float time, blend, night, dusk, snowy, alp, cover, rain, flakes, fog, wind, drift, moonTurn, moonOn, warm, work, K, aurora, sea, storm, farm, bow, wolf, yule, party, dust, flood, frost, ice, deep, row, meteors, orbit, climb, merry, skate; uniform vec2 radiant; uniform int A, B; uniform vec3 sunDir; out vec4 o;
float hash(vec2 v){ return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 v){ vec2 i = floor(v), f = fract(v); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float bayer(ivec2 c){ int m[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(m[(c.y & 3) * 4 + (c.x & 3)]) + .5) / 16.; }
bool open;                                         // true where the pixel is bare sky, so the smooth clouds can go there
vec3 P(int row, int i){ return texelFetch(pal, ivec2(i, row), 0).rgb; }
ivec3 at(int k, ivec2 p){ return ivec3(texelFetch(maps, ivec3(clamp(p, ivec2(0), ivec2(959, 359)), k), 0).rgb * 255. + .5); }
float gust(vec2 p){ return (1. + sea * .9) * (sin(time * 1.1 - p.x * .024) * .62 + sin(time * 2.3 - p.x * .061 + p.y * .03) * .38) * (.8 + abs(wind)) + wind * .4; }
int sway(int k, ivec2 q, ivec3 d){                // how many whole pixels this pixel is pushed sideways right now
  float a = d.g == 2 ? (k == 1 ? 3. : 1.3) : d.g == 3 ? 1.5 : d.g == 4 ? (k == 0 ? 1. : k == 5 ? .9 : k >= 2 ? 1.9 : 1.6) : 0.;
  return clamp(int(floor(a * float(d.b) / 255. * gust(vec2(q)) + .5)), -3, 3); }
// open water in real perspective: swell rolls in from the horizon, and the harder it blows the higher, shorter and whiter it gets
float swell(vec2 w, out float slope){ float a = w.y * .21 + w.x * .05 + time * 1.15, b = w.y * .37 - w.x * .11 + time * 1.7, c = w.y * .83 + w.x * .21 + time * 2.6; slope = cos(a) * .55 + cos(b) * .35 + cos(c) * .3; return sin(a) * .55 + sin(b) * .32 + sin(c) * .16; }
float lift(float x){ float s; return swell(vec2(x * .06, 45.), s) * (.7 + sea * 5.); }                 // how high the water stands along the hull right now
ivec3 ocean(ivec2 p, ivec3 own){
  float z = 5040. / max(1., float(p.y) - 214.), s; vec2 w = vec2((float(p.x) - 480.) * z / 560., z); float near = clamp(26. / (z * .35), 0., 1.), h = swell(w, s), chop = noise(vec2(w.x * 1.1 + time * .5, w.y * 1.6 + time * 1.1)) - .5;
  int st = own.r / 16 == 8 ? own.r - 128 : 2; float amp = (.35 + sea * 2.1) * near; st = clamp(int(floor(float(st) - sea * .8 + (s * .9 + chop * 1.5) * amp + .5)), 0, 5);
  float calmGlint = noise(vec2(float(p.x) * .045 + float(p.y) * 7.7 + time * .35, float(p.y) * .8)); if (calmGlint > .88 + sea * .1) st = 6;
  float crest = h + chop * 1.3 - (1.62 - sea * 1.05) - (1. - near) * .1; if (sea > .16 && crest > 0.) st = crest > .16 ? 7 : 6;                 // whitecaps
  if (sea > .45 && noise(vec2(w.x * .5 - w.y * .2, w.y * 2.2 + time * 1.4)) > .84 - sea * .06) st = max(st, 5);                                  // streaks of blown foam
  return ivec3(128 + st, 1, 0); }
bool shipAt(ivec2 p, out ivec3 d){                 // the dhow lives on its own sheet, so she can lift, pitch and tug at her lines
  float a = (sin(time * .83) * .6 + sin(time * 1.31 + 1.) * .4) * (.003 + sea * .02), up = lift(664.) * .55; vec2 q = vec2(p) - vec2(664., 322. - up); q = vec2(q.x * cos(a) + q.y * sin(a), -q.x * sin(a) + q.y * cos(a)); ivec2 b = ivec2(floor(q + vec2(690., 322.) + .5));
  if (b.x < 0 || b.y < 0 || b.x > 959 || b.y > 359) return false;
  for (int j = -2; j <= 2; j++) { ivec3 e = at(6, b + ivec2(j, 0)); if (e.g == 4 && sway(5, b, e) == -j) { d = e; return true; } }
  d = at(6, b); return d.r > 0 && d.g != 4; }
float bank(int k, ivec2 p){ vec2 e = k == 0 ? (vec2(p) - vec2(494., 320.)) / vec2(162., p.y < 320 ? 16. : 15.) : (vec2(p) - vec2(590., 288.)) / vec2(p.x < 590 ? 452. : 520., p.y < 288 ? 43. : 48.); return length(e); }
float land(int k, ivec2 p){ vec2 v = vec2(p); float n = noise(vec2(v.x * .011, v.y * .075)) * .6 + noise(vec2(v.x * .031 + 9., v.y * .2)) * .4; return bank(k, p) + (n - .5) * (k == 0 ? 1.5 : .5); }
bool drowned(int k, ivec2 p, ivec3 d){       // low ground goes first; the knoll, trees and rushes stay standing
  if (flood < .02 || k > 1 || d.g == 1) return false; int r = d.r / 16; if (!(d.g == 0 || d.g == 3) || !(r == 7 || r == 14 || (r == 6 && (d.g == 3 || k == 1)) || (r == 5 && d.g == 0))) return false;
  if (k == 1 && p.x > 545 && p.x < 722 && p.y > 230 && p.y < 285) return false;       // the willow's island stays an island
  if (k == 0 ? p.y < 262 || float(p.y) > 303. + 84. * pow(max(0., float(p.x) - 200.) / 150., 1.7) : p.y < 222 || p.y > 342) return false;
  return land(k, p) < 1. + flood * (k == 0 ? 3.1 : .62) + (hash(vec2(p)) - .5) * .05; }
ivec3 still(int k, ivec2 p){                  // flood water lies flat and holds the sky, with the trees upside down in it
  int wob = int(floor(sin(float(p.y) * 1.1 + time * 1.3) * (.6 + sea * 2.) + .5)); ivec2 q = p + ivec2(wob, 0);
  for (int n = 1; n < 17; n++) { ivec3 e = at(k, q - ivec2(0, n)); if (e.g == 8 || e.g == 9 || e.g == 2 || (k == 1 && e.g == 0 && e.r / 16 == 6)) { ivec3 m = at(k, q - ivec2(0, n * 2)); return m.g == 8 || m.g == 9 || m.g == 2 ? ivec3(128 + 1 + (m.r % 16) / 4, 1, 0) : ivec3(128 + 4, 1, 0); } if (e.g == 1) break; }
  float v = float(p.y - 262) / 98.; int st = 5 - int(floor(v * 2.2 + (noise(vec2(float(p.x) * .02, float(p.y) * .35)) - .5) * 1.6 + .5)); if (noise(vec2(float(p.x) * .05 + float(p.y) * 5.3 + time * .3, float(p.y) * .9)) > .87 - sea * .2) st = 6; if (rain > 0. && hash(vec2(p) + floor(time * 9.)) > 1. - rain * .03) st = 7; return ivec3(128 + clamp(st, 2, 7), 1, 0); }
ivec3 scene(int k, ivec2 p, out ivec2 src){
  src = p; if (p.y < 0) return ivec3(0);
  ivec3 own = at(k, p), hit = own; bool found = false;
  for (int j = -3; j <= 3; j++) { ivec2 q = p + ivec2(j, 0); ivec3 d = at(k, q);
    if (d.g >= 2 && d.g <= 4 && sway(k, q, d) == -j && !(d.g == 3 && drowned(k, q, d))) { hit = d; src = q; found = true; } }
  if (found) return hit;
  if (drowned(k, p, own) || (own.g == 1 && k < 2 && flood > .3 && (k == 0 || land(1, p) > .84))) return still(k, p);
  if (k == 5 && own.g != 13 && p.x > 450 && p.x < 880) { ivec3 d; float line = 324. - lift(float(p.x)); bool wet = float(p.y) > line && own.g == 1;
    if (!wet && shipAt(p, d)) return d;
    if (wet) { float gap = float(p.y) - line; int m = int(2. * line - float(p.y)); m += int(sin(float(p.y) * 1.3 + time * 2.) * (1. + sea)); ivec3 o = ocean(p, own); if (shipAt(ivec2(p.x, int(line) - 1), d) && d.r > 0) { if (gap < 1. + sea * 2.4 && noise(vec2(float(p.x) * .16 + time * .8, time * .6)) > .56 - sea * .5) return ivec3(128 + (sea > .4 ? 7 : 6), 1, 0); }
      if (sea < .7 && shipAt(ivec2(p.x + int(sin(float(p.y) * .9 + time * 1.6) * 2.), m), d) && noise(vec2(float(p.x) * .06 + float(p.y) * 3., float(p.y) * .7 + time)) < .62 - sea * .4) { int rr = d.r / 16; return ivec3(rr == 13 ? 128 + 5 : rr == 6 ? 128 + 1 : 128 + 2, 1, 0); } return o; } }
  if (k == 1) { int bob = int(floor(sin(time * 1.2) * .9 + .5)); ivec3 up = at(k, p - ivec2(0, bob));
    if (up.g == 7) return up; if (own.g == 7) return at(k, p + ivec2(0, 24)); }
  if (own.g == 1 && k < 2 && ice > .01 && bank(k, p) + (noise(vec2(p) * vec2(.05, .16)) - .5) * .35 > 1.04 - ice * .8) { float v = noise(vec2(float(p.x) * .018, float(p.y) * .11)), crack = abs(noise(vec2(float(p.x) * .035 + 3., float(p.y) * .16)) - .5); return ivec3(48 + (crack < .012 ? 0 : v > .6 ? 2 : 1), 15, 0); }
  if (own.g == 1) { float d = max(0., float(p.y - (k == 1 ? 236 : k == 0 ? 304 : k == 3 ? 196 : k == 4 ? 230 : 214)) / 100.), wild = 1. + sea * 1.5;
    if (k < 5) { int s = int(floor((sin(float(p.y) * .83 + time * 1.5 * wild) * (.5 + d * 2.) + sin(float(p.y) * .31 - time * .9 * wild) * d * 1.6) * wild + .5));
      ivec3 w = at(k, p + ivec2(s, 0)); if (w.g == 1) own = w;
      if (k != 3 && noise(vec2(float(p.x) * .045 + float(p.y) * 7.7 + time * .35 * wild, float(p.y) * .8)) > .88 - sea * .14) own.r = 8 * 16 + 6;
      if (k == 3 && sea > .35 && noise(vec2(float(p.x) * .3 + time * .4, float(p.y) * 1.9)) > 1.02 - sea * .24) own.r = 8 * 16 + 7;
    } else own = ocean(p, own);
    if (rain > 0. && hash(vec2(p) + floor(time * 9.)) > 1. - rain * .025) own.r = 8 * 16 + 7; }
  return own; }
float seg(vec2 p, vec2 a, vec2 b){ vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)); }
void camp(ivec2 p, ivec2 px, ivec3 d, inout vec3 c){
  vec2 q = vec2(p) - vec2(664., 318.); float t = floor(time * 10.) / 10., flick = .86 + .14 * noise(vec2(t * 3., 1.));
  float reach = length(q * vec2(1., 1.5)) / (96. * flick), dark = max(night, dusk * .7);
  if (d.r / 16 != 0 && reach < 1. && dark > .02) { float k = floor((1. - reach) * 6. + bayer(px)) / 6.; c = mix(c, min(vec3(1), c * vec3(2.6, 1.12, .62) + vec3(.2, .07, .01)), k * dark * .8); }
  if (night > .3 && d.r / 16 == 9 && p.x > 716 && p.x < 790 && p.y > 266) c = mix(c, vec3(1., .72, .36), .75 * night);
  float side = 643., tip = 659. + floor(sin(time * 2.2) * 5. + .5); if (seg(vec2(p), vec2(side, 306.), vec2(tip, 283.)) < .8 && p.y < 307) c = P(6, 4);
  if (p.y == 286 && abs(q.x) < 11. && hash(vec2(p.x, floor(time * 4.))) > .8) c = vec3(1., .88, .6);
  float h = (2. - q.y) / 21., w = abs(q.x + sin(q.y * .5 + time * 6.) * h * 1.6) / 11.;     // flames licking the pot
  float f = 1.16 - w - h * .9 + (noise(vec2(q.x * .33, q.y * .22 + time * 7.)) - .5) * 1.1;
  if (q.y < 2. && h < 1. && f > .34) c = f > .95 ? vec3(1., .95, .68) : f > .72 ? vec3(1., .78, .32) : f > .5 ? vec3(.96, .52, .2) : vec3(.82, .27, .16);
  vec2 e = vec2(p) - vec2(664., 284.); float up = -e.y;                                  // steam, drifting with the wind
  if (up > 0. && up < 92.) { float k = up / 92., mid = sin(up * .07 - time * 1.1) * 7. * k + wind * up * .5 + up * .1, wid = 6. + k * 17.;
    float s = noise(vec2((e.x - mid) * .1, up * .07 - time * 1.05)) * (1. - k) * (1. - abs(e.x - mid) / wid) * 1.7; if (abs(e.x - mid) < wid && s > .3 + bayer(px) * .34) c = mix(c, P(1, 5), .72); }
  for (int i = 0; i < 3; i++) { vec2 z = vec2(p) - (i == 0 ? vec2(524., 210.) : i == 1 ? vec2(474., 223.) : vec2(573., 221.)); float u = -z.y / 22.; if (u > 0. && u < 1. && abs(z.x - sin(z.y * .25 + time + float(i)) * 1.5 * u - wind * 7. * u) < .7 + u * 1.6 && hash(vec2(z.x, floor(z.y + time * 5.))) > .25 + u * .6) c = mix(c, P(1, 4), .75); }
  for (int i = 0; i < 6; i++) { float a = fract(time * .32 + float(i) * .173), x = sin(float(i) * 9. + time * 1.4) * 8. + wind * a * 40.; if (length(q - vec2(floor(x), floor(-14. - a * 66.))) < .8 && a < .8) c = vec3(1., .66, .25); } }
void walkers(int k, ivec2 p, ivec3 d, inout vec3 c){
  int f; if (k == 5) return;
  if (k == 4) { if (d.g == 13 || d.g == 14 || p.y < 280 || p.y > 330) return; f = int(mod(time * 3.2, 2.));                    // two streams of people and camels through the market
    for (int l = 0; l < 2; l++) { int x = l == 0 ? p.x - int(mod(time * 7. + 560., 1420.)) + 400 : 380 - (p.x - 980 + int(mod(time * 5.5 + 500., 1420.))), y = p.y - (l == 0 ? 279 : 283); if (x < 0 || x > 370 || y < 0 || y > 46) continue;
      vec4 s = texelFetch(sprites, ivec2(x, 160 + y + f * 48), 0); if (s.g > .5) { int v = int(s.r * 255. + .5); c = P(v / 16, v % 16); } } return; }
  if (k == 0) { if (work < .5 || farm < bayer(p)) return; bool mow = work < 1.5; f = int(mod(time * (mow ? 2.4 : 1.8), 4.));                 // the farmer: mowing in autumn, sowing in spring
    ivec2 q = p - ivec2(mow ? 528 : 400 + int(mod(time * 3., 260.)), 326); if (q.x < 0 || q.x >= (mow ? 48 : 40) || q.y < 0 || q.y > 33) return;
    vec4 s = texelFetch(sprites, ivec2(q.x + (mow ? 8 + f * 48 - 2 : 208 + f * 40), q.y + 96), 0); if (s.g > .5) { int v = int(s.r * 255. + .5); c = P(v / 16, v % 16); } return; }
  if (d.g == 13 || d.g == 14) return;
  if (k == 3) { if (d.r / 16 != 14) return; f = int(mod(time * 2.5, 2.));                     // the caravan, at its true distance
    ivec2 q = ivec2(690 - int(mod(time * 1.6 + 60., 330.)), 278 + int(floor(sin(time * .02) * 2.))); q = ivec2(p.x - q.x, p.y - q.y); if (q.x < 0 || q.x > 110 || q.y < 0 || q.y > 11) return;
    vec4 s = texelFetch(sprites, ivec2(110 - q.x, q.y + f * 16), 0); if (s.g > .5) { int v = int(s.r * 255. + .5); c = P(v / 16, v % 16); }
    else if (q.y == 9 && texelFetch(sprites, ivec2(112 - q.x, 8 + f * 16), 0).g > .5) c = P(21, 1); return; }
  if (wolf > .5) { int howl[10] = int[10](4, 12, 60, 56, 120, 248, 248, 504, 424, 424); int cx = 560, top = 200 + int(texelFetch(sprites, ivec2(cx + 3, 95), 0).r * 255. + .5) - 9; ivec2 q = p - ivec2(cx, top);
    if (q.x >= 0 && q.x < 9 && q.y >= 0 && q.y < 10 && ((howl[q.y] >> (8 - q.x)) & 1) == 1) { c = q.x == 8 || ((howl[q.y] >> (7 - q.x)) & 1) == 0 ? vec3(.62, .70, .84) : q.x < 2 ? vec3(.16, .20, .31) : vec3(.29, .35, .49); return; } }
  bool herd = alp > .35; int crest = 200 + int(texelFetch(sprites, ivec2(clamp(p.x, 0, 959), 95), 0).r * 255. + .5);
  float speed = herd ? 7. : 3.; int x0 = int(mod(time * speed + (herd ? 130. : 330.), 1160.)) - 160, qx = 150 - (p.x - x0); f = int(mod(time * (herd ? 4. : 2.), 2.));
  if (qx < 0 || qx > 150) return; int qy = p.y - (crest - 11); if (qy < 0 || qy > 13 || p.y > crest + 1) return;
  vec4 s = texelFetch(sprites, ivec2(qx, qy + (herd ? 32 : 64) + f * 16), 0); if (s.g > .5) { int v = int(s.r * 255. + .5); c = P(v / 16, v % 16); } }
void visitors(vec2 q, inout vec3 c){
  if (yule > .5) { float gap = 34., t = mod(time, gap), x = t * 46. - 130., y = view.y - 292. - 26. * sin(t * .22) + 3. * sin(t * 2.1); vec2 e = floor(q - vec2(x, y));      // Christmas Eve, and somebody is working late
    int deer[6] = int[6](10, 6, 126, 124, 68, 130), sled[7] = int[7](24, 60, 316, 510, 510, 252, 1023);
    for (int i = 0; i < 4; i++) { vec2 z = e - vec2(26. + float(i) * 11., floor(1.5 * sin(t * 6. + float(i)))); if (z.x >= 0. && z.x < 8. && z.y >= 0. && z.y < 6. && ((deer[int(z.y)] >> (7 - int(z.x))) & 1) == 1) c = i == 3 && z.x > 6. && z.y == 2. ? vec3(1., .22, .16) : vec3(.62, .44, .32); }
    vec2 z = e - vec2(8., 0.); if (z.x >= 0. && z.x < 10. && z.y >= 0. && z.y < 7. && ((sled[int(z.y)] >> (9 - int(z.x))) & 1) == 1) c = z.y < 1. ? vec3(.95) : z.y > 5. ? vec3(.92, .74, .36) : vec3(.78, .18, .18);
    if (e.y == 3. && e.x > 17. && e.x < 60. && mod(e.x, 2.) < 1.) c = mix(c, vec3(.92, .74, .36), .7);
    if (e.x < 8. && e.x > -70. && abs(e.y - 5. - 4. * sin(e.x * .13)) < 6. && hash(vec2(floor(q.x), floor(q.y) + floor(time * 5.))) > .93 - .0 + (-e.x) * .0009) c = mix(c, vec3(1., .88, .55), 1. + e.x / 72.); }
  if (party > .5) for (int i = 0; i < 4; i++) { float w = time / 2.7 + float(i) * .27, n = floor(w) + float(i) * 57., t = fract(w) * 2.7; vec2 o = vec2(view.x * (.4 + .54 * hash(vec2(n, 1.))), view.y - 322. + 74. * hash(vec2(n, 2.))); if (t < .6) { if (abs(q.x - floor(o.x)) < .5 && abs(q.y - mix(view.y - 150., o.y, t / .6)) < 3.) c = vec3(1., .85, .6); continue; } t -= .6;       // midnight, New Year
      vec2 e = q - floor(o) - vec2(0., t * t * 9.); float a = atan(e.y, e.x) / 6.2832 * 22., l = length(e), sp = hash(vec2(floor(a + .5) + 22. * step(a + .5, 0.), n)), R = (26. + 16. * hash(vec2(n, 5.))) * (1. - exp(-t * 3.2)) * (.72 + .28 * sp), pick = hash(vec2(n, 6.)); vec3 hue = pick < .25 ? vec3(1., .78, .36) : pick < .5 ? vec3(1., .42, .46) : pick < .75 ? vec3(.45, .9, .82) : vec3(.78, .66, 1.);
      float fade = smoothstep(2.1, .7, t); if (l < R + 1. && l > R * .45 && abs(fract(a + .5) - .5) * l / 22. * 6.2832 < .75) c = mix(c, l > R - 2. ? vec3(1., .97, .88) : hue, fade * smoothstep(R * .4, R, l)); c += hue * .16 * fade * exp(-l / 38.) * exp(-t * 2.); } }
float fbm3(vec2 v){ return noise(v) * .55 + noise(v * 2.1 + 7.) * .3 + noise(v * 4.3 + 3.) * .15; }
// a launch, seen from the next valley over: up, over, staging, and the booster coming home while the ship carries on
vec2 path(float h){ return vec2(view.x * (view.x < 500. ? .5 : .66) + 150. * pow(h, 2.1), view.y - 190. - h * (view.y - 212.)); }
float puff(float a, ivec2 px){ return floor(clamp(a, 0., 1.) * 5. + bayer(px) * .98) / 5.; }
void starship(ivec2 px, float dark, inout vec3 c){
  if (climb < 0.) return; vec2 q = vec2(px); float T = 21., h = pow(min(climb, T) / T, 1.55), lowSun = clamp(dusk * 1.3, 0., 1.), over = smoothstep(T, T - 3., climb); vec2 at = path(h), ahead = normalize(path(h + .01) - at), side = vec2(-ahead.y, ahead.x);
  float up = (view.y - 190. - q.y) / (view.y - 212.); vec3 white = mix(mix(vec3(.97, .97, .98), vec3(1., .74, .58), lowSun), vec3(.27, .31, .47), dark), shade = mix(mix(vec3(.74, .80, .88), vec3(.72, .46, .56), lowSun), vec3(.15, .18, .32), dark);
  if (up > -.02 && up < h) { float age = climb - T * pow(max(up, 0.), 1. / 1.55), hot = exp(-age * .9), thin = smoothstep(.85, .45, up), n = noise(vec2(q.x * .10, q.y * .10 + time * .1)), wide = 1.4 + min(age, 26.) * mix(.95, .42, thin) * (.6 + .8 * n), x = q.x - path(max(up, 0.)).x - (noise(vec2(q.y * .025, 4.)) - .4) * age * 1.1 - wind * age * .7;
    float a = smoothstep(wide, wide * .35, abs(x)) * mix(.36, .95, thin) * smoothstep(50., 16., age) * (.55 + .7 * n); vec3 tint = mix(x < wide * .12 ? white : shade, vec3(1., .72, .38), hot * .75); c = mix(c, tint, puff(a, px)); }
  float glow = exp(-length(q - at) / mix(26., 46., dark)) * over; c += vec3(1., .62, .30) * puff(glow, px) * mix(.16, .62, dark);
  if (climb < 7.) { float l = length((q - path(0.)) * vec2(.55, 1.)); c += vec3(1., .55, .24) * puff(exp(-l / 60.), px) * mix(.18, .7, dark) * smoothstep(7., 3., climb) * smoothstep(0., .8, climb); }      // the whole ridge lights up first
  vec2 e = q - at; float along = dot(e, ahead), across = dot(e, side); bool both = climb < 13.5; float tail = both ? -6. : -3.;
  if (h > .5) { float back = tail - along, spread = 1.5 + back * mix(.30, .62, smoothstep(.5, .9, h)); if (back > 0. && back < 74.) { float edge = abs(across) / spread; float a = smoothstep(1., .55, edge) * (.35 + .65 * smoothstep(.35, .9, edge)) * exp(-back / 30.) * smoothstep(.5, .7, h) * over; c = mix(c, mix(vec3(.80, .90, 1.), vec3(.98, .80, .72), lowSun * .7), puff(a * .72, px)); } }      // thin air lets the plume bloom
  if (over > .05 && climb < T) { float flame = both ? 15. + 4. * sin(time * 31.) : 7. + 2. * sin(time * 37.); if (abs(across) < 1.6 && along < tail && along > tail - flame) c = along > tail - flame * .4 ? vec3(1., .98, .90) : along > tail - flame * .75 ? vec3(1., .78, .40) : vec3(.96, .50, .26);
    if (abs(across) < 1.6 && along >= tail && along < 7.) c = (both && along < 0. ? 0. : 1.) + along * .0 > .5 ? (across < 0. ? vec3(.93, .95, .97) : vec3(.20, .22, .28)) * mix(1., .72, dark) : (across < 0. ? vec3(.80, .83, .87) : vec3(.55, .59, .66)) * mix(1., .72, dark); if (abs(across) < 2.6 && along > 3. && along < 5.) c = mix(c, vec3(.3, .32, .38), .7); }
  if (climb > 13.5 && climb < 27.) { float u = (climb - 13.5) / 13.5; vec2 sep = path(pow(13.5 / T, 1.55)), home = path(0.) - vec2(9., -8.), b = mix(mix(sep, sep + vec2(26., -34.), u), mix(sep + vec2(26., -34.), home, u), u), w = q - b; bool burn = u < .16 || u > .74;
    if (abs(w.x) < 1.1 && abs(w.y) < 4.) c = w.x < 0. ? vec3(.86, .89, .93) * mix(1., .6, dark) : vec3(.5, .54, .6) * mix(1., .6, dark); if (burn) { if (abs(w.x) < 1.1 && w.y >= 4. && w.y < 11. + 3. * sin(time * 33.)) c = w.y < 7. ? vec3(1., .97, .86) : vec3(1., .66, .32); c += vec3(1., .6, .3) * puff(exp(-length(w - vec2(0., 6.)) / 12.), px) * mix(.15, .5, dark); } } }
vec3 sky(ivec2 px, vec3 c){
  vec2 q = vec2(px); float veil = smoothstep(.55, 1., cover);
  float dark = smoothstep(.35, 1., night) * (1. - veil), full = moonOn * smoothstep(-.6, 1., sunDir.z);
  if (merry > .01 && night > .35) { float go = smoothstep(.35, 1., night) * (1. - .6 * veil) * merry;      // the festive northern lights: two slow ribbons, green at the foot and violet above
    for (int i = 0; i < 2; i++) { float n = float(i), x = q.x * .008 + n * 3.1, foot = view.y * (.43 - .13 * n) + sin(x * 1.6 + time * .10 + n) * 22. + sin(x * 3.9 - time * .17) * 9., h = (foot - q.y) / (view.y * .31); if (h <= 0. || h >= 1.) continue;
      float ray = .35 + .65 * noise(vec2(q.x * .13 + sin(time * .2 + n) * 3., time * .2 + n * 9.)), a = smoothstep(0., .07, h) * pow(1. - h, 1.6) * ray * (.5 + .5 * noise(vec2(x * 1.5, time * .08 + n))); c += mix(vec3(.14, .84, .54), vec3(.56, .28, .84), smoothstep(.1, .65, h)) * max(0., floor(a * 8. + bayer(px) - .5)) / 8. * go * (.68 - .2 * n); } }
  if (dark > .01) { float up = smoothstep(view.y - 95., view.y - 260., q.y), by = bayer(px) - .5;
    // the milky way: a tilted band, brighter towards its heart, split by lanes of dust. A bright moon washes it out, as it really does
    vec2 e = q - vec2(view.x * .6, view.y * .27), r = vec2(e.x * .83 - e.y * .56, e.x * .56 + e.y * .83); float bend = r.y + sin(r.x * .006) * 16., u = bend / 58.;
    float cloud = fbm3(r * vec2(.013, .022) + 5.), heart = exp(-pow((r.x - 40.) / 120., 2.)), band = exp(-u * u) * (.42 + .75 * cloud) + heart * exp(-u * u * 2.2) * .5;
    float dust = smoothstep(.47, .66, fbm3(vec2(r.x * .016 + 9., bend * .05))) * exp(-pow(u - .12, 2.) * 4.5), glow = max(0., band * (1. - .82 * dust) - .1) * up * (1. - .5 * full);
    float lv = floor(glow * 9. + by * 1.1) / 9.; vec3 tone = mix(mix(vec3(.30, .30, .72), vec3(.62, .40, .78), smoothstep(.1, .5, glow)), vec3(1., .82, .74), smoothstep(.45, 1., glow)); if (lv > 0.) c += tone * lv * .64 * dark;
    float neb = fbm3(q * .011 + 31.); c += vec3(.05, .16, .24) * max(0., floor(smoothstep(.5, .75, neb) * 4. + by)) / 4. * .5 * dark * up;           // faint teal between the stars
    if (aurora > .01) { float x = q.x * .011, foot = view.y * .46 + sin(x * 1.7 + time * .13) * 20. + sin(x * 4.1 - time * .21) * 8., h = (foot - q.y) / (view.y * .34);                       // northern and southern lights, for those far enough from the equator
      if (h > 0. && h < 1.) { float ray = .45 + .55 * noise(vec2(q.x * .11 + sin(time * .3) * 3., time * .25)), a = smoothstep(0., .06, h) * pow(1. - h, 1.7) * ray * (.55 + .45 * noise(vec2(x * 1.3, time * .1))); c += mix(vec3(.16, .86, .52), vec3(.52, .28, .80), smoothstep(.12, .7, h)) * max(0., floor(a * 8. + by)) / 8. * aurora * dark * .62; } }
    // stars hold still and stay lit: thousands of faint ones, thicker along the milky way, a few bright ones with their own colour
    float h = hash(q), g = hash(q + 40.); vec3 hue = g < .16 ? vec3(1., .80, .60) : g < .32 ? vec3(1., .93, .78) : g < .6 ? vec3(.74, .84, 1.) : vec3(.95, .97, 1.);
    float star = h > .9962 - glow * .022 ? .22 + .6 * g * g : 0.; vec2 cell = floor(q / 47.), big = cell * 47. + 7. + floor(33. * vec2(hash(cell + 2.), hash(cell + 7.))), z = abs(q - big); float size = hash(cell);
    if (size > .58) { hue = z.x + z.y < 3.5 ? (hash(cell + 5.) < .3 ? vec3(1., .78, .58) : hash(cell + 5.) < .65 ? vec3(.70, .82, 1.) : vec3(1.)) : hue; float l = z.x + z.y; if (l < .5) star = 1.; else if (l < 1.5) star = max(star, size > .8 ? .62 : .3); else if (size > .9 && (z.x == 0. || z.y == 0.) && l < 3.5) star = max(star, .26); }
    c = mix(c, hue, star * dark * smoothstep(view.y - 80., view.y - 230., q.y) * (1. - .25 * full));
    float when = time / 17., n = floor(when), t = fract(when) * 17.; if (t < 1.1) { vec2 a = vec2(view.x * (.35 + .55 * hash(vec2(n, 1.))), view.y * (.05 + .2 * hash(vec2(n, 2.)))), dir = vec2(hash(vec2(n, 3.)) > .5 ? 1. : -1., .42), w = q - a - dir * t * 150.; float back = dot(w, -dir) / dot(dir, dir);     // now and then, a shooting star
      if (back > 0. && back < 46. && length(w + dir * back) < .75) c = mix(c, vec3(1., .97, .88), (1. - back / 46.) * smoothstep(1.1, .7, t) * dark); }
    if (meteors > .01) for (int i = 0; i < 7; i++) { float f = float(i), len = 2.6 + f * .37, w0 = time / len + f * .37, m = floor(w0), s = fract(w0) * len; if (hash(vec2(m, f + 11.)) > meteors) continue;      // a real shower: every streak points back to the same patch of sky
      float big = hash(vec2(m, f + 23.)), run = .45 + .5 * big; if (s > run + 1.6) continue; vec2 a = vec2(view.x * hash(vec2(m, f + 31.)), (view.y - 190.) * (.02 + .72 * hash(vec2(m, f + 47.)))), out2 = a - radiant, dir = normalize(out2 + .01); float far = clamp(length(out2) / 220., .3, 1.), v = 250. * far, go = min(s, run) * v;
      vec2 w = q - a; float along = dot(w, dir), off = abs(dot(w, vec2(-dir.y, dir.x))), back = go - along, tail = (34. + 60. * big) * far, live = smoothstep(run, run * .7, s);
      if (back >= 0. && back < tail && off < (big > .7 && back < 9. ? 1.15 : .72)) c = mix(c, back < 3. ? vec3(1.) : mix(vec3(1., .96, .84), vec3(.52, .86, .80), back / tail), (1. - back / tail) * live * dark * (.6 + .4 * big));
      if (big > .74 && along > go * .25 && along < go && off < .72 + s * .6) c = mix(c, vec3(.62, .84, .86), puff(.42 * smoothstep(run + 1.6, run, s) * smoothstep(0., run, s), px) * dark); }      // the bright ones leave a trail that hangs about
    if (orbit > .01) { float u = fract(time / 44.) * 2.4; if (u < 1.) { vec2 e = abs(q - floor(vec2(view.x * (1.04 - 1.08 * u), (view.y - 190.) * (.86 - .62 * sin(3.1416 * u))))); float l = e.x + e.y, lum = orbit * dark * smoothstep(0., .1, u) * smoothstep(1., .8, u); c = mix(c, vec3(1., .98, .92), (l < 1.5 ? 1. : (e.x < .5 || e.y < .5) && l < 4.5 ? .42 : 0.) * lum); c += vec3(.7, .8, 1.) * puff(exp(-length(e) / 5.), px) * .3 * lum; } } }      // Starship going over, steady as a planet
  starship(px, dark, c);
  if (night < .95) { vec2 e = q - sunAt; float l = length(e), low = clamp(dusk * 1.4, 0., 1.), show = (1. - veil * .95) * (1. - night); vec3 hot = mix(vec3(1., .98, .86), vec3(1., .86, .58), low);         // the sun, where it really is
    c = mix(c, hot, max(0., floor(exp(-max(0., l - 11.) / mix(9., 34., low)) * 6. * mix(.55, .8, low) + bayer(px) - .5)) / 6. * show); if (l < 11.) c = mix(c, hot * 1.02, show); }
  vec2 m = q - moon; float R = 13.; if (moonOn > .5 && dark > .01) { float a = exp(-(max(0., length(m) - R)) / 30.) * full; c += vec3(.55, .62, .78) * max(0., floor(a * 7. + bayer(px) - .5)) / 7. * .42 * dark; }
  if (moonOn > .5 && length(m) < R) { vec2 u = m / R; vec3 n = vec3(u.x, -u.y, sqrt(max(0., 1. - dot(u, u)))); float lit = dot(n, sunDir);
    vec2 r = mat2(cos(moonTurn), sin(moonTurn), -sin(moonTurn), cos(moonTurn)) * u; float sea = noise(r * 2.7 + 11.3) * .7 + noise(r * 6. + 3.) * .3;
    vec3 face = sea > .56 ? vec3(.74, .79, .82) : sea > .5 ? vec3(.86, .88, .86) : vec3(.97, .96, .88);
    float glow = mix(.34, 1., max(night, dusk * .8)) * (1. - veil * .85); c = lit > (bayer(px) - .5) * .12 ? mix(c, face, glow) : mix(c, vec3(.1, .14, .24), .5 * night * (1. - veil)); }
  visitors(q, c);
  if (night > .5 && snowy < .05 && rain + flakes < .1 && storm < .5) for (int i = 0; i < 4; i++) { float f = float(i); vec2 b = floor(birds[i] + vec2(46. * sin(time * 1.3 + f * 2.) + 16. * sin(time * 3.7 + f), 30. + 16. * sin(time * 1.9 + f * 3.) + 7. * sin(time * 5.1 + f))), e = q - b; float w = abs(e.x), g = sin(time * 17. + f * 2.); if (w <= 3. && (e.y == (g > 0. ? -floor(w * .6) : floor(w * .4)) || (w < .5 && e.y == 1.))) c = vec3(.012, .016, .05); }     // bats, once the birds have gone to bed and it is not winter
  if (night < .5 && rain + flakes < .3 && dusk < .9) for (int i = 0; i < 7; i++) { vec2 b2 = q - floor(birds[i]); float w = abs(b2.x), f = sin(time * 7. + float(i) * 1.9);
      if (w <= 3. && b2.y == (f > .3 ? -floor(w * .5) : f > -.4 ? 0. : floor(w * .5))) c = P(2, 0); }
  return c; }
void lamp(vec2 p, vec2 at, float size, bool bare, ivec2 px, inout vec3 c){          // the light on the end of his staff
  vec2 e = p - at; float l = length(e), breath = .92 + .08 * sin(time * 1.7), k = max(0., floor((1. - l / (size * breath)) * 6. + bayer(px) - .5)) / 6. * night;
  if (!bare) c = mix(c, min(vec3(1), c * vec3(1.9, 2.5, 2.3) + vec3(.03, .11, .11)), k * .85); else c += vec3(.10, .26, .26) * k * k; float d = abs(e.x) + abs(e.y); if (d < .5) c = mix(c, vec3(.97, 1., .98), night); else if (d < 1.5) c = mix(c, vec3(.56, .95, .90), night); else if (d < 2.5 && (e.x == 0. || e.y == 0.)) c = mix(c, vec3(.36, .74, .74), night * (.45 + .35 * sin(time * 2.3))); }
void dolphins(vec2 p, inout vec3 c){              // on a calm day, if you wait
  float n = floor(time / 26.), t = mod(time, 26.); for (int i = 0; i < 3; i++) { float u = (t - 2. - float(i) * .5) / 1.5; if (u < 0. || u > 1.3) continue; float x0 = 412. + 26. * hash(vec2(n, 3.)) - float(i) * 17., y0 = 262. + float(i) * 4.;
    for (int j = 0; j < 13; j++) { float v = u - float(j) * .034; if (v < 0. || v > 1.) continue; vec2 b = floor(vec2(x0 + v * 30., y0 - 34. * v * (1. - v))), e = p - b; float up = j < 2 ? 0. : j < 8 ? 1. : 0., low = j < 2 ? 0. : j < 9 ? 1. : 0.;
      if (abs(e.x) < .5 && e.y >= -up && e.y <= low) c = e.y > .5 ? P(3, 2) : P(2, 1); if ((j == 6 && e.x == 0. && e.y == -2.) || (j == 7 && e.x == 0. && (e.y == -2. || e.y == -3.))) c = P(2, 0); if (j == 12 && abs(e.y) < 1.5 && e.x == 0.) c = P(2, 0); }
    vec2 z = p - vec2(x0 + (u < .5 ? 0. : 30.), y0); if ((u < .22 || u > .9) && abs(z.x) < 4. && z.y <= 0. && z.y > -4. && hash(p + floor(time * 9.)) > .62) c = P(8, 7); } }
void ground(int k, ivec2 p, ivec3 d, ivec2 px, inout vec3 c){
  if (k == 0 && flood > .3 && d.g != 4 && p.x > 296) {
    for (int i = 0; i < 9; i++) { float f = float(i); ivec2 b = ivec2(int(668. + f * 27.), int(300. + f * 3.4)), q = p - b; int h = 6 + i / 2, w = i > 4 ? 2 : 1; if (q.x >= 0 && q.x < w && q.y > -h && q.y <= 0) c = P(6, q.x == 0 ? 2 : 4); if (i < 8 && q.x >= 0 && q.x < 27 && (q.y == -h + 2 + q.x * 34 / 270 || q.y == -h / 2 + 1 + q.x * 34 / 270)) c = P(6, 3); if (q.x >= 0 && q.x < w && q.y > 0 && q.y < h && (q.y & 1) == 0) c = mix(c, P(2, 1), .6); }      // a fence, showing where the field was
    if (night < .6) for (int i = 0; i < 4; i++) { int sw[7] = int[7](12, 20, 4, 8, 120, 254, 124); float f = float(i); ivec2 b = ivec2(int(600. + f * 21. + 26. * sin(time * .05 + f * 1.7)), int(306. + mod(f * 5., 11.))), q = p - b; if (q.x >= 0 && q.x < 8 && q.y >= 0 && q.y < 7 && ((sw[q.y] >> q.x) & 1) == 1) c = q.y == 1 && q.x == 4 ? vec3(.95, .55, .2) : q.y == 6 ? P(1, 3) : vec3(.98) * mix(1., .5, night); if (q.y == 8 && q.x > 0 && q.x < 7) c = mix(c, vec3(.95), .35); } }       // swans, who think this is marvellous
  if (k == 0 && row > .5 && flood > .55) { float t = time * 2.2, lap = mod(t, 480.); bool back = lap > 240.; int x0 = 392 + int(back ? 480. - lap : lap), y0 = 322 + int(floor(sin(time * 1.1) * .8 + .5)); ivec2 q = p - ivec2(x0, y0); int hx = back ? 52 - q.x : q.x;      // the farmer, making the best of it
    if (q.y >= 24 && q.y < 32 && hx >= (q.y - 24) && hx < 53 - (q.y - 24) / 2) c = q.y == 24 ? P(6, 5) : P(6, q.y > 29 ? 1 : 3 - (q.y & 1)); else if (hx >= 6 && hx < 46 && q.y >= -8 && q.y < 25) { vec4 s = q.y < 0 ? vec4(0.) : texelFetch(sprites, ivec2(208 + hx - 6, q.y + 96), 0); if (s.g > .5) { int v = int(s.r * 255. + .5); c = P(v / 16, v % 16); } }
    float pole = float(hx) - 40. + float(q.y - 28) * .22; if (abs(pole) < .6 && q.y > -12 && q.y < 34) c = P(6, 5); if (q.y >= 32 && q.y < 37 && hx > 5 && hx < 48 && (q.y & 1) == 0) c = mix(c, P(6, 1), .55); }
  if (deep > .35) {
    if (k == 2) { float x = float(p.x), pile = 13. * deep * (exp(-pow((x - 806.) / 26., 2.)) + .75 * exp(-pow((x - 726.) / 16., 2.)) + .28 * smoothstep(700., 720., x) * smoothstep(830., 800., x)), top = 318. - pile - 1.5 * noise(vec2(x * .2, 1.)); if (float(p.y) >= top && p.y < 321 && pile > 1.) c = P(3, float(p.y) < top + 2. ? 4 : noise(vec2(p) * .3) > .5 ? 3 : 2); }       // drifts against the tent
    if (k == 0) { vec2 b = vec2(p) - vec2(352., 348.); if (length((b - vec2(5., 8.)) * vec2(.5, 1.6)) < 7.) c = P(3, 1);
      for (int i = 0; i < 3; i++) { float R = i == 0 ? 9.2 : i == 1 ? 6.6 : 4.8; vec2 o = b - vec2(0., i == 0 ? 0. : i == 1 ? -12. : -21.); if (length(o) < R) { float l = length(o + R * vec2(.38, .42)) / R; c = P(3, l < .72 ? 4 : l < 1.12 ? 3 : l < 1.32 ? 1 : 0); } }
      if (abs(b.y + 22.) < .6 && (abs(b.x + 1.) < .6 || abs(b.x - 2.) < .6)) c = P(6, 0); if (abs(b.y + 20.) < .6 && b.x > .5 && b.x < 5.) c = P(12, 3); if ((abs(b.y + 13.) < .6 || abs(b.y + 9.) < .6) && abs(b.x) < .6) c = P(6, 0);
      if (abs(b.y + 16.) < 1.1 && abs(b.x) < 5.) c = P(15, 2) * .5 + vec3(.38, .06, .06); if (abs(b.y + 12. + abs(b.x) * .35) < .7 && abs(b.x) > 6. && abs(b.x) < 13.) c = P(6, 1); }       // somebody has been busy
    if (k == 0 && p.y > 335 && p.x > 380 && d.g != 4) { float path = 356. - (float(p.x) - 380.) * .045 + 2. * sin(float(p.x) * .05); if (abs(float(p.y) - path - float((p.x / 7) & 1) * 2.) < .8 && p.x % 7 < 2) c = P(3, 1); } }      // and a fox has been past
  if (frost + deep > .5 && k != 1) { vec2 h = k == 0 ? vec2(231., 303.) : k == 2 ? vec2(634., 297.) : vec2(694., 269.); float t = mod(time, 4.6) / 1.7, dir = k == 3 ? -1. : 1.; if (t < 1.) { vec2 e = vec2(p) - h - vec2(dir * (3. + t * 9.), -t * 4.); float l = length(e * vec2(.8, 1.)); if (l < 1.2 + t * 3.4 && bayer(px) < (1. - t) * .85) c = mix(c, vec3(.94, .97, 1.) * mix(1., .55, night), .7); } }      // breath
}
// December: lights in the willow, lanterns up the hill, a bright star, and skaters once the lake has frozen. In January they go out a few at a time
float bulb(int k, vec2 b){ vec2 s = k == 1 ? vec2(7., 8.) : vec2(4.), cell = floor(b / s), o = cell * s + (k == 1 ? vec2(1.) : vec2(0.)) + floor((s - (k == 1 ? 2. : 0.)) * vec2(hash(cell + 3.), hash(cell + 8.)) * .99);
  if (hash(cell + 21.) > merry * 1.02 || at(k, ivec2(o)).g != 2) return 0.; vec2 e = abs(b - o); float l = e.x + e.y; return (l < .5 ? 1. : l < 1.5 ? .46 : l < 2.5 && k == 1 ? .15 : 0.) * (.74 + .26 * sin(time * (.9 + hash(cell) * 1.4) + hash(cell + 5.) * 40.)); }
bool skater(vec2 e, bool big, float push, vec3 coat, inout vec3 c){                     // e is measured from the skates, facing right
  if (!big) { if (e.y == -5. && abs(e.x) < 1.) c = vec3(.80, .60, .48); else if (e.y == -6. && abs(e.x) < 1.) c = coat * .7; else if (e.y >= -4. && e.y <= -2. && e.x >= -1. && e.x <= 0.) c = coat; else if (e.y == -1. && (e.x == 0. || e.x == -1. - floor(push * 1.6))) c = vec3(.10, .12, .2); else return false; return true; }
  float lean = -(e.y + 5.) * .2; vec3 dim = vec3(.10, .12, .2);
  if (length(e - vec2(2., -13.)) < 1.9) { c = e.y < -13.5 ? coat * .72 : vec3(.82, .62, .50); return true; }
  if (e.y >= -11. && e.y <= -10. && e.x < 1. && e.x > -5. && abs(e.y + 10.5 + .6 * sin(e.x * 1.3 + time * 6.)) < .7) { c = vec3(.95, .84, .55); return true; }
  if (e.y >= -11. && e.y <= -5. && abs(e.x - lean) < 1.8) { c = e.x < lean - .4 ? coat * .72 : coat; return true; }
  if (abs(e.y + 8. - push) < .6 && abs(e.x - lean) < 4.6) { c = coat * .85; return true; }
  if (e.y > -5. && e.y < 0. && (abs(e.x) < .8 || abs(e.x - (e.y + 5.) * -1.15 * push) < .8)) { c = dim; return true; }
  if (e.y == 0. && abs(e.x) < 2.) { c = vec3(.92, .95, 1.); return true; } return false; }
void festive(int k, ivec2 p, ivec2 src, ivec3 d, ivec2 px, inout vec3 c){
  float dark = max(night, dusk * .75), lit = mix(.34, 1., dark); vec2 v = vec2(p); int ramp = d.r / 16; bool wet = d.g == 1 || d.g == 15;
  if (k == 1 ? p.x > 540 && p.x < 726 && p.y > 158 && p.y < 276 : p.x > 472 && p.x < 546 && p.y > 280 && p.y < 326) {
    if (d.g == 2 || ramp == 6) c = mix(c, min(vec3(1), c * vec3(2.5, 1.45, .72) + vec3(.13, .05, .0)), .6 * dark * merry);
    float b = bulb(k, d.g == 2 ? vec2(src) : v); if (b > 0.) c = mix(c, b > .6 ? vec3(1., .95, .76) : vec3(1., .72, .34), min(1., b * lit * 1.05)); }
  if (wet) { vec2 mid = k == 1 ? vec2(632., 286.) : vec2(508., 324.); float drop = v.y - mid.y, glow = exp(-length((v - mid) * (k == 1 ? vec2(.55, 1.7) : vec2(1., 3.4))) / (k == 1 ? 46. : 26.)); c += vec3(.44, .25, .08) * puff(glow, px) * dark * merry * .8;      // the tree, upside down in the water or on the ice
    if (drop > 0. && abs(v.x - mid.x) < (k == 1 ? 92. : 36.) && drop < (k == 1 ? 56. : 11.)) { float w = d.g == 15 ? 0. : floor(sin(v.y * 1.1 + time * 1.6) * 1.5 + .5); c += vec3(1., .66, .28) * bulb(k, vec2(v.x + w, floor(mid.y - 14. - drop * (k == 1 ? 2. : 3.)))) * dark * .6; } }
  if (k == 0 && p.y > 205 && p.y < 326 && p.x > 246 && p.x < 566) { const vec3 L[LAMPN] = vec3[LAMPN](LAMPS);
    for (int i = 0; i < LAMPN; i++) { if (float(i) > merry * float(LAMPN)) break; vec2 e = v - L[i].xy; float z = L[i].z, R = 4.5 + z * 4.5; if (abs(e.x) > R || abs(e.y) > R) continue; float g = puff((1. - length(e * vec2(1., 1.25)) / R) * .95, px) * dark * (.9 + .1 * sin(time * 2.1 + float(i) * 2.)); if (g > 0. && ramp != 0) c = mix(c, min(vec3(1), c * vec3(2.4, 1.4, .7) + vec3(.16, .08, .01)), g * .8);
      if (e.x == 0. && e.y > 0. && e.y < 2. + z * 2.) c = P(6, 1); if (abs(e.x) + abs(e.y) < .5 || (z > 1.5 && e.x == 0. && e.y == -1.)) c = vec3(1., .95, .74) * mix(.92, 1., dark); else if (z > .5 && abs(e.x) + abs(e.y) < (z > 1.5 ? 2. : 1.5) && e.y <= 0.) c = mix(c, vec3(1., .68, .28), mix(.75, .95, dark)); } }
  if (dark > .05 && ramp < 5 && p.y < 170) { vec2 s = k == 1 ? vec2(625., 60.) : view.x < 500. ? vec2(249., 104.) : vec2(762., 88.), e = v - s; float l = length(e), beat = .92 + .08 * sin(time * 1.3), on = night * merry;      // the star over the peak
    if (ramp == 0) { c += vec3(.72, .80, 1.) * puff(exp(-l / 15.) * .8, px) * .42 * on; float ax = abs(e.x), ay = abs(e.y), reach = e.y > 0. ? 15. : 9.; if (ax + ay < 2.5) c = mix(c, vec3(1., .99, .92), on); else if (ax < .5 && ay < reach * beat) c = mix(c, vec3(.94, .96, 1.), on * (1. - ay / reach) * 1.1); else if (ay < .5 && ax < 9. * beat) c = mix(c, vec3(.94, .96, 1.), on * (1. - ax / 9.)); else if (abs(ax - ay) < .5 && ax < 4.) c = mix(c, vec3(.8, .88, 1.), on * .5); }
    else c *= 1. + .75 * puff(exp(-l / 26.), px) * on; }
  if (skate > .5) for (int i = 0; i < 3; i++) { float f = float(i), a = time * (.17 + .035 * f) * (k == 1 ? 1. : .8) + f * 2.2; bool big = k == 1, back = sin(a) < 0.; vec2 o = floor(big ? vec2(600., 291.) + vec2(cos(a) * (196. + 18. * f), sin(a) * (34. + 3. * f)) : vec2(500., 319.) + vec2(cos(a) * (86. + 16. * f), sin(a) * (7. + f)));
      vec2 e = v - o; if (abs(e.x) > 7. || e.y > 1. || e.y < -16.) continue; if (d.g == 3 || d.g == 4 || d.g == 7 || (back && (d.g == 2 || ramp == 6 || (big && !wet && p.x > 548 && p.x < 718)))) continue;
      vec3 coat = i == 0 ? vec3(.78, .22, .20) : i == 1 ? vec3(.20, .46, .42) : vec3(.30, .38, .72); coat *= mix(1., .72, night); float dir = sin(a) > 0. ? -1. : 1.; if (!skater(vec2(e.x * dir, e.y), big, .5 + .5 * sin(time * 2.4 + f * 2.), coat, c) && e.y == 1. && abs(e.x) < (big ? 4. : 2.)) c *= .8; }
}
vec3 paint(int k, ivec2 p, ivec2 px){
  ivec2 src; ivec3 d = scene(k, p, src); open = d.r / 16 == 0 && d.g == 0; int ramp = d.r / 16, st = d.r - ramp * 16, row = ramp;
  vec2 sn = floor(texelFetch(snows, ivec3(clamp(src, ivec2(0), ivec2(959, 359)), k), 0).rg * 255. + .5); float need = sn.x, level = k >= 2 ? alp : snowy; if (d.g == 13 && ramp == 2) level = min(level, .3);      // the pot is far too hot to settle on
  level = min(level, mix(1., d.g == 8 ? .70 : d.g == 9 ? .74 : d.g == 2 ? .56 : d.g == 4 ? .78 : d.g == 0 && ramp == 6 ? .62 : 1., deep));      // however deep it gets, branches, walls and rushes still show
  if (k != 4 && !(k == 5 && ramp != 2 && ramp != 7) && !(k == 3 && (ramp == 14 || ramp == 13 || ramp == 15)) && d.g != 1 && p.y >= 0 && need < 254.5 && need / 254. < level && ramp != 0) { if (ramp != 3) { st = sn.y > 20. ? int(sn.y / 40. + .5) - 1 : ramp == 2 ? clamp((st * 5 + 1) / 7, 0, 4) : clamp(1 + st * 4 / 6, 1, 4); row = ramp = 3; } }
  else row = ramp == 14 && (d.g == 12 || k >= 4) ? 21 : ramp == 13 && k >= 4 ? 22 : d.g == 8 ? 16 + (d.b >> 6) : d.g == 2 && ramp == 5 ? 20 : ramp;
  float sun = cover * (1. - cover) * 4.;                                                  // slow cloud shadows, only with broken cloud
  if (sun > .2 && k == 0 && d.g != 1 && d.g != 7 && ramp != 0 && ramp != 9) { float s = noise(vec2(float(p.x) * .007 - time * .035, float(p.y) * .02 + 3.)); if (s > .64 + bayer(px) * .025) st = max(0, st - 1); }
  bool white = row == 3 && d.g != 15; if (deep > .01 && white && k < 3 && ramp == 3 && d.g != 8 && d.g != 9 && p.y > (k == 0 ? 240 : k == 1 ? 222 : 236)) { float roll = noise(vec2(float(p.x) * .02, float(p.y) * .09)) + (noise(vec2(float(p.x) * .06, float(p.y) * .2)) - .5) * .3; int soft = roll > .7 ? 4 : roll > .42 ? 3 : 2; if (bayer(px) < deep) st = max(soft, min(st, 4) - 1); }      // deep snow smooths everything over
  vec3 c = P(row, st);
  if (d.g == 15 && deep > .2 && noise(vec2(float(p.x) * .03, float(p.y) * .14)) > .66 - deep * .14) c = P(3, 3);
  if (frost > .01 && !white && (ramp == 7 || ramp == 5 || ramp == 14 || (ramp == 6 && d.g != 0) || (ramp == 2 && k < 3)) && k < 4 && p.y > 150) {      // hoar frost, thickest on blade tips and wherever the ground is low
    float tip = float(st) / 7., f = frost * (d.g == 4 || d.g == 2 ? .30 + .75 * tip : d.g == 8 || d.g == 9 ? .18 + .5 * tip : .40 + .35 * noise(vec2(float(p.x) * .03, float(p.y) * .12))); f = floor(f * 5. + bayer(px)) / 5.; c = mix(c, mix(P(3, 1), P(3, 4), tip), min(.86, f)); if (frost > .5 && night < .7 && hash(vec2(p)) > .996 && sin(time * 2. + hash(vec2(p) + 3.) * 40.) > .6) c = vec3(1.); }
  if (ramp == 0 && d.g == 0) c = sky(px, c);
  if (k != 1) walkers(k, p, d, c); if (k < 4) ground(k, p, d, px, c); if (k == 2) camp(p, px, d, c); if (d.g == 14 && night + dusk > .5) c = vec3(1., .78, .42);
  if (merry + skate > .01 && k < 2) festive(k, p, src, d, px, c);
  if (k >= 4 && night + dusk > .3 && ramp != 0 && p.y >= 0) { float g = texelFetch(snows, ivec3(clamp(src, ivec2(0), ivec2(959, 359)), k), 0).b * (.93 + .07 * sin(time * 2.1 + float(p.x) * .05)); g = floor(g * 7. + bayer(px)) / 7.; c = mix(c, min(vec3(1), c * vec3(2.7, 1.75, 1.05) + vec3(.14, .07, .01)), g * max(night, dusk * .5) * .9); }      // lanterns light what is around them
  if (k == 5 && ramp == 8 && p.y > 214 && p.x < 640) { ivec3 w = at(5, p); if (w.g == 1) { float s = float(w.b) / 255.; s = floor(s * 6. + bayer(px) * .9) / 6.; vec3 reef = mix(vec3(.33, .77, .74), vec3(.80, .88, .74), s * s); c = mix(c, c * .35 + reef * (.72 + .28 * dot(c, vec3(.33))) * mix(vec3(1), vec3(.10, .20, .34), night) * mix(vec3(1), vec3(1., .74, .66), dusk), s * .74 * (1. - sea * .45)); }
    float shore = float(at(5, p).b) / 255., tide = .80 + .13 * sin(time * .7 + float(p.y) * .06); if (abs(shore - tide) < .05 + sea * .05 && noise(vec2(float(p.x) * .22 + time * .2, float(p.y) * .4)) > .38) c = mix(c, P(8, 7), .8); }      // clear water over sand, and small waves running up the beach
  if (k == 5 && night < .5 && storm < .5) for (int i = 0; i < 5; i++) { float f = float(i), a = time * (.22 + .03 * f) + f * 1.9; vec2 b = floor(vec2(560. + 70. * cos(a) * (1. + .2 * f) + 26. * f + wind * 14. * sin(time * .4), 96. + 17. * f + 15. * sin(a * 1.3 + f))), e = vec2(p) - b; float w = abs(e.x), fl = sin(time * (sin(a * 2.) > .2 ? 9. : 1.) + f * 2.); if (w <= 3. && e.y == (fl > 0. ? -floor(w * .67) : floor(w * .34))) c = w > 2. ? P(2, 1) : P(1, 5); }      // gulls round the rigging
  if (k == 5 && sea < .4 && night < .5 && dusk < .95 && rain < .1 && p.y > 214 && ramp == 8) dolphins(vec2(p), c);
  if (bow > .01 && ramp < 5 && k < 5 && p.y < 262) { vec2 e = vec2(px) - vec2(view.x - sunAt.x, view.y - 92.); float w = (length(e) - 178.) / 3.4; if (w >= 0. && w < 6. && e.y < 0.) { int i = int(w); vec3 h = i == 0 ? vec3(.60, .45, .88) : i == 1 ? vec3(.36, .58, .95) : i == 2 ? vec3(.42, .82, .55) : i == 3 ? vec3(.98, .90, .46) : i == 4 ? vec3(.99, .66, .36) : vec3(.93, .38, .38); c = mix(c, h, bow * (ramp == 0 ? .62 : .36) * smoothstep(0., -50., e.y)); } }      // a rainbow, always opposite the sun
  if (night > .02 && k != 2) { vec2 at = k == 0 ? vec2(236., 296.) : k == 1 ? vec2(555., 306. + floor(sin(time * 1.2) * .9 + .5)) : k == 3 ? vec2(711., 247.) : k == 4 ? vec2(643., 321. + floor(1.5 * sin(time * 1.1))) : vec2(604., 279.); lamp(vec2(p), at, k == 0 ? 24. : k == 1 ? 15. : k == 4 ? 24. : 34., ramp == 0, px, c); }
  if (warm > .5 && night > .5 && k < 2 && ramp != 0 && p.y > (k == 1 ? 190 : 285) && rain < .1) {                   // fireflies on summer nights
    vec2 cell = floor(vec2(p) / 23.), q = cell * 23. + 4. + floor(15. * vec2(hash(cell), hash(cell + 9.))) + floor(3. * vec2(sin(time * .7 + cell.x), cos(time * .6 + cell.y)));
    float on = smoothstep(-.4, .6, sin(time * .8 + hash(cell) * 40.)); if (hash(cell + 3.) > .72) { vec2 e = abs(vec2(p) - q); if (e.x + e.y < 1.) c = mix(c, vec3(1., .95, .62), on); else if (e.x + e.y < 2.) c = mix(c, vec3(.86, .78, .32), .6 * on); } }
  if (warm > .5 && night < .5 && rain < .1 && d.g != 13 && k < 4 && p.y > (k == 0 ? 318 : k == 1 ? 262 : 292)) {               // butterflies on warm days
    vec2 cell = floor((vec2(p) + vec2(0., 7.)) / vec2(58., 26.)); float h = hash(cell + 5.); if (h > .62) { vec2 q = cell * vec2(58., 26.) + vec2(29., 6.) + floor(vec2(20. * sin(time * .5 + h * 50.) + 5. * sin(time * 1.7 + h * 9.), 5. * sin(time * 1.3 + h * 70.) + 1.5 * sin(time * 5. + h * 20.)));
      vec2 e = vec2(p) - q; float flap = step(0., sin(time * 11. + h * 60.)); if (e.y == 0. && e.x == 0.) c = P(6, 1); else if ((abs(e.x) == 1. && (e.y == 0. || e.y == -1.) && flap > .5) || (e.x == 0. && e.y == -1. && flap < .5)) c = h > .87 ? P(9, 4) : h > .75 ? P(10, 4) : P(1, 5); } }
  if (k == 5 && sea > .5 && d.g != 13) for (int i = 0; i < 7; i++) { float f = float(i), t = fract(time * .55 + f * .37), x = 330. + f * 84. + 14. * sin(f * 7.); vec2 e = vec2(p) - vec2(x, 346.); float u = length(vec2(e.x * .8, e.y + 16. * sin(t * 3.14))) ; if (e.y < 0. && u < 9. * (1. - t * .5) && hash(vec2(p) + floor(time * 12.)) > .55 + t * .4) c = mix(c, P(8, 7), (sea - .4) * 1.4); }
  if (storm > .5 && ramp == 0) { float n = floor(time / 9.), t = fract(time / 9.) * 9., x = view.x * hash(vec2(n, 4.)); c += vec3(.34, .36, .46) * exp(-t * 2.6) * exp(-abs(float(px.x) - x) / 150.) * step(.35, hash(vec2(n, 8.))); }            // far off lightning, one slow glow at a time
  if (dust > .01 && k >= 3) {                              // when it blows hard and dry, the desert gets up and comes through the town
    float amt = dust * (k == 4 ? 1. : k == 5 ? smoothstep(620., 120., float(p.x)) * .8 : smoothstep(236., 262., float(p.y)) * .45 * step(float(ramp), 20.)), y = float(p.y); vec2 q = vec2(px) + orgA;
    float wall = smoothstep(-.7, .9, sin(time * .33 - q.x * .0085) + .35 * sin(time * .21 + q.x * .003)), roll = fbm3(vec2(q.x * .013 - time * .95, y * .026 + sin(q.x * .01 - time * .5) * .6)), curl = fbm3(vec2(q.x * .034 - time * 2.3, y * .07 + roll * 3.));
    float low = k == 4 ? smoothstep(96. + 60. * roll, 300., y) : k == 5 ? smoothstep(130., 290., y) : 1., depth = (d.g == 13 ? .5 : ramp == 0 ? .8 : k == 4 ? mix(1., .72, smoothstep(290., 340., y)) : .8) * low, f = amt * depth * smoothstep(.24, .78, roll * .72 + curl * .38) * (.16 + .86 * wall) + amt * depth * .13;
    float strand = smoothstep(.66, .9, noise(vec2(q.x * .02 - time * 4.2, floor(y * .5) * .9))) * smoothstep(296., 340., y) * amt; f = max(f, strand * .7); f = floor(min(f, .93) * 9. + bayer(px)) / 9.;
    int tone = clamp(int(1.6 + curl * 5.2 + bayer(px) * .8), 2, 6); c = mix(c, mix(P(21, tone), P(21, 3), .45), min(.78, f)); if (ramp == 0 && k != 3) { c = mix(c, mix(P(21, 4), P(21, 6), .5), amt * mix(.10, .42, smoothstep(40., 240., y))); }
    if (hash(vec2(floor(q.x - time * 95.), y)) > 1. - .010 * amt * low * curl) c = mix(c, P(21, 5), .8); }
  if (fog > .01) { float f = fog * (.45 + .55 * noise(vec2(float(px.x) * .008 - time * .05, float(px.y) * .03))) * (ramp == 9 || ramp == 0 ? .6 : 1.) * smoothstep(-40., 230., float(p.y)); f = floor(f * 7. + bayer(px)) / 7.; c = mix(c, P(1, 2), min(.86, f)); }
  float fall = k == 2 || k == 3 ? max(flakes, .16 * smoothstep(.55, .75, alp) * (1. - rain)) : flakes;
  for (int l = 0; l < 3; l++) { float z = float(l);
    if (fall > .01) { float size = 15. - z * 3.5; vec2 q = vec2(px) + vec2(-drift * (34. - z * 8.) + sin(time * .7 + z * 2. + floor(float(px.y) / 30.)) * 1.5, -time * (26. - z * 7.)); vec2 cell = floor(q / size), s = floor(size * vec2(hash(cell + z), hash(cell + 17. + z)) * .84); vec2 e = floor(q - cell * size) - s;
      if (hash(cell + 31.) < fall * .8 && e.x >= 0. && e.y >= 0. && e.x < (l == 0 ? 2. : 1.) && e.y < (l == 0 ? 2. : 1.)) { c = mix(c, P(3, 4) * 1.04, l == 2 ? .6 : .95); open = false; } }
    if (rain > .01) { vec2 q = vec2(px); q.x -= floor(q.y * wind * .35); float col = floor(q.x), h = hash(vec2(col, z)), y = mod(q.y - time * (230. - z * 45.) - h * 700., 96. + 40. * z);
      if (h < rain * .3 && y < 9. - z * 2.) { c = mix(c, P(8, 6), .52 - z * .12); open = false; } } }
  return c; }
void main(){                                             // travel is always the same idea: zoom in on where the next place is, until you are standing in it
  ivec2 px = ivec2(gl_FragCoord.x, view.y - gl_FragCoord.y); vec3 c; float b = blend;
  if (A == B || b <= 0.) c = paint(A, px + ivec2(orgA), px);
  else { vec2 full = vec2(px) + orgA; float s = pow(K, b); vec2 rel = full - mix(H, C, b); ivec2 ph = ivec2(floor(H + rel / s + .5)), pc = ivec2(floor(C + rel * K / s + .5));
    float d = length(rel * vec2(.8, 1.)) / 430.; if (pc.y > 359) pc.y = 359 - abs((pc.y - 351) % 16 - 8); bool inside = float(min(pc.x, 959 - pc.x)) > bayer(px) * 90., near = b > .999 || (inside && (b - .5) * 2.7 - d * 1.05 > bayer(px) * .22);
    c = near ? paint(B, pc, px) : paint(A, ph, px); }
  o = vec4(c, open ? 0. : 1.); }`.replaceAll('LAMPN', LAMPS.length).replace('(LAMPS)', `(${LAMPS.map(l => `vec3(${l.map(n => n + '.').join()})`).join()})`);
// second pass, at the full sharpness of the screen: puts the clouds in the sky so they can drift by less than one art pixel at a time
const SHARP = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D art, pal, clouds; uniform float slip, size, cover, fog, height, night; uniform vec3 moon; uniform vec2 view; uniform vec4 calm; out vec4 o;
void main(){ vec2 q = vec2(gl_FragCoord.x, height - gl_FragCoord.y) / size; vec4 t = texelFetch(art, ivec2(int(q.x), int(view.y) - 1 - int(q.y)), 0); vec3 c = t.rgb;
  if (t.a < .5 && cover > .02) for (int l = 0; l < 2; l++) { vec2 z = q + vec2(-slip * (l == 0 ? .6 : 1.) + float(l) * 431., l == 0 ? 14. : -20.); if (z.y < 0. || z.y > 149.) continue;
    ivec2 g = ivec2(int(mod(z.x, 960.)), int(z.y)); vec4 k = texelFetch(clouds, g, 0); if (k.g < .5 || k.b >= cover * (l == 0 ? .7 : 1.02)) continue;
    float here = floor(k.r * 255. + .5) - 16., sum = 0., n = 0., edge = 0.; for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec4 e = texelFetch(clouds, ivec2((g.x + x * 2 + 960) % 960, clamp(g.y + y * 2, 0, 149)), 0); if (e.g > .5) { sum += floor(e.r * 255. + .5) - 16.; n += 1.; } else if (y < 0) edge += .1; }
    float st = mix(here, sum / n, .3 + .6 * night); vec3 lo = texelFetch(pal, ivec2(int(floor(st)), 1), 0).rgb, hi = texelFetch(pal, ivec2(min(5, int(floor(st)) + 1), 1), 0).rgb, puff = mix(lo, hi, night > .5 ? floor(fract(st) * 4. + .5) / 4. : step(.5, fract(st)));      // softer than the drawing by day, and much softer by night
    float shine = moon.z * exp(-length(q - moon.xy) / 95.); vec3 dim = mix(mix(c, vec3(.075, .10, .19), .72), puff, .20) + vec3(.34, .40, .54) * shine * (.16 + min(1., edge) * .75); puff = mix(puff, dim, night);
    c = mix(puff, c, max(fog * .4, calm.z * (1. - smoothstep(calm.x, calm.x + calm.w, q.x)) * (1. - smoothstep(calm.y, calm.y + 40., q.y)))); }
  o = vec4(c, 1.); }`;

export const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t);
// where the camera stands in each picture [wide screen, phone], and where the wizard's hat is
export const VIEW = [[.545, .16], [.4, .575], [.56, .69], [.375, .66], [.573, .74], [.505, .555]], HEAD = [[229, 294], [534, 274], [630, 284], [699, 258], [630, 314], [594, 284]];
// what to zoom in on: [spot in this picture, the same spot in the next one, how much closer]
export const words = [312, 335], WAY = [[[507, 322], [629, 272], 2.81], [[500, 172], [540, 224], 3.4], [[605, 122], [540, 210], 3.4], [[518, 294], [560, 262], 8], [[554, 238], [664, 268], 12]];

// things that hardly ever happen. The everyday program leaves them out, which makes it far smaller and quicker, and the whole one is only built on a day that needs it
const RARE = ['flood', 'frost', 'ice', 'deep', 'row', 'meteors', 'orbit', 'climb', 'dust', 'aurora', 'bow', 'wolf', 'party', 'storm'];
const FEST = ['merry', 'skate', 'ice'], without = names => FRAG.replace(/uniform float (time, [^;]+);/, (_, list) => `uniform float ${list.split(',').map(n => n.trim()).filter(n => !names.includes(n)).join(', ')}; const float ${names.map(n => `${n} = ${n === 'climb' ? '-1.' : '0.'}`).join(', ')};`);
const PROGS = { lean: () => without([...RARE, 'merry', 'skate']), fest: () => without(RARE.filter(n => n !== 'ice')), whole: () => FRAG };
export async function createWorld(canvas, season) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' }); if (!gl) return null;
  const get = n => load(`assets/${n}.png`), pair = n => Promise.all([get(n + '-map'), get(n + '-snow')]), dressed = t => Promise.all([pair('valley-' + t), pair(t === 'winter' ? 'willow-bare' : 'willow')]);
  const [[v0, v1], camp, summit, market, harbour, ship, cl, sp] = await Promise.all([dressed(season), pair('camp'), pair('summit'), pair('market'), pair('harbour'), pair('ship'), get('clouds'), get('sprites')]), all = [v0, v1, camp, summit, market, harbour, ship];
  const later = gl.getExtension('KHR_parallel_shader_compile'), build = frag => { const prog = gl.createProgram(), parts = [];      // built off to one side, so the page stays quick while it happens
    for (const [type, src] of [[gl.VERTEX_SHADER, '#version 300 es\nlayout(location=0) in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }'], [gl.FRAGMENT_SHADER, frag]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); parts.push(s); }
    gl.linkProgram(prog); return async () => { if (later) while (!gl.isContextLost() && !gl.getProgramParameter(prog, later.COMPLETION_STATUS_KHR)) await new Promise(ok => setTimeout(ok, 30));
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(parts.map(s => gl.getShaderInfoLog(s)).join() || gl.getProgramInfoLog(prog)); const U = {}; return { prog, u: n => U[n] ??= gl.getUniformLocation(prog, n) }; }; };
  const sharp = await build(SHARP)(), lean = await build(PROGS.lean())(); let main = lean; const made = { lean }; const u = n => main.u(n), one = (n, v) => gl.uniform1f(u(n), v); gl.useProgram(main.prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const tex = (unit, name, kind, up) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(kind, gl.createTexture());
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(kind, k, gl.NEAREST);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(kind, k, gl.CLAMP_TO_EDGE); up(); gl.uniform1i(u(name), unit); };
  const T2 = gl.TEXTURE_2D, TA = gl.TEXTURE_2D_ARRAY, flat = img => () => gl.texImage2D(T2, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  const pile = list => () => { gl.texStorage3D(TA, 1, gl.RGBA8, 960, 360, 7); list.forEach((im, i) => gl.texSubImage3D(TA, 0, 0, 0, i, 960, 360, 1, gl.RGBA, gl.UNSIGNED_BYTE, im)); };
  tex(0, 'maps', TA, pile(all.map(a => a[0]))); tex(1, 'snows', TA, pile(all.map(a => a[1]))); tex(3, 'clouds', T2, flat(cl)); tex(4, 'sprites', T2, flat(sp)); const art = gl.createTexture(), stage = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(T2, art); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(T2, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(T2, k, gl.CLAMP_TO_EDGE);
  gl.useProgram(sharp.prog); [['art', 5], ['pal', 2], ['clouds', 3]].forEach(([n, i]) => gl.uniform1i(sharp.u(n), i)); gl.useProgram(main.prog);
  tex(2, 'pal', T2, () => gl.texImage2D(T2, 0, gl.RGBA, 16, ROWS, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)); gl.activeTexture(gl.TEXTURE2);

  const live = k => want[k] > 0 || now[k] > .01;
  function choose() { const kind = st.climb >= 0 || RARE.some(k => k !== 'ice' && live(k)) ? 'whole' : FEST.some(live) ? 'fest' : 'lean'; if (made[kind]?.prog) { main = made[kind]; return; } if (made[kind]) return; made[kind] = {};      // carry on with the one we have until the one we want is ready
    build(PROGS[kind]())().then(p => { gl.useProgram(p.prog); [['maps', 0], ['snows', 1], ['pal', 2], ['clouds', 3], ['sprites', 4]].forEach(([n, i]) => gl.uniform1i(p.u(n), i)); made[kind] = p; }).catch(e => { console.warn(e); }); }
  // everything below eases towards whatever the page last asked for
  const now = { night: 0, dusk: 0, dawn: 0, sea: .15, storm: 0, snowy: 0, alp: .8, cover: .3, rain: 0, flakes: 0, fog: 0, wind: .15, warm: 0, aurora: 0, farm: 1, bow: 0, wolf: 0, yule: 0, party: 0, dust: 0, flood: 0, frost: 0, ice: 0, deep: 0, row: 0, meteors: 0, orbit: 0, merry: 0, skate: 0 }, want = { ...now }, keys = Object.keys(now);
  let asked = season, cols = null, moon = { on: 0, x: .8, y: .2, turn: 0, sun: [0, 0, 1] }, sunny = { x: .8, y: .5 }, first = true; const bytes = new Uint8Array(16 * ROWS * 4);
  const st = { A: 0, B: 0, blend: 0, t: 20, vw: 1, vh: 1, css: 1, phone: 0, n: 1, slip: 60, drift: 0, odd: 0, climb: -1 }; let source = [.7, .1];
  function recolour(k) {
    const day = 1 - want.night - want.dusk, a = palette('day', season), b = palette('sunset', season), e = palette('sunrise', season), c = palette('night', season), grey = clamp((want.cover - .6) / .4) * .8; let moved = false; cols ??= new Float32Array(a.length);
    for (let i = 0; i < a.length; i += 3) { const row = i / 48 | 0, v = [0, 1, 2].map(j => a[i + j] * day + (b[i + j] + (e[i + j] - b[i + j]) * want.dawn) * want.dusk + c[i + j] * want.night), l = v[0] * .3 + v[1] * .59 + v[2] * .11, g = grey * (row < 2 ? .85 : .32);
      for (let j = 0; j < 3; j++) { const goal = (v[j] + (l * (row === 1 ? .84 : .9) + [0, 2, 6][j] - v[j]) * g), d = goal - cols[i + j]; if (Math.abs(d) > .4) moved = true; cols[i + j] = Math.abs(d) < .4 ? goal : cols[i + j] + d * k; } }
    if (!moved && !first) return; for (let i = 0, n = cols.length / 3; i < n; i++) { for (let j = 0; j < 3; j++) bytes[i * 4 + j] = clamp(cols[i * 3 + j], 0, 255); bytes[i * 4 + 3] = 255; }
    gl.texSubImage2D(T2, 0, 0, 0, 16, ROWS, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
  }
  function fit() {                                       // whole device pixels per art pixel, so nothing is ever blurred
    const box = canvas.parentElement.getBoundingClientRect(), d = devicePixelRatio || 1, w = box.width * d, h = box.height * d, tall = h > w; st.phone = +(box.width < 900);
    const n = Math.max(1, Math.ceil(w / 960 - .001), Math.min(Math.floor((h - words[+tall] * d) / 255), Math.floor(h / 300)));
    st.vw = Math.ceil(w / n); st.vh = Math.ceil(h / n); st.css = n / d; st.n = n; canvas.width = st.vw * n; canvas.height = st.vh * n;
    canvas.style.width = st.vw * n / d + 'px'; canvas.style.height = st.vh * n / d + 'px';
    gl.activeTexture(gl.TEXTURE5); gl.texImage2D(T2, 0, gl.RGBA, st.vw, st.vh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, stage); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, T2, art, 0); gl.activeTexture(gl.TEXTURE2); draw(true);
  }
  const org = k => Math.round(clamp(160 + 640 * VIEW[k][st.phone] - st.vw / 2, 0, 960 - st.vw));
  function draw(all) {
    if (all) { gl.bindFramebuffer(gl.FRAMEBUFFER, stage); gl.viewport(0, 0, st.vw, st.vh); paintArt(); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(sharp.prog); gl.viewport(0, 0, st.vw * st.n, st.vh * st.n); const s = sharp.u;
    gl.uniform2f(s('view'), st.vw, st.vh); gl.uniform1f(s('slip'), st.slip); gl.uniform1f(s('size'), st.n); st.phone ? gl.uniform4f(s('calm'), st.vw * .9, 190 / st.css, .6, 9) : gl.uniform4f(s('calm'), st.vw * .28, 300 / st.css, 1, st.vw * .2); gl.uniform1f(s('night'), now.night); gl.uniform3f(s('moon'), Math.floor(st.vw * moon.x), Math.floor((st.vh - 150) * moon.y), moon.on * (moon.lit ?? .5)); gl.uniform1f(s('height'), st.vh * st.n); gl.uniform1f(s('cover'), now.cover); gl.uniform1f(s('fog'), now.fog); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function paintArt() { choose(); gl.useProgram(main.prog);
    const top = 360 - st.vh, glide = st.A !== st.B, way = WAY[st.A] ?? WAY[0], a = glide ? Math.round(org(st.A) + (org(st.B) - org(st.A)) * st.blend) : org(st.A);
    gl.uniform2f(u('view'), st.vw, st.vh); gl.uniform2f(u('orgA'), a, top); gl.uniform2f(u('orgB'), org(st.B), top); one('time', st.t); one('blend', st.blend); gl.uniform1i(u('A'), st.A); gl.uniform1i(u('B'), st.B);
    keys.forEach(k => k === 'dawn' || one(k, now[k])); one('drift', st.drift); one('climb', st.climb); gl.uniform2f(u('radiant'), st.vw * source[0], (st.vh - 150) * source[1]); gl.uniform2f(u('H'), ...way[0]); gl.uniform2f(u('C'), ...way[1]); one('K', way[2]); one('work', { autumn: 1, spring: 2 }[season] ?? 0); one('moonOn', moon.on); one('moonTurn', moon.turn); gl.uniform3f(u('sunDir'), ...moon.sun); gl.uniform2f(u('sunAt'), Math.floor(st.vw * sunny.x), Math.floor((st.vh - 150) * sunny.y)); gl.uniform2f(u('moon'), Math.floor(st.vw * moon.x), Math.floor((st.vh - 150) * moon.y));
    const b = []; for (let i = 0; i < 7; i++) { const row = [0, 1, 1, 2, 2, 3, 3][i], side = i % 2 ? -1 : 1; b.push(((st.t * 6 + 260) % (st.vw + 160)) - 60 - row * 9, st.vh - 360 + 84 + side * row * 5 + Math.sin(st.t * .5) * 6); }
    gl.uniform2fv(u('birds'), b); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const api = { fit, draw, state: st, lost: () => gl.isContextLost(), quit() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
    set(w) { if (w.season && w.season !== asked) { const t = asked = w.season; dressed(t).then(two => { if (asked !== t) return; for (const [u, j] of [[0, 0], [1, 1]]) { gl.activeTexture(gl.TEXTURE0 + u); two.forEach((p, i) => gl.texSubImage3D(TA, 0, 0, 0, i, 960, 360, 1, gl.RGBA, gl.UNSIGNED_BYTE, p[j])); } gl.activeTexture(gl.TEXTURE2); season = t; first = true; }).catch(() => { asked = season; }); } if (w.moon) moon = w.moon; if (w.sun) sunny = w.sun; if (w.source) source = w.source; for (const k of keys) if (w[k] !== undefined) want[k] = w[k]; },
    go(A, B, blend) { st.A = A; st.B = B; st.blend = ease(blend); }, get season() { return season; },
    unit() { return st.css; }, head(k, who) { const h = who ? season === 'autumn' ? [544, 332] : [418 + st.t * 3 % 260, 332] : HEAD[k]; return { x: (h[0] - org(k)) * st.css, y: (h[1] - 360 + st.vh) * st.css }; },         // where the wizard is on screen
    launch(still) { st.climb = still ? 12 : 0; },
    step(dt, calm) { if (!calm) { st.t += dt; if (st.climb >= 0 && (st.climb += dt) > 72) st.climb = -1; st.slip = (st.slip + dt * (1.6 + now.wind * 3)) % 9600; st.drift += dt * (now.wind + (st.B === 3 ? .5 : 0)); } const k = first || calm ? 1 : 1 - Math.exp(-dt * 2.4); for (const n of keys) now[n] += (want[n] - now[n]) * k; recolour(k); first = false; st.odd ^= 1; draw(!st.phone || st.odd || st.blend > 0 && st.blend < 1); } };
  new ResizeObserver(() => gl.isContextLost() || fit()).observe(canvas.parentElement); fit(); return api;
}

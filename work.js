// The six projects, in the words of the valley site, with the picture for each. book() is the moving pattern behind "Say hello".
import { MOVES } from './data.js?v=10';
const { sin, cos, atan2, abs, max, exp, PI, floor } = Math, rnd = n => { const s = sin(n * 127.1) * 43758.5453; return s - floor(s); }, dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, max(0, r), 0, 7); g.fill(); };
const PATH = (() => { const D = MOVES.osmium, pick = u => { let s = 0; for (let i = 0; i < D.k.length; i++) { s += D.p[i]; if (u < s) return D.k[i]; } return 0; }, a = []; let v = 0; for (let i = 0; i < 480; i++) { v = v * .93 + pick(rnd(i + 11)) * .34; a.push(v); } return a.map((_, i) => { let s = 0; for (let k = -2; k <= 2; k++) s += a[(i + k + 480) % 480]; return s / 5; }); })();
export function book(g, w, h, t) {
  const s = h / 27, nx = floor(w / s) + 1, roll = t * 1.5, i0 = floor(roll), fr = roll - i0, P = i => PATH[((i % 480) + 480) % 480], x0 = (w - nx * s) / 2; g.lineWidth = max(1, s * .1); g.lineCap = 'round';
  for (let j = -1; j < 29; j++) { const r = j + i0, y = (j + .5 - fr) * s, mid = w / 2 + P(r) * s, slope = (P(r + 1) - P(r - 1)) / 2;
    for (let i = 0; i < nx; i++) { const x = x0 + (i + .5) * s, d = (x - mid) / s; if (abs(d) < .9) continue; const near = exp(-abs(d) / 7); g.globalAlpha = .22 + .78 * near;
      if (d < 0) { const a = atan2(1, -slope * near) - PI / 2 + (1 - near) * (rnd((r * 31 + i * 7) % 997) - .5) * 1.1, L = s * (.16 + .26 * near); g.beginPath(); g.moveTo(x - cos(a) * L, y - sin(a) * L); g.lineTo(x + cos(a) * L, y + sin(a) * L); g.stroke(); } else dot(g, x, y, s * (.07 + .2 * near)); } }
  g.globalAlpha = 1;
}
export const WORK = [
  { title: 'IMC Prosperity 4', when: 'Apr 2026', line: 'Joint 1st worldwide, Round 1 manual auction challenge', bg: '#17332b', ink: '#d3dfd6', tools: 'Python, market microstructure',
    text: ['Solo, with about 18,000 people in the competition. I also wrote a log parser that turned up a pair of bots posting orders several standard deviations from fair value, and traded against them.'],
    sum: 'Joint first worldwide on one of their challenges, the Round 1 manual auction. I competed solo, with about 18,000 people in the competition...',
    plate: 'market', alt: 'Candlesticks, an order book and an auction finding its price' },
  { title: 'Cambridge Battlecode', when: 'Oct to Nov 2026', line: 'Peaked at 5th in the UK', bg: '#26292b', ink: '#dcdedc', tools: 'C++, simulation, game AI',
    text: ['Built autonomous strategy bots as part of a team, improving them through simulation and match replays. A month long competition with more than 800 teams, sponsored by Hudson River Trading.'],
    sum: 'Peaked at 5th in the UK, in a month long competition with more than 800 teams, sponsored by Hudson River Trading...',
    plate: 'battle', alt: 'Two teams of robots on a mirrored map, carrying gems to an altar in the middle' },
  { title: 'Random price generator', when: 'In progress', line: 'Statistical modelling of price moves', bg: '#cfc9bd', ink: '#23211e', tools: 'Python, statistics', link: ['Code', 'https://github.com/Edgshirley/maxent-price-generator'],
    text: ['Building a market simulator from first principles, based on IMC Prosperity order book data, maximum entropy models and statistical testing.'],
    maths: ['Big moves are far more common than a normal says', 'p(k) ∝ exp(−λ|k| − μ·[k odd])', 'In half ticks, move = Δbid + Δask and Δspread = Δask − Δbid. Those two are always both odd or both even. So an odd move can only happen when the spread changes by an odd number of ticks.'],
    sum: 'I’m building a random price generator from first principles. The aim is moves that are hard to tell apart from real IMC Prosperity prices, with an auction run on top...',
    plate: 'tails', alt: 'A bar chart of price moves building up against a normal curve' },
  { title: 'Real-time adaptive poker bot', when: 'Jun 2026', line: 'Models each opponent as it plays', bg: '#4b171c', ink: '#ead5cb', tools: 'Gradient boosting, self play',
    text: ['Built for the Fullhouse Hackathon. Gradient boosting models the opponent, self play improves the strategy, and both adjust to the board.'],
    sum: 'Models each opponent as it plays. Built for the Fullhouse Hackathon with gradient boosting and self play...',
    plate: 'cards', alt: 'Five playing cards being turned over' },
  { title: 'Market Mate', when: 'Nov 2026', line: 'A live order book for group chat bets', bg: '#4d5350', ink: '#eef0ef', tools: 'TypeScript, React, FastAPI', link: ['Code', 'https://github.com/Edgshirley/Agentverse_2026'],
    text: ['Friends bid the spread down, and the tightest one makes the market. Built by a team at the Agentverse hackathon.'],
    maths: ['The market maker earns the spread, wherever it lands', '(X − H)/w + (L − X)/w = −1', 'The maker quotes a window from L to H. One friend goes over, one goes under, and each payout grows with distance from the window. The friends always lose one stake between them, until a payout hits its cap.'],
    sum: 'A live order book for group chat bets. Friends bid the spread down, and the tightest one makes the market...',
    plate: 'book', alt: 'Bids and offers closing in until one makes the market' },
  { title: 'US CPI forecasting', when: 'Dec 2025 to Jan 2026', line: 'Forecasting inflation with machine learning', bg: '#6a4a3a', ink: '#f1e2d4', tools: 'scikit learn, time series, macro',
    text: ['A walk forward backtest of twelve models on the FRED MD panel, 1959 to 2025. Tree models struggled when inflation turned volatile, because they cannot predict beyond what they have seen.'],
    sum: 'Twelve models forecasting US inflation, tested on data from 1959 to 2025. Tree models struggled when inflation turned volatile...',
    plate: 'forecast', alt: 'A line chart with a forecast fanning out ahead of it' },
];

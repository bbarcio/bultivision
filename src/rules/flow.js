/* Flow: right after a catch, before everyone is back in formation, one player who's open cuts to space for the new thrower.
   Everyone else keeps running to their place. When that cut is over, the formation takes its turns as usual. If nobody is open, it starts right away.
   After a swing in a vertical stack, they go to the break side of the stack.
   Horizontal stack: this cut may go all the way across the field. Then that cutter stays on the new side, and one from that side goes over to fill in,
   so there are always two on the left and two on the right. Hex has its own flow: the give-and-go in hex.js. */
import {clamp, hyp} from './math.js';
import {bestSpace, busy, cut, whoGoes} from './offense.js';
import {FIELD, TUNE} from './settings.js';

/* Right after a swing, the stack doesn't wait for the first cutter to finish: the break side is only open until the defense shifts. */
export const hurry = rep => !!rep.swing && rep.t >= TUNE.swingNext;
/* would running there cut off a teammate? */
const cutsOff = (rep, q, x, y) => rep.o.some((p, j) => {
  if (p === q || j === rep.T) return false;
  const dx = x - q.x, dy = y - q.y, u = ((p.x - q.x) * dx + (p.y - q.y) * dy) / (dx * dx + dy * dy || 1); return u > .25 && hyp(p.x - q.x - dx * clamp(u, 0, 1), p.y - q.y - dy * clamp(u, 0, 1)) < TUNE.flowRoom;
});
/* where a flow cut could go: anywhere across the field, a good throw in front of the thrower */
function spots(rep) {
  const T = rep.o[rep.T], end = FIELD.len - 4, list = [];
  for (let x = 4; x <= FIELD.w - 4; x += 4) for (const y of [4, 7, 10, 14]) if (T.y + y <= end) list.push([x, T.y + y]);
  return list;
}
/* Gives back true while the formation should wait. rep.flow = 'look' just after a catch, then who is cutting, then null */
export function flowMoves(rep) {
  if (rep.flow == null) return false;
  if (rep.flow !== 'look') { const q = rep.o[rep.flow]; if (busy(q) && !rep.leaving(q)) return !hurry(rep); rep.flow = null; return false }
  if (rep.t > TUNE.flowFor) { rep.flow = null; return false }
  const T = rep.o[rep.T], all = spots(rep), wants = [], line = rep.o[rep.slots[2]]?.hx ?? T.x, cross = (q, x) => rep.pairs.length && x > FIELD.w / 2 !== q.hx > FIELD.w / 2, clear = rep.o.map((_, i) => crossing(rep, i));
  rep.o.forEach((q, i) => {
    if (i === rep.T || q.role === 'D') return;
    const to = bestSpace(rep, i, all, {plus: (x, y) => {
      const dx = x - q.x, dy = y - q.y, run = hyp(dx, dy); if (run < TUNE.flowMin || run > (cross(q, x) ? TUNE.flowWide : TUNE.flowRun) || cutsOff(rep, q, x, y) || clear[i]?.(x, y) === false) return null;
      return (q.vx * dx + q.vy * dy) / run * TUNE.flowStride + (q.cutting ? TUNE.flowKeep : 0) + (cross(q, x) ? TUNE.flowCross : 0) + (rep.swing ? rep.swing * Math.sign(x - line) * TUNE.swingSide : rep.open * Math.sign(x - T.x) * TUNE.openSide); // keeping up the run they're already on is quicker than turning round
    }});
    if (to) wants.push({i, ...to});
  });
  const w = whoGoes(rep, wants); if (!w) return true;
  cut(rep, w.i, w); rep.flow = w.i; rep.say('flow', w.i); tradeSides(rep, w.i, w.x); return true;
}
/* who would trade places with this cutter: whoever in the other pair is nearest to the gap they'd leave */
function trader(rep, i) {
  const other = rep.pairs.find(p => !p.includes(i)), q = rep.o[i]; if (!other || !rep.pairs.some(p => p.includes(i))) return -1;
  const gap = k => hyp(rep.o[k].x - q.hx, rep.o[k].y - q.hy); return gap(other[0]) < gap(other[1]) ? other[0] : other[1];
}
/* a test for spots: crossing there is fine if the one trading places stays out of the way, all along the run. Any spot on their own side is fine too. */
function crossing(rep, i) {
  const q = rep.o[i], g = rep.o[trader(rep, i)], mid = FIELD.w / 2; if (!g) return;
  const gx = q.hx - g.x, gy = q.hy - g.y, all = hyp(gx, gy) || 1;
  return (x, y) => {
    if (x > mid === q.hx > mid) return true;
    const time = hyp(x - q.x, y - q.y) / TUNE.top;
    return [.25, .5, .75, 1].every(f => { const u = Math.min(1, TUNE.top * .85 * time * f / all); return hyp(g.x + gx * u - q.x - (x - q.x) * f, g.y + gy * u - q.y - (y - q.y) * f) > (f === 1 ? TUNE.flowClear : TUNE.flowRoom) });
  };
}
/* A cutter has crossed to the other half: they pair up there, and whoever on that side is nearest to the gap goes over to take their place. */
export function tradeSides(rep, i, x) {
  const mid = FIELD.w / 2, goes = trader(rep, i), q = rep.o[i], g = rep.o[goes]; if (!g || x > mid === q.hx > mid) return;
  const swap = k => k === i ? goes : k === goes ? i : k;
  [q.hx, q.hy, g.hx, g.hy] = [g.hx, g.hy, q.hx, q.hy]; rep.pairs = rep.pairs.map(p => p.map(swap));
  g.st = 'clear'; g.t0 = rep.t; for (const p of rep.pairs) rep.o[p[0]].leg = 0;
}

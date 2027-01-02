/* Look at your dump and they cut to open space. */
import {hyp} from './math.js';
import {bestSpace, cut} from './offense.js';

/* The best spot for a dump: close, and level with the thrower or behind. */
export function dumpSpace(rep, i) {
  const T = rep.o[rep.T], q = rep.o[i], spots = [];
  for (let a = 75; a <= 285; a += 15) for (const r of [5, 6.5, 8, 10]) spots.push([T.x + Math.sin(a / 57.3) * r, T.y + Math.cos(a / 57.3) * r]); // degrees clockwise from straight upfield, and yards from the thrower
  return bestSpace(rep, i, spots, {plus: (x, y) => { const run = hyp(q.x - x, q.y - y); return run < 3 || run > 11 ? null : -Math.max(0, T.y - y) * .2 }});
}
/* They go if they're free to: waiting, or already on the way back from their last cut. */
export function lookAt(rep, i) {
  const q = rep.o[i]; if (q.role !== 'D' || rep.disc || !(q.st === 'hold' || q.st === 'clear' && rep.t - q.t0 > 1)) return false;
  const to = dumpSpace(rep, i); if (!to) return false;
  rep.say('look', i); return cut(rep, i, to);
}

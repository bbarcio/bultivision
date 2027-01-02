/* Look at your dump and they cut to open space. The front of a vertical stack is another handler, so they do the same. */
import {hyp} from './math.js';
import {TUNE} from './settings.js';
import {bestSpace, busy, cut, ringOf} from './offense.js';

/* The swing, in a vertical stack: past the stack to the break side, the one the marker is guarding. The defenders are all set up for the other side. */
function swingSpace(rep, i) {
  const T = rep.o[rep.T], q = rep.o[i], spots = []; if (!rep.play.stack || !rep.open) return null;
  for (const out of [7, 8.5, 10]) for (const back of [-1, 1, 3, 5]) spots.push([T.x - rep.open * out, T.y - back]);
  return bestSpace(rep, i, spots, {around: true, plus: (x, y) => hyp(q.x - x, q.y - y) > TUNE.swingRun ? null : 0});
}
/* The best spot for a dump: the swing if it's there. If not, somewhere close, and level with the thrower or behind. */
export function dumpSpace(rep, i) {
  const wide = wideSpace(rep, i); if (wide) return wide;
  const swing = swingSpace(rep, i), safe = safeSpace(rep, i); return swing && (!safe || swing.score > safe.score - TUNE.swingLike) ? swing : safe;
}
/* A handler waiting far across the field gets open over there, for the long swing. They don't run all the way in to you. */
function wideSpace(rep, i) {
  const T = rep.o[rep.T], q = rep.o[i], side = Math.sign(q.x - T.x); if ((q.x - T.x) * side < TUNE.handlerFar) return null;
  return bestSpace(rep, i, ringOf(q, 12, [4, 6]), {plus: (x, y) => y > T.y + 1 || (x - T.x) * side < 9 ? null : 0});
}
function safeSpace(rep, i) {
  const T = rep.o[rep.T], q = rep.o[i], spots = [];
  for (let a = 75; a <= 285; a += 15) for (const r of [5, 6.5, 8, 10]) spots.push([T.x + Math.sin(a / 57.3) * r, T.y + Math.cos(a / 57.3) * r]); // degrees clockwise from straight upfield, and yards from the thrower
  return bestSpace(rep, i, spots, {plus: (x, y) => { const run = hyp(q.x - x, q.y - y); return run < 3 || run > 11 ? null : -Math.max(0, T.y - y) * .2 }});
}
/* The best spot for the front of the stack: to either side, level with the thrower or a short throw ahead. */
function frontSpace(rep, i) {
  const T = rep.o[rep.T], q = rep.o[i], spots = [];
  for (let a = 30; a <= 105; a += 15) for (const r of [5, 7, 9, 11]) for (const side of [1, -1]) spots.push([T.x + Math.sin(a / 57.3) * r * side, T.y + Math.cos(a / 57.3) * r]);
  return bestSpace(rep, i, spots, {close: true, plus: (x, y) => { const run = hyp(q.x - x, q.y - y); return run < 3 || run > 14 ? null : rep.open * Math.sign(x - T.x) * TUNE.openSide }});
}
/* who's at the front of the stack right now: the first one who isn't off on a cut */
export const front = rep => rep.slots.find(i => !busy(rep.o[i]));
/* They go if they're free to: waiting, or already on the way back from their last cut. */
export function lookAt(rep, i) {
  const q = rep.o[i], first = i === front(rep); if (q.role !== 'D' && !first || rep.disc || !(q.st === 'hold' || q.st === 'clear' && rep.t - q.t0 > 1)) return false;
  const to = first ? frontSpace(rep, i) : dumpSpace(rep, i); if (!to) return false;
  if (first) rep.asked = i; // you asked for this one, so it isn't the stack's turn
  rep.say('look', i); return cut(rep, i, to);
}

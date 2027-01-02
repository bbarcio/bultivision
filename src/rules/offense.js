/* What good offense looks like, in every formation. The formations' own files (stack.js, pairs.js, hex.js, dump.js) only say who goes, when, and roughly where.

   Spacing
   1. Cut to space: far from every defender and teammate, somewhere you'd beat your own defender to.   room, bestSpace
   2. Never attack the same space as another cutter.                                                  bestSpace
   3. Stay useful: unless you're going deep, don't end up farther from the thrower than you started.   bestSpace (TUNE.stayClose)
   Behavior
   4. At the end of a cut, get out of the way: turn back at once, or keep running if you went deep.    runOn
   5. Running away from the thrower, curve to where you're easier to throw to.                         curve.js
   6. The thrower fakes at you: go another way.                                                        pump.js
   7. The disc is in the air: move to your next spot now.                                              carry-on.js
   8. Run around people, not through them.                                                             bodies.js */
import {clamp, hyp} from './math.js';
import {FIELD, TUNE} from './settings.js';

/* in the middle of a cut */
export const busy = q => q.st === 'go' || q.st === 'fake';

/* How good a spot is for this player to get the disc: far from every defender and teammate, somewhere they'd beat their own defender to, and not through the marker. */
export function room(rep, i, x, y) {
  const T = rep.o[rep.T], M = rep.d[rep.T], far = p => hyp(p.x - x, p.y - y), rest = (_, j) => j !== i && j !== rep.T, others = Math.min(8, ...rep.d.filter(rest).map(far), ...rep.o.filter(rest).map(far));
  const r2 = (x - T.x) ** 2 + (y - T.y) ** 2 || 1, along = clamp(((M.x - T.x) * (x - T.x) + (M.y - T.y) * (y - T.y)) / r2, 0, 1), lane = hyp(M.x - T.x - (x - T.x) * along, M.y - T.y - (y - T.y) * along); // how close the throw goes to the marker
  return others + (far(rep.d[i]) - far(rep.o[i])) * 1.5 + Math.min(lane, 1.2) * 3;
}
/* The best of these spots to cut to, as {x, y, score}, or null. spots = [[x, y], ...] the formation would allow.
   deep = going away from the thrower is fine. plus(x, y) = anything else that makes a spot better or worse, or null if it's no good. */
export function bestSpace(rep, i, spots, {deep = false, plus = () => 0} = {}) {
  const q = rep.o[i], T = rep.o[rep.T], from = hyp(q.x - T.x, q.y - T.y), going = rep.o.filter((p, j) => j !== i && busy(p)); let best = null;
  for (const [x, y] of spots) {
    const d = hyp(x - T.x, y - T.y); if (x < 2 || x > FIELD.w - 2 || y < 2 || y > FIELD.len - 3 || d < 4.9 || going.some(p => hyp(p.gx - x, p.gy - y) < TUNE.space)) continue;
    const extra = plus(x, y); if (extra == null) continue;
    const score = room(rep, i, x, y) + extra - (deep ? 0 : Math.max(0, d - from) * TUNE.stayClose);
    if (!best || score > best.score) best = {x, y, score};
  }
  return best;
}
/* spots in rings around a place: turns = how many directions, sizes = how far out */
export const ringOf = (at, turns, sizes) => sizes.flatMap(r => Array.from({length: turns}, (_, k) => [at.x + Math.sin(k * 2 * Math.PI / turns) * r, at.y + Math.cos(k * 2 * Math.PI / turns) * r]));

/* send a player somewhere, maybe with a hard step the other way first */
export function cut(rep, i, to, fake = false) {
  const q = rep.o[i], dx = to.x - q.x, dy = to.y - q.y, l = hyp(dx, dy) || 1;
  Object.assign(q, {st: fake ? 'fake' : 'go', t0: rep.t, gx: to.x, gy: to.y, jx: -dx / l, jy: -dy / l, hasFake: fake, ext: -1, fx: null, alt: false, sx: q.x, sy: q.y, went: rep.t});
  rep.say(fake ? 'fake' : 'break', i); return true;
}
/* how long they keep running once they get there (s): on, if they went deep. Otherwise they turn back right away, and leave the space */
export function runOn(rep, q) {
  const T = rep.o[rep.T]; return hyp(q.gx - T.x, q.gy - T.y) - hyp(q.sx - T.x, q.sy - T.y) > 6 && q.gy - T.y > 12 ? TUNE.carryOn : TUNE.settle;
}

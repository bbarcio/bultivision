/* What good offense looks like, in every formation. The formations' own files (stack.js, pairs.js, hex.js, dump.js) only say who goes, when, and roughly where.

   Spacing
   1. Cut to space: far from every defender and teammate, somewhere you'd beat your own defender to.   room, bestSpace
   2. Never attack the same space as another cutter.                                                  bestSpace
   3. Stay useful: unless you're going deep, don't end up farther from the thrower than you started.   bestSpace (TUNE.stayClose)
   4. One space, one cutter: whoever has the best chance at it goes, and the rest leave it to them.     whoGoes
   Behavior
   5. A defender got to your space first: give up early.                                               giveUp
   6. No throw: go straight back to your place in the offense, and then you can go again.              rep.js, rotate
   7. At the end of a cut, get out of the way: turn back at once, or keep running if you went deep.    runOn
   8. Running away from the thrower, curve to where you're easier to throw to.                         curve.js
   9. The thrower fakes at you: go another way.                                                        pump.js
   10. The disc is in the air: move to your next spot now.                                              carry-on.js
   11. Run around people, not through them.                                                             bodies.js */
import {clamp, hyp} from './math.js';
import {FIELD, TUNE} from './settings.js';

/* in the middle of a cut */
export const busy = q => q.st === 'go' || q.st === 'fake';

/* How good a spot is for this player to get the disc: far from every defender and teammate, somewhere they'd beat their own defender to, and not through the marker. */
export function room(rep, i, x, y, around) {
  const T = rep.o[rep.T], M = rep.d[rep.T], far = p => hyp(p.x - x, p.y - y), rest = (_, j) => j !== i && j !== rep.T, others = Math.min(8, ...rep.d.filter(rest).map(far), ...rep.o.filter(rest).map(far));
  const r2 = (x - T.x) ** 2 + (y - T.y) ** 2 || 1, along = clamp(((M.x - T.x) * (x - T.x) + (M.y - T.y) * (y - T.y)) / r2, 0, 1), lane = hyp(M.x - T.x - (x - T.x) * along, M.y - T.y - (y - T.y) * along); // how close the throw goes to the marker
  return others + (far(rep.d[i]) - far(rep.o[i])) * 1.5 + (around ? 1.2 : Math.min(lane, 1.2)) * 3; // around: they'll throw over or around the marker, so it doesn't matter where he is
}
/* The best of these spots to cut to, as {x, y, score}, or null. spots = [[x, y], ...] the formation would allow.
   deep = going away from the thrower is fine. plus(x, y) = anything else that makes a spot better or worse, or null if it's no good. */
/* The space around the thrower is for the handlers. A cutter's spot, and the way there, stay out of it. Hex has no handlers, so there it's only the spot, and closer. */
export const handles = (rep, i) => rep.play.hex || rep.o[i].role === 'D';
function tooClose(q, T, x, y) {
  if (hyp(x - T.x, y - T.y) < TUNE.cutterClose) return true; if (hyp(q.x - T.x, q.y - T.y) < TUNE.cutterPass) return false; // already inside: any way out is fine
  const dx = x - q.x, dy = y - q.y, u = clamp(((T.x - q.x) * dx + (T.y - q.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return hyp(q.x + dx * u - T.x, q.y + dy * u - T.y) < TUNE.cutterPass;
}
export function bestSpace(rep, i, spots, {deep = false, close = handles(rep, i), around = !!rep.swing, plus = () => 0} = {}) {
  const q = rep.o[i], T = rep.o[rep.T], from = hyp(q.x - T.x, q.y - T.y), going = rep.o.filter((p, j) => j !== i && busy(p)); let best = null;
  for (const [x, y] of spots) {
    const d = hyp(x - T.x, y - T.y); if (x < 2 || x > FIELD.w - 2 || y < 2 || y > FIELD.len - 3 || d < 4.9 || !close && tooClose(q, T, x, y) || going.some(p => hyp(p.gx - x, p.gy - y) < TUNE.space)) continue;
    const extra = plus(x, y); if (extra == null) continue;
    const score = room(rep, i, x, y, around) + extra - (deep ? 0 : Math.max(0, d - from) * TUNE.stayClose);
    if (!best || score > best.score) best = {x, y, score};
  }
  return best;
}
/* Whose turn is it? wants = [{i, x, y, score}], each player's best space. The one with the best chance goes, if it's worth going.
   One at a time: the next time anyone asks, that space is taken, so the others leave it alone and look for another, or wait.
   Whoever went lately lets someone else go. */
export function whoGoes(rep, wants) {
  let best = null;
  for (const w of wants) { const q = rep.o[w.i], score = w.score - (q.went != null && rep.t - q.went < 4 ? 4 : 0); if (score >= TUNE.worthIt && (!best || score > best.score)) best = {...w, score} }
  return best;
}
/* In the middle of a cut, your defender is beating you to the space, or another one is standing in it: stop, and go back to your place. Filling the middle of the hex is a job, so that one they finish, and so is a cut you drew for them. */
export function giveUp(rep) {
  rep.o.forEach((q, i) => {
    const set = rep.play.o[i].cut; if (i === rep.T || q.st !== 'go' || set && !set.pair || rep.hat && hyp(q.gx - rep.hat[0], q.gy - rep.hat[1]) < 1 || q.ext >= 0 || rep.t - q.t0 < TUNE.giveIt) return;
    const mine = hyp(q.gx - q.x, q.gy - q.y); if (mine < 3 || !rep.d.some((D, j) => { const to = hyp(q.gx - D.x, q.gy - D.y); return j === i ? to + TUNE.beatBy < mine : j !== rep.T && to < 2.5 })) return;
    q.st = 'clear'; q.t0 = rep.t; q.done = true; rep.say('clear', i); rep.say('gave', i); rep.rotate(i);
  });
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

/* Running away from the thrower, cutters bend their run instead of going in a straight line, so there's more room to lead them:
   toward the side the force leaves open, or toward the middle of the field if they're near a sideline. */
import {clamp, hyp} from './math.js';
import {FIELD, TUNE} from './settings.js';

/* which way this cut bends: 1 right, -1 left, 0 straight. Only cuts going away from the thrower bend. */
export function bendSide(rep, q) {
  const T = rep.o[rep.T], up = q.gy - q.sy, away = hyp(q.gx - T.x, q.gy - T.y) - hyp(q.sx - T.x, q.sy - T.y);
  if (up < 5 || away < 4 || up < Math.abs(q.gx - q.sx) * .6) return 0;
  const middle = FIELD.w / 2, wide = q.gx - middle, inward = -Math.sign(wide);
  if (Math.abs(wide) > middle - TUNE.sideRoom) return inward;
  return rep.open || (Math.abs(wide) > 3 ? inward : 0); // straight up: both sides are open, so toward the middle
}
/* where to run right now: straight at first, and more and more to the side */
export function bendTo(rep, q) {
  const side = bendSide(rep, q); if (!side) return [q.gx, q.gy];
  const long = hyp(q.gx - q.sx, q.gy - q.sy), done = clamp(1 - hyp(q.gx - q.x, q.gy - q.y) / long, 0, 1);
  return [clamp(q.gx + side * Math.min(TUNE.bend * long, 9) * done, 4, FIELD.w - 4), q.gy];
}

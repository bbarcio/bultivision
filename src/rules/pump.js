/* Pump fakes: you swing at a cutter and hold on to the disc.
   The cutter takes it as "not that one" and breaks another way: back the way they came, like a 7, or across if they were coming straight at you.
   Every defender who can see you goes for the throw they think is coming. One running with their back to you never saw it. */
import {room} from './dump.js';
import {hexRefill} from './hex.js';
import {angle, clamp, hyp} from './math.js';
import {FIELD, TUNE} from './settings.js';

const busy = q => q.st === 'go' || q.st === 'fake';
/* dir = which way you faked, 0 = upfield and to the right is more. Gives back whether anyone fell for it or changed their cut. */
export function pumpFake(rep, i, dir) {
  if (rep.disc) return false;
  const bit = bite(rep, i, dir), q = rep.o[i], to = i >= 0 && busy(q) && otherWay(rep, i);
  if (to) {
    Object.assign(q, {st: 'go', t0: rep.t, gx: to.x, gy: to.y, ext: -1, fx: null, hasFake: false, alt: false, sx: q.x, sy: q.y}); rep.say('turn', i);
    if (rep.play.hex) hexRefill(rep);
  }
  return !!to || bit;
}
/* the best open spot that is a real change of direction */
function otherWay(rep, i) {
  const q = rep.o[i], T = rep.o[rep.T], D = rep.d[i], moving = hyp(q.vx, q.vy) > 1, was = moving ? Math.atan2(q.vx, q.vy) : Math.atan2(q.gx - q.x, q.gy - q.y);
  const atYou = Math.abs(angle(was, Math.atan2(T.x - q.x, T.y - q.y))) < .5, going = rep.o.filter((p, j) => j !== i && busy(p)); let best = null;
  for (let a = 0; a < 24; a++) for (const r of [8, 12]) {
    const b = a * Math.PI / 12, turn = Math.abs(angle(b, was)), x = q.x + Math.sin(b) * r, y = q.y + Math.cos(b) * r, d = hyp(x - T.x, y - T.y);
    if (turn < 1.2 || x < 2 || x > FIELD.w - 2 || y < 2 || y > FIELD.len - 3 || d < 5 || d > 38 || going.some(p => hyp(p.gx - x, p.gy - y) < TUNE.space)) continue;
    const across = Math.abs(turn - Math.PI / 2) < .45, back = turn > 2, score = room(rep, i, x, y) + ((atYou ? across : back) ? 2 : 0) - (D.vx * Math.sin(b) + D.vy * Math.cos(b)) * .3; // away from where their defender is headed
    if (!best || score > best.score) best = {x, y, score};
  }
  return best;
}
/* who goes for it: the cutter's own defender, and anyone else close to the throw */
function bite(rep, i, dir) {
  const T = rep.o[rep.T], ux = Math.sin(dir), uy = Math.cos(dir); let any = false;
  rep.d.forEach((D, j) => {
    if (j === rep.T || !sees(D, T)) return;
    const q = rep.o[j], along = clamp((D.x - T.x) * ux + (D.y - T.y) * uy, 3, 40), lane = [T.x + ux * along, T.y + uy * along];
    const spot = j === i ? [q.x + q.vx * .8, q.y + q.vy * .8] : hyp(D.x - lane[0], D.y - lane[1]) < 5 && lane; // their own cutter: where that throw would meet them
    if (spot) { D.pump = {t: rep.t, x: spot[0], y: spot[1]}; any = true }
  });
  return any;
}
/* hips at least partly turned to the thrower */
export const sees = (D, T) => Math.abs(angle(Math.atan2(T.x - D.x, T.y - D.y), D.hips)) < 1.4;
/* where a defender who fell for it is running, while it lasts */
export const fooled = (rep, D) => D.pump && rep.t - D.pump.t < TUNE.pumpBite ? [D.pump.x, D.pump.y] : null;

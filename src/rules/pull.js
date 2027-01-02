/* The pull: the other team throws the disc down the field to start the point. The rule: until it's thrown, your team each has a foot on its goal line, and the other team stays behind theirs, 70 yards away.
   You start on the line too. You can't run in the headset, so just after it goes up, a blink puts you under it. Once it's thrown, your teammates run to their spots around where it's coming down, and the defense runs to cover them. You're the one it comes down to. */
import {keepApart} from './bodies.js';
import {carryOn, startFrom} from './carry-on.js';
import {ultraStar} from './flight.js';
import {clamp, hyp, rng} from './math.js';
import {Rep} from './rep.js';
import {FIELD, TUNE} from './settings.js';

const YD = .9144, CATCH = 1.25; // you take it at this height (yd)
/* A long backhand that comes down after `far` yards. tilt = how much its outside edge is down: a little up, so it swings out and back and hangs. Gives back each frame, as in Rep.flight, and when it gets to you. */
function longThrow(far, up, tilt) {
  let lo = 15, hi = 45, best = null;
  for (let n = 0; n < 14; n++) {
    const speed = (lo + hi) / 2, pts = ultraStar(speed, up, .03, tilt, -1, 1.1); let k = pts.findIndex((p, i) => i && p[2] <= CATCH && p[2] < pts[i - 1][2]); if (k < 0) k = pts.length - 1;
    const long = hyp(pts[k][0], pts[k][1]); best = {pts, k, long, speed}; if (long < far) lo = speed; else hi = speed;
  }
  return best;
}
/* Everything until you have the disc: {play, init} to go on with, line and step = where you start, and when you're under the disc instead, frames to show, t = how long it takes, disc = its flight. */
export function pull(tpl, seed) {
  const r = rng(seed + 7), between = (a, b) => a + (b - a) * r(), t = tpl.o.findIndex(q => q.role === 'T'), N = tpl.o.length, you = [between(TUNE.pullWide, FIELD.w - TUNE.pullWide), FIELD.g0 + between(-TUNE.pullDeep, TUNE.pullDeep)];
  /* both lines, left to right in the order of their spots in the play */
  const order = tpl.o.map((_, i) => i).filter(i => i !== t).sort((a, b) => tpl.o[a].x - tpl.o[b].x), across = (k, n) => 4 + (FIELD.w - 8) * (n > 1 ? k / (n - 1) : .5), all = [...order.slice(0, N >> 1), t, ...order.slice(N >> 1)];
  const line = [across(all.indexOf(t), N), FIELD.g0], o = tpl.o.map((_, i) => i === t ? {x: you[0], y: you[1], vx: 0, vy: 0} : {x: across(all.indexOf(i), N), y: FIELD.g0, vx: 0, vy: 0});
  const d = tpl.o.map((_, i) => ({x: across(all.indexOf(i), N), y: FIELD.g1 + .6, vx: 0, vy: 0, hips: Math.PI}));
  const helper = tpl.o.findIndex(q => q.role === 'D'), next = carryOn(tpl, tpl, {o, d, T: helper < 0 ? order[0] : helper, result: {i: t}}); // the same way the team sets up around a catch
  const rep = new Rep(next.play, seed, {o, d}), thrower = order[Math.floor(r() * order.length)], P = rep.d[thrower];
  const from = [P.x + .5, P.y - .6], to = [you[0] + .4, you[1] + .5], dx = to[0] - from[0], dy = to[1] - from[1], far = hyp(dx, dy), T0 = TUNE.pullWait;
  const fly = longThrow(far, between(...TUNE.pullUp) / 57.3, between(-.35, -.08)), [along, side] = fly.pts[fly.k], ux = (dx * along - dy * side) / far / fly.long, uy = (dy * along + dx * side) / far / fly.long, grow = far / fly.long; // aimed so that it comes down right at you, drift and all
  const disc = {t0: T0, T: fly.k * TUNE.dt, pts: fly.pts, ux, uy}, at = k => { const p = fly.pts[clamp(k, 0, fly.k)]; return {x: from[0] + (ux * p[0] + uy * p[1]) * grow, y: from[1] + (uy * p[0] - ux * p[1]) * grow, h: p[2]} };
  const start = Math.round(T0 / TUNE.dt), end = start + fly.k, step = start + Math.round(TUNE.pullStep / TUNE.dt); rep.frames = [];
  for (let n = 0; n <= end; n++) {
    rep.i = n; rep.t = n * TUNE.dt; rep.disc = null; [rep.o[t].x, rep.o[t].y] = n < step ? line : you;
    if (n > start) {
      rep.o.forEach((q, i) => { if (i !== t) rep.run(q, q.hx, q.hy, TUNE.pullRun, true) }); rep.defense(); keepApart(rep);
    }
    rep.disc = at(n - start); rep.record();
  }
  return {play: next.play, line, step: step * TUNE.dt, init: startFrom(rep), frames: rep.frames, t: end * TUNE.dt, disc, thrower, mph: Math.round(fly.speed * 2.237)};
}

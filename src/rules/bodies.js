/* Players are solid: they run around each other, and never through.
   around = look ahead and take an angle past whoever is in the way. keepApart = if two still meet, they bump and slow down instead of overlapping. */
import {clamp, hyp} from './math.js';
import {FIELD, TUNE} from './settings.js';

/* where to aim so that p gets to x, y without running into anyone */
export function around(rep, p, x, y) {
  const dx = x - p.x, dy = y - p.y, far = hyp(dx, dy); if (far < .6) return [x, y];
  const ux = dx / far, uy = dy / far, pace = Math.max(3, hyp(p.vx, p.vy)); let first = Math.min(far, TUNE.seeAhead), turn = null;
  for (const team of [rep.o, rep.d]) for (const q of team) {
    if (q === p || Math.abs(q.x - p.x) > 5 || Math.abs(q.y - p.y) > 5) continue;
    const soon = clamp(((q.x - p.x) * ux + (q.y - p.y) * uy) / pace, 0, .6), qx = q.x + q.vx * soon - p.x, qy = q.y + q.vy * soon - p.y; // where they'll be when p gets there
    const along = qx * ux + qy * uy, side = qx * uy - qy * ux; // side: above 0, they're to the right of the way p is going
    if (along <= 0 || along >= first || Math.abs(side) >= TUNE.elbow || hyp(q.x - x, q.y - y) < TUNE.elbow) continue; // if they're standing right where p is going, there's no way around
    const s = side >= 0 ? -1 : 1; first = along; turn = [qx + uy * s * TUNE.elbow, qy - ux * s * TUNE.elbow]; // pass on the nearer side
  }
  if (!turn) return [x, y];
  const l = hyp(...turn) || 1, tx = p.x + turn[0] / l * far; return [x > 0 && x < FIELD.w ? clamp(tx, 1, FIELD.w - 1) : tx, p.y + turn[1] / l * far];
}
/* before the start: a defender whose spot is taken stands beside it */
export function makeRoom(rep) {
  for (let n = 0; n < 8; n++) for (const D of rep.d) for (const q of [...rep.o, ...rep.d]) {
    if (q === D) continue; const dx = D.x - q.x, dy = D.y - q.y, d = hyp(dx, dy); if (d >= TUNE.body) continue;
    const [nx, ny] = d > .01 ? [dx / d, dy / d] : [1, 0]; D.x += nx * (TUNE.body - d + .01); D.y += ny * (TUNE.body - d + .01);
  }
}
/* you, with the disc in your hand, don't get bumped */
export function keepApart(rep) {
  const all = [...rep.o, ...rep.d], you = rep.disc && rep.thrown != null ? null : rep.o[rep.T];
  for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
    const p = all[a], q = all[b], dx = q.x - p.x, dy = q.y - p.y; if (Math.abs(dx) > TUNE.body || Math.abs(dy) > TUNE.body) continue;
    const d = hyp(dx, dy); if (d >= TUNE.body) continue;
    const nx = d > .01 ? dx / d : 1, ny = d > .01 ? dy / d : 0, pf = p === you ? 0 : q === you ? 1 : .5, qf = 1 - pf, push = Math.min(TUNE.body - d, .2), closing = Math.min(TUNE.bump, (p.vx - q.vx) * nx + (p.vy - q.vy) * ny); // slowed over a few steps, not all at once: their legs need time to stop
    const [px, qx] = [p.x, q.x]; p.x -= nx * push * pf; p.y -= ny * push * pf; q.x += nx * push * qf; q.y += ny * push * qf;
    for (const [m, was] of [[p, px], [q, qx]]) if (was > 0 && was < FIELD.w) m.x = clamp(m.x, .1, FIELD.w - .1); // a bump never puts anyone out of bounds
    if (closing > 0) { p.vx -= nx * closing * pf; p.vy -= ny * closing * pf; q.vx += nx * closing * qf; q.vy += ny * closing * qf }
  }
}
/* the same for a finished frame: f = everyone's x, y and speed, N = players on a team, still = someone who doesn't move */
export function keepFrameApart(f, N, still) {
  for (let a = 0; a < N * 2; a++) for (let b = a + 1; b < N * 2; b++) {
    const i = a * 4, j = b * 4, dx = f[j] - f[i], dy = f[j + 1] - f[i + 1], d = hyp(dx, dy); if (d >= TUNE.body || d < .01) continue;
    const push = Math.min(TUNE.body - d, .12) / d, pf = a === still ? 0 : b === still ? 1 : .5;
    f[i] -= dx * push * pf; f[i + 1] -= dy * push * pf; f[j] += dx * push * (1 - pf); f[j + 1] += dy * push * (1 - pf);
  }
}
/* is there room to lie down stretched out from x, y to tx, ty? j = who's diving (cutters first, then defenders) */
export function roomToDive(rep, j, x, y, tx, ty) {
  const dx = tx - x, dy = ty - y, l2 = dx * dx + dy * dy || 1;
  return [...rep.o, ...rep.d].every((q, i) => { if (i === j) return true; const u = clamp(((q.x - x) * dx + (q.y - y) * dy) / l2, 0, 1); return hyp(q.x - x - dx * u, q.y - y - dy * u) > .55 });
}

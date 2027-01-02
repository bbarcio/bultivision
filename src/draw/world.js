/* One frame of the field: who is where, and the disc. */
import {app} from '../app.js';
import {pracField} from '../game/practice.js';
import {F, frames, partyOn, thrower, throwerIndex} from '../game/state.js';
import {angle, clamp, hyp} from '../rules/math.js';
import {numbers} from '../rules/players.js';
import {TUNE} from '../rules/settings.js';
import {hopping, REACHED, dive, person} from './athlete.js';
import {YD} from './gl.js';
import {DEF, OFF, tallOf} from './looks.js';
import {scene} from './scene.js';
import {digit, discAt, discFloor, face, flatDisc} from './shapes.js';
import {cones} from './sideline.js';
import {cross, smooth} from './vectors.js';

export const eyeH = 1.7; // how high your eyes are on a flat screen (m)
const BLUE = [.37, .95, 1], YELLOW = [1, .85, .35];
const you = () => app.xr && F.body ? [F.body[0] * YD, -F.body[1] * YD] : [0, 0]; // where you stand, in metres
const sinceHit = () => F.run && F.run.hit != null ? F.t - F.run.hit : 0;          // seconds since the throw was decided: below 0, it's still flying
const openNow = i => !F.pull && F.sc.open[i][Math.floor(F.t / .2)];

export function camSpot(frame) { if (F.seat == null) return [0, 0]; const T = thrower(), k = F.seat * 4; return [(frame[k] - T.x) * YD, -(frame[k + 1] - T.y) * YD] }

/* Everything is drawn in this order: players with their rings, numbers, the disc, then the field. */
export function world(dt) {
  const now = moment();
  startPicture(now);
  if (F.party && !F.paused) F.party.t += dt;
  if (partyOn()) { partyScene(dt); return cones(now.T) }
  now.dive = diveNow(now, dt);
  now.grab = grabNow(now, dt);
  const live = F.mode !== 'report' && !F.paused && F.mode !== 'ready', time = {dt: live ? dt * F.slow : F.moved || 0, t: F.t, ready: clamp(1 - now.since / .6, 0, 1)}; // everyone stays ready to go until the throw is decided
  for (let i = 0; i < now.N; i++) { drawCutter(i, now, time); drawDefender(i, now, time) }
  if (F.mode === 'replay' && F.seat == null) replayNumbers(now);
  if (F.hover && F.hover.x != null && F.mode === 'live') flatDisc((F.hover.x - now.T.x) * YD, -(F.hover.y - now.T.y) * YD, .6, [...YELLOW, .8], 2, .024);
  drawDisc(now);
  if (F.seat == null && !F.run) drawPivotSpot();
  if (F.prac) pracField();
  cones(now.T);
}

/* This instant, blended between the two nearest frames of the rep. at(k) = any number in a frame; X and Z turn a spot on the field into metres from you. */
function moment() {
  const all = frames(), f = clamp(F.t / TUNE.dt, 0, all.length - 1), a = all[Math.floor(f)], b = all[Math.min(all.length - 1, Math.floor(f) + 1)], u = f % 1, O = F.play.o, N = O.length, ti = throwerIndex(), T = partyOn() ? F.party : O[ti];
  const at = k => a[k] + (b[k] - a[k]) * u, X = k => (at(k) - T.x) * YD, Z = k => -(at(k + 1) - T.y) * YD, K = N * 8;
  return {all, f, a, b, u, O, N, ti, T, at, X, Z, K, // K = where the disc is in a frame
    flying: a[K + 3] > .5, disc: [X(K), at(K + 2) * YD, Z(K)], last: all[F.run && F.run.hi != null ? F.run.hi : all.length - 1], since: sinceHit(), dive: null, grab: null, held: null};
}
function startPicture({a, disc}) {
  for (const shape of ['ball', 'rod', 'disc', 'print']) scene.G[shape].c = 0;
  scene.Q = []; scene.CAST = []; scene.EYE = camSpot(a); scene.WATCH = [disc[0], disc[2]];
}

/* teammates run in, then bounce around you with their arms up */
function partyScene(dt) {
  const p = F.party, c = you(), n = p.who.length;
  p.who.forEach((i, k) => {
    const a = (k - (n - 1) / 2) * .44, R = 1.9 + (k % 2) * .55, t = Math.max(0, p.t - .4 - k * .09), left = Math.max(0, 8 - t * 5.5), d = R + left, x = c[0] + Math.sin(a) * d, z = c[1] - Math.cos(a) * d, arrived = !left, v = arrived ? 0 : 5.5;
    const body = numbers(F.play, i), hop = arrived ? hopping(p.t + k * .29, .2 + body.spring * .018) : null, w =  Math.sin(p.t * 9 + k) * .35;
    person(i, x, z, -Math.sin(a) * v, Math.cos(a) * v, c, OFF, F.play.o[i].n, {dt: F.paused ? 0 : dt, t: p.t, tall: tallOf(body.tall), hop, reach: arrived ? [x + w, 4, z] : null})});
}

/* Someone laying out: who (cutters first, then defenders), p = 0 to 1 how far tipped over, g = 0 to 1 how far down on the grass, reaches = their hands get to the disc, holds = and they keep it. */
function diveNow(now, dt) {
  const lay = F.run && F.run.lay; if (!lay) return null;
  lay.g = F.t >= F.run.hit - 1e-6 ? Math.min(1, lay.g + dt / .25) : 0;
  const p = clamp((F.t - lay.t) / .4, 0, 1), R = F.run.result, caught = R.kind === 'catch' && lay.j === R.i, blocked = R.kind === 'dblock' && lay.j === now.N + R.i;
  return {who: lay.j, p, g: lay.g, reaches: p && (caught || blocked), holds: caught || blocked && R.pick};
}
/* Whoever gets to the disc puts their hands on it: who, and how the catch is going (see person). */
function grabNow({dive, last, since, at, K, N, T}, dt) {
  const R = F.run, res = R && R.result, who = !res || F.prac ? -1 : res.kind === 'catch' ? res.i : res.kind === 'dblock' ? N + res.i : -1;
  if (who < 0 || dive && dive.who === who) return null;
  const q = who * 4, m = clamp(1 + since / Math.min(.4, R.hit - R.thrown), 0, 1), off = res.kind === 'dblock' && !res.pick; // off = knocked away, not caught
  R.down = since < -1e-6 ? 0 : res.kind === 'dblock' ? Math.min(1, since / .35) : Math.min(1, (R.down || 0) + dt / .35);
  if (!m) return null;
  const dx = since > 0 ? at(q) - last[q] : 0, dy = since > 0 ? at(q + 1) - last[q + 1] : 0;
  return {who, run: R, way: [last[K] - last[q], -(last[K + 1] - last[q + 1])], p: [(last[K] + dx - T.x) * YD, last[K + 2] * YD, -(last[K + 1] + dy - T.y) * YD], m, hang: 1 - R.down * R.down, off, arm: off ? clamp(1 - since / .4, 0, 1) : 1};
}

/* how hard they're pushing, and where they're about to go */
function pushing(k, {all, f}) {
  const from = Math.max(0, Math.round(f) - 5), to = Math.min(all.length - 1, Math.round(f) + 5), A = all[from], B = all[to], s = Math.max(1, to - from) * TUNE.dt / YD;
  return {acc: [(B[k + 2] - A[k + 2]) / s, -(B[k + 3] - A[k + 3]) / s], go: [B[k + 2], -B[k + 3]]};
}
/* the disc, if it's flying close enough to reach for */
const closeDisc = (x, z, {flying, disc}) => flying && !(F.run && F.run.hit != null && F.t > F.run.hit) && hyp(disc[0] - x, disc[2] - z) < 1.9 ? disc : null;

function drawCutter(i, now, time) {
  const {O, X, Z, at, disc, ti, grab} = now, k = i * 4, x = X(k), z = Z(k), isYou = i === F.seat || i === ti && F.seat == null;
  if (!isYou) drawPlayer(i, now, {id: i, x, z, vx: at(k + 2), vz: -at(k + 3), look: [disc[0], disc[2]], kit: OFF, n: O[i].n}, {...time, ...pushing(k, now), tall: tallOf(numbers(F.play, i).tall), reach: closeDisc(x, z, now)});
  const ringed = (F.rings || F.mode === 'replay') && openNow(i) && !(F.run && F.mode === 'report'), spot = grab && i === grab.who && grab.at || [x, z]; // open: a blue ring under them
  if (ringed && i !== F.seat) flatDisc(spot[0], spot[1], .75, [...BLUE, .95], 2, .02);
  if (F.hover && F.hover.i === i && F.mode === 'live') flatDisc(x, z, .95, [...YELLOW, .95], 2, .024);
}
function drawDefender(i, now, time) {
  const {O, N, K, X, Z, at, a, b, u, disc, ti} = now, marking = i === ti;
  if (F.prac || N + i === F.seat || marking && (F.mode === 'report' || F.intro) && F.seat == null) return;
  const k = (N + i) * 4, shift = marking && F.seat == null && F.mk[Math.min(F.mk.length - 1, Math.round(F.t / TUNE.dt))] || null; // how far the marker has moved with you: right, upfield, hand height
  const x = X(k) + (shift ? shift[0] * YD : 0), z = Z(k) - (shift ? shift[1] * YD : 0), vx = at(k + 2), vz = -at(k + 3), cutter = [X(i * 4), Z(i * 4)];
  const look = marking ? (app.xr && F.body ? you() : [F.piv * .62, 0]) : hyp(vx, vz) > 1 ? cutter : [(cutter[0] + disc[0]) / 2, (cutter[1] + disc[2]) / 2];
  const doing = marking ? {tall: 1, mark: clamp((2.7 - hyp(x, z)) / .9, 0, 1), arm: shift ? shift[2] * YD : 1} : {tall: tallOf(numbers(F.play, i, true).tall), reach: closeDisc(x, z, now), hips: a[K + 4 + i] + angle(b[K + 4 + i], a[K + 4 + i]) * u};
  drawPlayer(N + i, now, {id: 20 + i, x, z, vx, vz, look, kit: DEF, n: O[i].n}, {...time, ...pushing(k, now), ...doing});
}
/* draws a player the way they are: catching, diving, or neither */
function drawPlayer(j, now, {id, x, z, vx, vz, look, kit, n}, o) {
  const {grab, dive} = now;
  if (grab && j === grab.who) return person(id, x, z, vx, vz, look, kit, n, {...o, grab, reach: grab.off && now.since > 0 ? grab.p : now.disc, hands: F.hands = []});
  if (dive && dive.p && dive.who === j) return drawDiver(j, now, {id, x, z, vx, vz, look, kit, n}, o);
  person(id, x, z, vx, vz, look, kit, n, o);
}
function drawDiver(j, now, {id, x, z, vx, vz, look, kit, n}, o) {
  const {last, K, T} = now, {p, g, reaches, holds} = now.dive, spot = k => [(last[k] - T.x) * YD, -(last[k + 1] - T.y) * YD], E = spot(j * 4), D = spot(K);
  let way = [D[0] - E[0], D[1] - E[1]], l = hyp(...way);
  if (reaches && hyp(last[j * 4 + 2], last[j * 4 + 3]) > 2) { way = [last[j * 4 + 2], -last[j * 4 + 3]]; l = hyp(...way) } // dive the way they're running
  if (l > .05) { const a = Math.atan2(way[0], -way[1]), turn = angle(a, scene.yaws[id] ?? a); scene.yaws[id] = a - turn * (1 - p); look = [x + way[0] * 50, z + way[1] * 50]; way = way.map(v => v / l) } else way = [0, -1];
  if (reaches) { const m = smooth(p); x += (D[0] - way[0] * REACHED * o.tall - E[0]) * m; z += (D[1] - way[1] * REACHED * o.tall - E[1]) * m }
  const from = scene.Q.length; person(id, x, z, vx, vz, look, kit, n, {...o, dive: p});
  const hands = dive(id, x, z, p, g, from, reaches && last[K + 2] * YD, o.tall);
  if (holds && F.t >= F.run.hit - 1e-6) now.held = hands;
}

/* a number over each teammate, the same size to your eye at any distance, blue while open */
function replayNumbers({O, X, Z, ti}) {
  const eye = you(), away = i => hyp(X(i * 4) - eye[0], Z(i * 4) - eye[1]), seen = [];
  for (const i of O.map((_, i) => i).filter(i => i !== ti).sort((a, b) => away(a) - away(b))) {
    const x = X(i * 4), z = Z(i * 4), dx = x - eye[0], dz = z - eye[1], d = hyp(dx, dz) || 1, h = Math.max(.16, d * .024), a = Math.atan2(dx, -dz), ha = h / d, right = [-dz / d, 0, dx / d], n = String(O[i].n);
    const up = seen.filter(q => Math.abs(q[0] - a) < (q[2] + ha) * .85).reduce((m, q) => Math.max(m, q[1] + q[2] + ha), .45 / d + ha);
    seen.push([a, up, ha]); // all as angles from your eye, so a number behind another one goes above it, however far back they are
    for (let m = 0; m < n.length; m++) { const q = (m - (n.length - 1) / 2) * h * 1.5; face([x + right[0] * q, 1.65 + up * d, z + right[2] * q], right, [0, 1, 0], h * .78, h, digit(n[m]), openNow(i) ? BLUE : [1, 1, .95], 0) }}
}

function drawDisc(now) {
  const {disc, grab, held, flying} = now;
  if (grab && grab.rise && !grab.off) disc[1] -= grab.rise * (1 - grab.hang); // they bring it down as they land
  if (F.pull) intoYourHand(disc);
  F.caught = grab && disc.slice();
  if (held) held.forEach((v, i) => disc[i] = v); // it stays in the diver's hands
  if (!flying && F.seat == null) return; // you are holding it
  const y = discTop(now); // the way its top faces
  if (!held && !(grab && !grab.off)) disc[1] = Math.max(disc[1], discFloor(y));
  const c = Math.abs(y[0]) < .8 ? [1, 0, 0] : [0, 0, 1], k = c[0] * y[0] + c[2] * y[2], x = c.map((v, i) => v - k * y[i]), l = hyp(...x);
  F.lie = [disc[1], ...y];
  discAt(x.map(v => v / l), y, cross(x, y).map(v => v / l), disc, F.pull ? 1 : 1.2); // other throws are drawn a little big, so they're easier to see
  flatDisc(disc[0], disc[2], .22, [.03, .08, .04, .4], 1, .014);
}
/* the last bit of the pull: it goes to where your hand is */
function intoYourHand(disc) {
  const m = smooth(clamp(1 - (F.pull.t - F.t) / .4, 0, 1)), hand = app.xr && F.hand ? [F.hand[0] * YD, F.handH * YD, -F.hand[1] * YD] : [.3, eyeH - .5, -.66];
  hand.forEach((v, i) => disc[i] += (v - disc[i]) * m);
}
function discTop({flying, held, since}) {
  const D = (F.run || F.pull)?.disc, res = F.run && F.run.result, q = flying && D && D.pts && D.pts[clamp(Math.round((F.t - D.t0) / TUNE.dt), 0, D.pts.length - 1)];
  const inFlight = held || !flying ? [0, 1, 0] : q ? [D.ux * q[4] + D.uy * q[3], q[5], D.ux * q[3] - D.uy * q[4]] : [-.18, .98, 0];
  if (!(since > 0)) return inFlight;
  if (res && res.pick) return [0, 1, 0];
  if (F.run.ground > 0) { const a = Math.PI * Math.min(1, since / F.run.ground); return [0, Math.cos(a), Math.sin(a)] } // a swatted disc tumbles and lands upside down
  return F.run.ground === 0 ? settling(inFlight, since) : inFlight;
}
/* lands on its edge, rocks, and settles flat on whichever face is down */
function settling(y, since) {
  const h = hyp(y[0], y[2]), s = Math.min(1, since / .6), a = Math.atan2(h, Math.abs(y[1])) * Math.cos(9 * since) * Math.exp(-3 * since) * (1 - s * s * (3 - 2 * s)), up = y[1] < 0 ? -1 : 1;
  return [h ? y[0] / h * Math.sin(a) : 0, up * Math.cos(a), h ? y[2] / h * Math.sin(a) : 0];
}
/* your planted foot, and how far you can step. Red when you have drifted off it */
function drawPivotSpot() {
  const far = app.xr && F.off > 1.35, x = app.xr ? TUNE.foot : 0;
  flatDisc(x, 0, .13, far ? [1, .45, .35, .9] : [.95, .95, .88, .7], 1, .015); flatDisc(x, 0, 1.55, far ? [1, .45, .35, .9] : [.95, .95, .88, .28], 2, .013);
}

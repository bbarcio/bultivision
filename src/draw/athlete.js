/* How an athlete holds their body: running, leaning, marking, catching, diving. */
import {angle, clamp, hyp} from '../rules/math.js';
import {markPose} from '../rules/rep.js';
import {body} from './cast.js';
import {scene} from './scene.js';
import {flatDisc} from './shapes.js';
import {V3, smooth} from './vectors.js';

const mix = (a, b, m) => a + (b - a) * m;

/* Draws one athlete. x, z = where they are, vx, vz = how they move, look = the spot they face when they aren't running.
   o says what they are doing:
     dt, t = time; tall = 1 is 5'10"; acc, go = how hard they push, and where they are about to go
     hips = which way a defender's hips face; mark = 0 to 1, how much they are marking the thrower, arm = hands this high
     ready = 0 to 1, in the play and set to move: standing still, they wait in a crouch on their toes
     reach = a spot their hands go to; dive = 0 to 1, how far into a dive
     hop = jumping for joy: {low: how far their knees take them down, air: height off the ground, tuck: heels pulled up behind, point: how far their toes point down}, from hopping()
     grab = making the catch: {p: where it's caught, way: which way that is from them, m: 0 to 1 as it arrives, hang: 1 in the air to 0 landed, run: the throw}; hands = filled in with where their hands end up */
export function person(id, x, z, vx, vz, look, kit, number, o) {
  const tall = o.tall || 1, feet = [x, z];
  if (tall !== 1) o = atModeledHeight(o, feet, tall);
  const B = stance(id, x, z, [vx, vz], look, o);
  flatDisc(B.x + .06, B.z + .04, .42, [.03, .08, .04, .42], 1, .010); // the shadow
  B.legs = [-1, 1].map(side => leg(side, B, o));
  B.hd = B.at(B.chestF + .06 + B.run * .03, 0, B.sh + .225);
  if (o.dive) B.nod = 1.05 * smooth(o.dive); // chin up on a dive, eyes on the disc
  const arm = o.dive ? divingArm : o.mark === 1 ? markingArm : o.mark ? leavingArm : reachingArm;
  if (arm === reachingArm || arm === leavingArm) watchDisc(id, B, o);
  B.arms = [-1, 1].map(side => {
    const shoulder = B.at(B.chestF, side * .21, B.sh), [elbow, hand] = arm(side, shoulder, B, o);
    if (o.grab && o.hands) o.hands.push(hand);
    return [shoulder, elbow, hand, side]});
  if (tall !== 1) backToTheirHeight(o, feet, tall);
  body(id, feet[0], feet[1], B, kit, number, tall);
}

/* Everyone is posed at the modeled height, then stretched about their feet. So anything they touch is shrunk first, and stretched back after. */
function atModeledHeight(o, [x, z], tall) {
  const shrink = p => [x + (p[0] - x) / tall, p[1] / tall, z + (p[2] - z) / tall];
  return {...o, reach: o.reach && shrink(o.reach), grab: o.grab && Object.assign(o.grab, {p: shrink(o.grab.p)})};
}
function backToTheirHeight(o, [x, z], tall) {
  const stretch = p => [x + (p[0] - x) * tall, p[1] * tall, z + (p[2] - z) * tall];
  if (o.hands) o.hands.forEach((h, i) => o.hands[i] = stretch(h));
  if (o.grab) { o.grab.rise *= tall; const a = stretch([o.grab.at[0], 0, o.grab.at[1]]); o.grab.at = [a[0], a[2]] }
}

/* Hips, chest and shoulders: f = the way they face, r = their right, at(forward, right, up) = a spot on their body */
function stance(id, x, z, v, look, o) {
  const speed = hyp(...v), run = clamp(speed / 6, 0, 1), {ahead, aside} = turnHips(id, x, z, v, speed, run, look, o);
  const catching = o.grab && faceCatch(scene.yaws[id], o.grab, o.dt), a = scene.yaws[id] + (catching ? catching.turn : 0), ph = scene.phases[id], f = [Math.sin(a), 0, -Math.cos(a)], r = [Math.cos(a), 0, Math.sin(a)];
  const lean = run * .22 * Math.max(.5, ahead) + .12 * (o.mark || 0), tilt = leanIntoCuts(id, o), crouch = crouching(speed, o), push = hyp(...tilt), sink = clamp((push - .1) * .5, 0, .14);
  let dip = sink + mix(.02 + run * .05 + Math.abs(Math.sin(ph)) * run * .05, o.mark ? markPose(o.arm).dip : 0, o.mark || 0) + .15 * crouch, bend = .16 * crouch, air = 0;
  if (o.grab) { const step = stepToDisc(o.grab, catching.from, x, z, f, lean, dip); ({x, z, air} = step); dip += step.low; bend += step.bend }
  if (o.hop) { dip = .01 + o.hop.low - heelUp(o.hop.point); bend = o.hop.low * .6; air = o.hop.air }
  const hip = .96 - dip, at = (F_, R_, U) => [x + f[0] * F_ + r[0] * R_ + tilt[0] * (U - .6), U + air, z + f[2] * F_ + r[2] * R_ + tilt[1] * (U - .6)];
  return {x, z, a, f, r, at, run, ph, aside, push, crouch, hip, sh: hip + .50, chestF: lean * .55 + bend, squat: o.grab && bend > .05 ? 1 : o.mark || 0};
}

/* How far down they are in an athletic stance, 0 to 1. It fades as they start to run. */
const crouching = (speed, o) => o.dive ? 0 : (1 - (o.mark || 0)) * (o.ready || 0) * (1 - smooth(clamp(speed / 3, 0, 1))) * (o.grab ? 1 - o.grab.m : 1);

/* Turns them the way they run, or toward what they watch, and moves their stride along.
   Backpedaling: ahead is -1. Shuffling: aside is how hard, and which way. */
function turnHips(id, x, z, [vx, vz], speed, run, look, o) {
  const {yaws, phases} = scene, go = o.go && hyp(...o.go) > 1.2 ? o.go : [vx, vz], running = hyp(...go) > 1.2 && !(o.mark > .5) && !o.dive;
  const want = running ? Math.atan2(go[0], -go[1]) : Math.atan2(look[0] - x, -(look[1] - z)), fromRules = o.hips != null && !o.dive; // a defender's hips come from the rules
  if (yaws[id] === undefined) yaws[id] = want;
  yaws[id] += angle(want, yaws[id]) * Math.min(1, o.dt * 9);
  if (fromRules) yaws[id] = o.hips;
  const off = fromRules && speed > .3 ? angle(Math.atan2(vx, -vz), yaws[id]) : 0, ahead = Math.cos(off);
  phases[id] = (phases[id] || id) + speed * o.dt * 2.05 * (ahead < -.2 ? -1 : 1);
  return {ahead, aside: Math.sin(off) * run};
}

/* Speeding up, stopping or cutting: the body tips toward where it's pushing, the feet go out the other way, and the hips sink. */
function leanIntoCuts(id, o) {
  if (!o.acc || o.mark === 1 || o.dive) return [0, 0];
  const g = hyp(...o.acc), k = g > .3 ? Math.min(.42, .62 * Math.atan(g / 9.81)) / g : 0, to = o.acc.map(v => v * k), was = scene.tilts[id] || to, m = Math.min(1, Math.abs(o.dt) * 14);
  const tilt = scene.tilts[id] = was.map((v, i) => v + (to[i] - v) * m);
  return tilt.map(v => v * (1 - (o.grab ? o.grab.m : 0)) * (1 - (o.mark || 0)));
}

/* Making the catch, they turn toward the disc, but nobody can spin right round at a run. turn = how far their shoulders come round, from = which way the disc is from them once they've stepped in: always in front. */
function faceCatch(yaw, {way, m, run}, dt) {
  let to = hyp(...way) > .05 ? angle(Math.atan2(way[0], -way[1]), yaw) : 0;
  const was = run.off ?? to, same = to + Math.PI * 2 * Math.round((was - to) / Math.PI / 2); if (Math.abs(same) < 4) to = same; // right behind them: stay with the same shoulder
  const most = Math.abs(dt) * 6, off = run.off = was + clamp(to - was, -most, most); // and come round smoothly
  const turn = Math.sign(off) * clamp(Math.abs(off) - .6, 0, 1.2), left = off - turn;
  return {turn: turn * smooth(m), from: yaw + turn + clamp(left, -.6, .6)};
}
/* Then they step to just behind the disc, crouch for a low one, and jump for a high one. */
function stepToDisc(grab, from, x, z, f, lean, dip) {
  const h = grab.p[1], shoulder = 1.46 - dip, w = h > 1.75 ? .2 : .3, v = Math.sqrt(.5 * .5 - w * w), low = clamp(shoulder - v - h, 0, .62) * grab.arm;
  grab.rise = Math.max(0, h - v - shoulder);
  const chest = lean * .55 + low * .5, k = smooth(grab.m);
  x += (grab.p[0] - Math.sin(from) * w - f[0] * chest - x) * k; z += (grab.p[2] + Math.cos(from) * w - f[2] * chest - z) * k; grab.at = [x, z];
  return {x, z, low: low * grab.m, bend: low * .5 * grab.m, air: grab.rise * grab.m * (2 - grab.m) * grab.hang};
}

/* One leg: hip, knee, ankle. side = -1 left, 1 right */
function leg(side, B, o) {
  if (o.hop) return hopLeg(side, B.at, B.hip, B.f, o.hop);
  const {at, hip, run, ph, aside} = B, turn = side > 0 ? 0 : Math.PI, w = Math.sin(ph + turn), sideways = Math.abs(aside);
  const width = mix(.10, .24, o.mark || 0), thigh = w * .62 * run * (1 - .7 * sideways), out = aside * w * .17 + side * sideways * .12, shin = thigh - Math.max(0, Math.cos(ph + turn)) * 1.25 * run * (1 - .6 * sideways);
  const H = at(0, side * .095, hip), K = at(Math.sin(thigh) * .45 + .06 * run + mix(.02, .14, o.mark || 0), side * width + out * .5, hip - Math.cos(thigh) * .44);
  const A = at(Math.sin(thigh) * .45 + .06 * run + .10 * (o.mark || 0) + Math.sin(shin) * .44, side * (width + .02) + out, Math.max(.07, hip - Math.cos(thigh) * .44 - Math.cos(shin) * .45));
  if (B.squat) { // bent knees
    const v = (hip - .07) / 2, fw = Math.sqrt(Math.max(.004, .45 * .45 - v * v));
    const k = at(fw, side * .24, hip - v), a = at(.02, side * .27, .07);
    if (B.squat === 1) return [H, k, a, side];
    for (let i = 0; i < 3; i++) { K[i] = mix(K[i], k[i], B.squat); A[i] = mix(A[i], a[i], B.squat) } // on the way out of it
    keepLegLength(H, K, A, B.f, 1);
    return [H, K, A, side]}
  if (B.crouch) at(.10, side * .21, .10).forEach((v, i) => A[i] += (v - A[i]) * B.crouch); // feet apart, hips back, heels up
  if (B.crouch || B.push > .02 || sideways > .02) keepLegLength(H, K, A, B.f, Math.min(1, Math.max(B.push / .1, sideways * 4, B.crouch)));
  return [H, K, A, side];
}
/* Jumping for joy, over and over. t = seconds, height = how high (m). They sink, push off their toes, tuck their heels a little in the air, and land toes first into bent knees. */
export function hopping(t, height) {
  const air = 2 * Math.sqrt(2 * height / 9.81), ground = .34, s = ((t % (air + ground)) + air + ground) % (air + ground), u = (s - ground) / air; // as long in the air as a real jump that high
  if (u >= 0) return {low: 0, air: 4 * height * u * (1 - u), tuck: Math.sin(Math.PI * u) ** 2, point: .75};
  const g = s / ground, flat = smooth(clamp(Math.min(g, 1 - g) / .3, 0, 1));
  return {low: .24 * Math.sin(Math.PI * g) ** 1.5, air: 0, tuck: 0, point: .75 * (1 - flat)};
}
export const heelUp = point => .17 * Math.sin(point) + .052 * (Math.cos(point) - 1); // up on their toes, the ankle is this much higher
export function hopLeg(side, at, hip, f, {tuck, point}) {
  const H = at(0, side * .095, hip), A = at(.03 - .20 * tuck, side * .14, .07 + heelUp(point) + .16 * tuck), K = at(.1, side * .13, hip / 2);
  keepLegLength(H, K, A, f, 1);
  return [H, K, A, side, point + .5 * tuck];
}
/* A leg keeps its length however far the foot goes out, and the knee takes up the sink. m = how much of that to apply */
function keepLegLength(H, K, A, f, m) {
  const y = H[1] - A[1], h = hyp(H[0] - A[0], H[2] - A[2]), k = Math.min(1, Math.sqrt(Math.max(0, .79 - y * y)) / (h || 1));
  for (const i of [0, 2]) A[i] = H[i] + (A[i] - H[i]) * (1 + (k - 1) * m);
  const d = V3(A, H), v = hyp(...d), q = (d[0] * f[0] + d[2] * f[2]) / v / v, e = f.map((c, i) => c - d[i] * q), b = Math.sqrt(Math.max(0, .2 - v * v / 4)) / hyp(...e);
  for (let i = 0; i < 3; i++) K[i] += ((H[i] + A[i]) / 2 + e[i] * b - K[i]) * m;
}

/* Each kind of arm gives back [elbow, hand] for the shoulder S. */
function armSwing(side, {ph, run}) { const w = Math.sin(ph + (side > 0 ? Math.PI : 0)) * run; return {w, b: .35 + run * 1.15} }
const readyArm = (spot, ready, {crouch}) => crouch ? spot.map((v, i) => v + (ready[i] - v) * crouch) : spot; // waiting: elbows bent, hands out in front
function runningHand(side, B) { const {w, b} = armSwing(side, B); return readyArm(B.at(B.chestF + Math.sin(w * .8) * .28 + Math.sin(b + w * .4) * .25, side * .23, B.sh - .27 - Math.cos(b + w * .4) * .25), B.at(B.chestF + .19, side * .21, B.sh - .37), B) }
const slack = (S, hand) => .5 * Math.sqrt(Math.max(0, .34 - hyp(...V3(hand, S)) ** 2)); // how far the elbow bows out when the arm isn't straight

function runningArm(side, S, B) {
  const {w} = armSwing(side, B);
  return [readyArm(B.at(B.chestF + Math.sin(w * .8) * .28 - .03, side * .27, B.sh - .27 + Math.abs(w) * .03), B.at(B.chestF - .03, side * .31, B.sh - .26), B), runningHand(side, B)];
}
function markingArm(side, S, {at, chestF, sh}, o) {
  const w = Math.sin(o.t * 3.1 + side) * .03, up = clamp(o.arm - sh + w, -.52, .52), out = Math.sqrt(.60 * .60 - up * up);
  return [at(chestF + .05, side * (.21 + out * .52), sh + up * .45 - .04), at(chestF + .14, side * (.21 + out), sh + up)];
}
/* The marker starts to run: from the mark to a running arm, a bit at a time */
function leavingArm(side, S, B, o) {
  const run = reachingArm(side, S, B, o), mark = markingArm(side, S, B, o), m = smooth(o.mark);
  return run.map((p, j) => p.map((v, i) => mix(v, mark[j][i], m)));
}
/* How far their arms are up for the disc, 0 to 1, and where their head turns. Arms take a moment to go up and come down, and nobody reaches for a disc behind their back. */
function watchDisc(id, B, o) {
  const R = scene.reaches[id] ||= {up: 0, aim: []}, {grab, reach} = o;
  const off = reach ? angle(Math.atan2(reach[0] - B.x, -(reach[2] - B.z)), B.a) : 0, seen = 1 - smooth(clamp((Math.abs(off) - 1.5) / 1, 0, 1)), now = grab ? smooth(grab.m) * grab.arm : 0;
  const want = grab ? now : reach ? seen : 0, most = Math.abs(o.dt) * 6;
  R.up = Math.max(now, R.up + clamp(want - R.up, -most, most));
  B.reach = R; B.turn = clamp(off, -1.2, 1.2) * seen * R.up;
}
/* from a running arm to a hand on the disc */
function reachingArm(side, S, B, o) {
  const {f, r, reach: R} = B, {grab, reach} = o, up = smooth(R.up), [elbow, from] = runningArm(side, S, B);
  if (reach) R.aim[side] = armTo(side, B, [reach[0] + r[0] * side * .12 - S[0], reach[1] - (grab ? grab.rise * (1 - grab.hang) : 0) - S[1], reach[2] + r[2] * side * .12 - S[2]]);
  if (!up || !R.aim[side]) return [elbow, from];
  const [ahead, rise, out] = R.aim[side], aim = [f[0] * ahead + r[0] * out, rise, f[2] * ahead + r[2] * out];
  const hand = S.map((v, i) => from[i] + (v + aim[i] - from[i]) * up), bow = slack(S, hand), bent = Math.min(1, up * 4);
  return [S.map((v, i) => elbow[i] + ((v + hand[i]) / 2 + r[i] * side * bow * .5 - (i === 1 ? bow * .85 : 0) - elbow[i]) * bent), hand];
}
/* the most an arm can do toward something d away from the shoulder: out to the side or across the chest, never back behind. Gives back how far ahead, up and right of the shoulder the hand goes */
function armTo(side, {f, r}, d) {
  const out = side * Math.atan2(d[0] * r[0] + d[2] * r[2], d[0] * f[0] + d[2] * f[2]), a = side * clamp(out, -1.1, 1.5), flat = hyp(d[0], d[2]) * (1 - smooth(clamp((Math.abs(out) - 2) / 1, 0, 1)));
  const to = [Math.cos(a) * flat, d[1], Math.sin(a) * flat], l = hyp(...to) || 1, L = Math.min(l, .58);
  return to.map(v => v / l * L);
}
/* both arms go straight out in front and stay there as the body tips under them */
function divingArm(side, S, B, o) {
  const {at, chestF, sh, f, r} = B, A = 1.5 * smooth(o.dive), fwd = Math.max(.22, Math.cos(A)), U = Math.sin(A), l = hyp(fwd, U), g = smooth(Math.min(1, o.dive * 3));
  const from = runningHand(side, B), to = at(chestF * Math.cos(A) + .57 * fwd / l, side * (.21 - .10 * g), sh + .57 * U / l), hand = S.map((v, i) => from[i] + (to[i] - from[i]) * g), bow = slack(S, hand);
  return [S.map((v, i) => (v + hand[i]) / 2 + r[i] * side * bow * .5 - (i === 1 ? bow * .85 * (1 - U) : 0) + f[i] * bow * .6 * U), hand];
}

export const REACHED = 1.14; // from the hips to a disc held at full stretch (m)
/* Tips everything just drawn for one athlete into a dive: p = 0 upright to 1 flat out, g = 0 in the air to 1 on the grass.
   from = where their flat shapes start in scene.Q, grab = height of the disc being caught: the hands go to it. Gives back where the disc ends up. */
export function dive(id, x, z, p, g, from, grab, tall) {
  const a = scene.yaws[id], f = [Math.sin(a), -Math.cos(a)], A = 1.5 * p * p * (3 - 2 * p), c = Math.cos(A), s = Math.sin(A), H = .95 * tall, R = REACHED * tall, fw = .12 * tall;
  const Y = ((grab ? H + (clamp(grab + fw - R * Math.cos(1.5), .3, 1.35) - H) * p : H) + .12 * Math.sin(Math.PI * p)) * (1 - g) + .2 * g, back = (grab ? 0 : -.4 * p) + .5 * g;
  const turn = (m, i, point) => {
    const X = m[i] - (point ? x : 0), U = m[i + 1] - (point ? H : 0), Z = m[i + 2] - (point ? z : 0), F_ = X * f[0] + Z * f[1], n = F_ * c + U * s - F_ + (point ? back : 0);
    m[i] += n * f[0]; m[i + 2] += n * f[1]; m[i + 1] = U * c - F_ * s + (point ? Y : 0)};
  const joints = scene.CAST[scene.CAST.length - 1].u;
  for (let i = 0; i < joints.length; i += 4) turn(joints, i, joints[i + 3]);
  for (let i = from + 60; i < scene.Q.length; i += 10) turn(scene.Q, i, 1); // the first 60 numbers are the shadow, which stays on the ground
  return [x + f[0] * (back + R * s + fw * c), Y + R * c - fw * s, z + f[1] * (back + R * s + fw * c)];
}

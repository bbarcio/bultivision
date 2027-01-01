/* How an athlete holds their body: running, leaning, marking, catching, diving. */
import {angle, clamp, hyp} from '../rules/math.js';
import {markPose} from '../rules/rep.js';
import {body} from './cast.js';
import {scene} from './scene.js';
import {flatDisc} from './shapes.js';
import {V3, smooth} from './vectors.js';

/* Draws one athlete. x, z = where they are, vx, vz = how they move, look = the spot they face when they aren't running.
   o says what they are doing:
     dt, t = time; tall = 1 is 5'10"; acc, go = how hard they push, and where they are about to go
     hips = which way a defender's hips face; mark, arm = they are the marker, hands this high
     ready = 0 to 1, in the play and set to move: standing still, they wait in a crouch on their toes
     reach = a spot their hands go to; dive = 0 to 1, how far into a dive
     grab = making the catch: {p: where it's caught, m: 0 to 1 as it arrives, hang: 1 in the air to 0 landed}; hands = filled in with where their hands end up */
export function person(id, x, z, vx, vz, look, kit, number, o) {
  const tall = o.tall || 1, feet = [x, z];
  if (tall !== 1) o = atModeledHeight(o, feet, tall);
  const B = stance(id, x, z, [vx, vz], look, o);
  flatDisc(B.x + .06, B.z + .04, .42, [.03, .08, .04, .42], 1, .010); // the shadow
  B.legs = [-1, 1].map(side => leg(side, B, o));
  B.hd = B.at(B.chestF + .06 + B.run * .03, 0, B.sh + .225);
  if (o.dive) B.nod = 1.05 * smooth(o.dive); // chin up on a dive, eyes on the disc
  const arm = o.grab ? catchingArm : o.dive ? divingArm : o.reach ? reachingArm : o.mark ? markingArm : runningArm;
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
  const a = scene.yaws[id], ph = scene.phases[id], f = [Math.sin(a), 0, -Math.cos(a)], r = [Math.cos(a), 0, Math.sin(a)];
  const lean = run * .22 * Math.max(.5, ahead) + (o.mark ? .12 : 0), tilt = leanIntoCuts(id, o), crouch = crouching(speed, o), push = hyp(...tilt), sink = clamp((push - .1) * .5, 0, .14);
  let dip = sink + (o.mark ? markPose(o.arm).dip : .02 + run * .05 + Math.abs(Math.sin(ph)) * run * .05) + .15 * crouch, bend = .16 * crouch, air = 0;
  if (o.grab) { const step = stepToDisc(o.grab, x, z, f, lean, dip); ({x, z, air} = step); dip += step.low; bend += step.bend }
  const hip = .96 - dip, at = (F_, R_, U) => [x + f[0] * F_ + r[0] * R_ + tilt[0] * (U - .6), U + air, z + f[2] * F_ + r[2] * R_ + tilt[1] * (U - .6)];
  return {x, z, f, r, at, run, ph, aside, push, crouch, hip, sh: hip + .50, chestF: lean * .55 + bend, squat: o.mark || o.grab && bend > .05};
}

/* How far down they are in an athletic stance, 0 to 1. It fades as they start to run. */
const crouching = (speed, o) => o.mark || o.dive ? 0 : (o.ready || 0) * (1 - smooth(clamp(speed / 3, 0, 1))) * (o.grab ? 1 - o.grab.m : 1);

/* Turns them the way they run, or toward what they watch, and moves their stride along.
   Backpedaling: ahead is -1. Shuffling: aside is how hard, and which way. */
function turnHips(id, x, z, [vx, vz], speed, run, look, o) {
  const {yaws, phases} = scene, go = o.go && hyp(...o.go) > 1.2 ? o.go : [vx, vz], running = hyp(...go) > 1.2 && !o.mark && !o.dive;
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
  if (!o.acc || o.mark || o.dive) return [0, 0];
  const g = hyp(...o.acc), k = g > .3 ? Math.min(.42, .62 * Math.atan(g / 9.81)) / g : 0, to = o.acc.map(v => v * k), was = scene.tilts[id] || to, m = Math.min(1, Math.abs(o.dt) * 14);
  const tilt = scene.tilts[id] = was.map((v, i) => v + (to[i] - v) * m);
  return o.grab ? tilt.map(v => v * (1 - o.grab.m)) : tilt;
}

/* Making the catch: step in until the disc is within reach, crouch for a low one, jump for a high one. */
function stepToDisc(grab, x, z, f, lean, dip) {
  const h = grab.p[1], shoulder = 1.46 - dip, w = h > 1.75 ? .2 : .3, v = Math.sqrt(.5 * .5 - w * w), low = clamp(shoulder - v - h, 0, .62) * grab.arm;
  grab.rise = Math.max(0, h - v - shoulder);
  const chest = lean * .55 + low * .5, X = grab.p[0] - x - f[0] * chest, Z = grab.p[2] - z - f[2] * chest, l = hyp(X, Z), k = l > w ? (1 - w / l) * grab.m * grab.m * (3 - 2 * grab.m) : 0;
  x += X * k; z += Z * k; grab.at = [x, z];
  return {x, z, low: low * grab.m, bend: low * .5 * grab.m, air: grab.rise * grab.m * (2 - grab.m) * grab.hang};
}

/* One leg: hip, knee, ankle. side = -1 left, 1 right */
function leg(side, B, o) {
  const {at, hip, run, ph, aside} = B, turn = side > 0 ? 0 : Math.PI, w = Math.sin(ph + turn), sideways = Math.abs(aside);
  const width = o.mark ? .24 : .10, thigh = w * .62 * run * (1 - .7 * sideways), out = aside * w * .17 + side * sideways * .12, shin = thigh - Math.max(0, Math.cos(ph + turn)) * 1.25 * run * (1 - .6 * sideways);
  const H = at(0, side * .095, hip), K = at(Math.sin(thigh) * .45 + .06 * run + (o.mark ? .14 : .02), side * width + out * .5, hip - Math.cos(thigh) * .44);
  const A = at(Math.sin(thigh) * .45 + .06 * run + (o.mark ? .10 : 0) + Math.sin(shin) * .44, side * (width + .02) + out, Math.max(.07, hip - Math.cos(thigh) * .44 - Math.cos(shin) * .45));
  if (B.squat) { // bent knees
    const v = (hip - .07) / 2, fw = Math.sqrt(Math.max(.004, .45 * .45 - v * v));
    return [H, at(fw, side * .24, hip - v), at(.02, side * .27, .07), side]}
  if (B.crouch) at(.10, side * .21, .10).forEach((v, i) => A[i] += (v - A[i]) * B.crouch); // feet apart, hips back, heels up
  if (B.crouch || B.push > .02 || sideways > .02) keepLegLength(H, K, A, B.f, Math.min(1, Math.max(B.push / .1, sideways * 4, B.crouch)));
  return [H, K, A, side];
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
function reachingArm(side, S, {r}, o) {
  const d = [o.reach[0] - S[0], o.reach[1] - S[1], o.reach[2] - S[2]], l = hyp(...d) || 1, q = Math.min(l, .58), hand = [S[0] + d[0] / l * q, S[1] + d[1] / l * q, S[2] + d[2] / l * q];
  return [[(S[0] + hand[0]) / 2 + r[0] * side * .06, (S[1] + hand[1]) / 2 - .05, (S[2] + hand[2]) / 2 + r[2] * side * .06], hand];
}
/* from a running arm to both hands on the disc */
function catchingArm(side, S, B, o) {
  const {r} = B, {grab, reach} = o, from = runningHand(side, B), q = smooth(grab.m) * grab.arm, to = [reach[0] + r[0] * side * .12, reach[1] - grab.rise * (1 - grab.hang), reach[2] + r[2] * side * .12];
  const d = to.map((v, i) => v - S[i]), l = hyp(...d) || 1, L = Math.min(l, .58), hand = S.map((v, i) => from[i] + (v + d[i] / l * L - from[i]) * q), bow = slack(S, hand);
  return [S.map((v, i) => (v + hand[i]) / 2 + r[i] * side * bow * .5 - (i === 1 ? bow * .85 : 0)), hand];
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

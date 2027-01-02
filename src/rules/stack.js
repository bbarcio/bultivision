/* Vertical stack: everyone waits in a line up the middle. Nobody has a set cut, unless you gave them one on the board.
   1. Right after a catch, someone who's open may cut first (flow.js).
   2. Then the back of the stack starts: under or deep, to the side the force leaves open. Right for a flick force, left for a backhand. Straight up, they take whichever side is better.
      Only if that side is crowded, and the other one is wide open, they go there instead, so the defense can't just sit on it.
   After a swing to the break side, the next turn goes there instead, before the defense can shift, and while the first cutter is still running.
   3. If the back has nowhere good to go, the next one up gets the turn a moment later.
   Close to the goal line, an under cut is into the end zone, not short of it.
   4. The next one goes as the last one is about to finish. After a cut they go back to the stack, and the new back of the stack is next. */
import {lookAt} from './dump.js';
import {hurry} from './flow.js';
import {hyp} from './math.js';
import {bestSpace, busy, cut} from './offense.js';
import {FIELD, TUNE} from './settings.js';

/* the places a stack cutter could go: out of the line and into one side. side: 1 right, -1 left, 0 either */
function spots(rep, i, deep, side) {
  const T = rep.o[rep.T], line = rep.o[i].hx, end = FIELD.len - 4, [near, far] = deep ? [Math.min(T.y + 20, end - 6), Math.min(T.y + 36, end)] : T.y + TUNE.goalNear > FIELD.g1 && T.y < FIELD.g1 ? [FIELD.g1 + 1.5, FIELD.g1 + 10] : [T.y + 3, Math.min(T.y + 13, end)], list = [];
  for (let x = 3; x <= FIELD.w - 3; x += 3) { const out = (x - line) * (side || Math.sign(x - line)); if (out >= (deep ? 2 : 6)) for (let k = 0; k < 4; k++) list.push([x, near + (far - near) * k / 3]) }
  return list;
}
/* this player's best cut to that side, under or deep */
function choose(rep, i, side) {
  const under = bestSpace(rep, i, spots(rep, i, false, side)), deep = rep.slots.indexOf(i) >= 2 && bestSpace(rep, i, spots(rep, i, true, side), {deep: true}); // the front two never go deep: they'd run through the stack
  return deep && (!under || deep.score - TUNE.deepLess > under.score) ? deep : under;
}
/* each moment: does anyone go? */
export function stackMoves(rep) {
  if (rep.disc) return;
  const free = i => !rep.play.o[i].cut;
  rep.o.forEach((q, i) => { if (q.role === 'D' && free(i) && rep.count >= TUNE.dumpAt && !(rep.t - q.went < 3)) lookAt(rep, i) }); // late in the count, the dump goes without being asked
  if (rep.asked != null && !busy(rep.o[rep.asked])) rep.asked = null;
  const still = (q, i) => q.role === 'S' && i !== rep.asked && busy(q) && !(q.st === 'go' && hyp(q.gx - q.x, q.gy - q.y) < TUNE.nextGoes) && !rep.leaving(q) && q.ext < 0;
  if (rep.t < .25 || !hurry(rep) && rep.o.some(still)) { rep.turn = rep.t; return } // one at a time
  const line = rep.slots.filter(i => free(i) && rep.o[i].st === 'hold').reverse(), ready = Math.floor((rep.t - (rep.turn ?? 0)) / TUNE.backWaits); // the back first. Each place farther up waits a bit longer
  for (const i of line.slice(0, ready + 1)) {
    const q = rep.o[i], D = rep.d[i]; if (hyp(q.x - q.hx, q.y - q.hy) > TUNE.inPlace && (q.went != null || q.y - rep.o[rep.T].y < TUNE.farEnough)) continue; // right after a catch they don't have to reach their place first, as long as there's room to come back to the disc
    const side = rep.swing || rep.open; let to = choose(rep, i, side); if (!to || to.score < TUNE.worthIt) { to = side && choose(rep, i, -side); if (!to || to.score < TUNE.worthIt + TUNE.otherSide) continue }
    cut(rep, i, to, hyp(D.x - q.x, D.y - q.y) < 2.6); rep.swing = 0; return; // one turn on the break side, then back to normal
  }
}
/* After a cut, they go back to the stack. A back cutter clears to the middle of the back group, and the front two swap. */
export function rotateStack(rep, i) {
  const s = rep.slots, k = s.indexOf(i); if (k < 0 || s.length < 4) return;
  if (k >= 2) { s.splice(k, 1); s.splice(2, 0, i) } else { const j = 1 - k; [s[k], s[j]] = [s[j], s[k]] }
  s.forEach((j, m) => { [rep.o[j].hx, rep.o[j].hy] = rep.slotPos[m] });
}

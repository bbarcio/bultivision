/* Notices when you look at a dump, or the front of a vertical stack, and tells them to cut. In hex, it's anyone you look at. Also passes on your pump fakes. */
import {app} from '../app.js';
import {angle, hyp} from '../rules/math.js';
import {front, handler, onTheMove} from '../rules/dump.js';
import {look, SNAP} from '../rules/scout.js';
import {TUNE} from '../rules/settings.js';
import {F, frameNow, thrower} from './state.js';

let at = -1, held = 0, turned = false; // who you're looking at, for how long, and whether you've looked anywhere else since the catch
export function forgetLook() { at = -1; held = 0; turned = false }
function lookAway() { at = -1; held = 0; turned = true }
/* Your eyes can sit well off from where your head points, so it's the teammate nearest to where you face, if near enough. */
export function lookForDump(dt) {
  const facing = app.xr ? F.facing : -F.yaw, from = app.xr && F.body || [0, 0], f = frameNow(), T = thrower(); let who = -1, off = TUNE.lookWide, need = TUNE.lookFor;
  const turn = i => Math.abs(angle(Math.atan2(f[i * 4] - T.x - from[0], f[i * 4 + 1] - T.y - from[1]), facing));
  F.play.o.forEach((q, i) => { if (q === T) return; const a = turn(i); if (a < off) { off = a; who = i } });
  if (who >= 0 && F.play.o[who].role === 'S') { // the stack is one behind the other, so looking up it means the one in front
    who = front(F.sc.snaps[Math.min(F.sc.snaps.length - 1, Math.floor(F.t / TUNE.dt / SNAP))]) ?? -1; if (who >= 0 && turn(who) > TUNE.lookFront) who = -1;
    if (!turned) need = TUNE.stareFor; // they're often straight ahead of you anyway, so that takes longer than turning to them
  } else if (who >= 0 && !F.play.hex && F.play.o[who].role !== 'D') who = -1;
  if (who < 0) return lookAway();
  if (at >= 0 && who !== at) turned = true;
  held = who === at ? held + dt : 0; at = who;
  if (held < need) return;
  held = look(F.sc, who, Math.round((F.t + TUNE.lookReact) / TUNE.dt)) ? 0 : held - .5; // busy: try again in half a second
}
/* You faked a throw in direction dir (0 = upfield, to the right is more). It's for the cutter you're both facing and faking at. A handler is beside or behind you, so you needn't be as square to them. With no cutter there, defenders can still fall for it. */
export function pumpAt(dir) {
  const facing = app.xr ? F.facing : -F.yaw, from = app.xr && F.body || [0, 0], f = frameNow(), T = thrower(); let who = -1, off = 1;
  const r = F.sc.snaps[Math.min(F.sc.snaps.length - 1, Math.floor(F.t / TUNE.dt / SNAP))];
  F.play.o.forEach((q, i) => { if (q === T) return; const x = f[i * 4] - T.x - from[0], y = f[i * 4 + 1] - T.y - from[1], to = Math.atan2(x, y), a = (Math.abs(angle(to, facing)) + Math.abs(angle(to, dir))) / 2 + (hyp(f[i * 4 + 2], f[i * 4 + 3]) > 2.5 ? 0 : .2), wide = handler(r, i) && onTheMove(r, i) ? TUNE.fakeDump : TUNE.fakeWide; if (a / wide < off) { off = a / wide; who = i } }); // someone running is more likely who you mean
  return look(F.sc, who, Math.round((F.t + TUNE.lookReact) / TUNE.dt), {pump: dir});
}

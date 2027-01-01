/* Notices when you look at a dump, and tells them to cut. In hex, it's anyone you look at. */
import {app} from '../app.js';
import {angle} from '../rules/math.js';
import {look} from '../rules/scout.js';
import {TUNE} from '../rules/settings.js';
import {F, frameNow, thrower} from './state.js';

let at = -1, held = 0; // the dump you're looking at, and for how long
export function forgetLook() { at = -1; held = 0 }
/* Your eyes can sit well off from where your head points, so it's the teammate nearest to where you face, if near enough. */
export function lookForDump(dt) {
  const facing = app.xr ? F.facing : -F.yaw, from = app.xr && F.body || [0, 0], f = frameNow(), T = thrower(); let who = -1, off = TUNE.lookWide;
  F.play.o.forEach((q, i) => { if (q === T) return; const x = f[i * 4] - T.x - from[0], y = f[i * 4 + 1] - T.y - from[1], a = Math.abs(angle(Math.atan2(x, y), facing)); if (a < off) { off = a; who = i } });
  if (who < 0 || !F.play.hex && F.play.o[who].role !== 'D') return forgetLook();
  held = who === at ? held + dt : 0; at = who;
  if (held < TUNE.lookFor) return;
  held = look(F.sc, who, Math.round((F.t + TUNE.lookReact) / TUNE.dt)) ? 0 : held - .5; // busy: try again in half a second
}

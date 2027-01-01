/* F is the possession you are standing in. Everything about it lives here, so anything that changes the game changes F. */
import {clamp} from '../rules/math.js';
import {TUNE} from '../rules/settings.js';

export const F = {
  on: false,          // first person is showing, not the board
  mode: 'ready',      // ready, pull, live, flight, hand (you become the catcher), party, report, replay
  t: 0, wait: 0,      // seconds into the rep, and until it starts
  paused: false, slow: 1,
  seat: null,         // whose eyes you look through: null = you are the thrower
  play: null, seed: 1, sc: null, run: null, // the play, its luck, the scouted rep, and the rep with your throw
  tally: [0, 0], verdict: null, party: null,
  pull: null,         // the pull, while it's on its way to you
  yaw: 0, pitch: -.04, dumpLook: false,     // where you look on a flat screen
  rings: false, hover: null, panelAt: null,
};

export const frames = () => (F.pull || F.run || F.sc.rep).frames;
export const frameNow = () => { const all = frames(); return all[clamp(Math.round(F.t / TUNE.dt), 0, all.length - 1)] };
export const isThrower = q => q.role === 'T';
export const thrower = () => F.play.o.find(isThrower);
export const throwerIndex = () => F.play.o.findIndex(isThrower);
export const partyOn = () => F.party && F.party.t >= .4;
export const score = () => `${F.tally[0]} for ${F.tally[1]}`;
export const stallAt = () => { const s = (F.run || F.sc.rep).stall0; return s == null ? 0 : Math.max(0, F.t - s) };
/* the number the marker is on, 1 to 10 */
export const stallCount = () => Math.min(10, Math.ceil(stallAt()));

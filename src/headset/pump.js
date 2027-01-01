/* Notices a pump fake: with the disc in your hand, your arm swings forward fast and stops, and you don't let go. */
import {angle, hyp} from '../rules/math.js';
import {pumpAt} from '../game/looking.js';
import {TUNE} from '../rules/settings.js';
import {F} from '../game/state.js';
import {gripNow, grips} from './throwing.js';

let last = -1e9; // when the last one was
/* how fast your hand (p) or the disc in it (fore) moves, measured against your body, between two moments */
const speed = (a, b, key) => { const s = (b.t - a.t) / 1000; return s < .004 ? null : b[key].map((v, i) => (v - b.b[i] - a[key][i] + a.b[i]) / s) };
export function feelForFake(hand, t) {
  const grip = gripNow(), w = grips.trail.filter(q => t - q.t < 320); if (!grip || F.mode !== 'live' || F.paused || F.run || F.prac || t - last < 600 || w.length < 8) return;
  const key = grip === 'fore' ? 'fore' : 'p', v = []; for (let i = 2; i < w.length; i++) { const s = speed(w[i - 2], w[i], key); if (s && hyp(...s) < 25) v.push({s, n: hyp(...s), q: w[i]}) }
  if (v.length < 4) return;
  const top = v.reduce((a, b) => b.n > a.n ? b : a), now = v[v.length - 1]; if (top.n < TUNE.fakeSwing || now.n > top.n * .4 || now === top) return; // fast, and now it has stopped
  const from = w.find(q => top.q.t - q.t < 160), far = hyp(...[0, 2].map(i => now.q[key][i] - now.q.b[i] - from[key][i] + from.b[i])), dir = Math.atan2(top.s[0], -top.s[2]); // 0 = upfield
  if (far < TUNE.fakePath || hyp(top.s[0], top.s[2]) < top.n * .5 || Math.abs(angle(dir, F.facing)) > 1) return; // a wind-up goes back or across, not out in front of you
  last = t; if (pumpAt(dir)) hand.buzz(.25, 40);
}

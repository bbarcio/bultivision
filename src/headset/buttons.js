/* What each headset button does. The right hand throws (see throwing.js) and the left hand has the buttons.
   A and B on the right do nothing: they're too easy to bump while you grip and let go of the disc. */
import {app} from '../app.js';
import {newRep, pauseF, replay, review} from '../game/game.js';
import {pracButton, practice} from '../game/practice.js';
import {showReport} from '../game/report.js';
import {F} from '../game/state.js';
import {P, copyOf, save, saved, showPlay} from '../library.js';
import {pointAt} from './panel.js';
import {grips, isDown} from './throwing.js';

/* which buttons are down. was(k) = was it down in the last picture? */
export function buttonsNow(source, was, t) {
  const b = source.gamepad?.buttons || [], axes = source.gamepad?.axes || [], stick = axes[2] ?? axes[0] ?? 0, right = source.handedness === 'right', firm = right && (was('trigger') || t - grips.trigUp < 400);
  return {stick, now: {trigger: isDown(b[0], was('trigger')), grip: isDown(b[1], was('grip'), firm), x: !right && !!b[4]?.pressed, y: !right && !!b[5]?.pressed, left: stick < -.7, right: stick > .7}};
}

const usePlay = () => { F.tpl = copyOf(P()) }; // play the one showing on the board, with its latest settings
const STANCES = ['under', 'deep', 'mixed'];
/* Each button's job: on the menu, and while you play. Giving back true means the button did everything itself. */
const MENU_JOBS = {
  trigger(hand) {
    const choice = F.panelAt && pointAt(hand)?.id; if (!choice) return true;
    if (choice === 'practice') { practice(); return true }
    if (choice === 'pull') { saved.pull = !saved.pull; save(); app.panelDirty = true; return true }
    const offense = saved.lib.findIndex(p => p.id === choice); if (offense >= 0) { showPlay(offense); save(); usePlay(); newRep(); app.panelDirty = true; return true }
    if (choice !== 'game') { P().force = choice; save(); usePlay(); app.panelDirty = true; return true }
    F.intro = false; newRep()},
  grip(hand) { if (hand.id === 'left') { saved.layouts = !saved.layouts; save() } },
  x() { practice(); return true },
  y() { const p = P(); p.stance = STANCES[(STANCES.indexOf(p.stance) + 1) % 3]; save(); usePlay() },
  left: () => changePlay(-1), right: () => changePlay(1)};
const GAME_JOBS = {
  trigger(hand) { if (F.mode === 'report') newRep(); else if (hand.id === 'left') F.base = F.head.slice() },
  grip(hand) { if (hand.id === 'left') F.rings = !F.rings },
  x() { F.mode === 'report' ? replay() : pauseF() },
  y() { if (F.mode === 'replay') { F.mode = 'report'; F.paused = false; F.t = (F.run || F.sc.rep).t; F.panelAt = null; showReport(); return true } F.intro = true; usePlay() },
  left() { if (F.mode === 'report') review(F.si - 1) }, right() { if (F.mode === 'report') review(F.si + 1) }};
function changePlay(by) { const n = saved.lib.length; showPlay((saved.cur + by + n) % n); save(); usePlay() }

export function press(button, hand) {
  if (F.prac) return pracButton(button, hand);
  if ((F.intro ? MENU_JOBS : GAME_JOBS)[button](hand)) return;
  if (F.intro) { newRep(); F.panelAt = null }
  app.panelDirty = true;
}

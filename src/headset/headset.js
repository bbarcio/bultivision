/* The headset: starting VR, and each picture. In every picture: read your head and hands, move the game on, then draw it once for each eye. */
import {app} from '../app.js';
import {say} from '../board.js';
import {YD, flush, gl, mul, paint, trans} from '../draw/gl.js';
import {ballAt, digit, face, heldDisc} from '../draw/shapes.js';
import {world} from '../draw/world.js';
import {enter, leave, stepFP} from '../game/game.js';
import {F, stallAt, stallCount} from '../game/state.js';
import {$} from '../page.js';
import {clamp, hyp} from '../rules/math.js';
import {openSide} from '../rules/rep.js';
import {TUNE} from '../rules/settings.js';
import {loop} from '../screen/loop.js';
import {ac} from '../sound.js';
import {buttonsNow, press} from './buttons.js';
import {showPanel} from './panel.js';
import {feelForFake} from './pump.js';
import {discPose, gripNow, grips, letGo, rememberHand} from './throwing.js';

let space = null, held = {}; // where the headset measures from, and the buttons that were down in the last picture

function xrFrame(t, frame) {
  if (!app.xr) return;
  app.xr.requestAnimationFrame(xrFrame);
  const dt = clamp((t - app.last) / 1000, .001, .05); app.last = t;
  F.scrub = 0;
  const pose = frame.getViewerPose(space); if (!pose) return;
  const head = readHead(pose), hands = [];
  for (const source of app.xr.inputSources) {
    const hand = readHand(source, frame); if (!hand) continue;
    hands.push(hand);
    if (hand.id === 'right') { rememberHand(hand.raw, pose.transform.matrix, t); feelForFake(hand, t) }
    readButtons(source, hand, t);
  }
  if (grips.pend && t - grips.pend.t > 150) grips.pend = null;
  const main = hands.find(h => h.id === 'right') || hands[0];
  if (main) { F.hand = [clamp(main.g[12] / YD, -2.2, 2.2), clamp(-main.g[14] / YD, -2.2, 2.2)]; F.handH = clamp(main.g[13] / YD, .15, 2.7) }
  if (F.intro || F.mode === 'report' || F.mode === 'replay') dropGrips();
  const pulled = F.pull;
  if (!F.intro) stepFP(dt);
  if (pulled && !F.pull) for (const h of hands) h.buzz(.6, 60); // you've got it
  F.hover = null;
  world(dt);
  showPanel(head, hands);
  drawHands(hands, main);
  if (F.mode === 'live' && !F.intro && stallAt() > 0) stallSign();
  flush();
  paintEyes(pose);
}

const dropGrips = () => { grips.arm = {trigger: false, grip: false}; grips.pend = null };
const fromPivot = m => { const g = new Float32Array(m); g[12] -= F.base[0]; g[13] += F.lift || 0; g[14] -= F.base[1]; return g }; // measured from your pivot spot, and from the floor

/* Where your head is. F.base = the pivot spot, F.off = how far you have drifted from your planted foot */
function readHead(pose) {
  const m = pose.transform.matrix;
  F.head = [m[12], m[14]]; F.headY = m[13]; if (!F.base) F.base = F.head.slice();
  const head = fromPivot(m);
  F.off = hyp(head[12] - TUNE.foot, head[14]); F.body = [head[12] / YD, -head[14] / YD]; F.facing = Math.atan2(-head[8], head[10]); // 0 = upfield, to the right is more
  return head;
}
/* One hand: o and d = where its pointer starts and goes, g = the hand from your pivot spot, raw = as the headset gave it */
function readHand(source, frame) {
  if (source.targetRayMode !== 'tracked-pointer') return null;
  const ray = frame.getPose(source.targetRaySpace, space), palm = source.gripSpace && frame.getPose(source.gripSpace, space); if (!ray) return null;
  const m = ray.transform.matrix, raw = palm ? palm.transform.matrix : m;
  return {id: source.handedness, o: [m[12] - F.base[0], m[13] + (F.lift || 0), m[14] - F.base[1]], d: [-m[8], -m[9], -m[10]], g: fromPivot(raw), raw,
    buzz: (strength, ms) => source.gamepad?.hapticActuators?.[0]?.pulse?.(strength, ms)?.catch?.(() => {})};
}
/* Trigger and grip on the right hand hold and throw the disc while you play. Everything else is a button. */
function readButtons(source, hand, t) {
  const was = k => held[hand.id + k], {now, stick} = buttonsNow(source, was, t);
  if (Math.abs(stick) > .2 && Math.abs(stick) > Math.abs(F.scrub)) F.scrub = stick;
  for (const k in now) {
    const throwing = hand.id === 'right' && (k === 'trigger' || k === 'grip'), playing = !F.intro && F.mode !== 'report' && F.mode !== 'replay';
    if (now[k] && !was(k)) { hand.buzz(.4, 30); if (throwing && playing) { if (F.hold > 0 && F.run) F.undo(); grips.pend = null; grips.arm[k] = true } else press(k, hand) }
    else if (!now[k] && was(k) && throwing && grips.arm[k]) letGo(k, hand, t);
    held[hand.id + k] = now[k];
  }
}

function drawHands(hands, main) {
  for (const h of hands) {
    ballAt([h.g[12], h.g[13], h.g[14]], .035, [.8, .6, .46]);
    if (h === main && !F.run && !F.pull && !F.intro) heldDisc(discPose(h.g, gripNow()));
  }
}
/* the stall count floats over the marker's head */
function stallSign() {
  const s = String(stallCount()), side = openSide(F.play), x = (-side * TUNE.markX + F.mp[0]) * YD, z = -(TUNE.markY + F.mp[1]) * YD;
  for (let i = 0; i < s.length; i++) face([x + (i - (s.length - 1) / 2) * .17, 2.12, z], [1, 0, 0], [0, 1, 0], .09, .115, digit(s[i]), [1, 1, .95], 0);
}
function paintEyes(pose) {
  const layer = app.xr.renderState.baseLayer, toPivot = trans(F.base[0], -(F.lift || 0), F.base[1]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  for (const eye of pose.views) { const v = layer.getViewport(eye); gl.viewport(v.x, v.y, v.width, v.height); paint(mul(eye.projectionMatrix, mul(eye.transform.inverse.matrix, toPivot))) }
}

async function startVR() {
  let s;
  try {
    ac(); s = await navigator.xr.requestSession('immersive-vr', {optionalFeatures: ['local-floor']});
    await gl.makeXRCompatible();
    const layer = new XRWebGLLayer(s, gl, {antialias: true, alpha: false}); if ('fixedFoveation' in layer) layer.fixedFoveation = .3;
    s.updateRenderState({baseLayer: layer, depthNear: .05, depthFar: 300});
    F.lift = 0; try { space = await s.requestReferenceSpace('local-floor') } catch { space = await s.requestReferenceSpace('local'); F.lift = 1.65 } // no floor: guess your height
    enter(null); F.intro = true; F.base = F.head = null; app.xr = s; held = {}; dropGrips(); grips.trail = []; app.panelDirty = true; app.last = performance.now();
    s.addEventListener('end', leaveVR); s.requestAnimationFrame(xrFrame);
  } catch (e) { s?.end?.().catch?.(() => {}); say('The headset didn\u2019t start VR: ' + (e.message || e)) }
}
function leaveVR() { app.xr = null; F.head = F.base = null; F.hover = null; F.intro = false; F.prac = null; leave(); app.last = performance.now(); requestAnimationFrame(loop) }

$('vr').onclick = startVR;
try { navigator.xr?.isSessionSupported('immersive-vr').then(ok => { $('vr').hidden = !ok }, () => {}) } catch {}

/* The real throw. Right trigger held = forehand grip, right grip button held = backhand grip (it wins if both are down).
   Letting go throws. grips.arm = which of the two you are holding, trail = where the disc has just been, pend = a backhand let go while the
   trigger is still down (a throw only if the trigger follows right away), trigUp = when the trigger last let go. */
import {app} from '../app.js';
import {YD} from '../draw/gl.js';
import {armFit, fitArm, keepFit} from '../game/calibration.js';
import {hud, throwAt} from '../game/game.js';
import {F} from '../game/state.js';
import {copyOf} from '../library.js';
import {cross, unit} from '../draw/vectors.js';
import {clamp, hyp} from '../rules/math.js';
import {TUNE} from '../rules/settings.js';

export const grips = {arm: {trigger: false, grip: false}, trail: [], pend: null, trigUp: -1e9};
export const gripNow=()=>grips.arm.grip?'back':grips.arm.trigger?'fore':null;
/* notes where the right hand is, so letting go can look back at the swing. c = the hand, head = your head, as the headset gives them */
export function rememberHand(c, head, t) {
  const disc = discPose(c, 'fore'), {level, lean} = foreTop(c); F.over = flipped(c, head, F.over);
  grips.trail.push({t, over: F.over, palm: [-c[0], -c[1], -c[2]], z: [c[8], c[9], c[10]], b: [F.head[0], F.headY, F.head[1]], fore: [disc[12], disc[13], disc[14]], p: [0, 1, 2].map(i => c[12 + i] - c[4 + i] * TUNE.lever), level, lean, back: [...discPose(c, 'back').slice(4, 7)]});
  while (t - grips.trail[0].t > 400) grips.trail.shift();
}
export const isDown=(b,was,firm)=>!!b&&(b.value>0?b.value>(was?.35:firm?.9:.55):!!b.pressed);
/* The disc in your hand, g = palm pose (z runs along the handle, x out of the back of the hand, y back up the arm). It's glued there: however the hand turns, the disc turns with it.
   The handle lies along the rim. Forehand: the disc comes out of the top (thumb end) of the controller, and it's flat with the palm up.
   Backhand: it sits in front of the fingers, and it's flat with the palm up, fingers under the disc and a little higher than the wrist. */
const axes = g => [0, 4, 8].map(k => [g[k], g[k + 1], g[k + 2]]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const COCKED = 26.6 / 57.3; // how much higher the fingers are: change it if a backhand that feels flat looks tipped
export function discPose(g, grip) {
  const [X, Y, Z] = axes(g), fore = grip === 'fore', s = Math.sin(COCKED), c = Math.cos(COCKED);
  const top = fore ? X.map(v => -v) : X.map((v, i) => Y[i] * s - v * c), center = fore ? Z.map(v => -v * TUNE.foreOut) : Y.map((v, i) => (-v * c - X[i] * s) * .11);
  return new Float32Array([...cross(top, Z), 0, ...top, 0, ...Z, 0, ...center.map((v, i) => g[12 + i] + v), 1]);
}
/* A forehand as it flies: level = the disc's top if only the handle's slope counted, lean = how much twisting the handle tips that top over, and which way */
function foreTop(g) {
  const [X, , Z] = axes(g), up = [-Z[0] * Z[1], 1 - Z[1] * Z[1], -Z[2] * Z[1]], L = hyp(...up), side = L > .01 ? unit(up) : X.map(v => -v), S = cross(Z, side);
  const a = Math.atan2(-dot(X, S), -dot(X, side)), steep = clamp((.5 - L) / .4, 0, 1), k = a * steep; // a handle held nearly straight up has no level side, so there the palm decides
  return {level: side.map((v, i) => v * Math.cos(k) + S[i] * Math.sin(k)), lean: S.map(v => v * Math.sin(a) * (1 - steep))};
}
/* is the disc upside down in your hand? Only with your palm turned over AND your hand up by your head (a hammer) or across to your left (a scoober).
   Low on your right it's always an ordinary flick, whatever your wrist does. g = hand, hm = head, was = last frame's answer. */
export function flipped(g,hm,was){const k=was?1:0,up=g[13]-hm[13],l=hyp(hm[0],hm[2])||1,right=((g[12]-hm[12])*hm[0]+(g[14]-hm[14])*hm[2])/l;
  if(-g[1]>.45+.2*k)return null;if(up>.05-.05*k||up>-.12-.06*k&&right>.05)return'hammer';return up>-.6-.06*k&&right<.03+.06*k?'scoober':null}
/* how hard: the fastest moment just before you let go, averaged with its neighbours.
   which way: where the disc was heading as you let go. */
function swing(t,key,look){const w=grips.trail.filter(q=>t-q.t<=look*1000),v=[];
  for(let i=2;i<w.length;i++){const a=w[i-2],b=w[i],k=(b.t-a.t)/1000;if(k<.004)continue;const q=b[key].map((x,j)=>(x-a[key][j])/k),s=hyp(...q);if(s<25)v.push({q,s,at:w[i-1]})}
  if(!v.length)return null;const top=v.reduce((a,b)=>b.s>a.s?b:a),sum=[0,0,0];let n=0;
  for(const q of v)if(Math.abs(q.at.t-top.at.t)<=26){n++;q.q.forEach((x,j)=>sum[j]+=x)}
  const s=hyp(...sum)/n,l=v.filter(q=>t-q.at.t<=TUNE.swingAim*1000);let d=[0,1,2].map(j=>l.reduce((a,q)=>a+q.q[j],0)/(l.length||1));if(hyp(...d)<s*.4||t-top.at.t>90)d=sum; // you had already stopped: use the swing itself
  const m=hyp(...d)||1;return{v:d.map(x=>x/m*s),s,at:w[w.length-1],top:top.at}}
/* was that a throw? Measured against your head, so a pivot or a step doesn't count: your hand, or the disc in it, has to swing past your body. */
function threw(t,key,look){const w=grips.trail.filter(q=>t-q.t<=look*1000+110).map(q=>({t:q.t,p:q[key].map((v,i)=>v-q.b[i])})),e=w[w.length-1];let top=0,far=0;
  for(let i=2;i<w.length;i++){const k=(w[i].t-w[i-2].t)/1000;if(k<.004||t-w[i].t>look*1000)continue;const s=hyp(...w[i].p.map((v,j)=>(v-w[i-2].p[j])/k));if(s<25)top=Math.max(top,s)}
  for(const q of w)far=Math.max(far,hyp(...q.p.map((v,j)=>v-e.p[j])));
  return top>(F.prac?.cal?.7:armFit?Math.min(TUNE.swingMin,armFit[0]*.6):TUNE.swingMin)&&far>TUNE.swingPath}
/* a flick is mostly wrist, so a forehand is also measured at the disc itself. Fingers can be slow off the trigger, so if nothing shows up just before you let go, look a little further back. */
function findSwing(grip,t){for(const look of[TUNE.swingLook,TUNE.swingLook+.12]){const ok=threw(t,'p',look),a=ok&&swing(t,'p',look),b=grip==='fore'&&threw(t,'fore',look)&&swing(t,'fore',look);
    if(b&&(!a||b.s*.85>a.s))return{...b,v:b.v.map(x=>x*.85)};if(a)return a}return null}
/* your swing as a throw, or null if it wasn't one */
function readSwing(grip,t){if(F.mode!=='live'||F.paused||F.run)return null;const w=findSwing(grip,t);if(!w)return null;
  const[x,y,z]=w.v,f=hyp(x,z),s=hyp(x,y,z);if(f<.3)return null;
  const p=grip==='fore'?w.at.fore:w.at.p,on=(a,b)=>clamp((a*-z+b*x)/f,-1,1),vel=Math.atan2(y,f),lead=grips.trail.filter(q=>q.t<=w.top.t&&w.top.t-q.t<=160),over=grip==='fore'&&w.top.over&&lead.filter(q=>q.over).length>lead.length*.6?w.top.over:null; // it has to be flipped through the wind-up too, so a wrist that rolls over late stays a flick. on = how much of something points to the right of your throw
  let n=grip==='fore'?w.at.level:w.at.back,tilt=Math.asin(on(n[0],n[2])),tipped=v=>Math.asin(clamp(-(v[0]*x+v[2]*z)/f,-1,1)),nose=tipped(n),el; // tipped = how far something points back at you: front edge up
  if(over){n=(w.at.over?w.at:w.top).palm;tilt=Math.atan2(on(n[0],n[2]),n[1]);el=over==='hammer'?clamp(.5*vel+.4,.14,.8):clamp(.5*vel+.18,.05,.7)} // you throw these up, though your hand is coming down
  else{if(grip==='fore'){const Z=w.at.z,a=on(Z[0],Z[2]),k=clamp((Math.abs(a)/(hyp(Z[0],Z[2])||1)-.25)/.35,0,1);tilt+=(Math.atan2(-Z[1]*Math.sign(a),Math.abs(a))-tilt)*k;nose*=1-k; // handle partly toward the target: its slope is the outside edge's, with the front edge flat
      const lean=[0,1,2].map(i=>lead.reduce((sum,q)=>sum+q.lean[i],0)/(lead.length||1));tilt+=Math.asin(on(lean[0],lean[2]));nose+=TUNE.twistNose*tipped(lean)} // the twist you held through the swing, so a wrist that rolls over late doesn't count
    else{const flat=tipped(w.at.level);nose=flat+TUNE.twistNose*(nose-flat)}
    el=.6*vel+.4*nose}
  return{rx:clamp((p[0]-F.base[0])/YD,-2.4,2.4),ry:clamp(-(p[2]-F.base[1])/YD,-2.4,2.4),rh:clamp((p[1]+(F.lift||0))/YD,.12,2.8),sw:{dx:x/f,dy:-z/f,h:fitArm(s),fit:!!armFit,arm:s,up:over?el:vel,el,tilt,grip,over}}} // a backhand let go while the trigger is still down: a throw only if the trigger follows right away
function launch(h,th){const P=F.prac,was=P&&{...P,log:P.log.slice(),cal:P.cal&&copyOf(P.cal)},fit=armFit;grips.pend=null;throwAt(th);if(!F.run)return;
  F.hold=TUNE.takeBack;F.undo=()=>{if(P){Object.assign(P,was);if(armFit!==fit)keepFit(fit);F.t=0;app.panelDirty=true}F.run=null;F.stages[F.si]&&(F.stages[F.si].run=null);F.mode='live';for(let i=Math.round(F.t/TUNE.dt);i>=0&&!F.mk[i];i--)F.mk[i]=F.mp.slice();hud()};
  grips.arm={trigger:false,grip:false};h.buzz(clamp(th.sw.arm/7,.3,1),70)}
const why=s=>{if(F.prac&&!F.run){F.prac.msg=s;app.panelDirty=true}}; // when the trigger last let go: until your hand settles, a light squeeze on the handle isn't a grip
export function letGo(k,h,t){if(k==='trigger')grips.trigUp=t;const g=gripNow(),other=grips.arm[k==='grip'?'trigger':'grip'];grips.arm[k]=false;
  if(k==='trigger'&&grips.pend)return launch(h,grips.pend.th);if(k==='trigger'&&g==='back')return why('The grip button was down too, so that counts as a backhand. Let go of both to throw it.');
  const th=readSwing(g,t);if(!th)return why('You let go, but the swing was too soft to count as a throw.');if(other)grips.pend={th,t};else launch(h,th)}

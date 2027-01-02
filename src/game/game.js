/* The course of a game: start, throw, finish, celebrate, replay. */
import {app} from '../app.js';
import {B, panel, sizeBoard} from '../board.js';
import {scene} from '../draw/scene.js';
import {P, copyOf, saved} from '../library.js';
import {$} from '../page.js';
import {carryOn} from '../rules/carry-on.js';
import {clamp} from '../rules/math.js';
import {pull} from '../rules/pull.js';
import {runThrow, scout, scoutSome} from '../rules/scout.js';
import {TUNE} from '../rules/settings.js';
import {sizeFP} from '../screen/camera.js';
import {ac, snd} from '../sound.js';
import {aftermath, layout} from './aftermath.js';
import {forgetLook, lookForDump} from './looking.js';
import {marker} from './marker.js';
import {pracThrow} from './practice.js';
import {judge, showReport} from './report.js';
import {F, isThrower, stallCount, thrower} from './state.js';

/* A possession is a list of stages, one per thrower. Each has its own scouted rep and your throw. */
export function enter(seat){ac();F.on=true;F.seat=seat;F.yaw=0;F.pitch=-.04;F.tally=[0,0];F.tpl=copyOf(P());$('board').hidden=true;$('fp').hidden=false;sizeFP();newRep();app.last=performance.now()}
export function leave(){F.on=false;$('fp').hidden=true;$('board').hidden=false;sizeBoard();panel()}
export function newRep(){F.hold=0;F.stages=[];F.wait=1;F.blink=9;F.toast='';scene.yaws=[];$('rep').hidden=true;if(F.seat==null&&saved.pull)return startPull();stage(F.tpl,null);F.mode='ready';hud()}
/* the other team pulls to you. What comes after the catch is already worked out, so nothing has to wait once you have the disc. */
function startPull(){const p=pull(F.tpl,1+(Math.random()*1e9|0));stage(p.play,p.init);F.play={...p.play,o:p.play.o.map(q=>isThrower(q)?{...q,x:p.line[0],y:p.line[1]}:q)};F.pull=p;F.mode='pull';F.toast='Here comes the pull.';hud()}
function pullStep(dt){const p=F.pull,was=F.t;F.t+=dt;if(was<p.disc.t0&&F.t>=p.disc.t0)snd('throw');if(was<p.step-.4&&F.t>=p.step-.4)F.blink=0;if(was<p.step&&F.t>=p.step)F.play=p.play;if(F.t<p.t)return;F.pull=null;F.t=0;F.mode='live';F.toast='';snd('catch');hud()}
function stage(play,init){F.hold=0;F.party=F.pull=null;const seed=F.seat!=null?B.seed:1+(Math.random()*1e9|0);F.play=play;F.init=init;F.seed=seed;F.sc=scout(play,seed,init);F.run=null;F.t=0;F.paused=false;F.slow=1;F.panelAt=null;F.verdict=null;F.dumpLook=false;
  F.mk=[];F.mp=[0,0,1.1];F.pivAt=[];F.want=0;F.piv=0;F.yaw=0;if(F.head&&!F.stages.length)F.base=F.head.slice();forgetLook();F.stages.push({play,init,seed,sc:F.sc,run:null,mk:F.mk});F.si=F.stages.length-1;lastCount=0}
/* look back at any throw of the possession */
export function review(k){F.party=F.pull=null;k=clamp(k,0,F.stages.length-1);const g=F.stages[k];F.si=k;F.play=g.play;F.init=g.init;F.seed=g.seed;F.sc=g.sc;F.run=g.run;F.mk=g.mk;F.t=(g.run||g.sc.rep).t;F.verdict=g.verdict;F.mode='report';showReport()}
export function hud(){const w=F.seat!=null,N=F.play.o.length,rep=F.mode==='report',play=!w&&!rep&&!['replay','party','pull'].includes(F.mode);$('ringsF').setAttribute('aria-pressed',F.rings);$('pause').textContent=F.paused?'Resume':'Pause';
  $('pause').hidden=rep;$('dump').hidden=!play;$('dump').textContent=F.dumpLook?'Upfield':'Dump';$('pl').hidden=$('pr').hidden=!play;$('pl').setAttribute('aria-pressed',F.want<0);$('pr').setAttribute('aria-pressed',F.want>0);
  $('hint').textContent=rep?'':w?`Through the eyes of ${F.seat>=N?'the defender on ':''}#${F.play.o[F.seat%N].n}`:F.mode==='ready'?'Pivot, then tap a receiver or open space. Drag to look.':F.mode==='replay'?'Half speed':F.toast;
}
export function throwAt(th){if(F.mode!=='live'||F.paused||F.seat!=null||F.run)return;if(F.prac)return pracThrow(th);if(th.rx==null){th.rx=F.piv*TUNE.lunge||.35;th.ry=.1+Math.abs(F.piv)*.25}
  F.run=runThrow(F.play,F.seed,F.t,{...th,mx:F.mp[0],my:F.mp[1],arm:F.mp[2]},F.init,F.sc.looks);if(!F.run.disc){F.run=null;return}F.run.lay=layout(F.run);aftermath(F.run);F.stages[F.si].run=F.run;F.mode='flight';F.toast='';snd('throw');hud()}
function finishRep(){const r=F.run||F.sc.rep,g=F.stages[F.si];scoutSome(F.sc,1e9);
  if(F.mode==='replay'){F.mode='report';return showReport()}
  if(F.seat!=null)g.verdict={h:'End of the rep',p:'Same play, same defense, as often as you like.'};
  else{g.verdict=judge(r);const ok=r.result.kind==='catch';if(!r.rang)snd(ok?'catch':'miss');
    if(ok&&!r.result.goal&&saved.after==='go'){F.mode='hand';F.blink=0;F.toast=`${r.result.gain>=0?'+'+r.result.gain:r.result.gain} yards. You\u2019re #${r.result.n} now.`;hud();return}
    F.tally[1]++;if(saved.after==='go'?r.result.goal:ok)F.tally[0]++;
    if(saved.after==='go'&&(r.result.goal||F.stages.length>1)){const n=F.stages.length,y0=F.stages[0].play.o.find(isThrower).y,yd=Math.round((r.result.goal?r.disc.y:thrower().y)-y0);
      g.verdict={h:r.result.goal?`Goal! ${n} throw${n>1?'s':''}, ${yd} yards`:g.verdict.h,p:g.verdict.p+(r.result.goal?'':` That was throw ${n}, after ${yd} yards.`)}}}
  F.verdict=g.verdict;if(F.seat==null&&r.result.goal&&r.result.kind==='catch')return celebrate(r);F.mode='report';showReport()}
/* a goal: a blink puts you in the end zone as the scorer, and the team runs in to jump around you */
function celebrate(r){F.mode='party';F.blink=0;F.toast='Goal!';F.party={t:0,x:clamp(r.disc.x,3,37),y:clamp(r.disc.y,92,106),who:F.play.o.map((q,i)=>i).filter(i=>i!==r.result.i)};snd('cheer');hud()}
export function replay(){F.party=null;F.mode='replay';F.slow=.5;F.t=Math.max(0,(F.run?.thrown??3)-2.5);F.paused=false;$('rep').hidden=true;F.panelAt=null;app.panelDirty=true;hud()}
export function pauseF(){if(F.mode==='report')return;if(app.xr&&F.mode==='replay'&&F.paused&&F.t>=(F.run||F.sc.rep).t-.01)return replay();F.paused=!F.paused;hud()}
let lastCount=0;
export function stepFP(dt){
  const s=performance.now();while(!F.sc.done&&performance.now()-s<(F.mode==='ready'||F.mode==='pull'?8:2.5))scoutSome(F.sc,1);
  F.moved=0;
  if(app.xr&&F.mode==='replay'){const end=(F.run||F.sc.rep).t,was=F.t,v=F.scrub; // the stick winds the play back and forward; it stays where you let go
    if(F.blink<9)F.blink+=dt;if(v){F.paused=true;F.t=clamp(F.t+v*Math.abs(v)*3*dt,0,end);F.moved=Math.abs(F.t-was)}else if(!F.paused&&(F.t+=dt*F.slow)>=end){F.t=end;F.paused=true}return}
  if(F.paused||F.mode==='report')return;
  if(F.hold>0)F.hold-=dt;
  if(F.mode==='ready'){F.wait-=dt;if(F.wait<=0){F.mode='live';lastCount=0;hud()}return}
  if(F.blink<9)F.blink+=dt;
  if(F.mode==='pull')return pullStep(dt);
  if(F.mode==='party'){if(F.party.t>=.4&&!F.party.on){F.party.on=true;F.yaw=F.piv=0;F.pitch=-.04}if(F.party.t>=TUNE.party){F.mode='report';showReport()}return}
  if(F.mode==='hand'){if(F.blink>=.4){const n=carryOn(F.tpl,F.play,F.run);stage(n.play,n.init);F.mode='live';hud()}return}
  if(F.seat==null&&F.mode!=='replay'&&!app.xr){F.piv+=clamp(F.want-F.piv,-dt*4.5,dt*4.5)}
  if(F.prac){if(F.run&&(F.t+=dt)>=F.run.t){F.t=F.run.t;if((F.prac.wait-=dt)<=0){F.run=null;F.t=0;F.mode='live'}}return}
  if(F.mode==='live'&&F.seat==null){lookForDump(dt);const p=F.piv;if(app.xr)marker(dt,F.body||[0,0],F.hand||[.3,.3],F.handH||1.1);else marker(dt,[p*.68,0],[p*TUNE.lunge,.1+Math.abs(p)*.25],1.1)}
  if(F.run&&F.run.t>F.run.hit&&!F.run.rang&&F.t>=F.run.hit){F.run.rang=true;snd(F.run.result.pick?'catch':'miss')}
  F.t+=dt*F.slow;const end=(F.run||F.sc.rep).t,c=stallCount();
  if(F.mode==='live'&&c!==lastCount){lastCount=c;if(c&&F.seat==null)snd('tick',c)}
  if(F.t>=end){F.t=end;if(!(F.hold>0))finishRep()}}

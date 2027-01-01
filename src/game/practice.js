/* The practice field (headset only): no defenders, and the numbers for every throw. */
import {app} from '../app.js';
import {YD} from '../draw/gl.js';
import {digit, face, flatDisc, rodAt} from '../draw/shapes.js';
import {hyp} from '../rules/math.js';
import {Rep} from '../rules/rep.js';
import {snd} from '../sound.js';
import {aftermath} from './aftermath.js';
import {EACH, REACH, armFit, keepFit, okFit, speedFor} from './calibration.js';
import {newRep} from './game.js';
import {F} from './state.js';

/* ---- practice field (headset only): no defenders, the numbers for every throw, and calibration ---- */
class Practice extends Rep{offense(){}defense(){}guard(i,D,x){return[x,-60]}}
const pracPlay={id:'practice',name:'Practice',force:'flick',stance:'under',cushion:2,react:260,o:[{n:1,role:'T',x:20,y:20}]};
export function practice(){F.prac={n:0,log:[],cal:null,msg:''};F.intro=false;F.play=pracPlay;F.init=undefined;F.seed=1;const rep=new Practice(pracPlay,1);rep.t=1e9;F.sc={rep,snaps:[],open:[[]],k:0,done:true};
  F.stages=[];F.si=0;F.run=null;F.t=0;F.mode='live';F.paused=false;F.slow=1;F.blink=9;F.toast='';F.verdict=null;F.mk=[];F.mp=[0,0,1.1];if(F.head)F.base=F.head.slice();F.panelAt=null;app.panelDirty=true}
export function pracThrow(th){const P=F.prac,c=P.cal,w=th.sw,r=new Practice(pracPlay,1);
  if(c){c.v[c.k].push(w.arm);w.h=speedFor[c.k];w.el=0;w.fit=true;w.tilt=0;w.over=null}
  r.throwIt(th);r.finish();aftermath(r);F.run=r;F.t=0;F.mode='flight';P.wait=.3;const D=r.disc,N=r.o.length*8;let top=0;for(const f of r.frames)if(f[N+3]>.5)top=Math.max(top,f[N+2]);
  const end=D.pts[D.pts.length-1],[lx,ly]=r.path(1e9); // where it comes down on the grass, a little past where it could be caught
  P.log.unshift({n:++P.n,grip:w.over||w.grip,arm:w.arm*2.237,mph:D.mph,land:hyp(end[0],end[1]),yd:D.len,ft:top*3,up:w.up*57.3,tilt:w.tilt*57.3,bend:end[1],cal:c?REACH[c.k]:0,x:D.ex-20,y:D.ey-20,lx:lx-20,ly:ly-20});P.log.length=Math.min(P.log.length,6);P.msg='';
  if(c&&c.v[c.k].length>=EACH&&++c.k>=3){const m=c.v.map(a=>a.slice().sort((p,q)=>p-q)[EACH>>1]);P.cal=null;
    if(okFit(m)){keepFit(m);P.msg='Calibrated to your arm. Throw a few to check it.'}else P.msg='Those three swings were too alike. Press the lower button to try again.'}
  snd('throw');app.panelDirty=true}
export function pracButton(k,h){const P=F.prac,c=P.cal;
  if(k==='a'){if(!c){P.cal={k:0,v:[[],[],[]]};P.msg=''}else{if(c.k&&!c.v[c.k].length)c.k--;c.v[c.k].pop()}} // a second press takes back the last throw
  else if(k==='b'){if(c)P.cal=null;else{F.prac=null;F.intro=true;newRep();F.panelAt=null}}
  else if(k==='grip'&&!c&&armFit){keepFit(null);P.msg='Calibration cleared. Standard arm.'}
  else if(k==='trigger'&&h.id==='left')F.base=F.head.slice();
  app.panelDirty=true}
export function pracField(){const P=F.prac,c=P.cal;
  const sign=(n,x,z,s,k)=>{const t=String(n);for(let i=0;i<t.length;i++)face([x+(i-(t.length-1)/2)*s*1.7,s*1.3,z],[1,0,0],[0,1,0],s,s*1.28,digit(t[i]),k,0)};
  for(let y=10;y<=70;y+=10){const z=-y*YD,s=.2+y*.012;for(const x of[-5,5])rodAt([x*YD,0,z],[x*YD,.32,z],.10,[.98,.48,.12]);sign(y,6.6*YD+s*2,z,s,[1,1,.95,.8])}
  for(const y of c?[REACH[c.k]]:REACH){const w=.6+y*.035;flatDisc(0,-y*YD,w,c?[1,.85,.35,.95]:[.95,.95,.88,.5],2,.02);if(c)sign(y,0,-y*YD,.25+y*.02,[1,.85,.35,1])}
  P.log.forEach((q,i)=>{if(!i&&F.run)return;const w=.3+q.land*.014; // blue: where it could be caught. White: where it landed
    if(!i)rodAt([q.x*YD,.05,-q.y*YD],[q.lx*YD,.05,-q.ly*YD],.03,[.8,.92,.95]);flatDisc(q.x*YD,-q.y*YD,w,[.37,.95,1,i?.3:.95],1,.07);flatDisc(q.lx*YD,-q.ly*YD,w,[1,1,1,i?.3:.95],1,.09)})}
export function pracPanel(g,ft){const P=F.prac,c=P.cal,q=P.log[0],side=(v,u)=>Math.abs(v)<(u?.1:1)?'0':`${Math.abs(v).toFixed(u?1:0)}${u?'':'\u00b0'} ${v>0?'right':'left'}`;
  g.fillText(c?`Throw to a teammate ${REACH[c.k]} yards away`:'Practice throws',44,84);ft(34);g.fillStyle='#ffd866';
  g.fillText(c?`${['Soft and short.','A normal, comfortable throw.','Your hardest throw.'][c.k]}  Throw ${c.v[c.k].length+1} of ${EACH}.`:P.msg||(armFit?'Calibrated to your arm.':'Standard arm. Calibrate to fit it to yours.'),44,134);
  const X=[36,72,146,258,374,452,526,620,738,988],H=['#','Grip','Arm mph','Disc mph','Catch','Lands','High ft','Release','Disc tilt','Curve yd'];ft(28);g.fillStyle='#b9cdbd';H.forEach((t,i)=>{g.textAlign=i===9?'right':'left';g.fillStyle=i===4?'#5ef2ff':i===5?'#fff':'#b9cdbd';g.fillText(t,X[i],200)});
  g.textAlign='left';[['#5ef2ff','where it could be caught (yards)',44],['#fff','where it lands (yards)',520]].forEach(([k,t,x])=>{g.fillStyle=k;g.beginPath();g.arc(x+12,586,12,0,7);g.fill();g.fillText(t,x+36,596)});
  P.log.forEach((q,m)=>{ft(m?30:34,m?600:700);g.fillStyle=m?'#cfe0d3':'#f4f1e4';[q.n,{fore:'Fore',back:'Back',hammer:'Ham',scoober:'Scoob'}[q.grip],q.arm.toFixed(0),q.mph,q.yd.toFixed(0),q.land.toFixed(0),q.ft.toFixed(0),Math.abs(q.up)<1?'level':`${Math.abs(q.up).toFixed(0)}\u00b0 ${q.up>0?'up':'down'}`,side(q.tilt),side(q.bend,1)].forEach((t,i)=>{g.textAlign=i===9?'right':'left';g.fillText(t,X[i],252+m*52)})});
  g.textAlign='left';if(!q){ft(34);g.fillStyle='#cfe0d3';g.fillText('Swing and let go. Your numbers show up here.',44,260)}
  ft(32);g.fillStyle='#ffd866';g.fillText(`Lower button (A, X): ${c?'take back the last throw':'calibrate'}     Upper (B, Y): ${c?'stop':'menu'}`,44,646);if(!c&&armFit)g.fillText('Left grip: clear calibration',44,690)}

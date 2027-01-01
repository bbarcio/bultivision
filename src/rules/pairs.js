/* Diamond cuts: two cutters share half the field. One comes under while the other goes deep, each to wherever there's room in their whole half, not up and down a lane.
   When the one who came under turns to go back, the other comes into the space they left, and so on. Then they rest while the other pair works. */
import {room} from './dump.js';
import {cut} from './hex.js';
import {hyp} from './math.js';
import {FIELD, TUNE} from './settings.js';

/* this player's partner, if they've both got each other */
export const mateOf=(play,q)=>q.cut?.pair?play.o.find(p=>p.n===q.cut.pair&&p.cut?.pair===q.n):undefined;
/* who works with whom: [[a, b], ...] */
export const pairsIn=play=>play.o.flatMap((q,i)=>{const j=play.o.indexOf(mateOf(play,q));return j>i?[[i,j]]:[]});
const busy=q=>q.st==='go'||q.st==='fake';
/* the best place in their half, under or deep */
function space(rep,i,mate,deep){const T=rep.o[rep.T],q=rep.o[i],mid=FIELD.w/2,left=rep.o[i].hx+rep.o[mate].hx<FIELD.w,end=FIELD.len-4,going=rep.o.filter((p,j)=>j!==i&&busy(p));let best=null;
  const near=deep?Math.min(T.y+20,end-8):T.y+3,far=deep?Math.min(T.y+38,end):Math.min(T.y+13,end);
  for(let x=left?2.5:mid+.5;x<=(left?mid-.5:FIELD.w-2.5);x+=2.8)for(let y=near;y<=far+.01;y+=Math.max(1,(far-near)/3)){const run=hyp(x-q.x,y-q.y);
    if(run<5||hyp(x-T.x,y-T.y)<6||going.some(p=>hyp(p.gx-x,p.gy-y)<TUNE.space))continue;
    const score=room(rep,i,x,y);if(!best||score>best.score)best={x,y,score}}
  return best}
/* one under, one deep */
function go(rep,[a,b],under,leg){const L=rep.o[a],deep=under===a?b:a,to=space(rep,under,deep,false);if(!to)return false;
  const D=rep.d[under],q=rep.o[under];cut(rep,under,to,leg===1&&hyp(D.x-q.x,D.y-q.y)<2.6);const long=space(rep,deep,under,true);if(long)cut(rep,deep,long,false);L.leg=leg;L.under=under;return true}
/* how well a pair could start: reading both defenders, which of them should come under? */
function opening(rep,[a,b]){const s=(u,d)=>{const x=space(rep,u,d,false),y=space(rep,d,u,true);return x?x.score+(y?y.score*.5:0):-99},A=s(a,b),B=s(b,a);return A>=B?[A,a]:[B,b]}
export function pairMoves(rep){if(rep.disc||rep.t<.25)return;const working=p=>rep.o[p[0]].leg>0;
  for(const p of rep.pairs)if(working(p)){const L=rep.o[p[0]],u=rep.o[L.under];if(busy(u)&&!(u.ext>=0&&rep.t-u.ext>TUNE.turnBack))continue; // still coming under
    const other=L.under===p[0]?p[1]:p[0];if(L.leg<TUNE.pairLegs&&go(rep,p,other,L.leg+1))continue;
    L.leg=0;L.at=rep.t+TUNE.pairRest;const[a,b]=p.map(i=>rep.o[i]);if(hyp(a.x-a.hx,a.y-a.hy)+hyp(b.x-b.hx,b.y-b.hy)>hyp(a.x-b.hx,a.y-b.hy)+hyp(b.x-a.hx,b.y-a.hy))[a.hx,a.hy,b.hx,b.hy]=[b.hx,b.hy,a.hx,a.hy]; // back to whichever spot is nearer
    for(const q of[a,b])if(busy(q)){q.st='clear';q.t0=rep.t}}
  const on=rep.pairs.filter(working);if(on.length>1||on.some(p=>rep.o[p[0]].leg<2))return; // the other half starts once these two have swapped
  const free=rep.pairs.filter(p=>!working(p)&&rep.t>=(rep.o[p[0]].at||0)).map(p=>[p,...opening(rep,p)]).sort((a,b)=>b[1]-a[1])[0];if(free)go(rep,free[0],free[2],1)}

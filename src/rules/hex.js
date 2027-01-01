/* Hex offense: seven players in equal triangles, one of them in the middle (the "hat") and the thrower on the outside. Nobody has a set cut.
   Everyone follows the same rules, in this order:
   1. You just threw it: go straight away for the return pass.
   2. The middle is empty and nobody is cutting to it: whoever can get there most open attacks it, right away. Everyone else shifts to cover.
   3. The disc is in the air, or you're out of shape: run to your spot around whoever has it next, so the shape turns with the disc.
   4. The thrower is looking at you and you aren't open: make a move.
   5. There's space in your area, nearer to you than to any teammate, that you'd reach before your defender: cut to it. Only the best one or two go at a time.
      Whoever's area you end up in swaps with you.
   6. Otherwise hold the shape, so the others have room. */
import {room} from './dump.js';
import {clamp, hyp} from './math.js';
import {FIELD, TUNE} from './settings.js';

/* Which way the shape would like to face from there, in degrees right of upfield: in from the sideline, turning upfield as the disc nears the middle. */
const facing=X=>{const side=Math.abs(X-FIELD.w/2)/(FIELD.w/2);return(X<FIELD.w/2?1:-1)*clamp(30+75*side,30,90)};
/* The six spots around a thrower at X, Y, the middle one first. On a sideline two are behind the disc, two level and two ahead. out = how far it had to be squeezed to fit the field (yd). */
export function hexSpots(X,Y,face=facing(X)){
  const a=face/57.3,L=TUNE.hexGap,hat=[Math.sin(a)*L,Math.cos(a)*L],spots=[hat],most=f=>Math.max(.01,...spots.map(f));
  for(const k of[1,2,3,4,5]){const b=a+Math.PI+k*Math.PI/3;spots.push([hat[0]+Math.sin(b)*L,hat[1]+Math.cos(b)*L])}
  const r=most(p=>p[0]),l=most(p=>-p[0]),sr=Math.min(1,Math.max(0,FIELD.w-2-X)/r),sl=Math.min(1,Math.max(0,X-2)/l),sy=clamp((106-Y)/most(p=>p[1]),.3,1);
  return Object.assign(spots.map(([x,y])=>[clamp(X+x*(x>0?sr:sl),2,FIELD.w-2),clamp(Y+y*(y>0?sy:1),2,107)]),{out:r*(1-sr)+l*(1-sl)})}
/* who goes to which spot, with the least running. Gives back a spot for each player. */
export function nearestSpots(players,spots){let best=1e9,pick=null;const cost=(p,s)=>hyp(p.x+(p.vx||0)*.3-s[0],p.y+(p.vy||0)*.3-s[1])**2;
  (function go(k,left,c,a){if(c>=best)return;if(k===players.length){best=c;pick=a;return}left.forEach((s,m)=>go(k+1,left.filter((_,z)=>z!==m),c+cost(players[k],s),[...a,s]))})(0,spots,0,[]);
  return{spots:pick,cost:best}}

/* the middle of the shape: the spot closest to all the others */
export const middleOf=(spots,T)=>{const far=s=>[...spots,[T.x,T.y]].reduce((t,p)=>t+hyp(p[0]-s[0],p[1]-s[1]),0);return spots.reduce((a,b)=>far(b)<far(a)?b:a)};
const busy=q=>q.st==='fake'||q.st==='go';
/* the best place near this player to get open, and how good it is. keep = how much it matters that it's near a spot in the shape */
function hexSpace(rep,i,keep=0,anywhere=false){const q=rep.o[i],T=rep.o[rep.T],going=rep.o.filter((p,j)=>j!==i&&busy(p));let best=null;
  for(let a=0;a<12;a++)for(const r of[5,8,11]){const x=q.x+Math.sin(a*Math.PI/6)*r,y=q.y+Math.cos(a*Math.PI/6)*r,d=hyp(x-T.x,y-T.y);
    if(x<2||x>FIELD.w-2||y<2||y>FIELD.len-3||d<5||d>28||going.some(p=>hyp(p.gx-x,p.gy-y)<TUNE.space)||!anywhere&&rep.o.some((p,j)=>j!==i&&j!==rep.T&&!busy(p)&&hyp(p.x-x,p.y-y)<r))continue; // only space that's nearer to them than to any teammate: that's their area
    const score=room(rep,i,x,y)-keep*Math.min(...rep.spots.map(s=>hyp(s[0]-x,s[1]-y)))-Math.abs(d-10)*.15+(y-T.y)*.05;if(!best||score>best.score)best={x,y,score}}
  return best}
/* send a player somewhere, maybe with a hard step the other way first */
export function cut(rep,i,to,fake){const q=rep.o[i],dx=to.x-q.x,dy=to.y-q.y,l=hyp(dx,dy)||1;
  Object.assign(q,{st:fake?'fake':'go',t0:rep.t,gx:to.x,gy:to.y,jx:-dx/l,jy:-dy/l,hasFake:fake,ext:-1,fx:null,alt:false,sx:q.x,sy:q.y,went:rep.t});rep.say(fake?'fake':'break',i);return true}
const tight=(rep,i)=>hyp(rep.d[i].x-rep.o[i].x,rep.d[i].y-rep.o[i].y)<2.6;
/* is someone holding the middle, or cutting to it? */
const filling=(rep,q)=>busy(q)&&hyp(q.gx-rep.hat[0],q.gy-rep.hat[1])<4;
const holding=(rep,q)=>!busy(q)&&q.hx===rep.hat[0]&&q.hy===rep.hat[1]&&hyp(q.x-q.hx,q.y-q.hy)<TUNE.hexGap*.5;
function fillMiddle(rep){if(rep.o.some((q,i)=>i!==rep.T&&(filling(rep,q)||holding(rep,q))))return;const[x,y]=rep.hat;let who=-1,best=-1e9;
  rep.o.forEach((q,i)=>{if(i===rep.T||busy(q))return;const run=hyp(q.x-x,q.y-y),s=room(rep,i,x,y)-run*.5-(q.went!=null&&rep.t-q.went<2?3:0);if(s>best){best=s;who=i}});
  if(who>=0){cut(rep,who,{x,y},false);hexRefill(rep)}}
/* each moment: does anyone go? */
export function hexMoves(rep){if(rep.disc||rep.t<.1)return;const give=rep.play.give;
  if(give!=null&&!rep.gave){rep.gave=true;const to=give!==rep.T&&hexSpace(rep,give,.4);if(to){cut(rep,give,to,false);hexRefill(rep)}}
  fillMiddle(rep);
  if(rep.t<(rep.beat??.3)||rep.o.filter(busy).length>=TUNE.hexCuts)return;rep.beat=rep.t+TUNE.hexBeat;
  let who=-1,to=null;rep.o.forEach((q,i)=>{if(i===rep.T||q.st!=='hold'||hyp(q.x-q.hx,q.y-q.hy)>3)return;const s=hexSpace(rep,i);if(!s)return;if(q.went!=null&&rep.t-q.went<4)s.score-=4;if(!to||s.score>to.score){to=s;who=i}}); // whoever went lately lets someone else go
  if(to){cut(rep,who,to,tight(rep,who));hexRefill(rep)}}
/* the thrower looked at them */
export function hexLook(rep,i){const q=rep.o[i];if(rep.disc||i===rep.T||busy(q)||q.st==='clear'&&rep.t-q.t0<1||!tight(rep,i))return false;const to=hexSpace(rep,i,0,true);if(!to)return false;rep.say('look',i);cut(rep,i,to,false);hexRefill(rep);return true}
/* Everyone shares out the spots. Whoever is cutting takes the one nearest to where they're going, and the rest take what's left with the least running.
   So if you cut into someone's area they take yours, if you leave a gap it fills, and the shape stays whole. */
export function hexRefill(rep,skip=rep.T){let left=rep.spots.slice();const free=[];
  rep.o.forEach((q,i)=>{if(i===rep.T||i===skip)return;if(!busy(q))return free.push(i);const s=left.reduce((a,b)=>hyp(q.gx-b[0],q.gy-b[1])<hyp(q.gx-a[0],q.gy-a[1])?b:a);[q.hx,q.hy]=s;left=left.filter(z=>z!==s)});
  const{spots}=nearestSpots(free.map(i=>rep.o[i]),left);free.forEach((i,k)=>{[rep.o[i].hx,rep.o[i].hy]=spots[k]})}
/* The shape around a thrower at X, Y: it turns only as far as it has to. Of all the ways it could face, the one with the least running that fits the field, and not far from where it would like to face. */
function shapeAt(men,X,Y){let best=null;for(let face=-90;face<=90;face+=15){const spots=hexSpots(X,Y,face),{spots:take,cost}=nearestSpots(men,spots),c=cost+TUNE.hexTurn*((face-facing(X))/60)**2+12*spots.out**2;if(!best||c<best.c)best={spots,take,c}}return best}
/* The disc is in the air: the whole shape starts turning around whoever it's going to, so it's nearly there by the catch. */
export function hexTurn(rep){const D=rep.disc,X=clamp(D.ex,.6,39.4),men=rep.o.filter((q,i)=>i!==D.to);rep.spots=shapeAt(men,X,D.ey).spots;rep.hat=rep.spots[0];
  const T=rep.o[rep.T],near=[T.hx,T.hy]=rep.spots.reduce((a,b)=>hyp(T.x-b[0],T.y-b[1])<hyp(T.x-a[0],T.y-a[1])?b:a);rep.spots=rep.spots.filter(s=>s!==near); // the thrower will take the nearest one
  for(const[i,q]of rep.o.entries())if(i!==D.to&&i!==rep.T&&busy(q)){q.st='clear';q.t0=rep.t}hexRefill(rep,D.to)}
/* After a catch: the same shape around the new thrower, and the old thrower goes for the return pass. */
export function hexOn(play,rep){
  const i=rep.result.i,X=clamp(rep.o[i].x,.6,39.4),Y=rep.o[i].y,ids=rep.o.map((_,k)=>k).filter(k=>k!==i),men=ids.map(k=>rep.o[k]);
  const{take:spots}=shapeAt(men,X,Y);
  const o=play.o.map(q=>({n:q.n,def:q.def,able:q.able,ableD:q.ableD,role:'C',x:q.x,y:q.y}));Object.assign(o[i],{role:'T',x:X,y:Y});ids.forEach((k,m)=>{[o[k].x,o[k].y]=spots[m]});
  const back=ids.reduce((a,b)=>o[b].y<o[a].y?b:a);o[back].role='D'; // whoever is farthest back is the dump
  return{...play,o,give:rep.T}}

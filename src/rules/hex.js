/* Hex offense: seven players in equal triangles, one of them in the middle (the "hat") and the thrower on the outside. Nobody has a set cut.
   Everyone follows the same rules, in this order:
   1. You just threw it: go straight away for the return pass.
   2. You're out of shape: get back to the nearest empty spot.
   3. The thrower is looking at you and you aren't open: make a move.
   4. There's room near you that you'd reach before your defender: use it. Only the best one or two go at a time.
   5. Otherwise hold the shape, so the others have room. */
import {room} from './dump.js';
import {clamp, hyp} from './math.js';
import {FIELD, TUNE} from './settings.js';

/* The six spots around a thrower at X, Y. The shape faces the middle of the field: on a sideline two are behind the disc, two level and two ahead, and it turns upfield as the disc nears the middle. */
export function hexSpots(X,Y,s=X<FIELD.w/2?1:-1){
  const side=Math.abs(X-FIELD.w/2)/(FIELD.w/2),a=s*clamp(30+75*side,30,90)/57.3,L=TUNE.hexGap,hat=[Math.sin(a)*L,Math.cos(a)*L],spots=[hat];
  for(const k of[1,2,3,4,5]){const b=a+Math.PI+k*Math.PI/3;spots.push([hat[0]+Math.sin(b)*L,hat[1]+Math.cos(b)*L])}
  const far=Math.max(...spots.map(p=>p[1])),wide=Math.max(...spots.map(p=>Math.abs(p[0]))),sx=Math.min(1,((s>0?FIELD.w-2-X:X-2))/wide),sy=clamp((106-Y)/far,.3,1); // squeezed to fit the field
  return spots.map(([x,y])=>[clamp(X+x*sx,2,FIELD.w-2),clamp(Y+y*(y>0?sy:1),2,107)])}
/* who goes to which spot, with the least running. Gives back a spot for each player. */
export function nearestSpots(players,spots){let best=1e9,pick=null;const cost=(p,s)=>hyp(p.x+(p.vx||0)*.3-s[0],p.y+(p.vy||0)*.3-s[1])**2;
  (function go(k,left,c,a){if(c>=best)return;if(k===players.length){best=c;pick=a;return}left.forEach((s,m)=>go(k+1,left.filter((_,z)=>z!==m),c+cost(players[k],s),[...a,s]))})(0,spots,0,[]);
  return{spots:pick,cost:best}}

const busy=q=>q.st==='fake'||q.st==='go';
/* the best place near this player to get open, and how good it is */
function hexSpace(rep,i){const q=rep.o[i],T=rep.o[rep.T],going=rep.o.filter((p,j)=>j!==i&&busy(p));let best=null;
  for(let a=0;a<12;a++)for(const r of[5,8,11]){const x=q.x+Math.sin(a*Math.PI/6)*r,y=q.y+Math.cos(a*Math.PI/6)*r,d=hyp(x-T.x,y-T.y);
    if(x<2||x>FIELD.w-2||y<2||y>FIELD.len-3||d<5||d>28||going.some(p=>hyp(p.gx-x,p.gy-y)<TUNE.space))continue;
    const score=room(rep,i,x,y)-Math.abs(d-10)*.15+(y-T.y)*.05;if(!best||score>best.score)best={x,y,score}}
  return best}
/* send a player somewhere, maybe with a hard step the other way first */
export function cut(rep,i,to,fake){const q=rep.o[i],dx=to.x-q.x,dy=to.y-q.y,l=hyp(dx,dy)||1;
  Object.assign(q,{st:fake?'fake':'go',t0:rep.t,gx:to.x,gy:to.y,jx:-dx/l,jy:-dy/l,hasFake:fake,ext:-1,fx:null,alt:false,sx:q.x,sy:q.y,went:rep.t});rep.say(fake?'fake':'break',i);return true}
const tight=(rep,i)=>hyp(rep.d[i].x-rep.o[i].x,rep.d[i].y-rep.o[i].y)<2.6;
/* each moment: does anyone go? */
export function hexMoves(rep){if(rep.disc||rep.t<.1)return;const give=rep.play.give;
  if(give!=null&&!rep.gave){rep.gave=true;const to=give!==rep.T&&hexSpace(rep,give);if(to)cut(rep,give,to,false)}
  if(rep.t<(rep.beat??.3)||rep.o.filter(busy).length>=TUNE.hexCuts)return;rep.beat=rep.t+TUNE.hexBeat;
  let who=-1,to=null;rep.o.forEach((q,i)=>{if(i===rep.T||q.st!=='hold')return;const s=hexSpace(rep,i);if(!s)return;if(q.went!=null&&rep.t-q.went<4)s.score-=4;if(!to||s.score>to.score){to=s;who=i}}); // whoever went lately lets someone else go
  if(to)cut(rep,who,to,tight(rep,who))}
/* the thrower looked at them */
export function hexLook(rep,i){const q=rep.o[i];if(rep.disc||i===rep.T||busy(q)||q.st==='clear'&&rep.t-q.t0<1||!tight(rep,i))return false;const to=hexSpace(rep,i);if(!to)return false;rep.say('look',i);return cut(rep,i,to,false)}
/* a cut is over and the disc didn't come: everyone who isn't cutting takes the nearest spot, so the gap fills and someone new may end up in the middle */
export function hexRefill(rep){const free=rep.o.map((q,i)=>i).filter(i=>i!==rep.T&&!busy(rep.o[i])),{spots}=nearestSpots(free.map(i=>rep.o[i]),rep.spots);free.forEach((i,k)=>{[rep.o[i].hx,rep.o[i].hy]=spots[k]})}
/* After a catch: the same shape around the new thrower, and the old thrower goes for the return pass. */
export function hexOn(play,rep){
  const i=rep.result.i,X=clamp(rep.o[i].x,.6,39.4),Y=rep.o[i].y,ids=rep.o.map((_,k)=>k).filter(k=>k!==i),men=ids.map(k=>rep.o[k]);
  const tries=(Math.abs(X-FIELD.w/2)<4?[1,-1]:[undefined]).map(s=>nearestSpots(men,hexSpots(X,Y,s))),{spots}=tries.sort((a,b)=>a.cost-b.cost)[0]; // near the middle either side will do: whichever is less running
  const o=play.o.map(q=>({n:q.n,def:q.def,able:q.able,ableD:q.ableD,role:'C',x:q.x,y:q.y}));Object.assign(o[i],{role:'T',x:X,y:Y});ids.forEach((k,m)=>{[o[k].x,o[k].y]=spots[m]});
  const back=ids.reduce((a,b)=>o[b].y<o[a].y?b:a);o[back].role='D'; // whoever is farthest back is the dump
  return{...play,o,give:rep.T}}

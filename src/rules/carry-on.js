/* After a catch: the next stage of the possession. */
import {hexOn, hexTurn} from './hex.js';
import {clamp, hyp} from './math.js';
import {FIELD, TUNE} from './settings.js';

/* Who goes where around player i with the disc at X, Y: the old thrower becomes the dump, and everyone else fills the nearest spot in the same formation.
   Gives back to: which spot in the formation each player takes, and spot: where that is on the field. */
function lineUp(tpl,play,rep,i,X,Y){
  const j=rep.T,T0=tpl.o.find(q=>q.role==='T'),cut=tpl.o.filter(q=>q.role==='S'||q.role==='C'),dump=tpl.o.filter(q=>q.role==='D');
  const deep=Math.max(10,...cut.map(q=>q.y-T0.y)),sq=clamp((104-Y)/deep,.25,1); // squeeze the stack near the end zone
  const mid=x=>clamp(x+(X-T0.x)*.25,2.5,37.5),up=y=>clamp(Y+(y-T0.y)*(y>T0.y?sq:1),2,107);
  /* two handlers, and the disc is off to one side: one sets up near the middle, and the other farther back and farther across, so there's a swing */
  const off=X-FIELD.w/2,across=-Math.sign(off),wide=Math.abs(off)>TUNE.handlerSide&&dump.length===2&&(dump[0].x-T0.x)*(dump[1].x-T0.x)<0;
  const handler=q=>{const far=(q.x-T0.x)*across>0?1:0,x=X+across*(Math.max(8,Math.abs(off))+far*TUNE.handlerWide),y=Math.max(2,Y-TUNE.handlerBack[far]),s=Math.sign(T0.x-q.x)===-across?1:-1;
    return{f:p=>p&&[clamp(x+(p[0]-q.x)*s,2,38),clamp(y+p[1]-q.y,2,107)],x,y}};
  const spot=q=>{if(q.role==='D'&&wide)return handler(q);if(q.role==='D'){let s=1;if(X+q.x-T0.x>38||X+q.x-T0.x<2)s=-1;const f=p=>p&&[clamp(X+(p[0]-T0.x)*s,2,38),clamp(Y+p[1]-T0.y,2,107)];return{f,x:f([q.x,q.y])[0],y:f([q.x,q.y])[1]}}
    return{f:p=>p&&[mid(p[0]),up(p[1])],x:q.role==='S'?clamp(q.x-(X-FIELD.w/2)*TUNE.stackAway,2.5,37.5):mid(q.x),y:up(q.y)}}; // a stack sets up away from the disc, so the space to cut into is on the disc's side
  const free=new Set(rep.o.map((_,k)=>k).filter(k=>k!==i)),to=new Map(),near=(k,S)=>hyp(rep.o[k].x+rep.o[k].vx*.4-S.x,rep.o[k].y+rep.o[k].vy*.4-S.y);
  const give=(q,k)=>{to.set(q,k);free.delete(k)};
  dump.map(q=>[q,near(j,spot(q))]).sort((a,b)=>a[1]-b[1]).forEach(([q],n)=>{if(!n)return give(q,j);
    const c=[...free].sort((a,b)=>(play.o[b].role==='D')-(play.o[a].role==='D')||near(a,spot(q))-near(b,spot(q)));give(q,c[0])});
  let best=1e9,pick=null;const rest=[...free],spots=cut.concat(tpl.o.filter(q=>q.role==='T')).slice(0,rest.length);
  (function go(k,left,c,a){if(c>=best)return;if(k===rest.length){best=c;pick=a;return}left.forEach((S,m)=>go(k+1,left.filter((_,z)=>z!==m),c+near(rest[k],spot(S))**2,[...a,S]))})(0,spots,0,[]);
  pick.forEach((S,k)=>to.set(S,rest[k]));
  return{to,spot};
}
/* The disc is in the air: everyone starts for their next spot now, not once it's caught. Cutters finish their cut first. */
export function moveOn(rep){const D=rep.disc;if(rep.play.hex)return hexTurn(rep);
  const{to,spot}=lineUp(rep.play.base||rep.play,rep.play,rep,D.to,clamp(D.ex,.6,39.4),D.ey);for(const[q,k]of to){const s=spot(q);rep.o[k].hx=s.x;rep.o[k].hy=s.y}}
/* After a catch: the next stage, with the catcher as the thrower. */
export function carryOn(tpl,play,rep){
  if(play.hex)return{play:hexOn(play,rep),init:startFrom(rep)};
  const i=rep.result.i,X=clamp(rep.o[i].x,.6,39.4),Y=rep.o[i].y,{to,spot}=lineUp(tpl,play,rep,i,X,Y);
  const o=play.o.map(q=>({n:q.n,def:q.def,able:q.able,ableD:q.ableD,role:'C',x:q.x,y:q.y}));o[i].role='T';o[i].x=X;o[i].y=Y;
  for(const[q,k]of to){const s=spot(q),r=o[k];r.role=q.role==='T'?'C':q.role;r.x=s.x;r.y=s.y;
    if(q.cut){const w={...q.cut.when},src=w.n!=null&&[...to].find(([p])=>p.n===w.n);if(w.n!=null)if(src)w.n=play.o[src[1]].n;else{w.k='start';delete w.n}
      const mate=q.cut.pair&&[...to].find(([p])=>p.n===q.cut.pair);r.cut={...(mate?{pair:play.o[mate[1]].n}:{}),to:s.f(q.cut.to),alt:s.f(q.cut.alt),fake:s.f(q.cut.fake),when:w}}}
  /* the disc was just swung sideways to the break side: the cutters attack that side before the defense can shift.
     They keep attacking it, catch after catch, for as long as the disc stays on that side of the field. */
  const T=rep.o[rep.T],swung=(T.x-X)*rep.open>=TUNE.swungBy&&Math.abs(Y-T.y)<8,still=rep.attack&&(FIELD.w/2-X)*rep.open>=TUNE.swingOn,swing=play.stack&&rep.open&&(swung||still)?-rep.open:0;
  return{play:{...play,o,base:tpl},init:{...startFrom(rep),swing}};
}
/* where everyone is right now, and how fast they're going */
export const startFrom=rep=>({o:rep.o.map(q=>({x:q.x,y:q.y,vx:q.vx,vy:q.vy,cutting:q.st==='go'&&q.ext<0})),d:rep.d.map(({sold,pump,mi,mp,...q})=>q)}); // the clock starts again, so whatever fooled a defender before is over

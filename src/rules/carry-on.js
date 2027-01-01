/* After a catch: the next stage of the possession. */
import {hexOn} from './hex.js';
import {clamp, hyp} from './math.js';
import {FIELD, TUNE} from './settings.js';

/* After a catch: the catcher has the disc, the old thrower becomes the dump, and
   everyone else fills the nearest spot in the same formation around the new thrower. */
export function carryOn(tpl,play,rep){
  if(play.hex)return{play:hexOn(play,rep),init:startFrom(rep)};
  const i=rep.result.i,j=rep.T,T0=tpl.o.find(q=>q.role==='T'),X=clamp(rep.o[i].x,.6,39.4),Y=rep.o[i].y,cut=tpl.o.filter(q=>q.role==='S'||q.role==='C'),dump=tpl.o.filter(q=>q.role==='D');
  const deep=Math.max(10,...cut.map(q=>q.y-T0.y)),sq=clamp((104-Y)/deep,.25,1); // squeeze the stack near the end zone
  const mid=x=>clamp(x+(X-T0.x)*.25,2.5,37.5),up=y=>clamp(Y+(y-T0.y)*(y>T0.y?sq:1),2,107);
  const spot=q=>{if(q.role==='D'){let s=1;if(X+q.x-T0.x>38||X+q.x-T0.x<2)s=-1;const f=p=>p&&[clamp(X+(p[0]-T0.x)*s,2,38),clamp(Y+p[1]-T0.y,2,107)];return{f,x:f([q.x,q.y])[0],y:f([q.x,q.y])[1]}}
    return{f:p=>p&&[mid(p[0]),up(p[1])],x:q.role==='S'?clamp(q.x-(X-FIELD.w/2)*TUNE.stackAway,2.5,37.5):mid(q.x),y:up(q.y)}}; // a stack sets up away from the disc, so the space to cut into is on the disc's side
  const free=new Set(rep.o.map((_,k)=>k).filter(k=>k!==i)),to=new Map(),near=(k,S)=>hyp(rep.o[k].x+rep.o[k].vx*.4-S.x,rep.o[k].y+rep.o[k].vy*.4-S.y);
  const give=(q,k)=>{to.set(q,k);free.delete(k)};
  dump.map(q=>[q,near(j,spot(q))]).sort((a,b)=>a[1]-b[1]).forEach(([q],n)=>{if(!n)return give(q,j);
    const c=[...free].sort((a,b)=>(play.o[b].role==='D')-(play.o[a].role==='D')||near(a,spot(q))-near(b,spot(q)));give(q,c[0])});
  let best=1e9,pick=null;const rest=[...free],spots=cut.concat(tpl.o.filter(q=>q.role==='T')).slice(0,rest.length);
  (function go(k,left,c,a){if(c>=best)return;if(k===rest.length){best=c;pick=a;return}left.forEach((S,m)=>go(k+1,left.filter((_,z)=>z!==m),c+near(rest[k],spot(S))**2,[...a,S]))})(0,spots,0,[]);
  pick.forEach((S,k)=>to.set(S,rest[k]));
  const o=play.o.map(q=>({n:q.n,def:q.def,able:q.able,ableD:q.ableD,role:'C',x:q.x,y:q.y}));o[i].role='T';o[i].x=X;o[i].y=Y;
  for(const[q,k]of to){const s=spot(q),r=o[k];r.role=q.role==='T'?'C':q.role;r.x=s.x;r.y=s.y;
    if(q.cut){const w={...q.cut.when},src=w.n!=null&&[...to].find(([p])=>p.n===w.n);if(w.n!=null)if(src)w.n=play.o[src[1]].n;else{w.k='start';delete w.n}
      const mate=q.cut.pair&&[...to].find(([p])=>p.n===q.cut.pair);r.cut={...(mate?{pair:play.o[mate[1]].n}:{}),to:s.f(q.cut.to),alt:s.f(q.cut.alt),fake:s.f(q.cut.fake),when:w}}}
  return{play:{...play,o},init:startFrom(rep)};
}
const startFrom=rep=>({o:rep.o.map(q=>({x:q.x,y:q.y,vx:q.vx,vy:q.vy})),d:rep.d.map(q=>({...q}))});

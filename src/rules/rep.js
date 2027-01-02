/* One rep: seven on seven, second by second. It depends only on the play, the seed, who you looked at and the throw, so the board,
   the first-person view, replays and the "who was open" check all agree. Nothing in rules/ touches the screen, sound or headset. */
import {around, keepApart, makeRoom} from './bodies.js';
import {moveOn} from './carry-on.js';
import {bendTo} from './curve.js';
import {lookAt} from './dump.js';
import {ultraStar} from './flight.js';
import {flowMoves} from './flow.js';
import {hexLook, hexMoves, hexRefill, middleOf} from './hex.js';
import {clamp, hyp, rng} from './math.js';
import {footwork, move} from './movement.js';
import {busy, giveUp, runOn} from './offense.js';
import {athlete, numbers} from './players.js';
import {pairMoves, pairsIn} from './pairs.js';
import {fooled, pumpFake} from './pump.js';
import {FIELD, TUNE} from './settings.js';
import {rotateStack, stackMoves} from './stack.js';

export const openSide=p=>p.force==='flick'?1:p.force==='backhand'?-1:0; // which side the defense leaves open: 1 right, -1 left, 0 neither (straight up)
/* the marker's shape for hands held at a given height, in metres: how far he crouches, his shoulders, and his hands (height, distance out to each side).
   He is drawn from these numbers and blocks with them, so he can only stop what you see him reach. */
export function markPose(arm){const dip=clamp(.13+(.95-arm)*.55,.10,.42),sh=1.46-dip,up=clamp(arm-sh,-.52,.52);return{dip,sh,up,out:.21+Math.sqrt(.36-up*up)}}
export class Rep{
  constructor(play,seed,init,looks=[]){
    this.looks=looks; // when you looked at a dump: {at: frame, i: who}, or faked a throw: {at, i, pump: which way}
    this.play=play;this.t=0;this.i=0;this.frames=[];this.events=[];this.result=null;this.disc=null;
    const r=rng(seed||1);this.open=openSide(play);this.pairs=pairsIn(play);
    this.o=play.o.map((q,i)=>({who:athlete(numbers(play,i)),n:q.n,role:q.role,x:q.x,y:q.y,vx:0,vy:0,hx:q.x,hy:q.y,st:'hold',t0:0,gx:0,gy:0,fx:0,fy:0,alt:false,done:!q.cut||this.pairs.flat().includes(i),want:-1}));
    this.T=this.o.findIndex(q=>q.role==='T');
    /* stack order, front to back, for your rotation rule */
    this.slots=this.o.map((q,i)=>i).filter(i=>this.o[i].role==='S').sort((a,b)=>this.o[a].y-this.o[b].y);
    this.slotPos=this.slots.map(i=>[this.o[i].x,this.o[i].y]);
    if(play.hex)this.spots=this.o.filter((q,i)=>i!==this.T).map(q=>[q.x,q.y]),this.hat=middleOf(this.spots,this.o[this.T]);
    this.d=play.o.map((q,i)=>{
      const s=q.def||play.stance, st=s==='mixed'?(r()<(this.open?.5:.85)?'under':'deep'):s; // straight up: the marker guards the deep throw, so they mostly play under
      const D={who:athlete(numbers(play,i,true)),x:q.x,y:q.y,vx:0,vy:0,st,react:Math.round(play.react/1000*(.85+r()*.35)/TUNE.dt),cush:play.cushion*(.8+r()*.45),sway:r()*6.3};
      const g=this.guard(i,D,q.x,q.y,0,0);D.x=g[0];D.y=g[1];D.hips=Math.atan2(q.x-D.x,q.y-D.y);D.run=false;return D});
    if(!init)makeRoom(this);
    /* carrying on after a catch: everyone starts where they are, at the speed they had */
    this.attack=this.swing=init?.swing||0; // which side to attack right after a swing: 1 right, -1 left, 0 no swing
    if(init){this.flow='look';init.o.forEach((q,i)=>Object.assign(this.o[i],i===this.T?{vx:0,vy:0}:q));init.d.forEach((q,i)=>Object.assign(this.d[i],q))}
    this.stall0=null;this.count=0;this.record();
  }
  clone(){const c=Object.create(Rep.prototype);Object.assign(c,this);c.o=this.o.map(q=>({...q}));c.d=this.d.map(q=>({...q}));
    c.frames=this.frames.slice();c.events=this.events.slice();c.slots=this.slots.slice();if(this.disc)c.disc={...this.disc};return c}
  record(){const N=this.o.length,f=new Float32Array(N*9+4); // each player's x, y and speed, then the disc, then each defender's hips
    this.o.forEach((q,i)=>{f[i*4]=q.x;f[i*4+1]=q.y;f[i*4+2]=q.vx;f[i*4+3]=q.vy});
    this.d.forEach((q,i)=>{const k=(N+i)*4;f[k]=q.x;f[k+1]=q.y;f[k+2]=q.vx;f[k+3]=q.vy;f[N*8+4+i]=q.hips});
    const D=this.disc,k=N*8;if(D){f[k]=D.x;f[k+1]=D.y;f[k+2]=D.h;f[k+3]=1}else{const T=this.o[this.T];f[k]=T.x+.45;f[k+1]=T.y+.25;f[k+2]=1.15}
    this.frames.push(f)}
  say(k,i){this.events.push({t:this.t,k,n:this.o[i]?.n})}
  /* where a defender wants to stand: between cutter and disc (under) or
     behind the cutter (deep), shaded to the open side */
  guard(i,D,x,y,vx,vy){
    const T=this.o[this.T],o=this.open;
    if(i===this.T)return[T.x-o*TUNE.markX+Math.sin(this.t*2.1+D.sway)*.12,T.y+TUNE.markY];
    const dx=T.x-x,dy=T.y-y,d=hyp(dx,dy)||1,fast=hyp(vx,vy)/TUNE.top,hand=this.o[i].role==='D',k=(hand?.6:D.st==='deep'?-.65:1)*D.cush*(1-.5*fast);
    return[x+dx/d*k+o*TUNE.shade*(1-.4*fast),y+dy/d*k];
  }
  ready(c){const w=c.when;if(w.k==='start')return this.t>=.25;if(w.k==='stall')return this.count>=w.s;
    return this.events.some(e=>e.k===w.k&&e.n===w.n)||w.k==='clear'&&this.o.some(q=>q.n===w.n&&this.leaving(q))}
  /* got to the end of their cut without the disc, so they're about to clear. The next cutter goes now, not once they're gone. */
  leaving(q){return q.st==='go'&&q.ext>=0&&this.t-q.ext>TUNE.turnBack}
  pick(i){ /* choose the cut, or its option if the defender is taking it away */
    const q=this.o[i],c=this.play.o[i].cut,D=this.d[i];let to=c.to,fake=c.fake;q.alt=false;
    if(c.alt){const dir=p=>{const a=p[0]-q.x,b=p[1]-q.y,l=hyp(a,b)||1;return[a/l,b/l]},A=dir(c.to),B=dir(c.alt),ex=D.x-q.x,ey=D.y-q.y;
      q.alt=ex*A[0]+ey*A[1]>ex*B[0]+ey*B[1]||hyp(c.to[0]-q.x,c.to[1]-q.y)<6;to=q.alt?c.alt:c.to;const F=q.alt?A:B;fake=[q.x+F[0]*3.6,q.y+F[1]*3.6]}
    q.gx=to[0];q.gy=to[1];q.hasFake=!!fake;if(fake){const a=fake[0]-q.x,b=fake[1]-q.y,l=hyp(a,b)||1;q.jx=a/l;q.jy=b/l}
  }
  offense(){
    const T=this.o[this.T];
    if(this.play.hex)hexMoves(this);else if(this.disc||!flowMoves(this)){if(this.pairs.length)pairMoves(this);else if(this.play.stack)stackMoves(this)}
    if(!this.disc)giveUp(this);
    const wait=[];
    this.o.forEach((q,i)=>{if(this.disc||q.st!=='hold'||q.done||i===this.T)return;if(this.ready(this.play.o[i].cut)){if(q.want<0)q.want=this.t;wait.push(i)}});
    /* first to the space wins; if two go together, the deeper cutter waits */
    wait.sort((a,b)=>this.o[a].want-this.o[b].want||this.o[a].y-this.o[b].y);
    for(const i of wait){const q=this.o[i];this.pick(i);
      if(this.o.some((p,j)=>j!==i&&busy(p)&&!this.leaving(p)&&hyp(p.gx-q.gx,p.gy-q.gy)<TUNE.space))continue;
      q.st=q.hasFake?'fake':'go';q.t0=this.t;q.ext=-1;q.fx=null;q.sx=q.x;q.sy=q.y;this.say(q.hasFake?'fake':'break',i)}
    this.o.forEach((q,i)=>{
      if(i===this.T){if(this.disc&&this.t-this.disc.t0>TUNE.followThrough)this.run(q,q.hx,q.hy,TUNE.top,true);else q.vx=q.vy=0;return} // once it's away, the thrower goes too
      if(this.disc&&this.disc.to===i){const D=this.disc; // running with the disc: stay in stride. Coming at it: attack it early.
        const away=q.vx*(D.ex-D.sx)+q.vy*(D.ey-D.sy)>2.5*D.len&&hyp(D.ex-q.x,D.ey-q.y)>1.2&&this.inTime(q,[D.ex,D.ey],TUNE.reachO,D.t0+D.T-this.t);
        const p=away?[D.ex,D.ey]:this.meet(q,TUNE.reachO)||[D.ex,D.ey];move(q,...around(this,q,p[0],p[1]),TUNE.top,true);return}
      if(q.st==='fake'){if(q.fx===null){q.fx=q.x;q.fy=q.y}this.run(q,q.fx+q.jx*3,q.fy+q.jy*3,TUNE.top);if((q.x-q.fx)*q.jx+(q.y-q.fy)*q.jy>TUNE.jab*.6||this.t-q.t0>TUNE.fakeMax){q.st='go';q.sx=q.x;q.sy=q.y;this.say('break',i)}}
      else if(q.st==='go'){
        if(q.sx===undefined||q.ext===undefined){q.sx=q.x;q.sy=q.y}
        const to=bendTo(this,q),d=hyp(to[0]-q.x,to[1]-q.y);
        if(q.ext<0||q.ext===undefined){this.run(q,to[0],to[1],TUNE.top);if(d<1){q.ext=this.t;const s=hyp(q.vx,q.vy)||1;q.ex=q.vx/s;q.ey=q.vy/s}}
        else{this.run(q,q.x+q.ex*5,q.y+q.ey*5,TUNE.top);
          if(this.t-q.ext>runOn(this,q)||q.x<1.5||q.x>FIELD.w-1.5){q.st='clear';q.t0=this.t;q.done=true;this.say('clear',i);this.rotate(i)}}}
      else if(q.st==='clear'){this.run(q,q.hx,q.hy,TUNE.top*.85,true);if(hyp(q.x-q.hx,q.y-q.hy)<.6)q.st='hold'}
      else this.run(q,q.hx,q.hy,hyp(q.x-q.hx,q.y-q.hy)>2?TUNE.top:TUNE.jog,true); // getting into shape is urgent: run until they're nearly there
    });
    /* personal space between teammates, and room around the thrower */
    const N=this.o.length;for(let a=0;a<N;a++)for(let b=a+1;b<N;b++){const p=this.o[a],q=this.o[b];if(a===this.T||b===this.T)continue;
      const dx=q.x-p.x,dy=q.y-p.y,d=hyp(dx,dy);if(d<1.3&&d>.001){const k=(1.3-d)*.06/d;p.x-=dx*k;p.y-=dy*k;q.x+=dx*k;q.y+=dy*k}}
    if(!this.disc)for(const[i,q]of this.o.entries()){if(q===T)continue;const dx=q.x-T.x,dy=q.y-T.y,d=hyp(dx,dy),h=q.role==='D'?TUNE.dumpHalo:this.play.hex||i===this.asked?TUNE.halo:TUNE.cutterHalo;if(d<h&&d>.01){const k=Math.min(h-d,.15);q.x+=dx/d*k;q.y+=dy/d*k}}
  }
  run(q,x,y,s,stop){move(q,...around(this,q,clamp(x,1,FIELD.w-1),clamp(y,1,FIELD.len-1)),s,stop)}
  /* back to the formation after a cut */
  rotate(i){if(this.disc)return;if(this.play.hex)hexRefill(this);else rotateStack(this,i)}
  defense(){
    const N=this.o.length;
    this.d.forEach((D,i)=>{
      if(this.disc&&i!==this.T&&this.t-this.disc.t0>TUNE.discReact){
        const p=this.meet(D,TUNE.reachD)||(this.disc.to===i&&[this.disc.ex,this.disc.ey]);if(p){footwork(D,around(this,D,p[0],p[1]),{x:this.disc.x,y:this.disc.y,vx:0,vy:0});return}}
      /* they see the cutter a beat late and assume he keeps going: that is the bite */
      const ago=Math.min(D.react,this.frames.length-1),f=this.frames[this.frames.length-1-ago],lag=ago*TUNE.dt,k=i*4;
      let vx=f[k+2],vy=f[k+3];const v=hyp(vx,vy);
      if(v>TUNE.commit&&!D.sold)D.sold={t:this.t,x:vx/v,y:vy/v};else if(v<TUNE.commit*.5&&D.sold&&this.t-D.sold.t>TUNE.bite)D.sold=null; // a hard move sells him, until the cutter settles
      if(i!==this.T&&D.sold&&this.t-D.sold.t<TUNE.bite){const s=Math.max(v,TUNE.jog);vx=D.sold.x*s;vy=D.sold.y*s}
      const g=fooled(this,D)||this.guard(i,D,f[k]+vx*(lag+.08),f[k+1]+vy*(lag+.08),vx,vy);
      const to=around(this,D,g[0],g[1]);if(i===this.T)move(D,to[0],to[1],TUNE.top,true);else footwork(D,to,{x:f[k],y:f[k+1],vx,vy})});
  }
  /* ---- the disc ---- */
  path(u){const D=this.disc;if(D.pts){const f=clamp(u*D.T/TUNE.dt,0,D.pts.length-1.001),i=f|0,a=D.pts[i],b=D.pts[i+1],m=f-i,y=a[0]+(b[0]-a[0])*m,x=a[1]+(b[1]-a[1])*m;return[D.sx+D.ux*y+D.uy*x,D.sy+D.uy*y-D.ux*x,a[2]+(b[2]-a[2])*m]}
    const v=Math.min(u,1),b=D.bend*Math.sin(Math.PI*v),L=D.len||1,nx=-(D.ey-D.sy)/L,ny=(D.ex-D.sx)/L;
    let x=D.sx+(D.ex-D.sx)*v+nx*b,y=D.sy+(D.ey-D.sy)*v+ny*b,eh=D.eh??1.25,h=D.sh+(eh-D.sh)*v+D.peak*4*v*(1-v);
    if(u>1){const s=(u-1)*D.T,k=Math.PI*D.bend/L,m=hyp(1,k);x+=((D.ex-D.sx)/L-nx*k)/m*6*s;y+=((D.ey-D.sy)/L-ny*k)/m*6*s;h=Math.max(.03,eh-1.9*s)}return[x,y,h]}
  /* first point on the disc's path this player can get to (rechecked every 6 frames) */
  meet(p,reach){if(p.mi===undefined||this.i-p.mi>=6){p.mi=this.i;p.mp=this.meetNow(p,reach)}return p.mp}
  meetNow(p,reach){const D=this.disc,e=this.t-D.t0;if(hyp(D.ex-p.x,D.ey-p.y)>D.len+12)return null;for(let s=Math.max(e,.05);s<=D.T+.3;s+=.08){const q=this.path(s/D.T);if(q[2]>TUNE.jump+p.who.high)continue;
      if(this.inTime(p,q,reach,s-e))return q}return null}
  /* can this player get a hand to that spot within that many seconds, from the way they're moving now? */
  inTime(p,to,reach,time){const dx=to[0]-p.x,dy=to[1]-p.y,d=hyp(dx,dy),along=d>.01?(p.vx*dx+p.vy*dy)/d:0,top=TUNE.top*p.who.fast;
    return Math.max(0,d-reach*.7)/top+(top-clamp(along,-top,top))/(TUNE.accel*p.who.quick)*.42*Math.min(1,d/3)<=time+.02}
  aim(th){const T=this.o[this.T];let ex,ey,to=th.i;
    if(th.i!=null){const q=this.o[th.i];ex=q.x;ey=q.y;for(let k=0;k<6;k++){const s=hyp(ex-T.x,ey-T.y)/TUNE.discSpeed;ex=q.x+q.vx*s;ey=q.y+q.vy*s}}
    else{ex=th.x;ey=th.y;let best=1e9;this.o.forEach((q,i)=>{if(i===this.T)return;const s=hyp(ex-q.x-q.vx*.5,ey-q.y-q.vy*.5);if(s<best){best=s;to=i}})}
    const l=hyp(ex-T.x,ey-T.y);if(l>TUNE.maxThrow){ex=T.x+(ex-T.x)/l*TUNE.maxThrow;ey=T.y+(ey-T.y)/l*TUNE.maxThrow}
    return{ex,ey,to}}
  /* your arm motion as a flight. sw = {dx,dy: direction, h: speed, el: upward angle, tilt: right edge down, grip, over: 'hammer' or 'scoober' if it's upside down}
     pts = the disc each frame, in yards: [along your swing, to its right, height, then which way its top faces: right, along, up] */
  flight(sw,rh){const S=Math.min(34,4+2*sw.h*TUNE.swingGain+(sw.grip==='fore'&&!sw.fit?TUNE.snapFore:TUNE.snap)*Math.max(0,sw.h-6)**2),e=clamp(Math.sign(sw.el)*Math.max(0,Math.abs(sw.el)-.07),-.6,.6),
      up=(TUNE.launch+Math.max(0,S-17)*.32)/57.3,pts=sw.over?ultraStar(S*.9144,sw.el,0,sw.tilt,1,rh*.9144):ultraStar(S*.9144*(1-.35*Math.max(0,e)),e+up,TUNE.noseUp/57.3,clamp(sw.tilt,-1.3,1.3),sw.grip==='back'?-1:1,rh*.9144);
    const z=clamp(rh-.25,.1,1.25);let k=pts.findIndex((p,i)=>i&&p[2]<=z&&p[2]<pts[i-1][2]);if(k<0)k=pts.length-1; // where it comes down to a catchable height: that's the throw's distance
    const[y,x]=pts[k],L=hyp(x,y)||.1;return{S,L,T:Math.max(.2,k*TUNE.dt),pts,side:x,dx:(sw.dx*y+sw.dy*x)/L,dy:(sw.dy*y-sw.dx*x)/L}}
  /* who goes for it: whoever can get to it and would have it pass closest if they kept running. Where it would land doesn't matter:
     a hard throw just behind a cutter is still theirs. Someone who isn't cutting leaves it to a cutter who is about as close. */
  chaser(){const D=this.disc,spots=[];for(let s=.05;s<=D.T+.3;s+=.08){const q=this.path(s/D.T);spots.push([q[0],q[1],s,q[2]])}
    const near=q=>Math.min(99,...spots.filter(p=>p[3]<=TUNE.jump+q.who.high).map(([x,y,s])=>{const on=Math.min(s,TUNE.carry);return hyp(x-q.x-q.vx*on,y-q.y-q.vy*on)}))+(q.st==='go'||q.st==='fake'?0:TUNE.leaveIt);let to=null,b=1e9;
    this.o.forEach((q,i)=>{if(i===this.T)return;const c=near(q)+(this.meetNow(q,TUNE.reachO)?0:100);if(c<b){b=c;to=i}});return to}
  throwIt(th){
    const T=this.o[this.T],M=this.d[this.T],rh=th.rh??1.1,arm=th.arm??1.1,sw=th.sw,fl=sw&&this.flight(sw,rh),a=sw?{ex:T.x+th.rx+fl.dx*fl.L,ey:T.y+th.ry+fl.dy*fl.L,to:null}:this.aim(th);let best=null;if(th.mx)M.x+=th.mx;if(th.my)M.y+=th.my;
    const from=th.rx!=null?[[th.rx,th.ry]]:[[TUNE.pivot,.1],[-TUNE.pivot,.1]];
    for(const[rx,ry]of from){const sx=T.x+rx,sy=T.y+ry,dx=a.ex-sx,dy=a.ey-sy,L=hyp(dx,dy)||1,mx=M.x-sx,my=M.y-sy,ux=sw?sw.dx:dx/L,uy=sw?sw.dy:dy/L,s=mx*ux+my*uy;
      let c=s<.2||s>3?9:Math.abs(mx*uy-my*ux); // how far the lane passes from the marker, if he's in front of it
      if(sw&&c<9){const q=fl.pts.find(p=>p[0]>=s)||fl.pts[fl.pts.length-1],P=markPose(arm*.9144),side=Math.abs(mx*uy-my*ux-q[1]),h=q[2]; // the disc as it really goes by him
        const hands=Math.abs(h-(P.sh+P.up)/.9144)<TUNE.armBand&&side<P.out/.9144,body=side<TUNE.markBody&&h<(P.sh+.35)/.9144;c=hands||body?0:9}
      if(!best||c>best.c+.001)best={sx,sy,L,c,side:rx>=0?1:-1,dx:dx/L,dy:dy/L}}
    const around=best.dy>0&&best.dx*this.open<-.3,sp=around?TUNE.aroundSpeed:TUNE.discSpeed;
    this.disc={sx:best.sx,sy:best.sy,ex:a.ex,ey:a.ey,to:a.to,len:best.L,T:Math.max(.25,best.L/sp),t0:this.t,
      peak:.12+Math.max(0,best.L-8)*.055+Math.max(0,best.L-20)*.13,sh:rh,bend:best.L*(around?.1:.05)*-best.side,x:best.sx,y:best.sy,h:rh,around,blocked:best.c<TUNE.markSpan};
    if(sw){const D=this.disc;Object.assign(D,{T:fl.T,pts:fl.pts,ux:sw.dx,uy:sw.dy,side:fl.side,grip:sw.grip,over:sw.over,mph:Math.round(fl.S*2.045)});D.to=this.chaser()}
    this.thrown=this.t;this.say('throw',this.disc.to);moveOn(this);
  }
  end(kind,i){let gap=9;if(this.disc)this.d.forEach((q,j)=>{if(j!==this.T)gap=Math.min(gap,hyp(q.x-this.disc.x,q.y-this.disc.y))});
    this.result={kind,gap,t:this.t,i,n:this.o[i]?.n,x:this.disc?.x,y:this.disc?.y,gain:this.disc?Math.round(this.disc.y-this.o[this.T].y):0,goal:this.disc?this.disc.y>FIELD.g1:false,to:this.disc?.to};this.say('end',i)}
  step(){
    if(this.result)return false;
    this.t+=TUNE.dt;this.i++;
    for(const l of this.looks)if(l.at===this.i)l.went=l.pump!=null?pumpFake(this,l.i,l.pump):(this.play.hex?hexLook:lookAt)(this,l.i);
    this.offense();this.defense();keepApart(this);
    if(this.stall0===null){const M=this.d[this.T],T=this.o[this.T];if(hyp(M.x-T.x,M.y-T.y)<3.3)this.stall0=this.t} // the count starts once the marker is within ten feet
    if(this.stall0!==null)this.count=this.t-this.stall0;
    const D=this.disc;
    if(D){const e=this.t-D.t0,p=this.path(e/D.T);D.x=p[0];D.y=p[1];D.h=p[2];
      if(D.blocked&&e>.09){const M=this.d[this.T];D.x=M.x;D.y=M.y;this.record();this.end('block',this.T);return false}
      if(e>.12){const over=q=>D.h>=TUNE.jump+q.who.high; // too high for them
        let who=null,bd=9;
        const early=this.t-D.t0<D.T*.8; // teammates on their way through leave it for whoever it's going to, unless it's coming down by them
        this.o.forEach((q,i)=>{if(i===this.T||over(q)||early&&i!==D.to)return;const d=hyp(q.x-D.x,q.y-D.y);if(d<TUNE.reachO&&d<bd){bd=d;who=['catch',i]}});
        this.d.forEach((q,i)=>{if(i===this.T||over(q))return;const d=hyp(q.x-D.x,q.y-D.y),chase=(q.vx*(D.ex-D.sx)+q.vy*(D.ey-D.sy))/D.len>3; // running with his back to the disc
          if(d<(chase?.45:TUNE.reachD)&&(!chase||D.h<2.1+q.who.high)&&d<bd-.02){bd=d;who=['dblock',i]}});
        if(who){this.record();const out=who[0]==='catch'&&(D.x<0||D.x>FIELD.w||D.y>FIELD.len);this.end(out?'out':who[0],who[1]);return false}}
      if(D.h<=.05){this.record();this.end('drop',D.to);return false}
    }else if(this.count>=TUNE.stall){this.record();this.end('stall',this.T);return false}
    this.record();return true}
  finish(){while(this.step());return this}
}

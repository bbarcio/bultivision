/* The marker shadows you. */
import {clamp, hyp} from '../rules/math.js';
import {TUNE} from '../rules/settings.js';
import {F, throwerIndex} from './state.js';

/* The marker shadows your body and the disc a beat late, hands at the disc's height, so you can
   move him and throw where he isn't. He always gives way: he keeps a disc's width off and never pins you.
   b = your body, d = the disc, both [right, upfield] in yards from the pivot; dh = disc height. */
export function marker(dt,b,d,dh){
  F.pivAt.push([F.t,(b[0]+d[0])/2,(b[1]+Math.min(d[1],.6))/2,dh]);while(F.pivAt.length>1&&F.pivAt[1][0]<=F.t-TUNE.markReact)F.pivAt.shift();
  const q=F.pivAt[0],m=F.mp,gx=clamp(q[1]*TUNE.markFollow,-1.3,1.3),gy=clamp(q[2]*TUNE.markFollow,-.9,.9),dx=gx-m[0],dy=gy-m[1],l=hyp(dx,dy),st=TUNE.markSpeed*dt;
  if(l>1e-4){const k=Math.min(1,st/l);m[0]+=dx*k;m[1]+=dy*k}m[2]+=clamp(clamp(q[3],.35,2.25)-m[2],-dt*2.4,dt*2.4);
  const fr=F.sc.rep.frames,f=fr[Math.min(fr.length-1,Math.round(F.t/TUNE.dt))],N=F.play.o.length,t=throwerIndex(),k=(N+t)*4,X=f[k]-f[t*4],Y=f[k+1]-f[t*4+1];
  for(const[p,min]of[[d,.5],[b,TUNE.discSpace]]){let x=X+m[0]-p[0],y=Y+m[1]-p[1],r=hyp(x,y);if(r<min){if(r<.01){x=0;y=r=1}m[0]=p[0]+x/r*min-X;m[1]=p[1]+y/r*min-Y}}
  F.mk[Math.round(F.t/TUNE.dt)]=m.slice()}

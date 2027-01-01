/* What happens after a throw is decided. Only for show: none of it changes the result. */
import {saved} from '../library.js';
import {hyp} from '../rules/math.js';
import {TUNE} from '../rules/settings.js';

/* Gratuitous layouts: now and then someone dives who had it easily, or never had a chance. Only for show, the result is already decided. */
export function layout(r){const R=r.result,D=r.disc,N=r.o.length;if(!saved.layouts||!D||D.T<.7||!['catch','dblock','drop'].includes(R.kind)||Math.random()>TUNE.layouts)return null;
  const who=[],far=q=>hyp(q.x-D.x,q.y-D.y),no=q=>far(q)>1.6&&far(q)<7;if(R.kind==='catch'&&R.gap>=TUNE.clean&&D.h<1.6)who.push(R.i);
  const d=r.d.map((q,j)=>[j,q]).filter(([j,q])=>j!==r.T&&no(q)).sort((a,b)=>far(a[1])-far(b[1]))[0];if(d)who.push(N+d[0]);
  if(R.kind!=='catch'&&D.to!=null&&no(r.o[D.to]))who.push(D.to);
  return who.length?{j:who[Math.random()*who.length|0],t:r.t-.45,g:0}:null}
/* let the play finish after the throw is decided. A defender comes down with it or knocks it away, a marker's block drops, a miss skids on the grass, and everyone slows down.
   hit, hi = the time and frame it was decided; ground = when a knocked-down disc lands */
export function aftermath(r){const R=r.result,D=r.disc,k=R.kind;r.hit=r.t;r.hi=r.frames.length-1;if(!['dblock','block','drop'].includes(k))return;
  const N=r.o.length,K=N*8,j=(N+R.i)*4,dt=TUNE.dt,S=D.len/D.T,ux=(D.ex-D.sx)/(D.len||1),uy=(D.ey-D.sy)/(D.len||1);let f=r.frames[r.hi];if(k==='block'){const p=r.path(.1/D.T);f[K]=p[0];f[K+1]=p[1];f[K+2]=p[2]}
  R.pick=k==='dblock'&&Math.random()<.5;const on=k==='block'?-1.5:S*(k==='drop'?.12:.22),side=k==='drop'?0:(Math.random()-.5)*5;let vx=ux*on-uy*side,vy=uy*on+ux*side,pop=1.2+.05*S,vh=k==='drop'?pop:.3+Math.random()*1.2,hits=0,t=0,end=R.pick?.8:3;if(k==='drop'){r.ground=0;hits=1}
  while((t+=dt)<end){const g=f.slice();for(let i=0;i<N*2;i++){if(i%N===r.T)continue;const q=i*4;g[q+2]*=.955;g[q+3]*=.955;g[q]+=g[q+2]*dt;g[q+1]+=g[q+3]*dt}
    if(R.pick){g[K]+=g[j]-f[j];g[K+1]+=g[j+1]-f[j+1]}
    else{g[K]+=vx*dt;g[K+1]+=vy*dt;if(hits<3){vh-=10.7*dt;g[K+2]=Math.max(.04,g[K+2]+vh*dt); // it pops up off the grass twice, lower each time, then lies there
        if(g[K+2]<=.04&&vh<0){r.ground??=t;vh=hits++?pop*.4:pop*.7;vx*=.6;vy*=.6;if(hits>2)end=t+.35}}else{vx*=.85;vy*=.85}}
    r.frames.push(g);f=g;r.t+=dt}}

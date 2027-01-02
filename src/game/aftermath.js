/* What happens after a throw is decided. Only for show: none of it changes the result. */
import {saved} from '../library.js';
import {keepFrameApart, roomToDive} from '../rules/bodies.js';
import {hyp} from '../rules/math.js';
import {TUNE} from '../rules/settings.js';

/* Who dives, if anyone. A defender who gets a hand to it at a run often goes flat out for the D. Now and then there's a gratuitous one too: someone who had it easily, or never had a chance.
   Nobody dives where another player is standing. Only for show, the result is already decided. */
export function layout(r) {
  const R = r.result, D = r.disc, N = r.o.length, all = [...r.o, ...r.d]; if (!saved.layouts || !D || D.T < .7 || !['catch', 'dblock', 'drop'].includes(R.kind)) return null;
  const far = q => hyp(q.x - D.x, q.y - D.y), pace = q => hyp(q.vx, q.vy), ran = j => Math.max(...r.frames.slice(-40).map(f => hyp(f[j * 4 + 2], f[j * 4 + 3]))), missed = q => far(q) > 1.6 && far(q) < 7, go = j => ({j, t: r.t - .45, g: 0});
  /* to the disc, the way they're running: stretched out behind it. Everyone else goes flat from where they are, toward it */
  const clear = j => { const q = all[j], v = pace(q), l = far(q) || 1, reaches = j === (R.kind === 'dblock' ? N : 0) + R.i, [ux, uy] = reaches && v > 2 ? [q.vx / v, q.vy / v] : [(D.x - q.x) / l, (D.y - q.y) / l], [x, y] = reaches ? [D.x - ux * 2.2, D.y - uy * 2.2] : [q.x, q.y]; return roomToDive(r, j, x, y, x + ux * 1.8, y + uy * 1.8) };
  if (R.kind === 'dblock' && D.h < 1.8 && ran(N + R.i) > 3.5 && Math.random() < TUNE.diveD && clear(N + R.i)) return go(N + R.i);
  if (Math.random() > TUNE.layouts) return null;
  const who = [], near = r.d.map((_, j) => j).filter(j => j !== r.T && missed(r.d[j])).sort((a, b) => far(r.d[a]) - far(r.d[b]))[0];
  if (R.kind === 'catch' && R.gap >= TUNE.clean && D.h < 1.6) who.push(R.i);
  if (near != null) who.push(N + near);
  if (R.kind !== 'catch' && D.to != null && missed(r.o[D.to])) who.push(D.to);
  const can = who.filter(clear); return can.length ? go(can[Math.random() * can.length | 0]) : null;
}
/* let the play finish after the throw is decided. A defender comes down with it or knocks it away, a marker's block drops, a miss skids on the grass, and everyone slows down.
   hit, hi = the time and frame it was decided; ground = when a knocked-down disc lands */
export function aftermath(r){const R=r.result,D=r.disc,k=R.kind;r.hit=r.t;r.hi=r.frames.length-1;if(!['dblock','block','drop'].includes(k))return;
  const N=r.o.length,K=N*8,j=(N+R.i)*4,dt=TUNE.dt,S=D.len/D.T,ux=(D.ex-D.sx)/(D.len||1),uy=(D.ey-D.sy)/(D.len||1);let f=r.frames[r.hi];if(k==='block'){const p=r.path(.1/D.T);f[K]=p[0];f[K+1]=p[1];f[K+2]=p[2]}
  R.pick=k==='dblock'&&Math.random()<.5;const on=k==='block'?-1.5:S*(k==='drop'?.12:.22),side=k==='drop'?0:(Math.random()-.5)*5;let vx=ux*on-uy*side,vy=uy*on+ux*side,pop=1.2+.05*S,vh=k==='drop'?pop:.3+Math.random()*1.2,hits=0,t=0,end=R.pick?.8:3;if(k==='drop'){r.ground=0;hits=1}
  while((t+=dt)<end){const g=f.slice();for(let i=0;i<N*2;i++){if(i%N===r.T)continue;const q=i*4;g[q+2]*=.955;g[q+3]*=.955;g[q]+=g[q+2]*dt;g[q+1]+=g[q+3]*dt}
    keepFrameApart(g,N,r.T);
    if(R.pick){g[K]+=g[j]-f[j];g[K+1]+=g[j+1]-f[j+1]}
    else{g[K]+=vx*dt;g[K+1]+=vy*dt;if(hits<3){vh-=10.7*dt;g[K+2]=Math.max(.04,g[K+2]+vh*dt); // it pops up off the grass twice, lower each time, then lies there
        if(g[K+2]<=.04&&vh<0){r.ground??=t;vh=hits++?pop*.4:pop*.7;vx*=.6;vy*=.6;if(hits>2)end=t+.35}}else{vx*=.85;vy*=.85}}
    r.frames.push(g);f=g;r.t+=dt}}

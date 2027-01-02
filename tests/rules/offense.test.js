/* What good offense looks like, in every formation. */
const test=require('node:test'),assert=require('node:assert'),E=require('./load-engine')(),{PRESETS,FIELD,TUNE}=E,far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const HEX=PRESETS.find(p=>p.hex);
test('hex: cuts come to you or across, hardly ever away',()=>{let n=0,away=0;
  for(let s=1;s<=20;s++){const r=new E.Rep(HEX,s*13),seen=new Set;while(r.step())r.o.forEach((q,i)=>{if(q.st!=='go'||seen.has(i+':'+q.t0))return;seen.add(i+':'+q.t0);const T=r.o[r.T];n++;if(far({x:q.gx,y:q.gy},T)-far({x:q.sx,y:q.sy},T)>2)away++})}
  assert.ok(n>60,`${n} cuts`);assert.ok(away/n<.15,`${away} of ${n} went away`)});
test('hex: most of them are near a spot in the shape after a throw',()=>{let sum=0,n=0;
  for(let s=1;s<=10;s++){const r=E.runThrow(HEX,s*7,1.6,{i:1+s%6});if(r.result.kind!=='catch'||r.result.goal)continue;const c=E.carryOn(HEX,HEX,r),z=new E.Rep(c.play,s,c.init);while(z.t<2&&z.step());
    sum+=z.spots.filter(([x,y])=>z.o.some((q,i)=>i!==z.T&&far(q,{x,y})<3)).length;n++}
  assert.ok(n>=4,`${n} catches`);assert.ok(sum/n>=3,`${(sum/n).toFixed(1)} of 6 spots filled two seconds later`)});
test('a dump you look at stays close',()=>{let n=0,sum=0;
  for(const P of PRESETS.filter(p=>!p.hex))P.o.forEach((q,i)=>{if(q.role!=='D')return;for(const s of[13,26,39,52]){const S=E.scout(P,s);if(!E.look(S,i,90))continue;const f=S.rep.frames[Math.min(S.rep.frames.length-1,190)],T=P.o.findIndex(p=>p.role==='T');n++;sum+=Math.hypot(f[i*4]-f[T*4],f[i*4+1]-f[T*4+1])}});
  assert.ok(n>=6,`${n} looks`);assert.ok(sum/n<11,`${(sum/n).toFixed(1)} yards away`)});
test('two cutters never pick the same space',()=>{for(const P of PRESETS)for(const s of[13,26,39]){const r=new E.Rep(P,s);while(r.step()){const i=r.o.findIndex((q,k)=>k!==r.T&&!E.busy(q));if(i<0||r.i%30)continue;
  const b=E.bestSpace(r,i,E.ringOf(r.o[i],12,[5,8]));if(b)r.o.forEach((p,j)=>{if(j!==i&&E.busy(p))assert.ok(far({x:p.gx,y:p.gy},b)>=TUNE.space)})}}});

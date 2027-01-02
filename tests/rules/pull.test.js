/* The pull: a long throw that comes down to you, with both teams running into place. */
const test=require('node:test'),assert=require('node:assert'),E=require('./load-engine')(),{PRESETS,Rep,FIELD,TUNE,pull,carryOn}=E;
const all=PRESETS.flatMap(P=>Array.from({length:12},(_,s)=>[P,pull(P,s*31+1),s])),me=p=>p.play.o.findIndex(q=>q.role==='T');
test('it goes from one end to the other, hangs, and comes down right at you',()=>{for(const[P,p]of all){const K=P.o.length*8,T=p.play.o[me(p)],a=p.frames[0],z=p.frames.at(-1);
  assert.ok(Math.abs(a[K+1]-FIELD.g1)<1,'thrown from their line');assert.ok(Math.hypot(z[K]-T.x,z[K+1]-T.y)<1&&z[K+2]>.9&&z[K+2]<1.5,'into your hands');
  assert.ok(p.disc.T>5&&p.disc.T<9,`in the air ${p.disc.T.toFixed(1)}s`);assert.ok(p.mph>50&&p.mph<85,`${p.mph} mph`);assert.ok(T.x>=6&&T.x<=34&&T.y>=FIELD.g0-10&&T.y<=FIELD.g0+10,'near the goal line')}});
test('nobody leaves their line before it is thrown, and nobody jumps',()=>{for(const[P,p]of all){const N=P.o.length,go=Math.round(TUNE.pullWait/TUNE.dt);
  p.frames.forEach((f,n)=>{for(let k=0;k<N*2;k++){if(n<=go)assert.ok(k<N?f[k*4+1]===FIELD.g0:f[k*4+1]>FIELD.g1+.3);if(n&&k!==me(p))assert.ok(Math.hypot(f[k*4]-p.frames[n-1][k*4],f[k*4+1]-p.frames[n-1][k*4+1])<.16)}})}});
test('play goes on from exactly where everyone ran to, and can be won',()=>{let caught=0,n=0;for(const[P,p,s]of all){const r=new Rep(p.play,s,p.init),z=p.frames.at(-1),N=P.o.length;for(let k=0;k<N*8;k++)assert.ok(Math.abs(r.frames[0][k]-z[k])<1e-4);
  p.init.o.forEach((q,i)=>{if(i!==me(p))assert.ok(Math.hypot(q.x-p.play.o[i].x,q.y-p.play.o[i].y)<4,'at their spot, or nearly')});
  const S=E.scout(p.play,s,p.init);E.scoutSome(S,1e9);n++;caught+=S.open.some(o=>o.some(Boolean));assert.ok(S.rep.stall0>1,'the count waits for the marker to get to you')}assert.ok(caught/n>.95)});
test('the same luck gives the same pull',()=>assert.deepEqual(pull(PRESETS[0],9),pull(PRESETS[0],9)));
test('a defender who was fooled before the catch is not still fooled after it',()=>{let n=0;for(const P of PRESETS)for(let s=1;s<=8;s++){const r=new Rep(P,s*13);while(r.t<2)r.step();r.d.forEach(D=>{D.pump={t:r.t,x:0,y:0};D.sold={t:r.t,x:1,y:0}});r.throwIt({i:1});r.finish();if(r.result.kind!=='catch'||r.result.goal)continue;n++;for(const D of carryOn(P,P,r).init.d)for(const k of['pump','sold','mi','mp'])assert.ok(!(k in D),k)}assert.ok(n>5)});
test('it lands all over: in the end zone and in front of it, left and right',()=>{const at=Array.from({length:60},(_,s)=>{const p=pull(PRESETS[0],s*17+3);return p.play.o[me(p)]});
  assert.ok(Math.min(...at.map(q=>q.y))<12&&Math.max(...at.map(q=>q.y))>28);assert.ok(Math.min(...at.map(q=>q.x))<9&&Math.max(...at.map(q=>q.x))>31);const deep=at.filter(q=>q.y<FIELD.g0).length;assert.ok(deep>18&&deep<42,`${deep} of 60 in the end zone`)});

/* Look at your dump and they cut to open space. */
const test=require('node:test'),assert=require('node:assert'),E=require('./load-engine')(),{PRESETS,Rep,FIELD,TUNE}=E;
const DUMPS=PRESETS.filter(P=>!P.hex).flatMap(P=>P.o.map((q,i)=>[P,i]).filter(([P,i])=>P.o[i].role==='D')),same=(a,b)=>a.length===b.length&&a.every((v,k)=>v===b[k]);
test('a look sends the dump to space level with you or behind, and it usually gets them open',()=>{let n=0,open=0;
  for(const[P,i]of DUMPS)for(const seed of[13,26,39,52])for(const t of[1,3]){const s=E.scout(P,seed),T=P.o.find(q=>q.role==='T'),at=Math.round(t*60);assert.ok(E.look(s,i,at));
    const a=s.snaps.find(w=>w.i>at).o[i];assert.equal(a.st,'go');assert.ok(a.gy<T.y+3&&a.gx>1&&a.gx<FIELD.w-1,`to ${a.gx}, ${a.gy}`);
    const c=s.snaps.find(w=>w.i>=at+50).clone();c.throwIt({i});c.finish();n++;if(c.result.kind==='catch'&&c.result.i===i&&c.result.gap>=TUNE.clean)open++}
  assert.ok(open/n>.75,`open ${open} of ${n}`)});
test('nothing before the look changes, and a throw afterward matches what you saw',()=>{const[P,i]=DUMPS[0],s=E.scout(P,7),was=s.rep.frames;E.look(s,i,100);
  for(let k=0;k<100;k++)assert.ok(same(was[k],s.rep.frames[k]),`frame ${k}`);assert.ok(!same(was[160],s.rep.frames[160]));
  const r=E.runThrow(P,7,2.5,{i},undefined,s.looks);for(let k=0;k<150;k++)assert.ok(same(r.frames[k],s.rep.frames[k]),`frame ${k}`);
  const again=new Rep(P,7,undefined,s.looks).finish();assert.ok(same(again.frames.at(-1),s.rep.frames.at(-1)))});
test('looking at a cutter farther back in the stack, or at a dump who is already going, does nothing',()=>{const[P,i]=DUMPS[0],s=E.scout(P,7);
  assert.equal(E.look(s,P.o.findLastIndex(q=>q.role==='S'),60),false);const before=s.rep;assert.equal(s.rep,before);assert.ok(E.look(s,i,60));const r=s.rep;assert.equal(E.look(s,i,75),false);assert.equal(s.rep,r);assert.equal(s.looks.length,1)});
test('who was open is worked out again after the look, and kept from before it',()=>{const[P,i]=DUMPS[0],s=E.scout(P,7);E.scoutSome(s,1e9);const was=s.open.map(o=>o.slice(0,8));assert.ok(E.look(s,i,100));assert.equal(s.done,false);E.scoutSome(s,1e9);
  s.open.forEach((o,k)=>{assert.deepEqual(o.slice(0,8),was[k]);assert.equal(o.length,s.snaps.length)});assert.ok(s.open[i].some(Boolean))});
test('they can go again on a second look, once they are back',()=>{const[P,i]=DUMPS[0],s=E.scout(P,7);E.look(s,i,40);let n=0;for(let at=60;at<560;at+=30)if(E.look(s,i,at))n++;assert.ok(n>=1&&n<=4,`${n} more`)});

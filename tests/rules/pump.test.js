/* A pump fake turns the cutter another way, and fools the defenders who can see it. */
const test=require('node:test'),assert=require('node:assert'),E=require('./load-engine')(),{PRESETS,TUNE}=E;
const turned=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))*57.3;
/* every fake at somebody running hard: [what you saw, what happens now, who, when] */
function fakes(P,stance){const all=[];for(let s=1;s<=14;s++)for(const at of[80,140,200,260]){const S=E.scout({...P,stance},s*13),was=S.snaps.slice(),now=was[Math.floor(at/12)];if(!now||now.result)continue;
  const T=now.o[now.T],i=now.o.findIndex((q,k)=>k!==now.T&&q.st==='go'&&q.ext<0&&Math.hypot(q.vx,q.vy)>4);if(i<0)continue;const before=S.rep.frames.slice();
  if(E.look(S,i,at,{pump:Math.atan2(now.o[i].x-T.x,now.o[i].y-T.y)}))all.push({S,was,i,at,before,now})}return all}
for(const P of PRESETS)test(P.name+': fake at a cutter and they break another way, and it helps',()=>{let n=0,sharp=0,With=0,without=0;
  for(const stance of['under','deep','mixed'])for(const{S,was,i,at,before,now}of fakes(P,stance)){n++;
    for(let f=0;f<at;f++)assert.deepEqual([...S.rep.frames[f]],[...before[f]],'nothing before the fake changes');
    const q=now.o[i],a=S.rep.frames[at+50];if(a&&turned(Math.atan2(a[i*4+2],a[i*4+3]),Math.atan2(q.vx,q.vy))>50)sharp++;
    const open=list=>{const c=list.find(x=>x.i>=at+96);if(!c||c.result)return 0;const r=c.clone();r.throwIt({i});r.finish();return+(r.result.kind==='catch'&&r.result.i===i&&r.result.gap>=TUNE.clean)};With+=open(S.snaps);without+=open(was)}
  assert.ok(n>40,`only ${n} fakes`);assert.ok(sharp/n>.7,`${sharp} of ${n} really turned`);assert.ok(With>without,`open later: ${With} with a fake, ${without} without`)});
test('a defender who can see you bites, one with their back to you does not',()=>{let bit=0,blind=0;for(const P of PRESETS)for(const{S,at}of fakes(P,'mixed')){
    const r=S.snaps.find(x=>x.i>=at);r.d.forEach((D,j)=>{if(j===r.T)return;if(D.pump)bit++});}
  const r=new E.Rep(PRESETS[0],5);while(r.t<1.5)r.step();const i=r.o.findIndex((q,k)=>k!==r.T&&r.d[k]),T=r.o[r.T],D=r.d[i],to=Math.atan2(T.x-D.x,T.y-D.y),dir=Math.atan2(r.o[i].x-T.x,r.o[i].y-T.y);
  for(const[hips,falls]of[[to,true],[to+Math.PI,false]]){const c=r.clone();c.d[i].hips=hips;c.d[i].pump=null;c.looks=[{at:c.i+1,i,pump:dir}];c.step();assert.equal(!!c.d[i].pump,falls)}
  assert.ok(bit>20)});
test('a fake after the disc is gone does nothing',()=>{const r=new E.Rep(PRESETS[0],5);while(r.t<1.5)r.step();r.throwIt({i:1});const a=r.clone().finish(),c=r.clone();c.looks=[{at:c.i+1,i:2,pump:0}];c.finish();assert.deepEqual(c.result,a.result)});
test('fake at a dump, while they run or just after, and they go another way: still a dump, and a real turn',()=>{let n=0,open=0,just=0;
  for(const P0 of PRESETS.slice(0,2))for(const force of['flick','backhand'])for(const wait of[.4,1,1.7])for(const s of[13,26,39]){const r=new E.Rep({...P0,force},s);while(r.t<1)r.step();const i=r.o.findIndex(q=>q.role==='D');if(!E.lookAt(r,i))continue;const t=r.t;while(r.t<t+wait)r.step();
    const q=r.o[i],T=r.o[r.T],was=[q.gx,q.gy],ran=E.busy(q);if(!ran)just++;n++;assert.ok(E.pumpFake(r,i,Math.atan2(q.x-T.x,q.y-T.y)));assert.ok(E.busy(q),'goes again');assert.ok(Math.hypot(q.gx-was[0],q.gy-was[1])>3,`${P0.id} ${force} ${wait}s: a new spot`);assert.ok(q.gy<=T.y+3.01,'level or behind');
    let ok=false;for(let k=0;k<110&&!ok;k++){if(!r.step())break;if(k%10===9){const w=r.clone();w.throwIt({i});w.finish();ok=w.result.kind==='catch'&&w.result.i===i&&w.result.gap>=TUNE.clean}}open+=ok}
  assert.ok(n>30&&just>5,`${n} fakes, ${just} just after`);assert.ok(open/n>.7,`open ${open} of ${n}`)});

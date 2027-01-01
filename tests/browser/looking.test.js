/* Looking at the dump, on a screen and in the headset. */
const test=require('node:test'),{open,assert}=require('./harness');
const ready=()=>FV.F.mode==='live'&&FV.F.t>.2,plan=p=>p.evaluate(()=>({n:FV.F.sc.looks.length,who:FV.F.sc.looks[0]&&FV.F.play.o[FV.F.sc.looks[0].i].role}));
test('on a screen: looking upfield does nothing, the Dump button sends them',async t=>{const{page,wait,until}=await open(t,{seed:21});
  await until(ready);await wait(700);assert.equal((await plan(page)).n,0);await page.click('#dump');await until(()=>FV.F.sc.looks.length);assert.equal((await plan(page)).who,'D');
  await wait(900);await page.evaluate(()=>FV.throwAt({i:FV.F.sc.looks[0].i}));
  assert.ok(await page.evaluate(()=>{const F=FV.F,a=F.sc.rep.frames,b=F.run.frames,n=Math.round(F.run.thrown*60)-1;return b[n].every((v,k)=>v===a[n][k])}),'the throw starts from what you saw')});
test('in the headset: turning your head to the dump sends them',async t=>{const{page,wait,until}=await open(t,{vr:true,seed:21});
  await page.evaluate(()=>{FV.F.intro=false;FV.newRep()});await until(ready);await wait(500);assert.equal((await plan(page)).n,0);
  await page.evaluate(()=>{const F=FV.F,T=F.play.o.find(q=>q.role==='T'),d=F.play.o.find(q=>q.role==='D'),a=Math.atan2(d.x-T.x,d.y-T.y);__x.look=-a});
  await until(()=>FV.F.sc.looks.length);assert.equal((await plan(page)).who,'D')});

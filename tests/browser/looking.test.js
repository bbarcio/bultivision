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
test('in the headset: turn to the front of the vertical stack and they cut. Facing them all along takes longer.',async t=>{const{page,until}=await open(t,{vr:true,seed:21});
  const aim=away=>page.evaluate(away=>{clearInterval(window.__aim);window.__aim=setInterval(()=>{const F=FV.F;if(F.mode!=='live')return;const fr=F.sc.rep.frames,f=fr[Math.min(fr.length-1,Math.round(F.t*60))],T=F.play.o.findIndex(q=>q.role==='T');let k=-1;F.play.o.forEach((q,i)=>{if(q.role==='S'&&(k<0||q.y<F.play.o[k].y))k=i});
    __x.look=away&&F.t<.3?1.2:-Math.atan2(f[k*4]-f[T*4],f[k*4+1]-f[T*4+1])},10)},away);
  const sent=()=>page.evaluate(()=>{const F=FV.F,l=F.sc.looks.find(l=>F.play.o[l.i].role==='S');return{at:l.at/60,stack:F.play.o.filter(q=>q.role==='S').every(q=>q.y>=F.play.o[l.i].y)}}),start=()=>page.evaluate(()=>{FV.F.intro=false;FV.newRep()});
  await aim(true);await start();await until(()=>FV.F.sc?.looks.some(l=>FV.F.play.o[l.i].role==='S'));const quick=await sent();assert.ok(quick.stack,'the one in front');assert.ok(quick.at<1.3,`${quick.at}s after turning to them`);
  await aim(false);await start();await until(()=>FV.F.sc?.looks.some(l=>FV.F.play.o[l.i].role==='S'));const slow=await sent();assert.ok(slow.at>1.4,`${slow.at}s just facing them`);await page.evaluate(()=>clearInterval(window.__aim))});

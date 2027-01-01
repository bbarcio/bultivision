const test=require('node:test'),{open,assert}=require('./harness');
test('the replay plays, winds and stops',async t=>{
  const g=await open(t,{vr:true,size:[1200,520]}),{page,wait,press}=g,time=()=>page.evaluate(()=>FV.F.t),stick=v=>page.evaluate(v=>{__x.stick=v},v);
  const state=()=>page.evaluate(()=>({mode:FV.F.mode,paused:FV.F.paused,t:FV.F.t,end:(FV.F.run||FV.F.sc.rep).t,slow:FV.F.slow,menu:!!FV.F.intro}));
  await page.evaluate(()=>{FV.F.intro=false;FV.newRep()});await g.until(()=>FV.F.mode==='live'&&FV.F.t>3.4);
  await page.evaluate(()=>{FV.throwAt({i:3});const R=FV.F.run.result;if(R.kind==='catch'&&!R.goal)R.kind='drop'}); // so the point ends here
  await g.until(()=>FV.F.mode==='report');await wait(300);
  await press(4);let s=await state();assert.ok(s.mode==='replay'&&!s.paused,'the lower button starts it');
  let a=await time();await wait(400);let b=await time();assert.ok(b>a,'it plays forward');
  await stick(-1);await wait(700);const back=await time();assert.ok(back<b,'stick left winds back');
  await stick(0);await wait(150);a=await time();await wait(400);b=await time();assert.equal(a,b,'it stays where you let go');
  await stick(.5);await wait(500);await stick(0);await wait(100);const on=await time();assert.ok(on>b&&on-b<.9,'half stick winds forward slowly');
  await press(4);a=await time();await wait(300);assert.ok(await time()>a,'the lower button plays again');
  await stick(-1);await g.until(()=>FV.F.t===0);await wait(200);assert.equal(await time(),0,'it stops at the start');
  await stick(1);await g.until(()=>FV.F.t===FV.F.run.t);await wait(200);await stick(0);s=await state();assert.ok(s.t===s.end&&s.mode==='replay','it stops at the end and stays in the replay');
  await press(4);s=await state();assert.ok(s.t<s.end-1&&!s.paused,'play from the end starts over');
  await press(5);s=await state();assert.ok(s.mode==='report'&&!s.menu,'the upper button goes back to the results');
  await press(0);await wait(300);s=await state();assert.ok(['live','ready'].includes(s.mode)&&!s.paused&&s.slow===1,'the trigger starts the next rep at full speed');
});

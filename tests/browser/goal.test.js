const test=require('node:test'),{open,assert}=require('./harness');
for(const vr of[false,true])test('a goal: celebration, results, replay, next point '+(vr?'in the headset':'on a screen'),async t=>{
  const g=await open(t,{vr,size:[1000,640]}),{page,press}=g;let scored=false;
  for(let n=0;n<25&&!scored;n++){ // start the play near the end zone and throw until someone scores
    await page.evaluate(()=>{const F=FV.F;F.intro=false;if(!F.tpl.moved){F.tpl.moved=1;for(const q of F.tpl.o){q.y+=38;if(q.cut)for(const k of['to','alt','fake'])if(q.cut[k])q.cut[k][1]=Math.min(106,q.cut[k][1]+38)}}FV.newRep()});
    await g.until(()=>FV.F.mode==='live'&&FV.F.t>1.5);
    scored=await page.evaluate(()=>{for(let i=6;i>2;i--){FV.throwAt({i});const r=FV.F.run.result;if(r.goal&&r.kind==='catch')return true;FV.F.run=null;FV.F.mode='live'}return false})}
  assert.ok(scored,'someone scored');await g.until(()=>FV.F.mode==='party');await g.until(()=>FV.F.party.t>3);
  await g.until(()=>FV.F.mode==='report');const[title,tally]=await page.evaluate(()=>[FV.F.verdict.h,FV.F.tally]);assert.match(title,/^Goal! 1 throw, \d+ yards$/);assert.deepEqual(tally,[1,1]);await g.wait(200);
  if(vr)await press(4);else await page.click('#again');assert.deepEqual(await page.evaluate(()=>[FV.F.mode,FV.F.party]),['replay',null]);
  if(vr)await press(5);await g.until(()=>FV.F.mode==='report',null,25000);
  await page.evaluate(()=>FV.newRep());await g.until(()=>FV.F.mode==='live');assert.equal(await page.evaluate(()=>FV.F.party),null);
});

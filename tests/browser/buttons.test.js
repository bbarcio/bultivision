const test=require('node:test'),{open,assert}=require('./harness');
test('bumping A or B on the throwing hand does nothing, anywhere',async t=>{
  const g=await open(t,{vr:true}),{page,press}=g,A=4,B=5,state=()=>page.evaluate(()=>{const F=FV.F;return{mode:F.mode,menu:!!F.intro,practice:!!F.prac,calibrating:!!F.prac?.cal,paused:F.paused,stance:F.tpl.stance}});
  const nothing=async where=>{const before=await state();await press(A,'right');await press(B,'right');assert.deepEqual(await state(),before,where)};
  await nothing('on the menu');
  await page.evaluate(()=>{FV.F.intro=false;FV.newRep()});await g.until(()=>FV.F.mode==='live');await nothing('while playing');
  await press(4);assert.ok((await state()).paused,'X pauses');await nothing('while paused');await press(4);assert.ok(!(await state()).paused,'X goes on');
  await page.evaluate(()=>{FV.throwAt({i:3});const R=FV.F.run.result;if(R.kind==='catch'&&!R.goal)R.kind='drop'});await g.until(()=>FV.F.mode==='report');await nothing('on the results');
  await press(4);assert.equal((await state()).mode,'replay','X replays');await g.until(()=>FV.F.t>=FV.F.run.t);await nothing('in a replay');
  await press(5);await press(5);assert.ok((await state()).menu,'Y goes back to the results, then the menu');
  await press(4);assert.ok((await state()).practice,'X opens practice');await nothing('in practice');
});

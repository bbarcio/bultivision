const test=require('node:test'),{open,assert}=require('./harness');
test('calibrating fits the game to a weak arm, and is remembered',async t=>{
  const g=await open(t,{vr:true}),{page,press}=g,SWINGS=[2.2,3.4,5.5],WANT=[10,20,65],PALM_UP=[[0,-1,0],[0,0,1],[-1,0,0]];
  const toss=async v=>{await g.until(()=>FV.F.mode==='live'&&!FV.F.run);return page.evaluate(async o=>{await __swing(o);return FV.F.prac.log[0]},{B:PALM_UP,v})};
  await press(4);assert.ok((await toss(SWINGS[2])).yd<50,'before, the hardest throw comes up short');
  await press(4);for(const[k,v]of SWINGS.entries())for(let n=0;n<3;n++){await toss(v*(1+(n-1)*.05));
    if(k===1&&n===0){await press(4);assert.deepEqual(await page.evaluate(()=>FV.F.prac.cal.v.map(a=>a.length)),[3,0,0],'a second press takes back the last throw');await toss(v)}}
  const fit=await page.evaluate(()=>FV.fit);assert.equal(fit?.length,3);
  for(const[k,v]of SWINGS.entries()){const q=await toss(v);assert.ok(Math.abs(q.yd-WANT[k])<=WANT[k]*.12+1,`swing ${k+1} went ${q.yd.toFixed(0)} yards, not ${WANT[k]}`)}
  await press(5);assert.ok(await page.evaluate(()=>!FV.F.prac&&FV.F.intro),'the upper button goes back to the menu');
  await page.reload();await g.start();assert.deepEqual(await page.evaluate(()=>FV.fit),fit,'kept after a reload');
});

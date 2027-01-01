/* Starting the point with a pull: it's a choice, you can't throw until you have the disc, and then the game goes on. */
const test=require('node:test'),{open,assert}=require('./harness');
test('on a screen: off at first. Turned on, the pull comes to you and you play',async t=>{const{page,until,start,wait}=await open(t,{seed:21});
  assert.equal(await page.evaluate(()=>FV.F.pull),null);await page.click('#back');await page.click('#pull [data-v=on]');await page.reload();await start();
  assert.equal(await page.evaluate(()=>FV.F.mode),'pull','it remembers the choice');
  await page.evaluate(()=>FV.throwAt({i:1}));assert.equal(await page.evaluate(()=>FV.F.run),null,'you do not have it yet');
  await page.click('#pause');const a=await page.evaluate(()=>FV.F.t);await wait(300);assert.equal(await page.evaluate(()=>FV.F.t),a,'it can be paused');await page.click('#pause');
  await page.evaluate(()=>{window.seen=null;const look=()=>{if(FV.F.pull)seen=[...FV.F.pull.frames.at(-1)];else return;requestAnimationFrame(look)};look()});
  await until(()=>FV.F.mode==='live');const gap=await page.evaluate(()=>{const f=FV.F.sc.rep.frames[0];return Math.max(...seen.slice(0,56).map((v,i)=>Math.abs(v-f[i])))});assert.ok(gap<1e-3,'nobody jumps when you catch it');
  await until(()=>FV.F.t>.5);await page.evaluate(()=>FV.throwAt({i:1}));assert.ok(await page.evaluate(()=>!!FV.F.run),'now you can throw')});
test('in the headset: swinging early does nothing, and it lands in your hand',async t=>{const{page,until,press}=await open(t,{vr:true,seed:21});
  await page.evaluate(()=>{document.querySelector('#pull [data-v=on]').click();FV.F.intro=false;FV.newRep()});assert.equal(await page.evaluate(()=>FV.F.mode),'pull');
  await page.evaluate(()=>__swing({v:6,B:[[0,-1,0],[0,0,1],[-1,0,0]]}));assert.equal(await page.evaluate(()=>FV.F.run),null);
  await until(()=>FV.F.mode==='live'&&FV.F.t>.3);await page.evaluate(()=>__swing({v:6,B:[[0,-1,0],[0,0,1],[-1,0,0]]}));assert.ok(await page.evaluate(()=>!!FV.F.run||FV.F.stages.length>1||FV.F.mode!=='live'));
  await page.evaluate(()=>FV.newRep());await press(5);assert.ok(await page.evaluate(()=>FV.F.intro),'the menu opens during a pull');await press(4);assert.ok(await page.evaluate(()=>FV.F.prac&&!FV.F.pull),'and practice has no pull')});

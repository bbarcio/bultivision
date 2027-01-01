/* Hex as a play: on the board, for people who already have saved plays, and in the headset. */
const test=require('node:test'),{open,assert}=require('./harness');
test('it joins your saved plays without moving the one you were on, and the board explains it',async t=>{const{page}=await open(t,{size:[1100,900],seed:5});await page.click('#back');
  await page.evaluate(async()=>{const l=await import('./src/library.js'),mine={...l.copyOf(l.saved.lib[1]),id:'my-1',name:'Mine'};localStorage.setItem(l.KEY,JSON.stringify({lib:[...l.saved.lib.slice(0,2),mine],cur:2}))});
  await page.reload();await page.waitForFunction(()=>window.FV);
  assert.deepEqual(await page.locator('#which option').allInnerTexts(),['Vertical stack','Horizontal stack','Hex','Mine']);assert.equal(await page.evaluate(()=>FV.play().name),'Mine');
  await page.selectOption('#which','2');assert.ok(await page.evaluate(()=>FV.play().hex));
  await page.evaluate(async()=>{const{B,panel}=await import('./src/board.js');B.sel=4;panel()});assert.match(await page.locator('#sel').innerText(),/nobody has a set cut/);assert.equal(await page.locator('#when').count(),0);
  await page.click('#mirror');await page.reload();await page.waitForFunction(()=>window.FV);assert.ok(await page.evaluate(()=>FV.play().hex),'still hex after a reload')});
test('in the headset: pick it with the stick, look at someone, and play on after a catch',async t=>{const{page,wait,until}=await open(t,{vr:true,seed:21});
  for(let n=0;n<2;n++){await page.evaluate(()=>{__x.stick=1});await wait(200);await page.evaluate(()=>{__x.stick=0});await wait(200)}
  assert.equal(await page.evaluate(()=>FV.F.play.name),'Hex');await page.evaluate(()=>{FV.F.intro=false;FV.newRep()});await until(()=>FV.F.mode==='live');
  await page.evaluate(()=>{window.__aim=setInterval(()=>{const F=FV.F;if(F.mode!=='live')return;const f=F.sc.rep.frames[Math.min(F.sc.rep.frames.length-1,Math.round(F.t*60))],T=F.play.o.findIndex(q=>q.role==='T');__x.look=-Math.atan2(f[4]-f[T*4],f[5]-f[T*4+1])},30)});
  await until(()=>FV.F.sc.looks.length);await page.evaluate(()=>clearInterval(window.__aim));
  for(let n=0;n<30&&await page.evaluate(()=>FV.F.stages.length)<2;n++){await until(()=>FV.F.mode==='live'||FV.F.mode==='report');await page.evaluate(()=>{const F=FV.F;if(F.mode==='report')FV.newRep()});await wait(700);
    await page.evaluate(()=>{const F=FV.F;if(F.mode!=='live')return;FV.scoutSome(F.sc,1e9);const k=Math.floor(F.t/.2),i=F.sc.open.findIndex(o=>o[k]);if(i>=0)FV.throwAt({i})});await wait(1500)}
  assert.ok(await page.evaluate(()=>FV.F.stages.length>1&&FV.F.play.hex&&FV.F.play.give!=null))});

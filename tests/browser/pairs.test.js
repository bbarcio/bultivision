/* Pairs on the board, and for people who already have saved plays. */
const test=require('node:test'),{open,assert}=require('./harness');
const pairs=page=>page.evaluate(()=>FV.play().o.map(q=>q.cut?.pair||0).join(''));
test('saved plays from before get pairs, unless you had changed those cuts',async t=>{const{page}=await open(t,{size:[1100,900],seed:5});await page.click('#back');
  const old=edit=>page.evaluate(async edit=>{const l=await import('./src/library.js'),lib=JSON.parse(JSON.stringify(l.saved.lib)),h=lib.find(p=>p.id==='ho');h.o.forEach(q=>{if(q.cut)delete q.cut.pair});if(edit)h.o[3].cut.to=[3,50];localStorage.setItem(l.KEY,JSON.stringify({lib,cur:1}))},edit);
  await old(false);await page.reload();await page.waitForFunction(()=>window.FV);assert.equal(await pairs(page),'0005476');
  await old(true);await page.reload();await page.waitForFunction(()=>window.FV);assert.equal(await pairs(page),'0000000')});
test('the board can split a pair and put it back, and it stays that way',async t=>{const{page}=await open(t,{size:[1100,900],seed:5});await page.click('#back');await page.selectOption('#which','1');
  await page.evaluate(async()=>{const{B,panel}=await import('./src/board.js');B.sel=4;panel()});assert.equal(await page.locator('#when').inputValue(),'pair:5');assert.match(await page.locator('#sel').innerText(),/share this half/);assert.equal(await page.locator('#kind').count(),0);
  await page.selectOption('#when','start');assert.equal(await pairs(page),'0000076');assert.equal(await page.locator('#kind').count(),1);
  await page.reload();await page.waitForFunction(()=>window.FV);assert.equal(await pairs(page),'0000076','stays split after a reload');
  await page.evaluate(async()=>{const{B,panel}=await import('./src/board.js');B.sel=4;panel()});await page.selectOption('#when','pair:5');assert.equal(await pairs(page),'0005476')});

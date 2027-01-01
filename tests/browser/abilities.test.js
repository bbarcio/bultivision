/* Setting a player's height, speed, quickness and jump on the play board. */
const test=require('node:test'),{open,assert}=require('./harness');
test('you can set each player and their defender, undo it, and it is remembered',async t=>{
  const g=await open(t,{size:[1100,900],seed:5}),{page}=g;await page.click('#back');
  const q=()=>page.evaluate(async()=>{const l=await import('./src/library.js');const q=l.P().o[2];return{able:q.able,ableD:q.ableD,kept:JSON.parse(localStorage.getItem(l.KEY))?.lib[0].o[2].able}}),slide=(k,v)=>page.locator('#able-'+k).fill(String(v));
  await page.evaluate(async()=>{const{B,panel}=await import('./src/board.js'),{P}=await import('./src/library.js');B.sel=P().o[2].n;panel()});
  await slide('fast',9);await slide('tall',75);await page.click('#whose [data-v="ableD"]');await slide('quick',5);
  const r=await q();assert.deepEqual(r.able,{fast:9,tall:75});assert.deepEqual(r.ableD,{quick:5});assert.deepEqual(r.kept,{fast:9,tall:75});
  assert.match(await page.locator('#legend').innerText(),/Height\s+Speed\s+Quick\s+Jump\s+#3\s+9\s+9\s+3\s+4\s+Defender\s+9\s+3\s+5\s+4/); // the legend spells out both
  await page.click('#undo');assert.equal((await q()).ableD,undefined);
  await page.click('#whose [data-v="able"]');await slide('tall',73);assert.deepEqual((await q()).able,{fast:9}); // back at the usual number: nothing to keep
  await page.click('#usual');assert.equal((await q()).able,undefined);
  await page.locator('#able-spring').focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');assert.deepEqual((await q()).able,{spring:6}); // arrow keys keep working
  const box=await page.locator('#able-quick').boundingBox();await page.mouse.move(box.x+box.width*.3,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width-3,box.y+box.height/2,{steps:5});
  assert.equal(await page.locator('#v-quick').innerText(),'9');await page.mouse.up();assert.deepEqual((await q()).able,{spring:6,quick:9}); // and dragging
});
test('a player set taller is drawn taller on the field',async t=>{
  const{page}=await open(t,{size:[300,200],seed:5});
  const top=tall=>page.evaluate(async tall=>{const{scene}=await import('./src/draw/scene.js'),{world}=await import('./src/draw/world.js'),F=FV.F;F.mode='live';F.t=0;F.run=null;F.play.o[2].able={tall};scene.CAST=[];world(1/72);return scene.CAST.find(c=>c.m===scene.G.men[2]||c.m===scene.G.men[102]).u[16+13]},tall);
  const low=await top(67),high=await top(75);assert.ok(high/low>1.06&&high/low<1.15,`${low} to ${high}`);
});

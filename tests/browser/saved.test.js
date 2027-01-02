/* Plays saved by an older version still load, and get the new rules only if you hadn't changed them. */
const test=require('node:test'),{open,assert}=require('./harness');
test('an old vertical stack gets the new cutting, unless you had changed it',async t=>{const{page}=await open(t,{size:[900,700]});
  const old=moved=>page.evaluate(moved=>{const cuts={2:[13,35],3:[10,48],4:[29,50],5:[29,50],6:[30,50],7:[30,51]},p=JSON.parse(JSON.stringify(FV.PRESETS[0]));delete p.stack;for(const q of p.o)if(cuts[q.n])q.cut={to:cuts[q.n],fake:null,alt:null,when:{k:'start'}};if(moved)p.o[3].cut.to=[5,45];
    localStorage.setItem('field-vision-1',JSON.stringify({v:2,lib:[p],cur:0}))},moved);
  const now=async()=>{await page.reload();await page.waitForFunction(()=>window.FV);return page.evaluate(()=>{const p=FV.lib.find(q=>q.id==='vert');return[!!p.stack,p.o.filter(q=>q.cut).length]})};
  await old(false);assert.deepEqual(await now(),[true,0]);await old(true);assert.deepEqual(await now(),[false,6])});

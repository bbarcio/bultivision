/* The hex: its shape, and the rules its players follow. */
const test=require('node:test'),assert=require('node:assert'),E=require('./load-engine')(),H=require('../../src/rules/hex.js'),{PRESETS,Rep,TUNE,FIELD}=E,P=PRESETS.find(p=>p.hex),d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const caught=(n=60)=>{const all=[];for(let s=1;s<=n;s++)for(const i of[1,3,4]){const r=E.runThrow(P,s*7,1.2,{i});if(r.result.kind==='catch'&&!r.result.goal)all.push([r,i,s])}return all};
test('with room, everyone is 12 yards from their neighbours, and the middle one from all six',()=>{const all=[[12,40],...H.hexSpots(12,40)],near=all.map((a,i)=>all.filter((b,j)=>j!==i&&d(a,b)<TUNE.hexGap*1.05).length);
  assert.equal(Math.max(...near),6);assert.equal(near.filter(n=>n===3).length,6);for(const a of all)for(const b of all)if(a!==b)assert.ok(d(a,b)>TUNE.hexGap*.95)});
test('on a sideline two are behind the disc, two level and two ahead, all on the field',()=>{for(const X of[2,38]){const s=H.hexSpots(X,45);assert.equal(s.filter(p=>p[1]<44).length,2);assert.equal(s.filter(p=>p[1]>46).length,2)}
  for(let X=1;X<40;X+=3)for(let Y=5;Y<108;Y+=6)for(const p of H.hexSpots(X,Y))assert.ok(p[0]>=2&&p[0]<=FIELD.w-2&&p[1]>=2&&p[1]<=107)});
test('never more than two go at once by themselves, and the shape stays spread out',()=>{let close=0,all=0;
  for(let s=1;s<=8;s++){const r=new Rep(P,s);while(r.step()){assert.ok(r.o.filter(q=>q.st==='go'||q.st==='fake').length<=TUNE.hexCuts);if(r.i%30)continue;r.o.forEach((a,i)=>{all++;if(r.o.some((b,j)=>j!==i&&d([a.x,a.y],[b.x,b.y])<4))close++})}}
  assert.ok(close/all<.12,`${(close/all*100).toFixed(0)}% bunched up`)});
test('after a catch, the one who threw it goes straight away, and the rest make the shape around the new thrower',()=>{const all=caught(12);assert.ok(all.length>15);let went=0;
  for(const[r,i]of all){const n=E.carryOn(P,P,r),q=new Rep(n.play,3,n.init);assert.equal(n.play.o[i].role,'T');assert.equal(n.play.o.filter(q=>q.role==='D').length,1);assert.ok(n.play.hex);while(q.t<.25)q.step();if(q.o[0].st==='go')went++}
  assert.ok(went/all.length>.9,`${went} of ${all.length}`)});
test('when a cut ends, nobody is left sharing a spot',()=>{const r=new Rep(P,5);let n=0;while(r.step()){if(r.events.at(-1)?.k!=='clear'||r.events.at(-1).t!==r.t)continue;n++;const held=r.o.filter((q,i)=>i!==r.T&&q.st!=='go'&&q.st!=='fake').map(q=>q.hx+','+q.hy);assert.equal(new Set(held).size,held.length)}assert.ok(n>2)});
test('look at someone who is not open and they move, and it helps',()=>{let w=0,a=0,b=0;
  for(let s=1;s<=12;s++)for(let i=1;i<7;i++){const S=E.scout(P,s*13),was=S.snaps.slice();if(!E.look(S,i,60))continue;w++;const open=X=>{const c=X.find(x=>x.i>=108).clone();c.throwIt({i});c.finish();return c.result.kind==='catch'&&c.result.i===i&&c.result.gap>=TUNE.clean};a+=open(S.snaps);b+=open(was)}
  assert.ok(w>20&&a>b,`${a} open with a look, ${b} without, of ${w}`)});

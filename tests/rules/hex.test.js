/* The hex: its shape, and the rules its players follow. */
const test=require('node:test'),assert=require('node:assert'),E=require('./load-engine')(),H=require('../../src/rules/hex.js'),{PRESETS,Rep,TUNE,FIELD}=E,P=PRESETS.find(p=>p.hex),d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const caught=(n=60)=>{const all=[];for(let s=1;s<=n;s++)for(const i of[1,3,4]){const r=E.runThrow(P,s*7,1.2,{i});if(r.result.kind==='catch'&&r.result.i===i&&!r.result.goal)all.push([r,i,s])}return all};
test('with room, everyone is 12 yards from their neighbours, and the middle one from all six',()=>{const all=[[12,40],...H.hexSpots(12,40)],near=all.map((a,i)=>all.filter((b,j)=>j!==i&&d(a,b)<TUNE.hexGap*1.05).length);
  assert.equal(Math.max(...near),6);assert.equal(near.filter(n=>n===3).length,6);for(const a of all)for(const b of all)if(a!==b)assert.ok(d(a,b)>TUNE.hexGap*.95)});
test('on a sideline two are behind the disc, two level and two ahead, all on the field',()=>{for(const X of[2,38]){const s=H.hexSpots(X,45);assert.equal(s.filter(p=>p[1]<44).length,2);assert.equal(s.filter(p=>p[1]>46).length,2)}
  for(let X=1;X<40;X+=3)for(let Y=5;Y<108;Y+=6)for(const p of H.hexSpots(X,Y))assert.ok(p[0]>=2&&p[0]<=FIELD.w-2&&p[1]>=2&&p[1]<=107)});
test('never more than two go at once, plus whoever fills the middle, and the shape stays spread out',()=>{let close=0,all=0;
  for(let s=1;s<=8;s++){const r=new Rep(P,s);while(r.step()){assert.ok(r.o.filter(q=>q.st==='go'||q.st==='fake').length<=TUNE.hexCuts+1);if(r.i%30)continue;r.o.forEach((a,i)=>{all++;if(r.o.some((b,j)=>j!==i&&d([a.x,a.y],[b.x,b.y])<4))close++})}}
  assert.ok(close/all<.12,`${(close/all*100).toFixed(0)}% bunched up`)});
test('after a catch, the one who threw it goes straight away, and the rest make the shape around the new thrower',()=>{const all=caught(12);assert.ok(all.length>15);let went=0;
  for(const[r,i]of all){const n=E.carryOn(P,P,r),q=new Rep(n.play,3,n.init);assert.equal(n.play.o[i].role,'T');assert.equal(n.play.o.filter(q=>q.role==='D').length,1);assert.ok(n.play.hex);while(q.t<.25)q.step();if(q.o[0].st==='go')went++}
  assert.ok(went/all.length>.9,`${went} of ${all.length}`)});
test('when a cut ends, nobody is left sharing a spot',()=>{const r=new Rep(P,5);let n=0;while(r.step()){if(r.events.at(-1)?.k!=='clear'||r.events.at(-1).t!==r.t)continue;n++;const held=r.o.filter((q,i)=>i!==r.T&&q.st!=='go'&&q.st!=='fake').map(q=>q.hx+','+q.hy);assert.equal(new Set(held).size,held.length)}assert.ok(n>2)});
test('look at someone who is not open and they move, and it helps',()=>{let w=0,a=0,b=0;
  for(let s=1;s<=20;s++)for(let i=1;i<7;i++)for(const at of[60,180]){const S=E.scout(P,s*13),was=S.snaps.slice();if(!E.look(S,i,at))continue;w++;const open=X=>{const c=X.find(x=>x.i>=at+72).clone();c.throwIt({i});c.finish();return c.result.kind==='catch'&&c.result.i===i&&c.result.gap>=TUNE.clean};a+=open(S.snaps);b+=open(was)}
  assert.ok(w>20&&a>b*1.15,`${a} open with a look, ${b} without, of ${w}`)});
test('if the middle empties, someone is cutting to it at once, and it is never empty for long',()=>{let n=0,gap=0,worst=0,empty=0,lost=0;const look=(play,s,init)=>{const r=new Rep(play,s,init);gap=0;while(r.step()&&r.t<8){if(r.t<.2)continue;const[x,y]=r.hat,men=r.o.filter((_,i)=>i!==r.T);n++;
    lost=men.some(q=>q.st==='go'||q.st==='fake'?d([q.gx,q.gy],[x,y])<4:q.hx===x&&q.hy===y&&d([q.x,q.y],[x,y])<7)?0:lost+1;assert.ok(lost<4,`nobody has the middle at ${r.t.toFixed(1)}s`);
    if(men.every(q=>d([q.x,q.y],[x,y])>4)){empty++;gap+=TUNE.dt;worst=Math.max(worst,gap)}else gap=0}};
  for(let s=1;s<=8;s++)look(P,s*13);for(const[r,,s]of caught(8))look(E.carryOn(P,P,r).play,s,E.carryOn(P,P,r).init);assert.ok(worst<2.2,`empty for ${worst.toFixed(1)}s`);assert.ok(empty/n<.3,`empty ${(empty/n*100).toFixed(0)}% of the time`)});
test('everyone has their own spot, so whoever cuts into an area swaps with the player there',()=>{let n=0;for(let s=1;s<=6;s++){const r=new Rep(P,s);while(r.step()){n++;assert.equal(new Set(r.o.filter((_,i)=>i!==r.T).map(q=>q.hx+','+q.hy)).size,6)}}assert.ok(n>500)});
test('the shape turns with the disc, and only as far as it needs to',()=>{let out=0,n=0;for(const[r]of caught(15)){const q=E.carryOn(P,P,r),T=q.play.o.find(p=>p.role==='T');q.play.o.forEach((p,i)=>{if(p.role!=='T'){n++;out+=Math.hypot(r.o[i].x-p.x,r.o[i].y-p.y)}});
    if(Math.abs(T.x-20)>16)assert.ok(q.play.o.filter(p=>p.y<T.y-3).length<=2,'no more than two behind')}assert.ok(out/n<9,`${(out/n).toFixed(1)} yd from their spots at the catch`)});

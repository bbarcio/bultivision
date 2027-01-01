/* Players differ a little, both teams are equal, and what you set on the board counts. */
const test=require('node:test'),assert=require('node:assert'),E=require('./load-engine')(),P=require('../../src/rules/players.js'),{TUNE,PRESETS,Rep}=E;
const mean=f=>P.PLAYERS.reduce((s,p)=>s+f(p),0)/7,near=(a,b,m)=>assert.ok(Math.abs(a-b)<1e-6,`${m}: ${a}`),all=[0,1,2,3,4,5,6],SIX=P.PLAYERS[4],copy=()=>JSON.parse(JSON.stringify(PRESETS[0]));
const dash=(set,secs)=>{const p={who:P.athlete({...SIX,...set}),x:5,y:5,vx:0,vy:0};for(let t=0;t<secs;t+=TUNE.dt)E.move(p,5,500,TUNE.top);return p.y-5};
test('the differences are small and even out',()=>{for(const k of['fast','quick','spring'])near(mean(p=>p[k]),5,k);near(mean(p=>p.tall),71,'height');near(mean(p=>P.athlete(p).high),0,'reach');
  for(const p of P.PLAYERS.map(P.athlete))assert.ok(Math.abs(p.fast-1)<.031&&Math.abs(p.quick-1)<.061)});
test('both teams have the same seven, no two alike, and nobody guards their twin',()=>{
  for(const d of[false,true])assert.equal(new Set(all.map(i=>P.usual(i,d))).size,7);assert.equal(new Set(P.PLAYERS.map(P.code)).size,7);for(const i of all)assert.notEqual(P.usual(i),P.usual(i,true))});
test('like guards like: no other set of matchups is closer',()=>{const v=p=>[...P.code(p)].map(Number),gap=(i,j)=>v(P.PLAYERS[i]).reduce((s,n,k)=>s+(n-v(P.PLAYERS[j])[k])**2,0);let best=1e9;
  (function go(k,left,c){if(k===7)return void(best=Math.min(best,c));for(const j of left)if(j!==k)go(k+1,left.filter(z=>z!==j),c+gap(k,j))})(0,all,0);
  assert.equal(P.GUARDS.reduce((s,j,i)=>s+gap(i,j),0),best);for(const i of all)assert.ok(gap(i,P.GUARDS[i])<=12)});
test('the tallest reaches highest, the shortest lowest',()=>{const by=[...P.PLAYERS].sort((a,b)=>a.tall-b.tall),h=p=>P.athlete(p).high;for(const p of P.PLAYERS){assert.ok(h(p)<=h(by[6]));assert.ok(h(p)>=h(by[0]))}});
test('every step of every slider counts',()=>{
  for(let n=1;n<9;n++){assert.ok(dash({fast:n+1},4)>dash({fast:n},4));assert.ok(dash({quick:n+1},.6)>dash({quick:n},.6));assert.ok(P.athlete({...SIX,spring:n+1}).high>P.athlete({...SIX,spring:n}).high)}
  for(let t=67;t<75;t++)assert.ok(P.athlete({...SIX,tall:t+1}).high>P.athlete({...SIX,tall:t}).high);
  const r=new Rep(PRESETS[0],1),catches=(set,h)=>{const q=r.o[2];q.who=P.athlete({...SIX,...set});r.disc={sx:20,sy:40,ex:q.x,ey:q.y,T:1,t0:0,len:10};r.path=()=>[q.x,q.y,h];r.t=0;return!!r.meetNow(q,TUNE.reachO)};
  assert.equal(catches({spring:9},2.7),true);assert.equal(catches({spring:1},2.7),false)});
test('your settings stay with the same players after a catch, and with copies',()=>{const play=copy();play.o[3].able={fast:9,tall:75};play.o[3].ableD={fast:1};
  let c=null;for(let s=1;s<60&&!c;s++)for(let i=1;i<7&&!c;i++){const q=E.runThrow(play,s,2.5,{i});if(q.result.kind==='catch'&&!q.result.goal)c=q}
  const n=E.carryOn(play,play,c),r=new Rep(n.play,1,n.init);near(r.o[3].who.fast,1.04,'cutter');near(r.d[3].who.fast,.96,'defender');near(r.clone().o[3].who.fast,1.04,'copy');assert.equal(P.numbers(n.play,3).tall,75)});
test('a play code can only hold real settings',()=>{assert.deepEqual(P.validAble({tall:72,fast:9,quick:10,x:1,spring:1.5}),{tall:72,fast:9});assert.equal(P.validAble({tall:90,fast:'1'}),undefined);assert.equal(P.validAble(null),undefined)});
test('the four digits on the board: height, speed, quickness, jump',()=>{assert.deepEqual(P.PLAYERS.map(P.code),['4555','1886','7534','4777','5465','5344','9324']);
  const play=copy();play.o[2].able={quick:9};assert.equal(P.code(P.numbers(play,2)),'7594')});

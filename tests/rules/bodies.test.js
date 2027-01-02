/* Players are solid. They go around each other. */
const test=require('node:test'),assert=require('node:assert'),E=require('./load-engine')(),{PRESETS,Rep,TUNE,pull,carryOn}=E;
const close=(frames,N,from=0)=>{let worst=9;for(const f of frames.slice(from))for(let a=0;a<2*N;a++)for(let b=a+1;b<2*N;b++)worst=Math.min(worst,Math.hypot(f[a*4]-f[b*4],f[a*4+1]-f[b*4+1]));return worst};
for(const P of PRESETS)test(P.name+': nobody runs through anybody, before, during and after a throw, or on a pull',()=>{for(let s=1;s<=15;s++){
  const r=new Rep(P,s*13);while(r.step());assert.ok(close(r.frames,7)>.4,`no throw, ${s}: ${close(r.frames,7).toFixed(2)} yd`);
  const q=E.runThrow(P,s*7,1.6,{i:1+s%6});assert.ok(close(q.frames,7)>.4,`throw, ${s}: ${close(q.frames,7).toFixed(2)} yd`);
  if(q.result.kind==='catch'&&!q.result.goal){const n=carryOn(P,P,q),z=new Rep(n.play,s,n.init);while(z.step());assert.ok(close(z.frames,7)>.4,`next throw, ${s}`)}
  assert.ok(close(pull(P,s*31).frames,7)>.4,`pull, ${s}`)}});
/* a defender runs at a spot with someone standing in between */
const past=off=>{const r=new Rep(PRESETS[0],5),D=r.d[1];r.o.forEach((q,i)=>{q.x=2+i;q.y=100;q.vx=q.vy=0});r.d.forEach((q,i)=>{q.x=30+i;q.y=100;q.vx=q.vy=0});Object.assign(D,{x:20,y:60,vx:0,vy:-5});const wall=r.o[2];Object.assign(wall,{x:20+off,y:54});let t=0,near=9,wide=0;
  while(Math.hypot(D.x-20,D.y-46)>.8&&t<4){const p=E.around(r,D,20,46);E.move(D,p[0],p[1],TUNE.top);E.keepApart(r);t+=TUNE.dt;near=Math.min(near,Math.hypot(D.x-wall.x,D.y-wall.y));wide=Math.max(wide,Math.abs(D.x-20))}return{t,near,wide,side:Math.sign(D.x-wall.x)}};
test('someone standing in the way: they take an angle past, without slowing much',()=>{const clear=past(8),hit=past(0),right=past(.3);assert.ok(hit.near>.69);assert.ok(right.near>.69);assert.ok(hit.wide<1.6,`${hit.wide.toFixed(1)} yd wide`);assert.ok(hit.t<clear.t+.25,`${hit.t.toFixed(2)}s, and ${clear.t.toFixed(2)}s with nobody there`)});
test('there is no room to dive through someone',()=>{const r=new Rep(PRESETS[0],5);r.o.forEach((q,i)=>{q.x=2+i;q.y=100});r.d.forEach((q,i)=>{q.x=30+i;q.y=100});assert.ok(E.roomToDive(r,8,20,50,20,52));r.o[3].x=20.2;r.o[3].y=51;assert.ok(!E.roomToDive(r,8,20,50,20,52));assert.ok(E.roomToDive(r,3,20,50,20,52),'they are not in their own way')});

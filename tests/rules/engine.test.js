const test=require('node:test'),assert=require('node:assert'),E=require('./load-engine')(),{PRESETS,Rep}=E;
const play=(P,s)=>new Rep(P,s).finish();

test('the same play and seed always runs the same way',()=>{for(const P of PRESETS){const a=play(P,7),b=play(P,7);
  assert.equal(a.frames.length,b.frames.length);a.frames.forEach((f,k)=>assert.deepEqual(f,b.frames[k]))}});
test('a copy of a play runs on without touching the original',()=>{const r=new Rep(PRESETS[0],3);for(let k=0;k<120;k++)r.step();
  const was=JSON.stringify([r.o,r.d]);r.clone().finish();assert.equal(JSON.stringify([r.o,r.d]),was)});
test('numbers stay real and players stay near the field',()=>{for(const P of PRESETS)for(const s of[1,2,3,4])for(const f of play(P,s).frames)
  for(let i=0;i<P.o.length*2;i++){const x=f[i*4],y=f[i*4+1];assert.ok(x>-8&&x<48&&y>-8&&y<118)}});
test('with no throw, the stall ends it',()=>{for(const P of PRESETS)assert.equal(play(P,5).result.kind,'stall')});
test('a flat forehand drifts left and a backhand drifts right',()=>{const r=new Rep(PRESETS[0],1),fl=grip=>r.flight({h:9,el:0,tilt:0,grip,dx:0,dy:1},1.1);
  const mid=f=>f.pts[Math.round(f.pts.length*.5)][1];assert.ok(mid(fl('fore'))<0);assert.ok(mid(fl('back'))>0)});

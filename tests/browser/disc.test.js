/* Where the disc ends up: in hands, knocked away, or flat on the grass. */
const test=require('node:test'),{open,assert}=require('./harness');
test('a catch has both hands on the disc, at any height',async t=>{
  const g=await open(t,{size:[640,420],seed:77}),{page,wait}=g,seen=new Set();
  const gap=()=>page.evaluate(()=>{const c=FV.F.caught;return Math.max(...FV.F.hands.map(h=>Math.hypot(h[0]-c[0],h[1]-c[1],h[2]-c[2])))});
  for(let n=0;n<26;n++){const height=await page.evaluate(n=>{FV.newRep();const F=FV.F;F.mode='live';F.t=2+(n%5)*.8;
      for(let i=2;i<7;i++){FV.throwAt({i:2+(i+n)%5});const R=F.run;
        if(R?.result.kind==='catch'){const H=[.35,.6,.9,1.3,1.8,2.1,2.4][n%7],fr=R.frames,K=F.play.o.length*8;R.lay=null;for(let k=0;k<24;k++){const f=fr[fr.length-1-k];f[K+2]+=(H/.9144-f[K+2])*(1-k/24)} // bend the last of the flight to the height we want
          R.disc.pts=null;F.mode='replay';F.paused=true;F.t=R.t-.06;return H}
        F.run=null;F.mode='live'}return null},n);
    if(!height)continue;seen.add(height);await wait(120);await page.evaluate(()=>FV.F.t=FV.F.run.t);await wait(60);assert.ok(await gap()<.16,`caught at ${height} m`);await wait(600);assert.ok(await gap()<.16,`after landing, caught at ${height} m`)}
  assert.ok(seen.size>=6,'tried enough heights');
});
test('after a throw is decided, the play finishes naturally',async t=>{
  const g=await open(t,{seed:5}),{page}=g;
  const plays=await page.evaluate(()=>{const out=[];for(let n=0;n<70;n++){FV.newRep();const F=FV.F;F.mode='live';F.t=1+(n%9)*.8;
      if(n%4===0){F.mp=[1.05,-.1,1.1];FV.throwAt({rx:.4,ry:.1,rh:1.1,sw:{dx:0,dy:1,h:7,el:0,tilt:0,grip:'fore'}})}else FV.throwAt({i:2+n%5});
      const R=F.run;if(!R)continue;const K=F.play.o.length*8,fr=R.frames;let jump=0;
      for(let i=R.hi-6;i<fr.length;i++){const p=fr[i-1],q=fr[i];if(p&&p[K+3]>.5)jump=Math.max(jump,Math.hypot(q[K]-p[K],q[K+1]-p[K+1],q[K+2]-p[K+2]))}
      out.push({kind:R.result.pick?'pick':R.result.kind,height:fr.at(-1)[K+2],jump,clock:Math.abs(fr.length-1-R.t*60)})}return out});
  for(const p of plays){assert.ok(p.jump<.45,`${p.kind}: the disc jumped ${p.jump.toFixed(2)} yd`);assert.ok(p.clock<1,'pictures and clock agree');if(['block','dblock','drop'].includes(p.kind))assert.ok(p.height<.1,`${p.kind}: the disc ends on the grass`)}
  for(const k of['catch','block','dblock','pick'])assert.ok(plays.some(p=>p.kind===k),'saw a '+k);
});
test('every kind of throw settles flat on the grass and never sinks into it',async t=>{
  const g=await open(t,{vr:false,size:[300,170]}),{page}=g;
  for(const[name,swing]of[['a flat flick',{el:0,tilt:0,h:5}],['tilted 35',{el:.1,tilt:.6,h:6}],['tilted the other way',{el:.1,tilt:-.6,h:6}],['a hammer',{el:.4,tilt:-2.3,h:7,over:'hammer'}],['a scoober',{el:.25,tilt:-2.9,h:5.5,over:'scoober'}]]){
    await page.evaluate(s=>{const F=FV.F;if(!F.prac)FV.practice();F.prac.cal=null;F.run=null;F.t=0;F.mode='live';F.paused=false;FV.throwAt({rx:.6,ry:.2,rh:1.5,arm:9,sw:{dx:0,dy:1,grip:'fore',arm:s.h,up:s.el,...s}});F.paused=true},swing);
    const after=await page.evaluate(()=>FV.F.run.t-FV.F.run.hit);let lie;
    for(let d=-.12;d<after+.04;d+=.04){await page.evaluate(async d=>{FV.F.t=Math.min(FV.F.run.t,FV.F.run.hit+d);for(let k=0;k<2;k++)await new Promise(requestAnimationFrame)},d);lie=await page.evaluate(()=>FV.F.lie); // [height, the way its top faces]
      const edge=lie[0]-.164*Math.sqrt(Math.max(0,1-lie[2]**2));assert.ok(edge>-.005,`${name}: its edge is ${(edge*100).toFixed(1)} cm into the grass`)}
    assert.ok(Math.abs(lie[2])>.999,name+' ends flat')}
});

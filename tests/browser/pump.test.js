/* Your arm swings at a cutter and stops, and you still have the disc: that's a fake. Winding up, reaching, stepping and throwing aren't. */
const test=require('node:test'),{open,assert}=require('./harness');
/* out = how fast your hand goes toward the cutter, side = across, body = a step that carries it along (m/s), dur = how long it takes (ms), hold = which button, go = let go at (ms) */
const MOVES=[
  ['a forehand fake',{out:3},1],['a small, quick forehand fake',{out:2.6,dur:160},1],['a backhand fake',{out:3,hold:1},1],
  ['winding up',{out:-3},0],['reaching out slowly',{out:.8,dur:500},0],['bringing it across your body',{side:-3},0],['stepping out',{body:1.8,dur:400},0],
  ['empty hand',{out:3,hold:-1},0],['a real throw',{out:5,go:130},0]];
test('the headset feels a fake, and only a fake',async t=>{const{page,until}=await open(t,{vr:true,seed:21});
  await page.evaluate(()=>{window.__fake=({out=0,side=0,body=0,dur=220,hold=0,go=1e9})=>new Promise(done=>{const F=FV.F,T=F.play.o.findIndex(q=>q.role==='T'),f=F.sc.rep.frames[Math.round(F.t*60)];
      let who=-1,best=0;F.play.o.forEach((q,i)=>{const v=Math.hypot(f[i*4+2],f[i*4+3]);if(i!==T&&v>best){best=v;who=i}});
      const a=Math.atan2(f[who*4]-f[T*4],f[who*4+1]-f[T*4+1]),u=[Math.sin(a),0,-Math.cos(a)],r=[Math.cos(a),0,Math.sin(a)];__x.look=-a;__x.B=[[0,-1,0],[0,0,1],[-1,0,0]];__x.roll=__x.yaw=0;
      const b=__x.btn.right;let last=__x.t,p=[.35,1.1,-.1],h=[0,1.7,0];const t0=__x.t+700,before=F.sc.looks.filter(l=>l.pump!=null).length;
      __x.script=t=>{const e=t-t0,dt=(t-last)/1000,s=e>0&&e<dur?Math.sin(Math.PI*e/dur):0;last=t;p=p.map((v,i)=>v+(u[i]*(out+body)+r[i]*side)*s*dt);h=h.map((v,i)=>v+u[i]*body*s*dt);__x.pos=p.slice();__x.head=h.slice();if(e>-300&&e<-250&&hold>=0)b[hold]=1; // the hand is already there and still
        if(e>=go)b.fill(0);if(e>dur+250){__x.script=null;const n=F.sc.looks.filter(l=>l.pump!=null).length-before,flew=!!F.run;b.fill(0);__x.head=[0,1.7,0];__x.look=0;done({n,flew})}}})});
  for(const[name,move,want]of MOVES){await page.evaluate(()=>{__x.script=null;__x.btn.right.fill(0);FV.F.intro=false;FV.newRep()});await until(()=>FV.F.mode==='live'&&FV.F.t>1);
    const got=await page.evaluate(m=>__fake(m),move);assert.equal(got.n,want,`${name}: ${got.n} fakes`);assert.equal(got.flew,!!move.go,name+': thrown?')}});
test('a fake at your dump counts even when you only turn partway to them',async t=>{const{page,until}=await open(t,{vr:true,seed:21});
  await page.evaluate(()=>{window.__f=(head,aim)=>new Promise(done=>{const F=FV.F,T=F.play.o.findIndex(q=>q.role==='T'),d=F.play.o.findIndex(q=>q.role==='D'),b=__x.btn.right,bear=()=>{const a=F.sc.rep.frames,f=a[Math.min(a.length-1,Math.round(F.t*60))];return Math.atan2(f[d*4]-f[T*4],f[d*4+1]-f[T*4+1])};
    let t0=null,p=[.35,1.1,-.1],last=__x.t,u=null,n0;__x.B=[[0,-1,0],[0,0,1],[-1,0,0]];
    __x.script=t=>{const a=bear(),k=Math.sign(a)||1,dt=(t-last)/1000;last=t;if(t0==null){__x.look=-a;if(F.sc.looks.some(l=>l.i===d))t0=t+650;return} // look at them, and they go
      if(t<t0)__x.look=-(a-k*head);if(t>t0-300&&t<t0-250)b[0]=1;const e=t-t0;if(e>0&&!u){const g=a-k*aim;u=[Math.sin(g),0,-Math.cos(g)];n0=F.sc.looks.length}
      const s=e>0&&e<200?Math.sin(Math.PI*e/200):0;if(u)p=p.map((v,i)=>v+u[i]*3*s*dt);__x.pos=p.slice();if(e>450){__x.script=null;b.fill(0);const l=F.sc.looks.slice(n0).find(l=>l.pump!=null);done(!!l&&l.i===d)}}})});
  for(const[head,aim]of[[0,0],[.45,.35],[.78,.35]]){await page.evaluate(()=>{__x.script=null;__x.look=0;__x.btn.right.fill(0);FV.F.intro=false;FV.newRep()});await until(()=>FV.F.mode==='live'&&FV.F.t>.6);assert.ok(await page.evaluate(([h,a])=>__f(h,a),[head,aim]),`face off by ${head}, arm off by ${aim}`)}});

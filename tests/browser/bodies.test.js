const test=require('node:test'),{open,assert}=require('./harness');
test('legs keep their length and nobody jerks, whatever they do',async t=>{
  const g=await open(t,{size:[240,160],seed:5});
  const r=await g.page.evaluate(async()=>{const{scene}=await import('./src/draw/scene.js'),{world}=await import('./src/draw/world.js'),F=FV.F,LEG=6;
    const gap=(u,a,b)=>Math.hypot(u[a]-u[b],u[a+1]-u[b+1],u[a+2]-u[b+2]);let shortest=9,longest=0,jump=0,bad=0,lean=0;
    for(let play=0;play<6;play++){FV.newRep();F.mode='live';let before=null;
      for(F.t=.02;F.t<9;F.t+=1/72){world(1/72);
        for(const c of scene.CAST)if(c.u.some(v=>v!==v))bad++;for(const q of scene.tilts)if(q)lean=Math.max(lean,Math.hypot(...q));
        const now=scene.CAST.map(c=>({body:c.m,u:Array.from(c.u)}));
        for(const[i,{body,u}]of now.entries())for(const side of[0,1]){const at=(LEG+side)*16,thigh=gap(u,at,at+4),shin=gap(u,at+4,at+8);shortest=Math.min(shortest,thigh,shin);longest=Math.max(longest,thigh,shin);
          const p=before?.[i];if(p&&p.body===body)jump=Math.max(jump,Math.hypot(...[0,1,2].map(k=>u[at+8+k]-u[at+k]-p.u[at+8+k]+p.u[at+k])))}
        before=now}}
    return{shortest,longest,jump,bad,lean:Math.atan(lean)*57.3}});
  assert.equal(r.bad,0);assert.ok(r.shortest>.34&&r.longest<.56,`legs from ${r.shortest.toFixed(2)} to ${r.longest.toFixed(2)} m`);assert.ok(r.jump<.2,`a foot jumped ${r.jump.toFixed(2)} m from the hip in one picture`);assert.ok(r.lean>5&&r.lean<26,`leans ${r.lean.toFixed(0)} degrees`);
});
test('players wait for the play in an athletic stance, and run out of it',async t=>{
  const g=await open(t,{size:[240,160],seed:5});
  const r=await g.page.evaluate(async()=>{const{scene}=await import('./src/draw/scene.js'),{person}=await import('./src/draw/athlete.js'),{OFF}=await import('./src/draw/looks.js');
    /* how far the knee is from straight (degrees), how far apart the feet are, and whether the heels are up */
    const pose=(ready,speed)=>{scene.CAST=[];scene.Q=[];person(2,0,0,0,-speed,[0,-50],OFF,3,{dt:0,t:0,ready});const u=scene.CAST[0].u,p=k=>[0,1,2].map(i=>u[k+i]),[H,K,A]=[6*16,6*16+4,6*16+8].map(p),R=p(7*16+8),d=(a,b)=>a.map((v,i)=>v-b[i]),l=a=>Math.hypot(...a),a=d(K,H),b=d(A,K);
      return{knee:Math.acos((a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/l(a)/l(b))*57.3,feet:Math.abs(A[0]-R[0]),hip:H[1]}};
    return{ready:pose(1,0),relaxed:pose(0,0),running:pose(1,5),runningOnly:pose(0,5)}});
  assert.ok(r.ready.knee>40&&r.ready.knee<90,`knees bent ${r.ready.knee.toFixed(0)} degrees`);assert.ok(r.ready.feet>.35,`feet ${r.ready.feet.toFixed(2)} m apart`);assert.ok(r.ready.hip<r.relaxed.hip-.1,'hips drop');
  assert.deepEqual(r.running,r.runningOnly,'the stance is gone at a run');
});
test('nobody catches or blocks behind their own back, and arms never snap into place',async t=>{
  const g=await open(t,{size:[240,160],seed:11});
  const r=await g.page.evaluate(async()=>{const{scene}=await import('./src/draw/scene.js'),{world}=await import('./src/draw/world.js'),F=FV.F,ARM=8;FV.TUNE.layouts=0;let behind=0,jump=0,decided=0;
    for(let n=0;n<60;n++){FV.newRep();F.mode='live';F.t=1+(n%8)*.8;F.run=null;const T=F.play.o.find(q=>q.role==='T');
      if(n%3)FV.throwAt({i:1+n%6});else FV.throwAt({x:6+(n*7)%30,y:T.y+10+(n*5)%22});if(!F.run||!['catch','dblock'].includes(F.run.result.kind))continue;decided++;let before=null;
      for(F.t=Math.max(0,F.run.hit-1.2);F.t<Math.min(F.run.t,F.run.hit+.7);F.t+=1/72){world(1/72);const now=[];
        for(const{m,u}of scene.CAST)for(const a of[ARM,ARM+1]){const k=a*16,l=Math.hypot(u[140],u[142])||1,ahead=((u[k+8]-u[k])*u[140]+(u[k+10]-u[k+2])*u[142])/l; // how far the hand is in front of the shoulder
          if(u[k+9]>u[k+1]-.1)behind=Math.max(behind,-ahead);now.push([m,u[k+8],u[k+9],u[k+10]])}
        before?.forEach((w,i)=>{const v=now[i];if(v&&v[0]===w[0])jump=Math.max(jump,Math.hypot(v[1]-w[1],v[2]-w[2],v[3]-w[3]))});before=now}}
    return{behind,jump,decided}});
  assert.ok(r.decided>25);assert.ok(r.behind<.1,`a raised hand was ${(r.behind*100).toFixed(0)} cm behind the shoulder`);assert.ok(r.jump<.35,`a hand jumped ${(r.jump*100).toFixed(0)} cm in one picture`);
});

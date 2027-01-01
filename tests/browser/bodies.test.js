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

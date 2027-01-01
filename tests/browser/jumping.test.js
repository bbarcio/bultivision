/* Jumping for joy after a goal: real legs, for the team and the fans. */
const test=require('node:test'),{open,assert}=require('./harness');
test('they bend, push off their toes, land softly, and nobody jerks or sinks into the grass',async t=>{
  const g=await open(t,{size:[240,160],seed:5});
  const r=await g.page.evaluate(async()=>{const{scene}=await import('./src/draw/scene.js'),{world}=await import('./src/draw/world.js'),F=FV.F,LEG=6,FOOT=2,real=performance.now.bind(performance),t0=real();let add=0;performance.now=()=>t0+add;
    FV.newRep();F.mode='party';F.paused=false;F.party={t:2.6,x:30,y:96,who:[1,2,3,4,5,6]};
    const who=Array.from({length:11},()=>({knee:[999,0],point:[999,-999],toe:[9,-9],hop:0})),leg=[9,0];let jump=0,bad=0,before=null;
    for(let f=0;f<200;f++){add+=1000/72;F.party.t=2.6+f/72;world(1/72);const now=[];
      scene.CAST.forEach((c,i)=>{const u=c.u,w=who[i],put=(a,v)=>{a[0]=Math.min(a[0],v);a[1]=Math.max(a[1],v)};if(u.some(v=>v!==v))bad++;
        for(const s of[0,1]){const k=(LEG+s)*16,p=o=>[0,1,2].map(m=>u[k+o+m]),[H,K,A]=[p(0),p(4),p(8)],d=(a,b)=>a.map((v,m)=>v-b[m]),l=a=>Math.hypot(...a),a=d(K,H),b=d(A,K),q=(FOOT+s)*16,size=l([u[q],u[q+1],u[q+2]]);
          put(leg,l(a)/size);put(leg,l(b)/size);put(w.knee,Math.acos(Math.min(1,(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/l(a)/l(b)))*57.3);put(w.point,-Math.asin(u[q+9]/size)*57.3);
          const toe=u[q+13]+u[q+9]*.16-u[q+5]*.014,heel=u[q+13]-u[q+9]*.08-u[q+5]*.014;put(w.toe,Math.min(toe,heel));now.push(A)}});
      before?.forEach((p,i)=>jump=Math.max(jump,Math.hypot(...p.map((v,m)=>v-now[i][m]))));before=now}
    performance.now=real;FV.newRep();return{who,leg,jump,bad,n:scene.CAST.length}});
  assert.equal(r.bad,0);assert.equal(r.n,11,'six teammates and five fans');assert.ok(r.leg[0]>.34&&r.leg[1]<.56,`legs from ${r.leg.map(v=>v.toFixed(2)).join(' to ')} m`);assert.ok(r.jump<.09,`a foot moved ${(r.jump*100).toFixed(0)} cm in one picture`);
  for(const[i,w]of r.who.entries()){const m=`#${i}: ${JSON.stringify(w)}`;assert.ok(w.knee[1]>60&&w.knee[0]<30,'knees bend and straighten '+m);assert.ok(w.point[0]<5&&w.point[1]>40,'ankles go from flat to pointed '+m);assert.ok(w.toe[0]>-.035&&w.toe[0]<.03,'feet meet the grass '+m);assert.ok(w.toe[1]>.08,'they leave the ground '+m)}
});

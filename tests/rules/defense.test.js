const test=require('node:test'),assert=require('node:assert'),E=require('./load-engine')(),{TUNE,PRESETS,Rep}=E;
const at=(x,y,hips)=>({x,y,vx:0,vy:0,hips,run:false}),speed=D=>Math.hypot(D.vx,D.vy);
const turn=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const go=(D,to,see,secs)=>{for(let t=0;t<secs;t+=TUNE.dt)E.footwork(D,to(t),see(t));return D};
/* hips: 0 faces upfield, a quarter turn faces right */
const still=(x,y)=>()=>({x,y,vx:0,vy:0});

test('forward is fastest, sideways and backward are slower',()=>{
  assert.equal(E.pace(0),TUNE.top);
  assert.equal(E.pace(Math.PI/2),TUNE.shuffle);
  assert.equal(E.pace(Math.PI),TUNE.backpedal);
  for(let a=0;a<Math.PI;a+=.05)assert.ok(E.pace(a)<=TUNE.top&&E.pace(a)>=Math.min(TUNE.shuffle,TUNE.backpedal));
});
test('a small move is a shuffle: hips stay on the cutter',()=>{
  const D=go(at(20,50,0),()=>[20.7,50],still(20,55),.6);
  assert.equal(D.run,false);assert.ok(turn(D.hips,0)<.3);assert.ok(D.x>20.4);
});
test('a cutter running deep past him makes him turn and run',()=>{
  const c=t=>({x:20,y:48+7*t,vx:0,vy:7}),D=at(20,50,Math.PI);
  let back=0;for(let t=0;t<1.5;t+=TUNE.dt){E.footwork(D,[20,50+7*t],c(t));if(D.vy>.5&&turn(D.hips,0)>Math.PI/2)back++}
  assert.ok(back>3,'first steps are backward');assert.ok(D.run);assert.ok(turn(D.hips,0)<.2);assert.ok(speed(D)>6.5);
});
test('hips never turn faster than the limit',()=>{
  const D=at(20,50,0);let was=D.hips;
  for(let k=0;k<200;k++){const a=k%40<20?1:-1;E.footwork(D,[20+a*9,50],{x:20+a*9,y:50,vx:a*7,vy:0});assert.ok(turn(D.hips,was)<=TUNE.hipTurn*TUNE.dt+1e-9);was=D.hips}
});
test('hips turned the wrong way cost him ground',()=>{
  const see=t=>({x:20+7*t,y:52,vx:7,vy:0}),right=go(at(20,50,Math.PI/2),()=>[40,50],see,1),wrong=go(at(20,50,-Math.PI/2),()=>[40,50],see,1);
  assert.ok(right.x-wrong.x>.5,`only ${(right.x-wrong.x).toFixed(2)} yd`);
});
test('a hard fake opens his hips, a soft one does not',()=>{
  const see=v=>t=>({x:20,y:52,vx:t<.3?v:0,vy:0}),hard=go(at(20,50,0),()=>[20.6,50],see(3.3),.28),soft=go(at(20,50,0),()=>[20.6,50],see(1.2),.28);
  assert.ok(turn(hard.hips,0)>.8);assert.ok(turn(soft.hips,0)<.35);
});
test('in real plays a defender never outruns his feet',()=>{
  for(const P of PRESETS)for(const seed of[1,2,3]){const r=new Rep(P,seed);while(r.step())r.d.forEach((D,i)=>{if(i===r.T)return;
    const v=speed(D),slowing=D.was>v;if(v>1&&!slowing)assert.ok(v<=E.pace(turn(Math.atan2(D.vx,D.vy),D.hips))+.9,`${P.id} ${seed} #${i} ${v.toFixed(1)}`);D.was=v})}
});
test('the pictures know which way each defender faces, and it survives a catch',()=>{
  const r=new Rep(PRESETS[0],4);while(r.step());const N=r.o.length,f=r.frames.at(-1);
  r.d.forEach((D,i)=>{if(i!==r.T)assert.ok(Math.abs(f[N*8+4+i]-D.hips)<1e-5)});
  let c=null;for(let s=1;s<60&&!c;s++)for(let i=1;i<7&&!c;i++){const q=E.runThrow(PRESETS[0],s,2.5,{i});if(q.result.kind==='catch'&&!q.result.goal)c=q}
  const n=E.carryOn(PRESETS[0],PRESETS[0],c),next=new Rep(n.play,1,n.init);
  next.d.forEach((D,i)=>assert.equal(D.hips,c.d[i].hips));
});
test('a hard fake is worth real ground, whichever way it goes',()=>{const{worth,CASES}=require('./fakes');
  for(const[name,st,to,fk]of CASES){const w=worth(E,st,to,fk)-worth(E,st,to,null);assert.ok(w>.4&&w<3,`${name}: ${w.toFixed(2)} yd`)}
});

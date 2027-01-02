const test=require('node:test'),{open,assert}=require('./harness');
test('pointing and pressing on the headset menu',async t=>{
  const g=await open(t,{vr:true,size:[1200,520]}),{page,wait,press}=g;await wait(200);
  const state=()=>page.evaluate(()=>({menu:!!FV.F.intro,practice:!!FV.F.prac,pick:FV.F.pick??null,thrown:!!FV.F.run}));
  /* aim the right hand at a spot on the 1024 x 720 panel */
  const aim=async(X,Y)=>{await page.evaluate(([X,Y])=>{const p=FV.F.panelAt,u=X/512-1,v=1-Y/360,c=[p[0]+p[4]*u*.62,p[1]+v*.436,p[2]-p[3]*u*.62],o=[.25,1.15,-.25];__x.pos=[o[0]+FV.F.base[0],o[1],o[2]+FV.F.base[1]];
    const d=c.map((q,i)=>q-o[i]),l=Math.hypot(...d),z=d.map(q=>-q/l),h=Math.hypot(z[0],z[2]),x=[z[2]/h,0,-z[0]/h],y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];__x.roll=__x.yaw=0;__x.B=[x,y,z]},[X,Y]);await wait(300)};
  await aim(500,300);await press(0);let s=await state();assert.ok(s.menu&&!s.practice&&!s.pick,'the trigger on the words does nothing');
  await page.evaluate(()=>{__x.B=[[1,0,0],[0,1,0],[0,0,1]];__x.pos=[1.5,1,-.3]});await wait(200);await press(0);assert.ok((await state()).menu,'pointing away does nothing');
  await aim(525,630);assert.equal((await state()).pick,'practice','Practice lights up');
  await press(0);s=await state();assert.ok(s.practice&&!s.menu&&!s.thrown,'it opens practice without a stray throw');
  await press(5);s=await state();assert.ok(s.menu&&!s.practice,'the upper button goes back');
  await aim(845,530);await press(0);assert.ok((await state()).menu);assert.equal(await page.evaluate(()=>FV.F.tpl.force),'straight','picks straight up and stays on the menu');
  const offense=()=>page.evaluate(()=>[FV.F.tpl.id,FV.F.play.id,JSON.parse(localStorage.getItem('field-vision-1')).lib[JSON.parse(localStorage.getItem('field-vision-1')).cur].id]);
  for(const[x,id]of[[585,'ho'],[855,'hex'],[315,'vert']]){await aim(x,445);await press(0);assert.ok((await state()).menu,'picking an offense stays on the menu');assert.deepEqual(await offense(),[id,id,id])}
  await aim(570,530);await press(0);for(const x of[585,855,315]){await aim(x,445);await press(0);assert.equal(await page.evaluate(()=>FV.F.tpl.force),'backhand','the force stays when the offense changes')}
  await aim(845,530);await press(0);
  const pull=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('field-vision-1')).pull);await aim(830,630);await press(0);assert.ok((await state()).menu);assert.equal(await pull(),true,'the pull turns on, and the menu stays');await press(0);assert.equal(await pull(),false,'and off');
  await aim(210,630);assert.equal((await state()).pick,'game','Play lights up');
  await press(0);s=await state();assert.ok(!s.menu&&!s.practice&&!s.thrown,'it starts a game without a stray throw');
  assert.deepEqual(await page.evaluate(()=>[FV.F.play.force,FV.F.sc.rep.open]),['straight',0],'the game plays with straight up');await wait(900);
  const[x,y]=await page.evaluate(()=>{const F=FV.F,all=F.sc.rep.frames,f=all[Math.round(F.t*60)]||all.at(-1),N=F.play.o.length,t=F.play.o.findIndex(q=>q.role==='T'),k=(N+t)*4;return[f[k]-f[t*4],f[k+1]-f[t*4+1]]});
  assert.ok(Math.abs(x)<.2&&y>.9,'the marker stands square in front');
  await press(5);assert.ok((await state()).menu,'the upper button opens the menu from a game');await press(4);assert.ok((await state()).practice,'the lower button still opens practice');
});

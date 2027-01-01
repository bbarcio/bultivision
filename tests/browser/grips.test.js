/* Changing grip or stepping isn't a throw. Swinging is. */
const test=require('node:test'),{open,assert}=require('./harness');
const FORE=[1,0],BACK=[0,1],OPEN=[0,0],BOTH=[1,1]; // trigger, grip button
/* ev: [ms, buttons]. hand and body: how fast each moves, metres a second */
const MOVES=[
  ['a pivot step, then let go',{ev:[[-150,FORE],[200,OPEN]],body:[1.8,0,0]},false],
  ['a pivot with a switch, forehand to backhand',{ev:[[-150,FORE],[150,OPEN],[260,BACK]],body:[1.5,0,0],hand:[-1.5,0,0]},false],
  ['a fast sweep, forehand to backhand, with a gap',{ev:[[-150,FORE],[200,OPEN],[310,BACK]],hand:[-3.5,0,-1]},false],
  ['a fast sweep, backhand to forehand, with a gap',{ev:[[-150,BACK],[200,OPEN],[400,FORE]],hand:[3.5,0,-1]},false],
  ['a fast sweep, backhand to forehand, overlapping',{ev:[[-150,BACK],[150,BOTH],[220,FORE]],hand:[3.5,0,-1]},false],
  ['a fast sweep, forehand to backhand, overlapping',{ev:[[-150,FORE],[150,BOTH],[220,BACK]],hand:[-3.5,0,-1]},false],
  ['a real throw while stepping',{ev:[[-150,FORE],[210,OPEN]],hand:[0,0,-5],body:[0,0,-1]},true],
  ['a real soft toss',{ev:[[-150,BACK],[210,OPEN]],hand:[0,0,-2.2]},true],
  ['a real throw, both down, grip up first',{ev:[[-150,BOTH],[190,FORE],[230,OPEN]],hand:[0,0,-5]},true],
  ['a real throw, both down, trigger up first',{ev:[[-150,BOTH],[190,BACK],[230,OPEN]],hand:[0,0,-5]},true]];
test('only a real swing throws the disc',async t=>{
  const g=await open(t,{vr:true});
  await g.page.evaluate(()=>{window.__move=({ev,hand=[0,0,0],body=[0,0,0],dur=400})=>new Promise(done=>{
    const buttons=__x.btn.right,head0=[0,1.7,0];let last=__x.t,pos=[.35,1.1,-.1],head=head0.slice();const t0=__x.t+200;
    __x.B=[[0,-1,0],[0,0,1],[-1,0,0]];__x.roll=__x.yaw=0;
    __x.script=t=>{const e=t-t0,dt=(t-last)/1000,s=e>0&&e<dur?Math.sin(Math.PI*e/dur):0;last=t; // starts and stops smoothly
      head=head.map((v,i)=>v+body[i]*s*dt);pos=pos.map((v,i)=>v+(body[i]+hand[i])*s*dt);__x.head=head.slice();__x.pos=pos.slice();
      for(const[ms,v]of ev)if(e>=ms){buttons[0]=v[0];buttons[1]=v[1]}
      if(e>dur+500){__x.script=null;const flew=!!FV.F.run||FV.F.mode==='report';buttons[0]=buttons[1]=0;__x.head=head0;setTimeout(()=>done(flew),100)}}})});
  for(const[name,move,flies]of MOVES){
    await g.page.evaluate(()=>{__x.script=null;__x.btn.right.fill(0);FV.F.intro=false;FV.newRep()});await g.until(()=>FV.F.mode==='live'&&FV.F.t>.2);
    assert.equal(await g.page.evaluate(m=>__move(m),move),flies,name)}
});

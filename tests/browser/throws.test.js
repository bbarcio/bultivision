/* Eighteen ways to swing, and which throw each one should be. */
const test=require('node:test'),{open,assert}=require('./harness');
const FLICK=[[0,-1,0],[0,0,1],[-1,0,0]],rad=d=>d/57.3; // the palm-up grip
const turn=(B,a)=>B.map(([x,y,z])=>[Math.cos(a)*x+Math.sin(a)*z,y,-Math.sin(a)*x+Math.cos(a)*z]),roll=(B,a)=>B.map(([x,y,z])=>[Math.cos(a)*x-Math.sin(a)*y,Math.sin(a)*x+Math.cos(a)*y,z]);
/* name, the throw it should be (null = an ordinary flick or backhand), the swing, how far the wrist rolls over late */
const SWINGS=[
  ['hammer 130','hammer',{roll:rad(130),from:[.25,1.9,.15],v:8,d:[0,-.25,-1]}],
  ['hammer 105, steep','hammer',{roll:rad(105),from:[.3,1.95,.15],v:9,d:[0,-.3,-1]}],
  ['hammer beside the ear','hammer',{roll:rad(125),from:[.35,1.68,.1],v:8,d:[0,0,-1]}],
  ['hammer, slow finger','hammer',{roll:rad(130),from:[.25,1.9,.15],v:8,d:[0,-.4,-1],late:90}],
  ['scoober 170','scoober',{roll:rad(170),from:[-.35,1.4,-.1],v:6,d:[.1,.1,-1]}],
  ['scoober 150, head high','scoober',{roll:rad(150),from:[-.3,1.6,-.1],v:7,d:[.1,0,-1]}],
  ['scoober from the shoulder','scoober',{roll:rad(165),from:[-.25,1.25,-.1],v:6,d:[0,.1,-1]}],
  ['flick, flat',null,{v:6}],
  ['flick, wrist rolls over late',null,{v:6,late:60},170],
  ['flick, palm down the whole time',null,{v:6,roll:rad(170)}],
  ['flick across the body, rolls over',null,{v:6,from:[.3,1.15,0],d:[-.7,.1,-1],late:60},170],
  ['flick high, palm up',null,{v:6,from:[.45,1.75,0]}],
  ['flick high across, palm up',null,{v:6,from:[-.2,1.4,0]}],
  ['flick low',null,{v:6,from:[.5,.5,0]}],
  ['backhand, left, palm down',null,{v:6,b:[1],from:[-.4,1.3,0],roll:rad(170)}],
  ['inside-out 25, handle out',null,{v:7,B:roll(FLICK,rad(-25))}],
  ['inside-out 25, handle 45',null,{v:7,B:turn(roll(FLICK,rad(-25)),rad(45))}],
  ['outside-in 25, handle 45',null,{v:7,B:turn(roll(FLICK,rad(25)),rad(45))}]];
for(const half of[0,1])test(`every swing is read as the right throw (${half+1} of 2)`,{concurrency:true},async t=>{
  const g=await open(t,{vr:true});await g.press(4);
  for(const[name,want,swing,rollsOver]of SWINGS.filter((_,i)=>i%2===half)){
    await g.until(()=>FV.F.mode==='live'&&!FV.F.run);
    const got=await g.page.evaluate(async([swing,over])=>{const before=FV.F.prac.n,done=__swing(swing);
      if(over){const script=__x.script,t0=__x.t;__x.script=t=>{script(t);__x.roll=(over/57.3)*Math.max(0,Math.min(1,(t-t0-400)/80))}}
      await done;const P=FV.F.prac;return P.n>before?P.log[0]:{none:P.msg}},[{B:FLICK,...swing},rollsOver]);
    assert.ok(!got.none,`${name}: no throw. ${got.none}`);
    assert.equal(['hammer','scoober'].includes(got.grip)?got.grip:null,want,name);
    assert.ok(got.yd>5&&got.yd<60,`${name} went ${got.yd} yards`)}
});

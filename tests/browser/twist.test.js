/* Twisting the handle, like a screwdriver, tips the disc: the picture and the throw. */
const test=require('node:test'),{open,assert}=require('./harness');
const twist=([X,Y,Z],deg)=>{const a=deg/57.3,c=Math.cos(a),s=Math.sin(a);return[X.map((v,i)=>v*c+Y[i]*s),Y.map((v,i)=>v*c-X[i]*s),Z]};
const FORE=[[0,-1,0],[0,0,1],[-1,0,0]],        // palm up, handle out to the right
  ALONG=twist([[0,1,0],[1,0,0],[0,0,-1]],206.6), // backhand, palm up, handle along the throw
  ACROSS=twist([[0,1,0],[0,0,1],[1,0,0]],206.6); // backhand, palm up, handle across the throw
test('the disc in your hand turns with it, all the way round, in both grips',async t=>{
  const g=await open(t,{vr:true});
  for(const[grip,hand]of[['fore',FORE],['back',ALONG],['back',ACROSS]]){
    const tops=await g.page.evaluate(([grip,hands])=>hands.map(B=>Array.from(FV.discPose([...B[0],0,...B[1],0,...B[2],0,0,1,0,1],grip).slice(4,7))),[grip,Array.from({length:72},(_,k)=>twist(hand,k*5))]);
    assert.ok(hand[0][1]<-.8&&tops[0][1]>.999,`${grip}: palm up, the disc is flat and right side up`);
    tops.forEach((v,k)=>{const w=tops[(k+1)%72],step=Math.acos(Math.min(1,v[0]*w[0]+v[1]*w[1]+v[2]*w[2]))*57.3;assert.ok(Math.abs(step-5)<.1,`${grip}: 5 degrees of twist at ${k*5} moved the disc ${step.toFixed(1)}`)})}
});
test('a twisted disc flies the way it looks, and a level one still flies flat',async t=>{
  const g=await open(t,{vr:true});await g.press(4);
  const toss=async(hand,deg,button)=>{await g.until(()=>FV.F.mode==='live'&&!FV.F.run);const B=twist(hand,deg);
    return g.page.evaluate(async([B,b])=>{const n=FV.F.prac.n;await __swing({B,b:[b],v:7,from:[b?-.1:.45,1.15,.05]});const P=FV.F.prac,top=FV.discPose([...B[0],0,...B[1],0,...B[2],0,0,1,0,1],b?'back':'fore');
      return{...(P.n>n?P.log[0]:{none:P.msg}),right:Math.asin(top[4])*57.3,back:Math.asin(top[6])*57.3}},[B,button])}; // right: how far the disc you see tips to the right. back: front edge up
  const flatF=await toss(FORE,0,0),flatB=await toss(ALONG,0,1);assert.ok(Math.abs(flatF.tilt)<1&&Math.abs(flatB.tilt)<1);
  for(const deg of[-25,25]){const q=await toss(ALONG,deg,1);assert.ok(Math.abs(Math.abs(q.tilt)-25)<1,`backhand outside edge: ${q.tilt}`);assert.ok(Math.abs(q.tilt-q.right)<1,`you see ${q.right}, it flies ${q.tilt}`)}
  for(const[name,hand,button,flat]of[['forehand',FORE,0,flatF],['backhand',ACROSS,1,flatB]]){
    const a=await toss(hand,45,button),b=await toss(hand,-45,button),[down,up]=a.back<b.back?[a,b]:[b,a];
    assert.ok(Math.abs(down.tilt)<1,name);assert.ok(down.yd<flat.yd-4&&up.ft>down.ft,`${name}: front edge down ${down.yd} yards, up ${up.yd}, flat ${flat.yd}`)
    const little=await toss(hand,12,button);assert.ok(Math.abs(little.yd-flat.yd)<1.5,`${name}: a small twist is forgiven, ${little.yd} and ${flat.yd}`)}
});

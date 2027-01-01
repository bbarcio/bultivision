/* What happens to a throw a little behind a cutter? node tests/rules/behind.js [another copy of the game] [1, 1.4 or 1.9: just those]
   Throws real swings that pass 0 to 3 yards behind a running cutter. Some would come down right there, and some are harder and would fly on past. */
const load=require('./load-engine');
/* a swing along the line to x, y that would come down `past` times as far away. T = when it gets to x, y */
function swingTo(E,r,x,y,past=1){const rx=.35,ry=.1,rh=1.1,T=r.o[r.T],sx=T.x+rx,sy=T.y+ry,L=Math.hypot(x-sx,y-sy),fly=h=>r.flight({h,el:.03,tilt:0,grip:'fore',dx:0,dy:1},rh);let lo=1.3,hi=14;
  for(let k=0;k<22;k++){const h=(lo+hi)/2;if(fly(h).L<L*past)lo=h;else hi=h}const f=fly(lo);if(Math.abs(f.L-L*past)>1)return null;
  const k=f.pts.findIndex(p=>Math.hypot(p[0],p[1])>=L-.1),p=f.pts[k];if(k<0||p[2]>2.3)return null; // too high to catch there
  const a=Math.atan2(x-sx,y-sy)-Math.atan2(p[1],p[0]);return{th:{rx,ry,rh,arm:1.1,sw:{h:lo,el:.03,tilt:0,grip:'fore',dx:Math.sin(a),dy:Math.cos(a)}},T:k*E.TUNE.dt}}
/* tries it at every moment a cutter is running hard. Gives back what that cutter did. */
function throwsBehind(E,back,past,{reps=4,defense=false}={}){const out=[];
  for(const P of E.PRESETS)for(let s=1;s<=reps;s++){const r=new E.Rep(P,s*13);let n=0;
    while(r.step()){if(++n%24||r.t<.5||r.t>8)continue;r.o.forEach((q,i)=>{const v=Math.hypot(q.vx,q.vy);if(i===r.T||q.st!=='go'||v<5)return;const T=r.o[r.T];
      let w=.8,S;for(let k=0;k<5;k++){const x=q.x+q.vx*w-q.vx/v*back,y=q.y+q.vy*w-q.vy/v*back;if(x<2||x>38||y<2||y>108||Math.hypot(x-T.x,y-T.y)<7||Math.hypot(x-T.x,y-T.y)>32)return;S=swingTo(E,r,x,y,past);if(!S)return;w=S.T}
      const c=r.clone();if(!defense)c.defense=()=>{};c.throwIt(S.th);c.disc.blocked=false; // without defenders moving, this is only about the cutter
      const u=[q.vx/v,q.vy/v];let turned=null;while(c.step()){const p=c.o[i];if(turned===null&&p.vx*u[0]+p.vy*u[1]<v*.8)turned=c.t-c.thrown}
      out.push({mine:c.disc.to===i,kind:c.result.kind,byMe:c.result.kind==='catch'&&c.result.i===i,turned})})}}
  return out}
module.exports={throwsBehind};
if(require.main===module){const E=load(process.argv[2]);for(const past of process.argv[3]?[+process.argv[3]]:[1,1.4,1.9])for(const back of[0,1,2,3]){const a=throwsBehind(E,back,past),d=throwsBehind(E,back,past,{defense:true}),pc=(a,f)=>(a.filter(f).length/a.length*100).toFixed(0).padStart(3)+'%';
  console.log(['lands there  ','flies on 1.4x','flies on 1.9x'][[1,1.4,1.9].indexOf(past)],`| ${back} yd behind |`,String(a.length).padStart(3),'throws | goes for it',pc(a,q=>q.mine),'| catches it',pc(a,q=>q.byMe),'| a teammate does',pc(a,q=>q.kind==='catch'&&!q.byMe),'|| with defense: he catches',pc(d,q=>q.byMe),'D gets it',pc(d,q=>q.kind==='dblock'))}}

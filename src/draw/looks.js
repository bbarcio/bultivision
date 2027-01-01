/* What each athlete looks like: build, kit, face and hair. */
import {clamp, hyp} from '../rules/math.js';
import {V3, blend, cross, shade, unit} from './vectors.js';

const SKIN=[[.80,.60,.46],[.55,.37,.26],[.90,.72,.58],[.68,.48,.35],[.42,.28,.20]],HAIR=[[.13,.09,.07],[.30,.18,.09],[.08,.07,.07],[.55,.38,.20],[.66,.50,.28],[.45,.18,.09]];
export const OFF={shirt:[.95,.94,.88],short:[.10,.27,.24],num:[.08,.25,.22]},DEF={shirt:[.88,.29,.19],short:[.16,.12,.14],num:[1,.96,.90]};
/* ---------- the athletes' bodies ----------
   Each player's skin, kit, hair and face is built once, at the start. Every frame only their joints move: PARTS sets of four directions per player,
   and the graphics chip bends the skin over them. Stiff parts (chest, head, feet, hands) get three directions and a center. Bending parts (legs, arms,
   sleeves, ponytail, neck) get three joints and which way is front. */
export const PARTS=14,CHEST=0,HEAD=1,FOOT=2,HAND=4,LEG=6,ARM_=8,SLEEVE=10,TAIL=12,NECK=13,SKIN_M=0,CLOTH=1,HAIR_M=2;
/* inches tall, 5'8" to 6'3", most near the middle. The body is modeled at 70.2 */
export const TALL=[70,68.5,73,69.5,71,71,75],tallOf=id=>TALL[(id<20?id:id+3)%7]/70.2;
/* the head, chin to crown: height, half-width, how far forward, half-depth */
const SKULL=[[-.120,.018,.050,.018],[-.108,.040,.040,.042],[-.085,.056,.022,.068],[-.045,.068,.008,.088],[0,.074,0,.096],[.040,.076,-.004,.099],[.078,.067,-.007,.088],[.104,.046,-.008,.060],[.119,.012,-.008,.014]];
const skullAt=y=>{let j=1;while(j<SKULL.length-1&&y>SKULL[j][0])j++;const a=SKULL[j-1],b=SKULL[j],u=clamp((y-a[0])/(b[0]-a[0]),0,1);return a.map((v,i)=>v+(b[i]-v)*u)};
export function shape(id,kit,near){
  const V=[],I=[],N=near?16:8,her=id%2===1,off=kit===OFF,sk=SKIN[id*7%5],dark=sk[0]<.6,hr=HAIR[dark?id%2*2:id*5%6],wS=her?.90:1.04,wH=her?1.05:1,big=[1,.94,1.07,.97,1.03,.92,1.06][id%7],trim=kit.trim||(off?[.10,.42,.38]:[.45,.10,.08]),sock=off?[.96,.96,.94]:[.16,.12,.14],shoe=[[.95,.95,.97],[.12,.13,.16],[.90,.35,.20],[.25,.55,.85]][id%4],ks=kit.shirt;
  /* a skin stretched over rings. Each ring: {p: points, c: center, k: colour, or colour by how far round, t: how far along} */
  const skin=(part,mat,rings,len)=>{const n=rings[0].p.length,m=rings.length,b=V.length/13;
    for(let j=0;j<m;j++)for(let i=0;i<=n;i++){const P=q=>rings[clamp(q,0,m-1)].p,p=P(j)[i%n],out=V3(p,rings[j].c);let w=cross(V3(P(j)[(i+1)%n],P(j)[(i+n-1)%n]),V3(P(j+1)[i%n],P(j-1)[i%n]));if(hyp(...w)<1e-9)w=out;w=unit(w);if(w[0]*out[0]+w[1]*out[1]+w[2]*out[2]<0)w=w.map(v=>-v);const k=rings[j].k;
      V.push(p[0],len?p[1]/len:p[1],p[2],...w,...(k instanceof Function?k(i/n):k),mat,i/n,rings[j].t,part)}
    for(let j=0;j<m-1;j++)for(let i=0;i<n;i++){const a=b+j*(n+1)+i,c=a+n+1;I.push(a,c,a+1,c,c+1,a+1)}};
  const hoop=(c,a,b,k,t,o)=>{const{n=N,sq=2,U=[1,0,0],W=[0,0,1]}=o||{},p=[];for(let i=0;i<n;i++){const h=i/n*Math.PI*2,x=Math.cos(h),y=Math.sin(h),e=2/sq,X=Math.sign(x)*Math.abs(x)**e*a,Y=Math.sign(y)*Math.abs(y)**e*b;p.push(c.map((v,m)=>v+U[m]*X+W[m]*Y))}return{p,c,k,t}};
  const egg=(part,c,r,k,mat)=>{const m=near?6:4;skin(part,mat||0,Array.from({length:m+1},(_,j)=>{const a=(j/m-.5)*Math.PI;return hoop([c[0],c[1]+Math.sin(a)*r[1],c[2]],Math.cos(a)*r[0],Math.cos(a)*r[2],k,j/m,{n:near?10:6})}))};
  const tube=(part,a,b,r,k)=>{const d=unit(V3(b,a)),s=unit(Math.abs(d[1])<.9?cross(d,[0,1,0]):cross(d,[1,0,0]));skin(part,0,[[0,.2],[.02,1],[.98,1],[1,.2]].map(([t,m])=>hoop(blend(a,b,t),r*m,r*m,k,t,{n:6,U:s,W:cross(s,d)})))};
  /* bending parts. Each ring: [how far along: 0 first joint, 1 the bend, 2 the end; half-width; half-depth; how far forward; colour] */
  const limb=(part,mat,len,rings,n=N)=>skin(part,mat,rings.map(([t,a,b,o,k])=>hoop([0,t*len,o],a,b,k,t,{n})),len);
  for(const s of[0,1]){
    const g=big*(her?.94:1),G=big*(her?.84:1),top=id%3?1.66:1.42,stripe=u=>{const q=(u+(s?0:.5))%1;return Math.min(q,1-q)<.06?[.93,.93,.88]:kit.short};
    limb(LEG+s,SKIN_M,.45,[[.45,.066,.074,.006],[.72,.056,.064,.006],[.9,.049,.055,.008],[1,.048,.054,.010],[1.12,.046,.050,.002],[1.32,.052,.060,-.014],[1.5,.047,.053,-.012],[1.72,.034,.037,-.004],[1.9,.030,.033,0],[2.02,.031,.034,0]].map(([t,a,b,o])=>[t,a*g,b*g,o,sk]));
    limb(LEG+s,CLOTH,.45,[[top-.01,.030,.030,0,sock],[top,.051*g,.056*g,-.010,sock],[top+.06,.049*g,.053*g,-.009,off?trim:sock],[top+.10,.048*g,.051*g,-.008,sock],[1.8,.037*g,.040*g,-.002,sock],[2.02,.037,.040,0,sock]]);
    limb(LEG+s,CLOTH,.45,[[-.16,.060,.075,-.006,kit.short],[-.02,.084*wH,.104,-.008,kit.short],[.18,.096*wH,.108,-.002,stripe],[.42,.110,.116,.002,stripe],[.66,.107,.112,.004,stripe],[.86,.109,.116,.004,stripe],[.865,.102,.109,.004,shade(kit.short,.6)],[.83,.05,.05,.004,shade(kit.short,.35)]]);
    const sole=[[-.082,.016,.018,.040],[-.070,.032,.040,.040],[-.03,.037,.052,.046],[.02,.038,.050,.044],[.07,.043,.036,.030],[.12,.047,.028,.022],[.165,.040,.022,.016],[.187,.014,.010,.010]],up={W:[0,1,0]};
    skin(FOOT+s,0,sole.map(([z,w,h,y])=>hoop([0,y-.012,z],w,h,shoe,z,{...up,sq:2.4})));skin(FOOT+s,0,sole.map(([z,w])=>hoop([0,-.014,z],w*1.07,.011,[.97,.97,.97],z,up)));
    if(near)for(let q=0;q<3;q++)tube(FOOT+s,[-.022,.083-q*.012,.035+q*.022],[.022,.083-q*.012,.035+q*.022],.0045,[.97,.97,.97]);
    limb(ARM_+s,SKIN_M,.28,[[.50,.030,.034,0],[.55,.043,.050,.003],[.78,.038,.041,0],[1,.036,.038,-.002],[1.2,.039,.041,0],[1.45,.034,.036,0],[1.75,.025,.027,0],[1.93,.022,.025,0]].map(([t,a,b,o])=>[t,a*G,b*G,o,sk]));
    const Q=G*1.08;limb(SLEEVE+s,CLOTH,.2,[[0,.060,.070,0,ks],[.3,.068*G,.076*G,0,ks],[.65,.066*G,.074*G,0,ks],[.9,.065*G,.071*G,0,ks],[1.05,.066*G,.071*G,0,ks],[1.2,.065*Q,.070*Q,0,ks],[1.4,.063*Q,.069*Q,-.002,ks],[1.55,.063*Q,.070*Q,-.003,ks],[1.555,.063*Q,.070*Q,-.003,trim],[1.62,.064*Q,.071*Q,-.003,trim],[1.625,.056*G,.062*G,0,shade(ks,.55)],[1.59,.03,.03,0,shade(ks,.4)]]);
    /* a hand: x toward the thumb, y toward the fingertips, z out of the palm */
    const hc=id%4===1?[.13,.13,.15]:sk;skin(HAND+s,0,[[-.01,.021,.019],[.02,.031,.017],[.05,.037,.016],[.078,.036,.013],[.084,.030,.008]].map(([y,a,b])=>hoop([0,y,0],a*G,b,hc,y)));
    const finger=(pts,r)=>skin(HAND+s,0,pts.map((c,i)=>hoop(c,r[i],r[i],hc,i,{n:6}))),c1=.42;
    if(near)for(let q=0;q<4;q++){const x=(q-1.5)*.0175*G,l=q===3?.84:1;finger([[x,.074,0],[x,.074+.028*l,.010*l],[x,.074+.050*l,.026*l],[x,.074+.064*l,.042*l],[x,.074+.066*l,.045*l]],[.0086,.0083,.0078,.0066,.002])}
    else skin(HAND+s,0,[[0,.033,.012],[.03,.033,.011],[.055,.026,.009],[.066,.008,.004]].map(([y,a,b])=>hoop([0,.074+y,y*c1],a*G,b,hc,y)));
    finger([[.018,.014,0],[.036,.036,.004],[.046,.056,.010],[.049,.076,.016],[.049,.080,.017]],[.012,.0115,.0102,.008,.002]);
    if(s&&id%5===2)limb(ARM_+s,CLOTH,.28,[[1.70,.020,.02,0],[1.705,.031*G,.033*G,0],[1.86,.029*G,.031*G,0],[1.865,.02,.02,0]].map(q=>[...q,[.95,.95,.92]]));
  }
  /* hips and shirt */
  const sq={n:N+6,sq:2.35};
  skin(CHEST,CLOTH,[[-.13,.05,.06],[-.10,.135*wH,.105],[-.04,.160*wH,.122],[.03,.162*wH,.120],[.088,.154,.113],[.092,.140,.10]].map(([h,a,b])=>hoop([0,h,-.002],a*big,b*big,kit.short,h,sq)));
  const side=u=>Math.min(Math.abs(u),Math.abs(u-.5),Math.abs(u-1))<.055?trim:ks;
  skin(CHEST,CLOTH,[[-.035,.12,.09,0,.45],[-.055,.186*wH,.158,-.012,.8],[-.049,.193*wH,.165,-.012,.95],[.03,.176*wH,.132,0,1],[.10,.163,.122,0,1],[.18,.155*(her?.95:1)+.010,.122,.002,1],[.27,.170*wS+.006,.127,her?.014:.006,1],[.36,.184*wS,.126,her?.012:.006,1],[.42,.186*wS,.116,0,1],[.455,.176*wS,.104,-.004,1],[.485,.146*wS,.090,-.008,1],[.515,.100,.074,-.008,1],[.54,.064,.060,-.006,1],[.545,.046,.046,-.004,.8]].map(([h,a,b,q,m])=>hoop([0,h,q],a*big,b*big,m===1?side:shade(ks,m),h,sq)));
  skin(CHEST,CLOTH,[[.518,.094,.074],[.535,.078,.068],[.547,.062,.060],[.548,.046,.046]].map(([h,a,b])=>hoop([0,h,-.006],a,b,trim,h)));
  /* neck and head */
  const nk=her?.88:1,hs=her?.96:1,Hd=(y,m=1)=>{const[,w,q,b]=skullAt(y);return[w*hs*m,q,b*hs*m]};limb(NECK,SKIN_M,.1,[[0,.046],[.7,.050],[1.4,.050],[2,.052]].map(([t,a])=>[t,a*nk,a*1.06*nk,0,t>1.5?shade(sk,.82):sk]));
  skin(HEAD,0,SKULL.map(([y,w,q,b])=>hoop([0,y*hs,q],w*hs*(her&&y<-.04?.93:1),b*hs,y<-.1?shade(sk,.9):sk,y,{n:N+4,sq:2.15})));
  /* hair. line = where it starts all the way round: forehead, up at the temples, down in front of the ears, over them, down to the neck.
     thick = how far it stands off the head: u goes 0 at the hairline to 1 on top, h is the way round (front = a quarter turn) */
  const cap=id%7===5,style=cap?'cap':her?['tail','bun','bob'][(id>>1)%3]:['short','curly','buzz','swept'][(id>>1)%4],nape=her&&style!=='bob'?-.055:-.078;
  const line=h=>{const f=Math.sin(h),c=Math.abs(Math.cos(h)),w=.0035*Math.sin(h*23+id)+.002*Math.sin(h*41);if(f>.25)return .070+.016*Math.exp(-(((c-.72)/.16)**2))-.055*clamp((c-.86)/.11,0,1)+w;return f>-.1?.012+w:style==='bob'?-.085+w:blend([.018],[nape],clamp((-f-.1)/.45,0,1))[0]+w};
  const bump=(h,u,a)=>a*(Math.sin(h*7+u*9+id)*Math.sin(u*11+h*3)+.6*Math.sin(h*13-u*17+id*2));
  const thick={short:(h,u)=>.006+.020*u+.010*u*Math.max(0,Math.sin(h))+bump(h,u,.0045),curly:(h,u)=>.016+.024*Math.sqrt(u)+bump(h*1.7,u*1.8,.008),buzz:()=>.0035,swept:(h,u)=>.007+.026*u+.014*u*Math.sin(h-.7)+bump(h,u,.003),tail:(h,u)=>.006+.008*u+bump(h,u,.0015),bun:(h,u)=>.006+.008*u+bump(h,u,.0015),bob:(h,u)=>.016+.010*u+.010*(1-u)*(Math.sin(h)<-.1?1:.2)+bump(h,u,.002),cap:()=>.007}[style];
  const wrap=(from,top,far,k,mat,m=near?34:18)=>{const J=near?10:6;skin(HEAD,mat,Array.from({length:J+1},(_,j)=>{const p=[];for(let i=0;i<m;i++){const h=i/m*Math.PI*2,u=j/J,lo=from(h),y=lo+(top-lo)*Math.sin(u*1.5708),e=far(h,u)*(j?1:.1),[w,q,b]=Hd(Math.min(y,.100)),z=clamp((y-.100)/(top-.100),0,1),r=Math.sqrt(Math.max(0,1-z*z));p.push([Math.cos(h)*(w+e)*r,y*hs+(u>.6?bump(h,u,style==='curly'?.006:style==='short'?.004:0):0),q+Math.sin(h)*(b+e)*r])}return{p,c:[0,.02,0],k,t:j/J}}))};
  const hk=style==='buzz'?blend(sk,hr,.72):hr;wrap(line,{short:.146,curly:.160,buzz:.1235,swept:.152,tail:.134,bun:.134,bob:.140,cap:.126}[style],thick,hk,HAIR_M);
  if(cap){wrap(()=>.046,.140,()=>.014,trim,CLOTH);skin(HEAD,0,[[0,.070,.001],[.03,.070,.006],[.06,.060,.006],[.085,.036,.005],[.092,.01,.002]].map(([z,w,h])=>hoop([0,.056-z*.18,.088+z],w,h,trim,z,{n:12,W:[0,1,0]})))}
  if(style==='bun')egg(HEAD,[0,.095,-.095],[.038,.036,.036],hr,HAIR_M);
  if(style==='tail'||cap&&her)limb(TAIL,HAIR_M,.1,[[-.1,.010,.010,0,hr],[.1,.017,.017,0,hr],[.6,.030,.027,0,hr],[1.2,.028,.024,0,hr],[1.7,.018,.014,0,hr],[2,.004,.004,0,hr]],near?10:6);
  if(id%7===3)skin(HEAD,CLOTH,[[.050,.004],[.052,.022],[.074,.022],[.076,.004]].map(([y,e])=>{const[w,q,b]=Hd(y);return hoop([0,y*hs,q],w+e,b+e,off?trim:[.95,.95,.92],y,{n:N+4})})); // headband
  /* face */
  const lip=[sk[0]*.80,sk[1]*.58,sk[2]*.55],brow=blend(hr,[.1,.07,.05],.3);
  skin(HEAD,0,[[.018,.007,.004],[-.005,.010,.011],[-.022,.0145,.017],[-.032,.012,.010],[-.036,.004,.003]].map(([y,w,h])=>hoop([0,y,.0905],w,h,sk,y,{n:near?10:6})));
  for(const s of[-1,1]){egg(HEAD,[s*.077*hs,-.006,-.004],[.008,.029,.018],sk);if(near){egg(HEAD,[s*.029,.016,.0785],[.0125,.0075,.0125],[.94,.94,.92]);egg(HEAD,[s*.029,.016,.0882],[.0056,.0056,.0044],[.13,.09,.06])}else egg(HEAD,[s*.029,.016,.084],[.009,.006,.008],[.20,.15,.12]);tube(HEAD,[s*.016,.033,.0925],[s*.046,.034,.0785],.0038,brow)}
  const[,jaw,deep]=Hd(-.062);egg(HEAD,[0,-.062*hs,jaw+deep-.009],[.021,.0058,.0130],lip); // on the front of this face, so nobody's mouth ends up under the skin
  if(!her&&id%3===0)skin(HEAD,HAIR_M,[[-.123,.022,.050,.022],[-.108,.043,.040,.045],[-.085,.059,.022,.0705],[-.070,.064,.015,.0770],[-.066,.060,.014,.070]].map(([y,w,q,b])=>hoop([0,y,q],w,b,blend(sk,hr,.55),y,{n:N+4,sq:2.15})));
  return{V:new Float32Array(V),I:new Uint16Array(I)}}

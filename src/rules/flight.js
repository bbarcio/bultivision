/* How the disc flies. */
import {clamp, hyp} from './math.js';
import {TUNE} from './settings.js';

/* A 175 g Ultra-Star in flight. The equations, weight and spin inertia are from Sarah Hummel's Ultra-Star study (UC Davis, 2003), with the
   wind-tunnel lift, drag and tipping numbers it uses (Potts and Crowther, 2002). Metres and seconds; x right, y along the throw, z up.
   Fast, the air pushes the nose down; slow, it pushes the nose up. The spin turns that push sideways, so a fast flat flick drifts left and
   then straightens or fades back right as it slows, and a backhand does the opposite. */
/* Below -10 and above 30 degrees nobody has published numbers, and an upside-down disc flies down there. Those ends are estimates,
   with TIP set so a right-hander's hammer does what players see: out to the right, then back if it has the distance. */
const LIFT=[0,-90,-.75,-45,-.7,-30,-.48,-20,-.225,-10,0,-3,.15,0,.45,5,.725,10,.975,15,1.2,20,1.45,25,1.675,30,1.2,45,0,90],DRAG=[1.15,-90,.85,-45,.5,-30,.3,-20,.15,-10,.08,-3,.1,0,.15,5,.26,10,.39,15,.57,20,.75,25,.92,30,1.15,45,1.3,90],TIP=[0,-90,-.19,-45,-.22,-30,-.19,-20,-.038,-10,-.022,-5,-.014,-3,-.006,0,-.006,3,-.002,6,0,9,.01,12,.022,15,.044,20,.06,23,.084,26,.11,30,.1,45,0,90];
const wind=(a,x)=>{let i=3;while(i<a.length-1&&x>a[i])i+=2;return a[i-3]+(a[i-1]-a[i-3])*clamp((x-a[i-2])/(a[i]-a[i-2]),0,1)};
export function ultraStar(speed,up,nose,tilt,way,h){ // way: 1 forehand, -1 backhand
  const X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hyp(...a)||1;return a.map(q=>q/l)},A=.058556,mass=.175,dia=.273,N=2,dt=TUNE.dt/N,W=.002352*TUNE.spin*Math.max(.8,speed/13.9),t=tilt||0,a0=up+nose;
  let v=[0,speed*Math.cos(up),speed*Math.sin(up)],p=[0,0,h],n=unit([Math.sin(t),-Math.sin(a0)*Math.cos(t),Math.cos(a0)*Math.cos(t)]);const out=[[0,0,h/.9144,...n]];
  for(let k=1;k<600*N;k++){const s=hyp(...v),d=v.map(q=>q/s),vn=v[0]*n[0]+v[1]*n[1]+v[2]*n[2],f=unit(v.map((q,i)=>q-vn*n[i])),left=X(n,f),at=-Math.asin(clamp(vn/s,-1,1))*57.3,q=.6125*s*s*A,l=unit(X(d,left)),
      tip=q*dia*wind(TIP,at)/W*way,dive=q*dia*Math.max(0,.004-.0004*at)/W,cl=q*wind(LIFT,at)/mass,cd=q*wind(DRAG,at)/mass;
    n=unit(n.map((c,i)=>c+(f[i]*dive-left[i]*tip)*dt));v=v.map((c,i)=>c+(cl*l[i]-cd*d[i]-(i===2?9.81:0))*dt);p=p.map((c,i)=>c+v[i]*dt);
    if(k%N===0||p[2]<.03)out.push([p[1]/.9144,p[0]/.9144,Math.max(.03,p[2]/.9144),...n]);if(p[2]<.03)break}
  out.push(out[out.length-1]);return out}

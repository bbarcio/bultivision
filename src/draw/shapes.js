/* Simple shapes: rods, balls, discs and flat pictures. */
import {hyp} from '../rules/math.js';
import {scene} from './scene.js';

const put=(m,a,b,c,d,k)=>{if(m.c>=m.max)return;m.data.set([a[0],a[1],a[2],0,b[0],b[1],b[2],0,c[0],c[1],c[2],0,d[0],d[1],d[2],1,k[0],k[1],k[2],k[3]??1],m.c++*20)};
/* how high the middle of the disc has to be for its rim to rest on the grass, tipped this way (y = its top side) */
export const discFloor=y=>.169*Math.sqrt(Math.max(0,1-y[1]*y[1]))+(y[1]>0?.034:.018)*Math.abs(y[1]);
/* the disc, from its three directions (y = out of the top) and its center. k = how big, 1 = real size. The last 0 in its color lets sunlight glow through the plastic, so it isn't dark from below */
export const discAt=(x,y,z,p,k)=>{const f=a=>a.map(v=>v*k);for(const[m,c]of[[scene.G.disc,[.90,1,1,0]],[scene.G.print,[.25,.78,.86]]])put(m,f(x),f(y),f(z),p,c)};
export const ballAt=(p,r,k,ry)=>put(scene.G.ball,[r,0,0],[0,ry||r,0],[0,0,r],p,k);
export function rodAt(p,q,r,k,r2,side){const y=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=hyp(...y)||1e-4,n=y.map(v=>v/l);let s=side||(Math.abs(n[1])>.9?[1,0,0]:[0,1,0]);
  const dt=s[0]*n[0]+s[1]*n[1]+s[2]*n[2];s=s.map((v,i)=>v-n[i]*dt);const sl=hyp(...s)||1;s=s.map(v=>v/sl);const t=[s[1]*n[2]-s[2]*n[1],s[2]*n[0]-s[0]*n[2],s[0]*n[1]-s[1]*n[0]];
  put(scene.G.rod,s.map(v=>v*r),y,t.map(v=>v*(r2||r)),p,k)}
export function face(c,rx,uy,w,h,uv,k,m){const v=(a,b,U,V)=>scene.Q.push(c[0]+rx[0]*w*a+uy[0]*h*b,c[1]+rx[1]*w*a+uy[1]*h*b,c[2]+rx[2]*w*a+uy[2]*h*b,U,V,k[0],k[1],k[2],k[3]??1,m);const[u0,v0,u1,v1]=uv;
  v(-1,-1,u0,v1);v(1,-1,u1,v1);v(1,1,u1,v0);v(-1,-1,u0,v1);v(1,1,u1,v0);v(-1,1,u0,v0)}
/* which part of the number sheet shows this digit, 0 to 9 */
export const digit=d=>[+d*100/1024,0,(+d*100+100)/1024,1];
export const flatDisc=(x,z,r,k,m,y)=>face([x,y||.012,z],[1,0,0],[0,0,-1],r,r,[0,0,1,1],k,m);
export function heldDisc(m){ /* m = matrix of hand or camera */
  const R=i=>[m[i],m[i+1],m[i+2]];discAt(R(0),R(4),R(8),R(12),1)}

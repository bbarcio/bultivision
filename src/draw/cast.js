/* Hands each athlete to the graphics chip. */
import {clamp} from '../rules/math.js';
import {gl} from './gl.js';
import {ARM_, CHEST, DEF, FOOT, HAND, HEAD, LEG, NECK, OFF, PARTS, SLEEVE, TAIL, shape} from './looks.js';
import {scene} from './scene.js';
import {digit, face} from './shapes.js';
import {FAN, HOME} from './sideline.js';
import {V3, along, blend, cross, unit} from './vectors.js';

/* working out all the shapes takes a moment, so it happens a piece at a time while the start page is up */
const SHAPES={},shapeOf=(id,far)=>SHAPES[id+(far?100:0)]||=shape(id,FAN[id]||(id<20?OFF:DEF),!far);
export const EVERYONE=()=>[0,1,2,3,4,5,6,20,21,22,23,24,25,26,...HOME.map(f=>f[0])];
(function warm(k){setTimeout(()=>{const a=EVERYONE(),n=a.length;if(k<2*n){shapeOf(a[k%n],k>=n);warm(k+1)}},30)})(0);
export function build(id,far){const{V,I}=shapeOf(id,far),vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,V,gl.STATIC_DRAW);[[3,0],[3,12],[4,24],[2,40],[1,48]].forEach(([n,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,52,o)});
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);gl.bindVertexArray(null);return{vao,n:I.length}} // everyone in this frame: {m: their body, u: their joints}
/* hand one athlete's joints to the graphics chip. J comes from person(); q is how tall they are, 1 = 5'10" */
export function body(id,x,z,J,kit,n,q){
  const{f,r,hip,sh,chestF,at,run,ph}=J,Y=[0,1,0],nod=J.nod||0,hu=Y.map((v,i)=>v*Math.cos(nod)-f[i]*Math.sin(nod)),hf=f.map((v,i)=>v*Math.cos(nod)+Y[i]*Math.sin(nod)),hd=along(along(J.hd,Y,-.12),hu,.12),tn=J.turn||0,hr=r.map((v,i)=>v*Math.cos(tn)-hf[i]*Math.sin(tn)),hv=hf.map((v,i)=>v*Math.cos(tn)+r[i]*Math.sin(tn)),u=new Float32Array(PARTS*16),far=(x-scene.EYE[0])**2+(z-scene.EYE[1])**2>170,set=(k,a,b,c,d,stiff)=>{[a,b,c,d].forEach((v,i)=>{const pt=stiff?i===3:i<3,o=(k*4+i)*4;for(let m=0;m<3;m++)u[o+m]=pt?(m===1?0:[x,0,z][m])+(v[m]-(m===1?0:[x,0,z][m]))*q:v[m]*q;u[o+3]=pt?1:0})};
  const B=at(0,0,hip-.05),sp=V3(at(chestF,0,sh),B).map(v=>v/.55),su=unit(sp),W=cross(su,r),c=h=>along(B,sp,h+.05),o0=along(B,sp,.05);set(CHEST,r,sp,W,o0,1);
  const hp=along(hd,hf,-.014);set(HEAD,hr,hu,hv,hd,1);set(NECK,c(.50),blend(c(.50),hp,.4),along(hp,hu,-.07),f);
  const tb=along(along(hd,hf,-.095),hu,.045),sw=Math.sin(ph*2)*.03*run;set(TAIL,tb,along(along(tb,f,-.05-.05*run),Y,-.05),along(along(along(tb,f,-.045-.11*run),Y,-.18+.06*run),r,sw),r);
  for(const[H,K,An,s,point]of J.legs){const i=s>0?1:0;set(LEG+i,H,K,An,f);const shin=unit(V3(An,K)),lift=clamp((An[1]-.085)*5,0,1)*.85,d0=unit(along(f,shin,-(f[0]*shin[0]+f[1]*shin[1]+f[2]*shin[2]))),d=point==null?unit(blend(f,d0,lift)):[f[0]*Math.cos(point),-Math.sin(point),f[2]*Math.cos(point)];let up=unit(cross(d,r));if(up[1]<0)up=up.map(v=>-v);set(FOOT+i,r,up,d,along(An,up,-.052),1)}
  const fr=unit([f[0],.25,f[2]]);
  for(const[S,E,H,s]of J.arms){const i=s>0?1:0;set(ARM_+i,along(S,r,-s*.012),E,H,fr);set(SLEEVE+i,along(along(c(.405),r,s*.075),W,-.004),along([S[0],S[1]-.052,S[2]],r,-s*.012),E,fr);
    const d=unit(V3(H,E)),p0=along(cross(d,r),f,.25),p=unit(along(p0,d,-(p0[0]*d[0]+p0[1]*d[1]+p0[2]*d[2])));set(HAND+i,cross(p,d).map(v=>-v*s),d,p,along(H,d,-.035),1)} // the palm faces back with the arm hanging, down with it out in front, forward with it up
  scene.CAST.push({m:(scene.G.men[id+(far?100:0)]||=build(id,far)),u});
  const str=String(n),pl=(m,sg,h,sc)=>{const C=along(c(h),W,m),w=(str.length>1?.058:.078)*sc;for(let i=0;i<str.length;i++){const d=+str[i];face(along(C,r,(i-(str.length-1)/2)*.115*sc*sg),r.map(v=>v*sg),su,w,w*1.35,digit(d),kit.num,0)}},big=[1,.94,1.07,.97,1.03,.92,1.06][id%7],q0=scene.Q.length;
  pl(-.134*big,1,.27,1.25);pl(.141*big+(id%2?.009:0),-1,.30,.8);
  for(let i=q0;i<scene.Q.length;i+=10){scene.Q[i]=x+(scene.Q[i]-x)*q;scene.Q[i+1]*=q;scene.Q[i+2]=z+(scene.Q[i+2]-z)*q}}

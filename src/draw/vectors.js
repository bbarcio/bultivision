/* Arithmetic on directions and colours. */
import {hyp} from '../rules/math.js';

/* eases in and out between 0 and 1 */
export const smooth=t=>t*t*(3-2*t);
export const V3=(a,b)=>a.map((v,i)=>v-b[i]);
export const shade=(k,m)=>k.map(v=>Math.min(1,v*m)),blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),unit=a=>{const l=hyp(...a)||1e-6;return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],along=(a,b,k)=>a.map((v,i)=>v+b[i]*k);

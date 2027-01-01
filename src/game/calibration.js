/* Fitting throw power to your arm. */
import {num} from '../library.js';
import {Rep} from '../rules/rep.js';

export const REACH=[10,20,65],EACH=3,ARM='bultivision-arm-10';
export let armFit=null; // armFit = your swing speed (m/s) for a 10, 20 and 65 yard throw
export const okFit=a=>Array.isArray(a)&&a.length===3&&a.every(num)&&a[0]>.2&&a[1]>a[0]*1.1&&a[2]>a[1]*1.1;
try{const a=JSON.parse(localStorage.getItem(ARM)||'null');if(okFit(a))armFit=a}catch{}
export const keepFit=a=>{armFit=a;try{a?localStorage.setItem(ARM,JSON.stringify(a)):localStorage.removeItem(ARM)}catch{}};
/* the game's own swing speed for a flat throw of so many yards */
export const speedFor=REACH.map(y=>{let a=0,b=16;for(let k=0;k<18;k++){const m=(a+b)/2;Rep.prototype.flight({h:m,el:0,tilt:0,dx:0,dy:1},1.1).L<y?a=m:b=m}return a});
/* your swing speed turned into the game's, through your three calibrated throws */
export function fitArm(v){if(!armFit)return v;const x=[0,...armFit],y=[0,...speedFor];let k=1;while(k<3&&v>x[k])k++;return y[k-1]+(v-x[k-1])/(x[k]-x[k-1])*(y[k]-y[k-1])}

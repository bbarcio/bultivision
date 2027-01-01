/* Small math helpers, and repeatable luck: the same seed always gives the same numbers. */
export const clamp=(v,a,b)=>v<a?a:v>b?b:v, hyp=Math.hypot;
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* a defender's feet. He shuffles and backpedals with his hips square to the cutter, and has to turn his hips to run.
   D.hips is the way they face: 0 upfield, a quarter turn is right. see = the cutter as he sees him, a beat late. */
export const angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));

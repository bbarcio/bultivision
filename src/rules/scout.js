/* Who is open, and when: runs a rep and tries a throw to every cutter along the way. */
import {Rep} from './rep.js';
import {TUNE} from './settings.js';

/* full rep with no throw, plus snapshots to test "what if I threw now?" */
export const SNAP=12; // frames between openness checks (0.2 s)
export function scout(play,seed,init){const r=new Rep(play,seed,init),snaps=[r.clone()];while(r.step())if(r.i%SNAP===0)snaps.push(r.clone());
  return{rep:r,snaps,looks:r.looks,hex:play.hex,open:play.o.map(()=>[]),k:0,done:false}}
export function scoutSome(s,n){const N=s.open.length;while(n-->0&&!s.done){const a=(s.k/N)|0,i=s.k%N;s.k++;if(a>=s.snaps.length){s.done=true;break}
    const w=s.snaps[a];if(i===w.T||!s.hex&&w.o[i].st!=='go'){s.open[i][a]=false;continue}const c=w.clone();c.throwIt({i});c.finish();s.open[i][a]=c.result.kind==='catch'&&c.result.gap>=TUNE.clean}}
/* You looked at a dump, or faked a throw (more = {pump: which way}): work the play out again from there. Everything up to frame `at` stays as it was. Gives back whether they went. */
export function look(s,i,at,more){if(at>=s.rep.frames.length-1)return false;const k=Math.min(s.snaps.length-1,Math.floor((at-1)/SNAP)),r=s.snaps[k].clone(),l={at,i,...more};s.looks.push(l);while(r.i<at&&r.step());
  if(!l.went){s.looks.pop();return false}
  s.snaps.length=k+1;if(r.i%SNAP===0)s.snaps.push(r.clone());while(r.step())if(r.i%SNAP===0)s.snaps.push(r.clone());
  for(const o of s.open)o.length=Math.min(o.length,k+1);s.k=Math.min(s.k,(k+1)*s.open.length);s.done=false;s.rep=r;return true}
export function runThrow(play,seed,t,th,init,looks){const r=new Rep(play,seed,init,looks);while(r.t<t-1e-6&&r.step());if(r.result)return r;r.throwIt(th);return r.finish()}

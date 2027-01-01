/* Who is open, and when: runs a rep and tries a throw to every cutter along the way. */
import {Rep} from './rep.js';
import {TUNE} from './settings.js';

/* full rep with no throw, plus snapshots to test "what if I threw now?" */
const SNAP=12; // frames between openness checks (0.2 s)
export function scout(play,seed,init){const r=new Rep(play,seed,init),snaps=[r.clone()];while(r.step())if(r.i%SNAP===0)snaps.push(r.clone());
  return{rep:r,snaps,open:play.o.map(()=>[]),k:0,done:false}}
export function scoutSome(s,n){const N=s.open.length;while(n-->0&&!s.done){const a=(s.k/N)|0,i=s.k%N;s.k++;if(a>=s.snaps.length){s.done=true;break}
    const w=s.snaps[a];if(i===w.T||w.o[i].st!=='go'){s.open[i][a]=false;continue}const c=w.clone();c.throwIt({i});c.finish();s.open[i][a]=c.result.kind==='catch'&&c.result.gap>=TUNE.clean}}
export function runThrow(play,seed,t,th,init){const r=new Rep(play,seed,init);while(r.t<t-1e-6&&r.step());if(r.result)return r;r.throwIt(th);return r.finish()}

/* Look at your dump and they cut to open space. */
import {clamp, hyp} from './math.js';
import {FIELD, TUNE} from './settings.js';

/* Where there's room to throw a dump the disc: level with the thrower or behind, far from every defender and teammate, somewhere they'd beat their own defender to, and not through the marker. */
export function dumpSpace(rep,i){
  const T=rep.o[rep.T],M=rep.d[rep.T],q=rep.o[i],D=rep.d[i],far=(p,x,y)=>hyp(p.x-x,p.y-y),going=rep.o.filter((p,j)=>j!==i&&(p.st==='go'||p.st==='fake'));let best=null,most=-1e9;
  for(let a=75;a<=285;a+=15)for(const r of[6,8,10]){ // degrees clockwise from straight upfield, and yards from the thrower
    const x=T.x+Math.sin(a/57.3)*r,y=T.y+Math.cos(a/57.3)*r,run=far(q,x,y);
    if(x<2||x>FIELD.w-2||y<2||run<3.5||run>11||going.some(p=>hyp(p.gx-x,p.gy-y)<TUNE.space))continue;
    const others=Math.min(8,...rep.d.filter((_,j)=>j!==i&&j!==rep.T).map(p=>far(p,x,y)),...rep.o.filter((_,j)=>j!==i&&j!==rep.T).map(p=>far(p,x,y)));
    const along=clamp(((M.x-T.x)*(x-T.x)+(M.y-T.y)*(y-T.y))/r/r,0,1),lane=hyp(M.x-T.x-(x-T.x)*along,M.y-T.y-(y-T.y)*along); // how close the throw goes to the marker
    const score=others+(far(D,x,y)-run)*1.5+Math.min(lane,1.2)*3-Math.max(0,T.y-y)*.2;
    if(score>most){most=score;best=[x,y]}}
  return best}
/* They go if they're free to: waiting, or already on the way back from their last cut. */
export function lookAt(rep,i){const q=rep.o[i];if(q.role!=='D'||rep.disc||!(q.st==='hold'||q.st==='clear'&&rep.t-q.t0>1))return false;
  const to=dumpSpace(rep,i);if(!to)return false;
  Object.assign(q,{st:'go',t0:rep.t,gx:to[0],gy:to[1],ext:-1,fx:null,hasFake:false,alt:false,sx:q.x,sy:q.y});rep.say('look',i);rep.say('break',i);return true}

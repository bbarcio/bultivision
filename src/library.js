/* Your plays and choices, saved in this browser. saved = all plays, which one is showing, undo, and three settings. */
import {PRESETS} from './plays.js';
import {clamp} from './rules/math.js';
import {validAble} from './rules/players.js';

export const  KEY='field-vision-1', copyOf=o=>JSON.parse(JSON.stringify(o));
export const saved = {lib: PRESETS.map(copyOf), cur: 0, undo: [], after: 'go', layouts: true, pull: false};
export const num=v=>typeof v==='number'&&isFinite(v);
export function validPlay(p){const pt=a=>Array.isArray(a)&&a.length===2&&a.every(num);
  if(!p||!Array.isArray(p.o)||p.o.length<2||p.o.length>7||p.o.filter(q=>q&&q.role==='T').length!==1)return null;
  const ns=new Set();for(const q of p.o){if(!num(q.x)||!num(q.y)||!(q.n>=1&&q.n<=99)||ns.has(q.n)||!'TDSC'.includes(q.role))return null;ns.add(q.n);
    for(const k of['able','ableD']){const a=validAble(q[k]);if(a)q[k]=a;else delete q[k]}
    if(q.role==='T')delete q.cut;
    if(q.cut){const c=q.cut;if(!pt(c.to)||(c.fake&&!pt(c.fake))||(c.alt&&!pt(c.alt))||!c.when||!['start','break','clear','stall'].includes(c.when.k))return null;if(!num(c.pair))delete c.pair}}
  return{id:String(p.id||'my-'+Date.now()).slice(0,40),name:String(p.name||'My play').slice(0,40),force:['backhand','straight'].includes(p.force)?p.force:'flick',
    stance:['under','deep','mixed'].includes(p.stance)?p.stance:'mixed',cushion:clamp(+p.cushion||2.2,.5,6),react:clamp(+p.react||260,80,800),...(p.hex===true&&p.o.length===7?{hex:true}:{}),...(p.stack===true?{stack:true}:{}),o:p.o}}
/* saved copies of the built-in plays from before v0.5: move the dump back, unless you had moved him yourself */
const newDump=p=>{const was={vert:{2:[24,36]},ho:{2:[29,38],3:[10,38]}}[p.id],now=PRESETS.find(q=>q.id===p.id);if(was)p.o.forEach((q,i)=>{const w=was[q.n],m=now.o.find(z=>z.n===q.n);if(w&&m&&q.role==='D'&&q.x===w[0]&&q.y===w[1])p.o[i]={...q,...copyOf(m)}})};
/* from before v0.16: the horizontal cutters work in pairs now, unless you had changed their cuts */
const newPairs=p=>{if(p.id!=='ho')return;const now=PRESETS.find(q=>q.id==='ho'),same=f=>now.o.every(m=>{const q=p.o.find(z=>z.n===m.n);return!m.cut?.pair||q?.cut&&['to','alt'].every(k=>q.cut[k]&&q.cut[k][0]===f(m.cut[k][0])&&q.cut[k][1]===m.cut[k][1])});
  if(same(x=>x)||same(x=>40-x))for(const q of p.o){const m=now.o.find(z=>z.n===q.n);if(m?.cut?.pair)q.cut.pair=m.cut.pair}};
/* from before v0.23: the vertical stack's cutters find their own space now, unless you had changed their cuts */
const OLD={2:[-7,-5],3:[-10,8],4:[9,10],5:[9,10],6:[10,10],7:[10,11]};
const newStack=p=>{if(p.id!=='vert'||p.stack)return;const T=p.o.find(q=>q.role==='T'),same=k=>p.o.every(q=>{const w=OLD[q.n];return!w||q.cut?.to&&q.cut.to[0]-T.x===w[0]*k&&q.cut.to[1]-T.y===w[1]});if(same(1)||same(-1)){p.stack=true;for(const q of p.o)delete q.cut}};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&Array.isArray(s.lib)){const l=s.lib.map(validPlay).filter(Boolean);if(l.length){saved.lib=l;saved.cur=clamp(s.cur|0,0,l.length-1)}}PRESETS.forEach((p,k)=>{if(saved.lib.some(q=>q.id===p.id))return;const at=Math.min(k,saved.lib.length);saved.lib.splice(at,0,copyOf(p));if(saved.cur>=at&&saved.lib.length>1)saved.cur++}); // a built-in play that's new since you last played
  saved.lib.forEach(newDump);if(!(s?.v>=2))saved.lib.forEach(newPairs);if(!(s?.v>=3))saved.lib.forEach(newStack);if(s&&s.after==='one')saved.after='one';if(s&&s.layouts===false)saved.layouts=false;if(s&&s.pull===true)saved.pull=true}catch{}
export const P=()=>saved.lib[saved.cur], thr=()=>P().o.find(q=>q.role==='T');
/* switch to another play. The built-in offenses keep the force you had; your own plays keep their own */
export function showPlay(i){const was=P().force;saved.cur=i;if(PRESETS.some(p=>p.id===P().id))P().force=was}
export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({v:3,lib:saved.lib,cur:saved.cur,after:saved.after,layouts:saved.layouts,pull:saved.pull}))}catch{}};
export const keep=()=>{saved.undo.push(JSON.stringify([saved.cur,P()]));if(saved.undo.length>60)saved.undo.shift()};

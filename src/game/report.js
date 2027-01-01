/* What to tell you after a throw, and the who-was-open chart. */
import {app} from '../app.js';
import {saved} from '../library.js';
import {$} from '../page.js';
import {TUNE} from '../rules/settings.js';
import {hud} from './game.js';
import {F} from './state.js';

const TITLE={catch:'Complete',dblock:'Blocked downfield',block:'Point-blocked by the marker',drop:'Nobody there',stall:'Stalled out',out:'Out of bounds'};
function windows(i){const o=F.sc.open[i],w=[];let a=-1;for(let k=0;k<=o.length;k++){if(o[k]&&a<0)a=k;if(!o[k]&&a>=0){w.push([a*.2,k*.2]);a=-1}}return w}
export function showReport(){$('rh').textContent=F.verdict.h;$('rp').textContent=F.verdict.p;$('next').textContent=F.seat!=null?'Run it again':saved.after==='go'?'New possession':'Next rep';$('again').hidden=F.seat!=null;$('rep').hidden=!!app.xr;
  $('steps').innerHTML=F.stages.length>1?F.stages.map((_,k)=>`<button data-k="${k}" aria-pressed="${k===F.si}" aria-label="Throw ${k+1}">${k+1}</button>`).join(''):'';
  if(!app.xr)drawReportCanvas();app.panelDirty=true;hud()}
export function judge(r){const R=r.result,O=F.play.o,k=r.thrown!=null?Math.floor(r.thrown/.2):0,T=r.thrown,nm=i=>'#'+O[i].n;
  let h=R.pick?'Intercepted':TITLE[R.kind],p='';
  const others=T==null?[]:O.map((_,i)=>i).filter(i=>i!==R.to&&F.sc.open[i][k]);
  if(R.kind==='catch'){h=R.goal?`Goal to ${nm(R.i)}`:`Complete to ${nm(R.i)}, ${R.gain>=0?'+'+R.gain:R.gain} yards`;if(R.gap<TUNE.clean)p=`Tight: the defender was ${R.gap.toFixed(1)} yards away. `}
  else if(R.kind==='stall'){const first=O.map((_,i)=>[i,windows(i)[0]]).filter(a=>a[1]).sort((a,b)=>a[1][0]-b[1][0])[0];p=first?`First look you had: ${nm(first[0])} at ${first[1][0].toFixed(1)} s.`:'Nobody got open. Change the cuts or the matchups.'}
  else if(R.kind==='block')p='He had that lane and that height. Move him with a pivot, then go the other side, or change your release height. ';
  if(['dblock','drop','out'].includes(R.kind)){const w=windows(R.to),nx=w.find(a=>a[0]>T),pv=w.filter(a=>a[1]<=T).pop(),inn=w.find(a=>a[0]<=T&&a[1]>T);
    p=inn?`${nm(R.to)} was open, but that throw didn\u2019t lead them. `:nx&&(!pv||nx[0]-T<T-pv[1])?`Too early: ${nm(R.to)} came open ${Math.max(.1,nx[0]-T).toFixed(1)} s later. `:pv?`Too late: ${nm(R.to)}\u2019s window closed ${Math.max(.1,T-pv[1]).toFixed(1)} s earlier. `:`${nm(R.to)} never got open on that cut. `}
  if(others.length)p+=`Also open when you threw: ${others.map(nm).join(', ')}.`;
  const D=r.disc,how=D?.grip?`${D.over==='hammer'?'Hammer':D.over?'Scoober':D.grip==='fore'?'Forehand':'Backhand'}, ${D.mph} mph. `:'';
  return{h,p:how+(p.trim()||'Good read, thrown on time.')}}
/* the who-was-open chart, used in the card and on the VR panel */
export function chart(c,x,y,w,h,fs){const O=F.play.o,rows=O.map((q,i)=>i).filter(i=>O[i].role!=='T').reverse(),rh=(h-fs*1.5)/rows.length,x0=x+fs*2.2,ww=w-fs*2.6,end=Math.max(10,F.sc.rep.t),X=t=>x0+t/end*ww,r=F.run;
  c.textBaseline='middle';c.font=`600 ${fs}px "Barlow Semi Condensed",sans-serif`;
  rows.forEach((i,m)=>{const yy=y+rh*(m+.5);c.fillStyle='#24543a';c.fillRect(x0,yy-rh*.3,ww,rh*.6);c.textAlign='left';c.fillStyle='#f4f1e4';c.fillText('#'+O[i].n,x,yy);
    c.fillStyle='#5fe0ec';for(const[a,b]of windows(i))c.fillRect(X(a),yy-rh*.3,Math.max(3,X(Math.min(end,b))-X(a)),rh*.6)});
  c.textAlign='center';c.fillStyle='#b9cdbd';const by=y+h-fs*.6;for(let s=0;s<=10;s+=2)c.fillText(s?s+' s':'0',X(s),by);
  if(r&&r.thrown!=null){const q=X(r.thrown);c.strokeStyle='#ffd866';c.lineWidth=fs*.18;c.beginPath();c.moveTo(q,y);c.lineTo(q,y+h-fs*1.4);c.stroke()}}
export function drawReportCanvas(){const c=$('rc'),r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);c.width=r.width*d;c.height=r.height*d;const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);chart(g,0,0,r.width,r.height,15)}

/* The play board: drawing it, dragging players, and the side panel. */
import {enter} from './game/game.js';
import {P, copyOf, keep, save, saved, showPlay, thr, validPlay} from './library.js';
import {$} from './page.js';
import {PRESETS} from './plays.js';
import {clamp, hyp} from './rules/math.js';
import {mateOf} from './rules/pairs.js';
import {RANGE, code, numbers, usual} from './rules/players.js';
import {Rep, openSide} from './rules/rep.js';
import {scout} from './rules/scout.js';
import {TUNE} from './rules/settings.js';

export const B={sel:7,t:0,on:false,rings:true,seed:3,sc:null,drag:null,side:[],s:10,ox:0,oy:0,y0:26,dirty:true};
const bc=$('b'),bx=bc.getContext('2d');
const scr=(x,y)=>[B.ox+x*B.s,B.oy-(y-B.y0)*B.s], unscr=(X,Y)=>[(X-B.ox)/B.s,(B.oy-Y)/B.s+B.y0];
export function rescout(){B.sc=scout(P(),B.seed)}
function changed(){B.dirty=true;B.t=0;B.on=false;rescout();save();panel()}
export function sizeBoard(){const r=bc.parentElement.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);bc.width=r.width*d;bc.height=r.height*d;B.w=r.width;B.h=r.height;B.d=d;
  const span=57;B.s=Math.min(r.width/43,r.height/span);B.ox=(r.width-40*B.s)/2;frameY();B.dirty=true}
function frameY(){B.y0=clamp(thr().y-13,-3,110+3-B.h/B.s);B.oy=B.h}
const CH='#f4f1e4',CO='#ff8f78',CY='#5fe0ec',SU='#ffd866';
function line(pts,c,w,dash){bx.strokeStyle=c;bx.lineWidth=w;bx.setLineDash(dash||[]);bx.beginPath();pts.forEach((p,i)=>{const q=scr(p[0],p[1]);i?bx.lineTo(q[0],q[1]):bx.moveTo(q[0],q[1])});bx.stroke();bx.setLineDash([])}
function head(a,b,c){const p=scr(...a),q=scr(...b),t=Math.atan2(q[1]-p[1],q[0]-p[0]),r=11;bx.fillStyle=c;bx.beginPath();bx.moveTo(q[0]+Math.cos(t)*3,q[1]+Math.sin(t)*3);
  for(const k of[2.6,-2.6])bx.lineTo(q[0]+Math.cos(t+k)*r,q[1]+Math.sin(t+k)*r);bx.fill()}
export function drawBoard(){
  bx.setTransform(B.d,0,0,B.d,0,0);bx.fillStyle='#17402a';bx.fillRect(0,0,B.w,B.h);
  for(let y=0;y<110;y+=10){const a=scr(0,y+10);bx.fillStyle=(y/10)%2?'#1f4f35':'#235639';bx.fillRect(a[0],a[1],40*B.s,10*B.s+1)}
  line([[0,0],[40,0],[40,110],[0,110],[0,0]],CH,2.5);for(const g of[20,90])line([[0,g],[40,g]],CH,2.5);
  for(let y=30;y<90;y+=10)line([[0,y],[40,y]],'#f4f1e422',1);
  bx.font='600 14px "Barlow Semi Condensed",sans-serif';bx.textAlign='right';bx.fillStyle='#f4f1e480';bx.textBaseline='bottom';{const p=scr(39.4,90.3);bx.fillText('End zone',p[0],p[1])}
  const pl=P(),edit=B.t===0&&!B.on,R=Math.max(10,B.s*.95),r0=B.sc.rep,N=pl.o.length;
  const fr=r0.frames[Math.min(r0.frames.length-1,Math.round(B.t/TUNE.dt))];
  if(edit)pl.o.forEach(q=>{const c=q.cut;if(!c||mateOf(pl,q))return;const S=q.n===B.sel,col=S?SU:'#f4f1e4a0',a=[q.x,q.y];
    const st=c.fake&&!c.alt?c.fake:a;if(c.fake&&!c.alt)line([a,c.fake],col,S?2.5:1.5,[3,5]);
    line([st,c.to],col,S?3:2);head(st,c.to,col);if(c.alt){line([a,c.alt],col,S?3:2,[10,7]);head(a,c.alt,col)}});
  else{const i0=Math.max(0,Math.round(B.t/TUNE.dt)-70);for(let i=0;i<N;i++){const pts=[];for(let k=i0;k<=Math.round(B.t/TUNE.dt)&&k<r0.frames.length;k+=5)pts.push([r0.frames[k][i*4],r0.frames[k][i*4+1]]);if(pts.length>1)line(pts,'#f4f1e460',2)}}
  /* defenders: slashes */
  for(let i=0;i<N;i++){const k=(N+i)*4,p=scr(fr[k],fr[k+1]),L=R*.95;bx.strokeStyle=CO;bx.lineWidth=4.5;bx.lineCap='round';bx.beginPath();bx.moveTo(p[0]-L*.5,p[1]+L*.8);bx.lineTo(p[0]+L*.5,p[1]-L*.8);bx.stroke();bx.lineCap='butt'}
  bx.textAlign='center';bx.textBaseline='middle';bx.font=`700 ${Math.round(R*1.25)}px "Barlow Semi Condensed",sans-serif`;
  pl.o.forEach((q,i)=>{const p=scr(fr[i*4],fr[i*4+1]);
    if(B.rings&&!edit&&B.sc.open[i][Math.floor(B.t/.2)]){bx.strokeStyle=CY;bx.lineWidth=4;bx.beginPath();bx.arc(p[0],p[1],R+6,0,7);bx.stroke()}
    bx.fillStyle=q.role==='T'?CH:'#173f2a';bx.strokeStyle=q.n===B.sel&&edit?SU:CH;bx.lineWidth=2.5;bx.beginPath();bx.arc(p[0],p[1],R,0,7);bx.fill();bx.stroke();
    bx.fillStyle=q.role==='T'?'#12301f':CH;bx.fillText(q.n,p[0],p[1]+1);
    if(q.role==='T'){bx.fillStyle=CY;bx.beginPath();bx.arc(p[0]+R*1.05,p[1]-R*.75,R*.42,0,7);bx.fill()}});
  /* height, speed, quickness and jump: a player's code goes on the side away from their defender, and the defender's on the other side */
  bx.font=`600 ${Math.round(clamp(R*1.1,13,16))}px "Barlow Semi Condensed",sans-serif`;bx.lineJoin='round';
  const used=[],tag=(t,x,y,c,left)=>{const m=x+(left?-15:15);for(let n=0;n<4;n++){const o=used.find(o=>Math.abs(o[0]-m)<30&&Math.abs(o[1]-y)<13);if(!o)break;y=o[1]+13}used.push([m,y]); // never on top of another code
    bx.textAlign=left?'right':'left';bx.strokeStyle='#17402ad0';bx.lineWidth=4;bx.strokeText(t,x,y);bx.fillStyle=c;bx.fillText(t,x,y)};
  for(let i=0;i<N;i++){const k=(N+i)*4,p=scr(fr[i*4],fr[i*4+1]),d=scr(fr[k],fr[k+1]),off=fr[k]-fr[i*4];if(!B.side[i]||Math.abs(off)>.4)B.side[i]=off<0?-1:1; // stays put when they're almost level
    const s=B.side[i];tag(code(numbers(pl,i)),p[0]-s*(R+9),p[1]+1,CH,s>0);tag(code(numbers(pl,i,true)),s>0?Math.max(d[0]+R*.5+6,p[0]+R+9):Math.min(d[0]-R*.5-6,p[0]-R-9),d[1]+1,CO,s<0)}
  if(edit){const q=pl.o.find(q=>q.n===B.sel);if(q)handles(q).forEach(h=>{const p=scr(...h.p);bx.fillStyle='#173f2a';bx.strokeStyle=SU;bx.lineWidth=3;bx.beginPath();bx.arc(p[0],p[1],10,0,7);bx.fill();bx.stroke();
    bx.fillStyle=SU;bx.font='600 15px "Barlow Semi Condensed",sans-serif';const right=p[0]<B.w-90;bx.textAlign=right?'left':'right';bx.fillText(h.l,p[0]+(right?16:-16),p[1])})}
}
function handles(q){const c=q.cut;if(!c||mateOf(P(),q))return[];const h=[{k:'to',p:c.to,l:c.alt?'First choice':'Cut'}];if(c.alt)h.push({k:'alt',p:c.alt,l:'If denied'});else if(c.fake)h.push({k:'fake',p:c.fake,l:'Fake'});return h}
function bpos(e){const r=bc.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
bc.addEventListener('pointerdown',e=>{if(B.t>0||B.on){B.on=false;B.t=0;B.dirty=true;panel();return}
  const[X,Y]=bpos(e),near=p=>{const q=scr(...p);return hyp(q[0]-X,q[1]-Y)},s=P().o.find(q=>q.n===B.sel);let best=null,bd=28;
  P().o.forEach(q=>{const d=near([q.x,q.y]);if(d<bd){bd=d;best={q,k:'pos'}}});if(s)handles(s).forEach(h=>{const d=near(h.p)-4;if(d<bd){bd=d;best={q:s,k:h.k}}});
  if(!best){B.sel=0;B.dirty=true;panel();return}
  bc.setPointerCapture(e.pointerId);B.sel=best.q.n;B.drag={...best,moved:false,last:unscr(X,Y),X,Y};B.dirty=true;panel()});
bc.addEventListener('pointermove',e=>{const g=B.drag;if(!g)return;const[X,Y]=bpos(e);if(!g.moved){if(hyp(X-g.X,Y-g.Y)<5)return;g.moved=true;keep()}
  let[x,y]=unscr(X,Y);x=clamp(x,1,39);y=clamp(y,1,109);const r=v=>Math.round(v*2)/2;
  if(g.k==='pos'){if(g.q.role==='T'){const dx=r(x-g.q.x),dy=r(y-g.q.y);if(dx||dy)shift(dx,dy)}else{g.q.x=r(x);g.q.y=r(y)}}else g.q.cut[g.k]=[r(x),r(y)];
  B.sc.rep=new Rep(P(),B.seed);B.dirty=true});
/* dragging the thrower takes the whole play along, so you can set it up on a sideline */
function shift(dx,dy){const all=[];P().o.forEach(q=>{all.push([q.x,q.y]);if(q.cut)for(const k of['to','fake','alt'])if(q.cut[k])all.push(q.cut[k])});
  const T=thr();if(T.x+dx<2||T.x+dx>38)dx=0;if(T.y+dy<4||T.y+dy>86)dy=0;
  P().o.forEach(q=>{q.x=clamp(q.x+dx,1,39);q.y=clamp(q.y+dy,1,109);if(q.cut)for(const k of['to','fake','alt'])if(q.cut[k])q.cut[k]=[clamp(q.cut[k][0]+dx,1,39),clamp(q.cut[k][1]+dy,1,109)]})}
const drop=()=>{const g=B.drag;B.drag=null;if(g&&g.moved){frameY();changed()}};
bc.addEventListener('pointerup',drop);
bc.addEventListener('pointercancel',drop);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* what the digits mean: the player you tapped and their defender, or an average player if nobody is tapped */
function legend(q){
  const i=P().o.indexOf(q),row=(name,digits,cls)=>`<tr class="${cls}"><td>${name}</td>${[...digits].map(v=>`<td>${v}</td>`).join('')}</tr>`;
  $('legend').innerHTML=`<table><tr><th>Numbers</th><th>Height</th><th>Speed</th><th>Quick</th><th>Jump</th></tr>${q?row('#'+q.n,code(numbers(P(),i)),'')+row('Defender',code(numbers(P(),i,true)),'d'):row('Average','5555','')}</table><p>1 is lowest, 5 average, 9 highest. White is offense, red is defense.${q?'':' Tap a player to see theirs.'}</p>`}
const ROLE={T:'thrower',D:'dump',S:'stack cutter',C:'cutter'};
/* sliders for a player's numbers, or their defender's. They start at the usual ones, which are a little different for everyone */
const ABLE=[['tall','Height'],['fast','Speed'],['quick','Quickness'],['spring','Jump']],feet=v=>Math.floor(v/12)+"'"+v%12+'"',show=(k,v)=>k==='tall'?feet(v):v;let whose='able';
const abilities=q=>{const n=numbers(P(),P().o.indexOf(q),whose==='ableD'),b=(v,l)=>`<button data-v="${v}" aria-pressed="${whose===v}">${l}</button>`;
  return`<div class="f"><span>Set for</span><div class="seg" id="whose">${b('able','#'+q.n)}${b('ableD','Their defender')}</div></div>`+
    ABLE.map(([k,l])=>{const[lo,hi]=RANGE[k];return`<div class="f"><span>${l} <b id="v-${k}">${show(k,n[k])}</b></span><div class="sl"><small>${show(k,lo)}</small><input type="range" id="able-${k}" min="${lo}" max="${hi}" step="1" value="${n[k]}" aria-label="${l}"><small>${show(k,hi)}</small></div></div>`}).join('')+
    `<div class="row"><button id="usual"${q[whose]?'':' disabled'}>Back to usual</button></div>`};
export function panel(){
  const p=P(),edit=B.t===0&&!B.on;
  $('which').innerHTML=saved.lib.map((q,i)=>`<option value="${i}"${i===saved.cur?' selected':''}>${esc(q.name)}</option>`).join('');
  for(const k of['force','stance','react'])for(const b of $(k).children)b.setAttribute('aria-pressed',String(p[k])===b.dataset.v);
  for(const b of $('after').children)b.setAttribute('aria-pressed',saved.after===b.dataset.v);
  for(const[id,k]of[['lay','layouts'],['pull','pull']])for(const b of $(id).children)b.setAttribute('aria-pressed',(saved[k]?'on':'off')===b.dataset.v);
  if(document.activeElement!==$('name'))$('name').value=p.name;$('del').textContent=PRESETS.some(q=>q.id===p.id)?'Reset':'Delete';$('undo').disabled=!saved.undo.length;
  $('play').textContent=B.on?'Pause':'Run';$('scrub').value=B.t;$('clock').textContent=B.t.toFixed(1)+' s';
  $('tip').textContent=edit?'Tap a player, then drag them or their arrows':B.rings?'Ringed = open right now':'';
  const q=p.o.find(q=>q.n===B.sel),s=$('sel');legend(q);s.hidden=!q;if(!q)return;
  const c=q.cut,others=p.o.filter(o=>o.cut&&o.n!==q.n),w=c&&c.when,mate=mateOf(p,q),val=mate?'pair:'+mate.n:w?(w.k==='stall'?'stall:'+w.s:w.k==='start'?'start':w.k+':'+w.n):'';
  const opt=(v,l)=>`<option value="${v}"${v===val?' selected':''}>${l}</option>`;
  s.innerHTML=`<h2>#${q.n}, ${ROLE[q.role]}</h2>`+(q.role==='T'?'<p>That\u2019s you. Drag to move the whole play, for example to a sideline.</p>'+abilities(q):
   (p.hex?'<p>In hex nobody has a set cut. They hold the shape, use open space near them, move when you look at them, and go for the return pass after they throw.</p>':`<div class="f"><span>Goes</span><select id="when" aria-label="When this player cuts">${opt('none',p.stack&&q.role==='S'?'When it\u2019s their turn':p.stack&&q.role==='D'?'When you look, or late in the count':'Never, holds position')}${opt('start','At the start')}${q.role==='C'?p.o.filter(o=>o.role==='C'&&o.n!==q.n).map(o=>opt('pair:'+o.n,`With #${o.n}`)).join(''):''}${others.map(o=>opt('break:'+o.n,`When #${o.n} plants and goes`)+opt('clear:'+o.n,`When #${o.n} clears`)).join('')}${[2,3,4,5,6,7,8].map(n=>opt('stall:'+n,'At stall '+n)).join('')}</select></div>`)+
   (mate?`<p>#${q.n} and #${mate.n} share this half of the field. One comes under while the other goes deep, wherever there\u2019s room, and then they swap.</p>`:'')+
   (p.stack&&!c&&q.role==='S'?'<p>The back of the stack starts, under or deep, to the side the force leaves open, and then the next one goes. After a swing to the break side, they attack that side first. Right after a catch, whoever is open may cut first. The front one also cuts when you look at them.</p>':'')+
   (c&&!p.hex&&!mate?`<div class="f"><span>Cut</span><div class="seg" id="kind"><button data-v="plain" aria-pressed="${!c.fake&&!c.alt}">Straight</button><button data-v="fake" aria-pressed="${!!c.fake&&!c.alt}">Fake first</button><button data-v="alt" aria-pressed="${!!c.alt}">Read</button></div></div>${c.alt?'<p>Takes the first choice, or the other one if the defender is sitting on it. Fakes one, goes the other.</p>':''}`:'')+
   `<div class="f"><span>Defender</span><div class="seg" id="def"><button data-v="" aria-pressed="${!q.def}">Team</button><button data-v="under" aria-pressed="${q.def==='under'}">Under</button><button data-v="deep" aria-pressed="${q.def==='deep'}">Deep</button></div></div>${abilities(q)}
   <div class="row"><button id="eyes">See it as #${q.n}</button><button id="eyesD">As their defender</button></div>`);
}
$('sel').addEventListener('input',e=>{const k=e.target.id.slice(5);if(RANGE[k])$('v-'+k).textContent=show(k,+e.target.value)}); // the number follows the slider
$('sel').addEventListener('change',e=>{const k=e.target.id.slice(5);if(!RANGE[k])return; // and counts once you let go
  keep();const q=P().o.find(q=>q.n===B.sel),a={...q[whose],[k]:+e.target.value};if(a[k]===usual(P().o.indexOf(q),whose==='ableD')[k])delete a[k];
  if(Object.keys(a).length)q[whose]=a;else delete q[whose];changed();$('able-'+k).focus()});
$('sel').addEventListener('change',e=>{if(e.target.id!=='when')return;keep();const at=n=>P().o.find(q=>q.n===n),q=at(B.sel),[k,v]=e.target.value.split(':');
  const own=q=>q.cut??={fake:null,to:[clamp(q.x+8*(openSide(P())||1),2,38),clamp(q.y-6,2,108)],alt:null,when:{k:'start'}},free=q=>{const m=mateOf(P(),q);for(const z of[q,m])if(z?.cut)delete z.cut.pair};
  free(q);if(k==='pair'){const m=at(+v);free(m);own(q).pair=m.n;own(m).pair=q.n}
  else if(k==='none')delete q.cut;else{own(q).when=k==='start'?{k}:k==='stall'?{k,s:+v}:{k,n:+v}}changed()});
$('sel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const q=P().o.find(q=>q.n===B.sel),i=P().o.indexOf(q);
  if(b.id==='eyes')return enter(i);if(b.id==='eyesD')return enter(i+P().o.length);
  const g=b.parentElement.id,v=b.dataset.v;if(g==='def'){keep();if(v)q.def=v;else delete q.def;changed()}
  if(g==='whose'){whose=v;panel()}
  if(b.id==='usual'){keep();delete q[whose];changed()}
  if(g==='kind'){keep();const c=q.cut;if(v!=='alt')c.alt=null;if(v==='plain')c.fake=null;const dx=c.to[0]-q.x,dy=c.to[1]-q.y,l=hyp(dx,dy)||1;
    if(v==='fake'&&!c.fake)c.fake=[clamp(q.x-dx/l*4,1,39),clamp(q.y-dy/l*4,1,109)];if(v==='alt')c.alt=[clamp(c.to[0],1,39),clamp(q.y+(dy>0?-9:17),1,109)];changed()}});
for(const k of['force','stance','react'])$(k).onclick=e=>{const v=e.target.dataset.v;if(!v)return;keep();P()[k]=k==='react'?+v:v;changed()};
$('after').onclick=e=>{if(e.target.dataset.v){saved.after=e.target.dataset.v;save();panel()}};
$('pull').onclick=e=>{if(e.target.dataset.v){saved.pull=e.target.dataset.v==='on';save();panel()}};
$('which').onchange=e=>{showPlay(+e.target.value);B.sel=0;frameY();changed()};
$('undo').onclick=()=>{const u=saved.undo.pop();if(!u)return;const[i,p]=JSON.parse(u);if(i<saved.lib.length&&saved.lib[i].id===p.id){saved.lib[i]=p;saved.cur=i;frameY()}changed()};
$('mirror').onclick=()=>{keep();const m=v=>40-v;P().o.forEach(q=>{q.x=m(q.x);if(q.cut)for(const k of['to','fake','alt'])if(q.cut[k])q.cut[k][0]=m(q.cut[k][0])});P().force={flick:'backhand',backhand:'flick'}[P().force]||P().force;changed()};
$('look').onclick=()=>{B.seed=1+(Math.random()*1e6|0);changed()};
$('name').oninput=e=>{P().name=e.target.value||'Untitled';save()};
$('name').onchange=panel;
$('dup').onclick=()=>{const c=copyOf(P());c.id='my-'+Date.now();c.name=(c.name+' copy').slice(0,40);saved.lib.push(c);saved.cur=saved.lib.length-1;saved.undo=[];changed();say('Duplicated. You\u2019re editing the copy.')};
$('del').onclick=()=>{const i=PRESETS.findIndex(q=>q.id===P().id);if(i>=0){keep();saved.lib[saved.cur]=copyOf(PRESETS[i]);say('Back to the original. Undo brings yours back.')}
  else if($('del').dataset.sure){saved.lib.splice(saved.cur,1);if(!saved.lib.length)saved.lib=PRESETS.map(copyOf);saved.cur=Math.max(0,saved.cur-1);saved.undo=[];$('del').dataset.sure='';say('Deleted.')}
  else{$('del').dataset.sure='1';$('del').textContent='Tap again';say('Deleting can\u2019t be undone.');setTimeout(()=>{$('del').dataset.sure='';panel()},3000);return}
  B.sel=0;frameY();changed()};
export const say=t=>{$('msg').textContent=t};
$('copy').onclick=async()=>{const c=JSON.stringify(P());$('code').value=c;try{await navigator.clipboard.writeText(c);say('Copied. Paste it on another device to load this play.')}catch{$('code').select();say('Select the code above and copy it.')}};
$('code').oninput=e=>{const v=e.target.value.trim();if(!v)return;let p=null;try{p=validPlay(JSON.parse(v))}catch{}if(!p)return say('That isn\u2019t a play code.');p.id='my-'+Date.now();saved.lib.push(p);saved.cur=saved.lib.length-1;saved.undo=[];B.sel=0;e.target.value='';frameY();changed();say('Loaded '+p.name+'.')};
$('play').onclick=()=>{if(!B.on&&B.t>=B.sc.rep.t-.05)B.t=0;B.on=!B.on;B.dirty=true;panel()};
$('scrub').oninput=e=>{B.on=false;B.t=+e.target.value;B.dirty=true;$('clock').textContent=B.t.toFixed(1)+' s';$('play').textContent='Run';$('tip').textContent=B.t?'Ringed = open right now':''};
const ring=v=>{B.rings=v;$('ringsB').setAttribute('aria-pressed',v);B.dirty=true};
$('ringsB').onclick=()=>ring(!B.rings);
$('lay').onclick=e=>{const v=e.target.dataset.v;if(v){saved.layouts=v==='on';save();panel()}};
$('step').onclick=()=>enter(null);

/* The panel in the headset: menu, results, replay and practice numbers. */
import {app} from '../app.js';
import {gl} from '../draw/gl.js';
import {scene} from '../draw/scene.js';
import {ballAt, digit, face, rodAt} from '../draw/shapes.js';
import {pracPanel} from '../game/practice.js';
import {chart} from '../game/report.js';
import {F, score, stallCount} from '../game/state.js';
import {P, saved} from '../library.js';
import {hyp} from '../rules/math.js';
import {VERSION} from '../version.js';

/* VR panel: the report, drawn to a texture */
const pc=document.createElement('canvas');
pc.width=1024;
pc.height=720;
function wrap(g,s,x,y,w,lh){let l='';for(const k of s.split(' ')){if(g.measureText(l+k).width>w){g.fillText(l,x,y);y+=lh;l=''}l+=k+' '}g.fillText(l,x,y);return y+lh}
const stopped=()=>F.paused&&!F.intro&&!F.prac&&F.mode!=='replay'&&F.mode!=='report';
function drawPanel(){const g=pc.getContext('2d');g.clearRect(0,0,1024,720);g.fillStyle='#12301f';g.beginPath();g.roundRect(4,4,1016,712,36);g.fill();g.strokeStyle='#4c8263';g.lineWidth=4;g.stroke();g.textAlign='left';g.textBaseline='alphabetic';
  const ft=(s,w)=>g.font=`${w||600} ${s}px "Barlow Semi Condensed","Arial Narrow",sans-serif`;g.fillStyle='#f4f1e4';ft(60,700);
  if(F.prac)pracPanel(g,ft);
  else if(stopped()){g.textAlign='center';g.fillStyle='#ffd866';ft(190,700);g.fillText('Paused',512,330);g.fillStyle='#f4f1e4';ft(52);g.fillText('Left hand, X: keep playing',512,470);g.fillText('Left hand, Y: menu',512,550);g.textAlign='left'}
  else if(F.mode==='replay'){g.fillText('Replay',44,90);g.textAlign='right';g.fillText('Stall',860,90);g.textAlign='left';ft(32);g.fillStyle='#cfe0d3';g.fillText('Blue: open for a clean catch. Yellow line: your throw.',44,146);chart(g,...TAPE);g.textAlign='left';g.textBaseline='alphabetic';ft(36);g.fillStyle='#ffd866';
    g.fillText('Stick: wind back and forward',44,610);g.fillText('Left hand     X: play or pause     Y: done',44,664)}
  else if(F.mode==='report'){g.fillText(F.verdict.h,44,84);ft(34);g.fillStyle='#cfe0d3';wrap(g,F.verdict.p,44,134,936,40);chart(g,44,232,936,310,30);g.textAlign='left';g.textBaseline='alphabetic';ft(32);g.fillStyle='#ffd866';g.fillText(`Trigger: go again     Left hand X: replay     ${score()}`,44,594);
    g.fillStyle='#cfe0d3';ft(30);g.fillText(`Left hand Y: menu${F.stages.length>1?`     Stick: throw ${F.si+1} of ${F.stages.length}`:''}`,44,642);g.fillText('Blue: open for a clean catch if you threw then. Yellow: your throw.',44,690)}
  else{g.fillText(F.play.name,44,90);ft(44,700);g.textAlign='right';g.fillStyle='#ffd866';g.fillText(VERSION,980,88);g.textAlign='left';ft(32);g.fillStyle='#cfe0d3';let y=134;for(const s of['Plant your left foot, then point at a choice and pull the trigger.','Forehand: hold the right trigger, swing, let go.','Backhand: hold the right grip button, swing, let go.','Hammer, scoober: trigger, palm over, hand high or left.','The disc flies the way you hold it. No swing = you keep it.','Left trigger: reset pivot     Left grip: show who is open','Left grip on this menu: gratuitous layouts '+(saved.layouts?'on':'off'),'Left hand Y: defenders '+P().stance+'     Stick: change play'])y=wrap(g,s,44,y,936,36);
    ft(40,700);g.fillStyle='#ffd866';g.fillText('Offense',44,458);g.fillText('Force',44,542);
    MENU.forEach(([id,t,x,Y,w,h])=>{const on=F.pick===id,set=id===P().force||id===P().id||id==='pull'&&saved.pull;g.fillStyle=on?'#ffd866':set?'#f4f1e4':'#2b5a3d';g.beginPath();g.roundRect(x,Y,w,h,h*.22);g.fill();g.fillStyle=on||set?'#12301f':'#f4f1e4';ft(h*.45,700);g.textAlign='center';g.fillText(id==='pull'?'Pull: '+(saved.pull?'on':'off'):t,x+w/2,Y+h*.65)});g.textAlign='left'}
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,scene.G.panel);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pc);gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0);app.panelDirty=false}
const TAPE=[44,180,936,370,32]; // where the replay panel's chart sits: x, y, width, height, letter size
/* what you can point at on the headset menu: [name, words, x, y, width, height on the 1024 x 720 panel] */
const MENU=[['vert','Vertical',190,412,250,66],['ho','Horizontal',455,412,265,66],['hex','Hex',735,412,245,66],['game','Play a game',44,586,330,106],['practice','Practice',390,586,270,106],['pull','Pull',676,586,304,106],['flick','Flick',190,496,250,70],['backhand','Backhand',455,496,265,70],['straight','Straight up',735,496,245,70]];
/* where a hand's pointer meets the panel: {id: the choice under it, at: the spot} or null */
export function pointAt(h){const[x,y,z,a,b]=F.panelAt,m=h.d[0]*a+h.d[2]*b,t=((x-h.o[0])*a+(z-h.o[2])*b)/m;if(!(t>0))return null;
  const at=h.o.map((v,i)=>v+h.d[i]*t),u=((at[0]-x)*b-(at[2]-z)*a)/.62,v=(at[1]-y)/.436;if(Math.abs(u)>1.05||Math.abs(v)>1.1)return null;
  const X=(u+1)*512,Y=(1-v)*360,c=MENU.find(q=>X>q[2]-7&&X<q[2]+q[4]+7&&Y>q[3]-9&&Y<q[3]+q[5]+(q[3]>580?30:9));return{id:c?c[0]:null,at}}
/* the replay panel sits low and leans back, so you look over it at the field. The marker on the chart is where you are in the play. */
function drawTape(p,eye){const R=[p[4],0,-p[3]],U=[-p[3]*.77,.64,-p[4]*.77],c=[p[0]+p[3]*.47,eye-.62,p[2]+p[4]*.47],W=.4,H=.281,at=(X,Y,up=.004)=>{const a=(X/512-1)*W,b=(1-Y/360)*H;return[0,1,2].map(i=>c[i]+R[i]*a+U[i]*b+[p[3]*.64,.77,p[4]*.64][i]*up)};
  face(c,R,U,W,H,[0,0,1,1],[1,1,1,1],3);const[x,y,w,h,fs]=TAPE,X=x+fs*2.2+Math.min(1,F.t/Math.max(10,F.sc.rep.t))*(w-fs*2.6);rodAt(at(X,y-10),at(X,y+h-fs*1.3),.004,[1,1,1]);ballAt(at(X,y-10),.012,[1,1,1]);
  const n=String(stallCount());for(let i=0;i<n.length;i++)face(at(905+i*42,68),R,U,.024,.031,digit(n[i]),[1,.85,.4],0)}

/* Shows the panel when there is something to read, puts it in place, and lights up what you point at. head = from your pivot spot */
export function showPanel(head, hands) {
  const tape = F.mode === 'replay' && !F.intro, paused = stopped();
  if (!(F.intro || F.prac || F.mode === 'report' || tape || paused)) { F.panelAt = null; F.sign = false; return }
  if (paused) F.panelAt = null; // the Paused sign stays in front of your eyes
  if (F.prac) F.panelAt = [1.9, 1.35, 1.1, -.866, -.5]; // over your right shoulder, out of both throwing lanes
  else if (!F.panelAt) {
    const l = hyp(head[8], head[10]), x = head[8] / l, z = head[10] / l;
    F.panelAt = [head[12] - x * 1.15, Math.max(1.1, head[13] - .12), head[14] - z * 1.15, x, z]; if (!paused || !F.sign) app.panelDirty = true; F.sign = paused}
  if (F.intro) pointers(hands);
  if (app.panelDirty) drawPanel();
  const p = F.panelAt, right = [p[4], 0, -p[3]], picture = (at, w, h) => face(at, right, [0, 1, 0], w, h, [0, 0, 1, 1], [1, 1, 1, 1], 3);
  if (tape) drawTape(p, head[13]);
  else if (paused) picture([head[12] + (p[0] - head[12]) * .55, head[13] - .05, head[14] + (p[2] - head[14]) * .55], .3, .211);
  else if (F.prac) picture(p, .85, .598);
  else picture(p, .62, .436);
}
/* a beam from each hand to the menu. F.pick = the choice it's on */
function pointers(hands) {
  let id = null;
  for (const h of hands) {
    const q = pointAt(h); if (!q) continue;
    id = q.id || id; rodAt(h.o, q.at, .003, q.id ? [1, .85, .35] : [.8, .9, .85]); ballAt(q.at, .011, q.id ? [1, .85, .35] : [1, 1, 1]);
    if (q.id && q.id !== F.pick) h.buzz(.15, 15)}
  if (id !== F.pick) { F.pick = id; app.panelDirty = true }
}

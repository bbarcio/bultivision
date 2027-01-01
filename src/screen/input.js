/* Touch, mouse and keyboard. */
import {app} from '../app.js';
import {YD, cv, inv4} from '../draw/gl.js';
import {hud, leave, newRep, pauseF, replay, review, throwAt} from '../game/game.js';
import {F, frames, thrower} from '../game/state.js';
import {$} from '../page.js';
import {clamp, hyp} from '../rules/math.js';
import {TUNE} from '../rules/settings.js';
import {ac} from '../sound.js';
import {fov} from './camera.js';

/* what a ray points at: a receiver if it passes close, otherwise a spot on the grass */
function pickRay(o,d,slack){const fr=frames(),a=fr[Math.min(fr.length-1,Math.round(F.t/TUNE.dt))],O=F.play.o,T=thrower();let best=null,bs=1;
  O.forEach((q,i)=>{if(q===T)return;const x=(a[i*4]-T.x)*YD-o[0],z=-(a[i*4+1]-T.y)*YD-o[2],h=hyp(d[0],d[2])||1e-6,s=(x*d[0]+z*d[2])/(h*h);if(s<=0)return;
    const side=Math.abs(x*d[2]-z*d[0])/h,y=o[1]+d[1]*s,up=y<0?-y:y>1.95?y-1.95:0,D=hyp(x,z),k=hyp(side,up)/(.45+D*slack);if(k<bs){bs=k;best={i}}});
  if(best)return best;if(d[1]>-.01)return null;const s=-o[1]/d[1],x=(o[0]+d[0]*s)/YD,y=-(o[2]+d[2]*s)/YD;return hyp(x,y)<4||hyp(x,y)>60?null:{x:clamp(T.x+x,-3,43),y:T.y+y}}
const ptr={};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.id=e.pointerId;ptr.x=ptr.x0=e.clientX;ptr.y=ptr.y0=e.clientY;ptr.far=false;ac()});
cv.addEventListener('pointermove',e=>{if(ptr.id!==e.pointerId)return;if(!ptr.far&&hyp(e.clientX-ptr.x0,e.clientY-ptr.y0)<8)return;ptr.far=true;const k=fov/cv.clientHeight*1.15;F.yaw+=(e.clientX-ptr.x)*k;F.pitch=clamp(F.pitch+(e.clientY-ptr.y)*k,-1.1,.8);ptr.x=e.clientX;ptr.y=e.clientY;F.dumpLook=false});
cv.addEventListener('pointerup',e=>{if(ptr.id!==e.pointerId)return;ptr.id=null;if(ptr.far||!app.vpFlat)return;const r=cv.getBoundingClientRect(),X=(e.clientX-r.left)/r.width*2-1,Y=1-(e.clientY-r.top)/r.height*2,I=inv4(app.vpFlat),q=z=>{const w=I[3]*X+I[7]*Y+I[11]*z+I[15];return[0,1,2].map(i=>(I[i]*X+I[4+i]*Y+I[8+i]*z+I[12+i])/w)},a=q(-1),b=q(1),t=pickRay(a,[b[0]-a[0],b[1]-a[1],b[2]-a[2]],.028);if(t)throwAt(t)});
cv.addEventListener('pointercancel',()=>ptr.id=null);
$('back').onclick=leave;
$('ringsF').onclick=()=>{F.rings=!F.rings;hud()};
$('pause').onclick=pauseF;
$('next').onclick=newRep;
$('steps').onclick=e=>{if(e.target.dataset.k)review(+e.target.dataset.k)};
const pivot=v=>{F.want=F.want===v?0:v;hud()};
$('pl').onclick=()=>pivot(-1);
$('pr').onclick=()=>pivot(1);
$('again').onclick=replay;
const lookDump=()=>{F.dumpLook=!F.dumpLook;const O=F.play.o,T=thrower(),d=O.find(q=>q.role==='D')||O[1];F.yaw=F.dumpLook?-Math.atan2(d.x-T.x,d.y-T.y):0;F.pitch=-.04;hud()};
$('dump').onclick=lookDump;
addEventListener('keydown',e=>{if(!F.on||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key;if(k==='ArrowLeft')F.yaw+=.12;else if(k==='ArrowRight')F.yaw-=.12;else if(k===' '){e.preventDefault();F.mode==='report'?newRep():pauseF()}else if(k==='Escape')leave();else if(k==='s')lookDump();else if(k==='a')pivot(-1);else if(k==='d')pivot(1);else{const i=F.play.o.findIndex(q=>String(q.n)===k);if(i>=0&&F.play.o[i].role!=='T')throwAt({i})}});

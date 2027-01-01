/* Draws each picture on a flat screen. */
import {app} from '../app.js';
import {B, drawBoard, panel} from '../board.js';
import {cv, flush, gl, inv4, mul, paint, persp, trans, viewOf} from '../draw/gl.js';
import {scene} from '../draw/scene.js';
import {heldDisc} from '../draw/shapes.js';
import {camSpot, eyeH, world} from '../draw/world.js';
import {stepFP} from '../game/game.js';
import {F, frameNow, score, stallAt, stallCount, thrower} from '../game/state.js';
import {$} from '../page.js';
import {clamp} from '../rules/math.js';
import {scoutSome} from '../rules/scout.js';
import {fov} from './camera.js';

/* on a flat screen, your eyes follow the pull in, then come back to the field */
function watchPull(){const T=thrower(),f=frameNow(),k=F.play.o.length*8,x=f[k]-T.x,y=f[k+1]-T.y,far=Math.hypot(x,y),m=clamp((F.pull.t-F.t-.25)/.9,0,1);return[F.yaw-Math.atan2(x,Math.max(y,.1))*m,F.pitch+Math.atan2(f[k+2]-eyeH/.9144,Math.max(far,4))*.7*m]}

export function loop(t){if(app.xr)return;requestAnimationFrame(loop);tick(t)}
function tick(t){const dt=clamp((t-app.last)/1000,.001,.05);app.last=t;
  if(!F.on){if(!B.sc.done&&!B.drag){const s=performance.now();while(!B.sc.done&&performance.now()-s<6)scoutSome(B.sc,1);if(B.t)B.dirty=true}
    if(B.on){B.t+=dt;if(B.t>=B.sc.rep.t){B.t=B.sc.rep.t;B.on=false;panel()}$('scrub').value=B.t;$('clock').textContent=B.t.toFixed(1)+' s';B.dirty=true}
    if(B.dirty){B.dirty=false;drawBoard()}return}
  stepFP(dt);if(!scene.G)return;
  $('stall').textContent=F.mode==='live'?(stallAt()>0?stallCount():''):F.seat==null&&F.mode==='report'?score():'';
  world(dt);const c=camSpot(frameNow());let yaw=F.yaw,pitch=F.pitch;if(F.pull)[yaw,pitch]=watchPull();
  if(F.seat!=null){const f=frameNow(),N=F.play.o.length,k=N*8,s=F.seat*4,tx=F.seat>=N?(F.seat-N)*4:k,tz=tx+1;yaw-=Math.atan2(f[tx]-f[s],f[tz]-f[s+1])}
  if(F.seat==null&&F.mode!=='report'&&F.mode!=='replay')c[0]+=F.piv*.62;const V=viewOf(yaw,pitch,[c[0],eyeH-Math.abs(F.seat==null?F.piv:0)*.22,c[1]]);
  if(F.seat==null&&!F.run&&!F.pull){const I=inv4(V),m=mul(I,trans((F.piv<-.05?F.piv:1)*Math.min(.30,.40*Math.tan(fov/2)*cv.width/cv.height),-.27*Math.min(1,Math.tan(fov/2)/.52),-.66)),q=mul(m,new Float32Array([.94,.2,-.27,0,-.17,.97,.15,0,.29,-.1,.95,0,0,0,0,1]));heldDisc(q)}
  /* who is outside the picture, and which way to look */
  {const L=[],R=[],f=frameNow(),O=F.play.o,T=thrower(),half=Math.atan(Math.tan(fov/2)*cv.width/cv.height);
   if(F.seat==null&&F.mode==='live')O.forEach((q,i)=>{if(q===T)return;let a=Math.atan2(f[i*4]-T.x,f[i*4+1]-T.y)+F.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));if(a>half)R.push('#'+q.n);else if(a<-half)L.push('#'+q.n)});
   const l=L.join(' '),r=R.join(' ');if($('ol').textContent!==l)$('ol').textContent=l;if($('or').textContent!==r)$('or').textContent=r}
  flush();app.vpFlat=mul(persp(fov,cv.width/cv.height,.08,300),V);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);paint(app.vpFlat)}

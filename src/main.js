/* Starts everything. */
import {app} from './app.js';
import {B, panel, rescout, say, sizeBoard} from './board.js';
import {gl, initGL} from './draw/gl.js';
import {scene} from './draw/scene.js';
import {armFit, fitArm, speedFor} from './game/calibration.js';
import {enter, leave, newRep, pauseF, throwAt} from './game/game.js';
import {practice} from './game/practice.js';
import {drawReportCanvas} from './game/report.js';
import {F} from './game/state.js';
import {discPose, flipped, gripNow} from './headset/throwing.js';
import {P, saved} from './library.js';
import {$} from './page.js';
import {PRESETS} from './plays.js';
import {Rep} from './rules/rep.js';
import {scoutSome} from './rules/scout.js';
import {TUNE} from './rules/settings.js';
import {sizeFP} from './screen/camera.js';
import {loop} from './screen/loop.js';
import {crowd} from './sound.js';
import {VERSION} from './version.js';
import './screen/input.js';
import './headset/headset.js';

$('ver').textContent=VERSION;
if(gl)try{initGL()}catch(e){scene.G=null;say('3D failed to start: '+e.message)}
if(!scene.G){$('step').disabled=true;$('step').textContent='3D isn\u2019t available here'}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&F.on&&!app.xr&&!F.paused&&F.mode!=='report')pauseF()});
const fit=()=>{if(F.on)sizeFP();else sizeBoard();if(F.on&&F.mode==='report'&&!app.xr)drawReportCanvas()};
new ResizeObserver(fit).observe(document.body);
document.fonts?.ready.then(()=>{B.dirty=true});
rescout();
sizeBoard();
panel();
requestAnimationFrame(loop);
window.FV={discPose,flipped,practice,fitArm,speedFor,get fit(){return armFit},B,F,TUNE,Rep,PRESETS,get grip(){return gripNow()},get crowd(){return crowd},scoutSome,throwAt,enter,leave,newRep,play:P,get lib(){return saved.lib}};

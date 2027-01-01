/* How players run: speeding up, planting, and a defender’s footwork. */
import {angle, clamp, hyp} from './math.js';
import {AVERAGE} from './players.js';
import {TUNE} from './settings.js';

/* speed-limited, momentum-carrying movement: the reason a plant costs time */
export function move(p,tx,ty,top,stop,push=1){ // push: how much of a full push-off he gets
  const dx=tx-p.x,dy=ty-p.y,d=hyp(dx,dy),dt=TUNE.dt,{fast,quick}=p.who||AVERAGE;
  let s=top*fast; if(stop)s=Math.min(s,Math.sqrt(2*TUNE.brake*.6*d));
  let wx=0,wy=0; if(d>.03){wx=dx/d*s;wy=dy/d*s}
  const ax=wx-p.vx,ay=wy-p.vy,a=hyp(ax,ay),lim=(ax*p.vx+ay*p.vy<0?TUNE.brake:TUNE.accel*push)*quick*dt;
  const k=a>lim?lim/a:1; p.vx+=ax*k;p.vy+=ay*k; p.x+=p.vx*dt;p.y+=p.vy*dt;
}
export function pace(off){ // top speed when moving this far off the way his hips face
  const a=Math.abs(off)/(Math.PI/2),m=(p,q,u)=>p+(q-p)*u;return a<.4?TUNE.top:a<1?m(TUNE.top,TUNE.shuffle,(a-.4)/.6):m(TUNE.shuffle,TUNE.backpedal,a-1)}
export function footwork(D,to,see){
  const dx=to[0]-D.x,dy=to[1]-D.y,d=hyp(dx,dy),sv=hyp(see.vx,see.vy);
  if(D.run){if(d<.5&&sv<TUNE.commit*.7)D.run=false}else if(sv>TUNE.commit||d>TUNE.beaten)D.run=true;
  const face=D.run?Math.atan2(see.vx+dx*1.5,see.vy+dy*1.5):Math.atan2(see.x-D.x,see.y-D.y),most=TUNE.hipTurn*(D.who||AVERAGE).quick*TUNE.dt;
  D.hips+=clamp(angle(face,D.hips),-most,most);
  const top=d>.03?pace(angle(Math.atan2(dx,dy),D.hips)):TUNE.top;move(D,to[0],to[1],top,true,top/TUNE.top); // hips the wrong way: slower, and a weaker first step
}

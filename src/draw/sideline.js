/* The home sideline, on your right as you look upfield, and the cones. */
import {partyOn} from '../game/state.js';
import {clamp} from '../rules/math.js';
import {heelUp, hopLeg, hopping} from './athlete.js';
import {body} from './cast.js';
import {YD} from './gl.js';
import {scene} from './scene.js';
import {discAt, flatDisc, rodAt} from './shapes.js';
import {shade} from './vectors.js';

/* ---------- the home sideline: on your right as you look upfield ---------- */
export const HOME=[ // the fans: [id, yards across, yards up, turned a little, chair colour, their shirt and shorts]
  [40,43.7,44.2,.10,[.12,.42,.36],{shirt:[.14,.44,.38],short:[.22,.24,.28],trim:[.95,.94,.88]}],[47,43.9,45.5,-.08,[.20,.32,.58],{shirt:[.95,.94,.88],short:[.20,.28,.42],trim:[.10,.42,.38]}],
  [42,43.6,49.2,.05,[.78,.30,.18],{shirt:[.86,.72,.30],short:[.25,.25,.27],trim:[.70,.55,.18]}],[43,43.8,50.5,-.12,[.12,.42,.36],{shirt:[.14,.44,.38],short:[.16,.18,.22],trim:[.95,.94,.88]}],
  [46,43.7,56.4,.08,[.30,.30,.33],{shirt:[.55,.66,.78],short:[.30,.26,.22],trim:[.40,.50,.62]}]],
  EMPTY=[[43.9,46.9,.25,[.78,.30,.18]],[44.1,51.9,-.2,[.20,.32,.58]],[43.8,55,.1,[.12,.42,.36]],[44,58,-.3,[.30,.30,.33]]],
  BAGS=[[42.9,47.9,.4,[.10,.11,.13],1],[43.3,48.4,1.3,[.14,.40,.36],0],[43.2,52.8,-.3,[.62,.16,.13],1],[42.8,53.5,.9,[.17,.24,.46],1],[43.5,54,1.8,[.12,.13,.15],0],[43.1,59.1,.2,[.14,.40,.36],1],[43.5,59.9,-.7,[.45,.45,.48],0]];
export const FAN={};
for(const f of HOME)FAN[f[0]]=f[5];
function sideline(T){
  const at=(X,Y,a)=>{const x=(X-T.x)*YD,z=-(Y-T.y)*YD,f=[-Math.cos(a),0,Math.sin(a)],r=[-f[2],0,f[0]];return{x,z,f,r,p:(F_,R_,U)=>[x+f[0]*F_+r[0]*R_,U,z+f[2]*F_+r[2]*R_]}},steel=[.34,.35,.37];
  const chair=({x,z,r,p},k)=>{flatDisc(x,z,.5,[.03,.08,.04,.4],1,.010); // a folding camp chair: crossed legs, cloth seat and back, arms
    for(const s of[-1,1]){rodAt(p(.24,s*.27,.02),p(-.22,s*.27,.44),.011,steel);rodAt(p(-.24,s*.27,.02),p(.22,s*.27,.44),.011,steel);rodAt(p(.24,s*.27,.02),p(.24,-s*.27,.42),.010,steel);rodAt(p(-.22,s*.27,.40),p(-.34,s*.27,.94),.012,steel);rodAt(p(-.27,s*.29,.64),p(.20,s*.29,.62),.018,shade(k,.7),.032);rodAt(p(.22,s*.28,.42),p(.19,s*.28,.62),.010,steel)}
    rodAt(p(-.21,0,.41),p(.24,0,.44),.27,k,.014,r);rodAt(p(-.235,0,.46),p(-.345,0,.93),.27,k,.014,r)};
  const won=partyOn(),t=performance.now()/1000;
  for(const[id,X,Y,a,k,kit]of HOME){const c=at(X,Y,a),{x,z,f,r,p}=c,up=won?.5+.5*Math.sin(t*7+id):0,jump=won?hopping(t+id*.37,.1+id%3*.05):null,hip=won?.95-jump.low+heelUp(jump.point):.53,sh=hip+.5,cF=won?.02:-.07;chair(c,k);
    /* seated, hands on the knees, eyes on the disc; up out of the chair with arms in the air when you score */
    const J={legs:[],arms:[],f,r,hip,sh,chestF:cF,at:p,run:0,ph:0,hd:p(cF+.06,0,sh+.225)},w=won?[0,0]:scene.WATCH,d=[w[0]-x,w[1]-z],want=Math.atan2(d[0]*r[0]+d[1]*r[2],d[0]*f[0]+d[1]*f[2]);J.turn=clamp(want,-1,1);
    for(const s of[-1,1]){if(won)J.legs.push(hopLeg(s,(F_,R_,U)=>p(F_+.48,R_,U),hip,f,jump));else J.legs.push([p(0,s*.095,hip-.01),p(.43,s*.14,.52),p(.40+.06*s*(id%2?1:-1),s*.15,.07),s]);
      J.arms.push([p(cF,s*.21,sh),won?p(cF+.10,s*.30,sh+.20):p(.07,s*.27,sh-.25),won?p(cF+.14,s*.24,sh+.42+.08*up):p(.31,s*.15,hip+.13),s])}
    if(won){const q=J.at;J.at=(F_,R_,U)=>q(F_+.48,R_,U);J.hd=J.at(cF+.06,0,sh+.225);for(const A of J.arms)for(const v of A.slice(0,3)){v[0]+=f[0]*.48;v[2]+=f[2]*.48}
      const q2=J.at;J.at=(...a)=>{const v=q2(...a);v[1]+=jump.air;return v};J.hd[1]+=jump.air;for(const l of[...J.legs,...J.arms])for(const v of l.slice(0,3))v[1]+=jump.air} // off the ground
    body(id,x,z,J,kit,'',1)}
  for(const[X,Y,a,k]of EMPTY)chair(at(X,Y,a),k);
  for(const[X,Y,a,k,long]of BAGS){const{x,z,r,p}=at(X,Y,a);flatDisc(x,z,.45,[.03,.08,.04,.42],1,.010); // disc bags: a long one lying down, or a backpack standing up
    if(long){rodAt(p(0,-.36,.15),p(0,.36,.15),.17,k,.145,[1e-6+r[2],0,-r[0]]);rodAt(p(.15,-.20,.13),p(.15,.20,.13),.085,shade(k,1.5),.05);for(const s of[-1,1]){rodAt(p(0,s*.15,.29),p(.02,s*.05,.35),.011,shade(k,.6));rodAt(p(.15,s*.17,.05),p(.06,s*.17,.285),.012,[.85,.85,.82])}rodAt(p(.02,-.05,.35),p(.02,.05,.35),.013,shade(k,.6))}
    else{rodAt(p(0,0,.02),p(-.05,0,.52),.17,k,.12,r);rodAt(p(.11,0,.06),p(.085,0,.27),.125,shade(k,1.5),.05,r);for(const s of[-1,1])rodAt(p(-.13,s*.08,.10),p(-.15,s*.07,.46),.016,shade(k,.6))}}
  const j=at(44.1,53,0).p;rodAt(j(0,0,0),j(0,0,.46),.17,[.95,.45,.12]);rodAt(j(0,0,.46),j(0,0,.53),.175,[.95,.95,.92]);rodAt(j(.16,0,.09),j(.22,0,.07),.018,[.95,.95,.92]); // water
  for(const[X,Y]of[[42.5,48.9],[42.3,54.6],[42.7,55.1]]){const{x,z}=at(X,Y,0);discAt([1,0,0],[0,1,0],[0,0,1],[x,.032,z],1)}
}
export function cones(T){sideline(T);
  for(const[x,y]of[[0,20],[40,20],[0,90],[40,90],[0,0],[40,0],[0,110],[40,110]]){const X=(x-T.x)*YD,Z=-(y-T.y)*YD;rodAt([X,0,Z],[X,.32,Z],.10,[.98,.48,.12])}
}

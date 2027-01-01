/* A pretend Quest for the tests: __x holds the head, the right hand, the buttons and the stick, and __swing() makes a throwing motion. */
(()=>{const tr=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]);
const X=window.__x={btn:{left:[0,0,0,0,0,0],right:[0,0,0,0,0,0]},analog:false,roll:0,pos:[.35,1.1,-.35],head:[0,1.7,0],t:1000,err:[],script:null,frames:0};
class L{constructor(s,gl){this.gl=gl;this.framebuffer=null;this.framebufferWidth=gl.canvas.width;this.framebufferHeight=gl.canvas.height}getViewport(v){const w=this.gl.canvas.width/2;return{x:v.i*w,y:0,width:w,height:this.gl.canvas.height}}}
window.XRWebGLLayer=L;WebGL2RenderingContext.prototype.makeXRCompatible=async()=>{};
const k=1/Math.tan(.8),P=new Float32Array([k*1.05,0,0,0,0,k,0,0,0,0,-1.001,-1,0,0,-.1,0]);
const sess={h:{},renderState:{},updateRenderState(o){Object.assign(this.renderState,o)},async requestReferenceSpace(t){return{t}},addEventListener(k,f){this.h[k]=f},
 get inputSources(){return['left','right'].map(h=>({handedness:h,targetRayMode:'tracked-pointer',targetRaySpace:{h},gripSpace:{h},gamepad:{buttons:X.btn[h].map(v=>X.analog?{value:v,pressed:v>.05}:{pressed:!!v}),axes:[0,0,h==="right"?(X.stick||0):0,0]}}))},
 requestAnimationFrame(f){if(this.dead)return;requestAnimationFrame(()=>{X.t+=1000/72;X.frames++;try{X.script&&X.script(X.t);f(X.t,{getViewerPose:()=>{const q=X.look||0,c=Math.cos(q),n=Math.sin(q),h=X.head,m=tr(...h);m[0]=c;m[2]=-n;m[8]=n;m[10]=c;return{transform:{matrix:m},views:[0,1].map(i=>{const e=i?-.032:.032,v=tr(e-(c*h[0]-n*h[2]),-h[1],-(n*h[0]+c*h[2]));v[0]=c;v[2]=n;v[8]=-n;v[10]=c;return{i,projectionMatrix:P,transform:{inverse:{matrix:v}}}})}},
  getPose:s=>{const m=s.h==='right'?tr(...X.pos):tr(-.3,1.1,-.3);if(s.h==='right'){const c=Math.cos(X.roll),n=Math.sin(X.roll),C=Math.cos(X.yaw||0),S=Math.sin(X.yaw||0);(X.B||[[1,0,0],[0,1,0],[0,0,1]]).forEach((v,i)=>{const x=c*v[0]-n*v[1],y=n*v[0]+c*v[1],z=v[2];m[i*4]=C*x+S*z;m[i*4+1]=y;m[i*4+2]=-S*x+C*z})}return{transform:{matrix:m}}}})}catch(e){X.err.push(e.stack)}})},
 async end(){this.dead=1;this.h.end?.()}};window.__s=sess;
Object.defineProperty(navigator,'xr',{value:{isSessionSupported:async()=>true,requestSession:async()=>sess}});
/* swing: hold button(s), accelerate to `v` m/s along `d`, let go `late` ms after the peak */
window.__swing=({b=[0],v=5,d=[0,0,-1],late=15,roll=0,from=[.45,1.1,.1],rel,B,arc})=>new Promise(res=>{const l=Math.hypot(...d),u=d.map(q=>q/l),t0=X.t,A=180;let last=t0,p=from.slice(),let_=false;X.roll=roll;X.B=B;X.yaw=0;let th=0;const R=X.btn.right;for(const i of b)R[i]=1;X.pos=p.slice();
 X.script=t=>{const e=t-t0-250,dt=(t-last)/1000;last=t;let s=0;if(e>0&&e<A)s=v*Math.sin(Math.PI/2*e/A);else if(e>=A)s=v*Math.max(0,1-(e-A)/120);if(arc){th+=arc*s*dt/.6;const a=th-arc*.6;p=p.map((q,i)=>q+[Math.sin(-a),0,-Math.cos(a)][i]*s*dt);X.yaw=a;if(e<A+late)X.relDir=-a*57.3}else p=p.map((q,i)=>q+u[i]*s*dt);X.pos=p.slice();
  if(e>=A+late&&!let_){let_=true;for(const i of(rel||b))R[i]=0;setTimeout(()=>{},0)}if(e>A+160){X.script=null;for(const i of b)R[i]=0;res(1)}}})})()

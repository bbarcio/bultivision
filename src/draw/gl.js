/* The graphics chip: setup, matrices, and painting a picture. World units are metres. The thrower stands at the origin; upfield is -z. */
import {F, partyOn, thrower} from '../game/state.js';
import {$} from '../page.js';
import {EVERYONE, build} from './cast.js';
import {PARTS} from './looks.js';
import {scene} from './scene.js';

export const YD=.9144,cv=$('v'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,xrCompatible:false});
export const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
export const persp=(fy,as,n,f)=>{const t=1/Math.tan(fy/2);return new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])};
export const viewOf=(yaw,pitch,p)=>{const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),r=[cy,0,-sy],u=[sy*sp,cp,cy*sp],b=[sy*cp,-sp,cy*cp],d=(a)=>-(a[0]*p[0]+a[1]*p[1]+a[2]*p[2]);return new Float32Array([r[0],u[0],b[0],0,r[1],u[1],b[1],0,r[2],u[2],b[2],0,d(r),d(u),d(b),1])};
export const trans=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]);
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
  gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const q=gl.getActiveUniform(p,i).name;u[q]=gl.getUniformLocation(p,q)}return{p,u}}
const HAZE='vec3 haze(vec3 c,float d){return mix(c,vec3(.70,.80,.84),clamp((d-25.)/190.,0.,.55));}\n';
export function initGL(){
  const solid=prog(`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 a;layout(location=3)in vec4 b;layout(location=4)in vec4 c;layout(location=5)in vec4 d;layout(location=6)in vec4 k;
   uniform mat4 vp;out vec3 vn;out vec4 vc;out float vd;void main(){vec4 w=a*p.x+b*p.y+c*p.z+d;gl_Position=vp*vec4(w.xyz,1.);vn=a.xyz*n.x/dot(a.xyz,a.xyz)+b.xyz*n.y/dot(b.xyz,b.xyz)+c.xyz*n.z/dot(c.xyz,c.xyz);vc=k;vd=gl_Position.w;}`,
   HAZE+`in vec3 vn;in vec4 vc;in float vd;out vec4 o;void main(){vec3 n=normalize(vn);float s=dot(n,normalize(vec3(.5,.8,.35))),l=max(s,0.);vec3 c=vc.rgb*(mix(vec3(.30,.36,.30),vec3(.52,.58,.66),n.y*.5+.5)+vec3(.78,.72,.58)*l+(vc.a<.5?vec3(.66,.55,.62)*max(-s,0.):vec3(0.)));o=vec4(haze(c,vd),1.);}`);
  const ground=prog(`layout(location=0)in vec2 p;uniform mat4 vp;uniform vec2 off;out vec2 f;out float vd;void main(){vec3 w=vec3(p.x,0.,p.y);f=vec2(w.x/.9144+off.x,-w.z/.9144+off.y);gl_Position=vp*vec4(w,1.);vd=gl_Position.w;}`,
   HAZE+`in vec2 f;in float vd;out vec4 o;float ln(float a,float w){float e=fwidth(a)*.8+.001;return 1.-smoothstep(w-e*.5,w+e,abs(a));}
   float hash(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}
   float vn(vec2 q){vec2 i=floor(q),w=fract(q);w=w*w*(3.-2.*w);return mix(mix(hash(i),hash(i+vec2(1,0)),w.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),w.x),w.y);}
   void main(){float in_=step(0.,f.x)*step(f.x,40.)*step(0.,f.y)*step(f.y,110.);float st=step(.5,fract(f.y/10.));vec3 c=mix(vec3(.20,.40,.19),vec3(.235,.455,.21),st);c=mix(vec3(.19,.36,.18),c,in_);
    float near=clamp(1.-vd/14.,0.,1.);c*=1.+(vn(f*vec2(46.,17.))-.5)*.30*near*near+(vn(f*1.7)-.5)*.10;
    float w=.055,L=0.;float bx=step(-.1,f.x)*step(f.x,40.1),by=step(-.1,f.y)*step(f.y,110.1);
    L=max(L,ln(f.x,w)*by);L=max(L,ln(f.x-40.,w)*by);L=max(L,ln(f.y,w)*bx);L=max(L,ln(f.y-110.,w)*bx);L=max(L,ln(f.y-20.,w)*bx);L=max(L,ln(f.y-90.,w)*bx);
    vec2 b=vec2(f.x-20.,min(abs(f.y-40.),abs(f.y-70.)));float X=max(ln(b.x-b.y,w*1.2),ln(b.x+b.y,w*1.2))*step(length(b),.6);L=max(L,X);
    c=mix(c,vec3(.93,.94,.88),L*.92);o=vec4(haze(c,vd),1.);}`);
  const quad=prog(`layout(location=0)in vec3 p;layout(location=1)in vec2 t;layout(location=2)in vec4 k;layout(location=3)in float m;uniform mat4 vp;out vec2 uv;out vec4 c;flat out int mode;void main(){gl_Position=vp*vec4(p,1.);uv=t;c=k;mode=int(m+.5);}`,
   `in vec2 uv;in vec4 c;flat in int mode;uniform sampler2D atlas,panel;out vec4 o;void main(){float a=1.;
    if(mode==0){a=texture(atlas,uv).a;o=vec4(c.rgb,c.a*a);}else if(mode==3){o=texture(panel,uv);}else{float r=length(uv*2.-1.);if(mode==1)a=smoothstep(1.,.2,r);else if(mode==2)a=smoothstep(.72,.78,r)*smoothstep(1.,.94,r);o=vec4(c.rgb,c.a*a);}if(o.a<.01)discard;}`);
  const sky=prog(`layout(location=0)in vec2 p;uniform mat4 inv;out vec3 d;void main(){vec4 a=inv*vec4(p,1.,1.),b=inv*vec4(p,-1.,1.);d=a.xyz/a.w-b.xyz/b.w;gl_Position=vec4(p,.99999,1.);}`,
   `in vec3 d;out vec4 o;float n(float x){return sin(x*17.)*.5+sin(x*41.+1.)*.3+sin(x*97.+2.)*.2;}void main(){vec3 v=normalize(d);float e=v.y,az=atan(v.x,-v.z);vec3 c=mix(vec3(.80,.87,.88),vec3(.33,.57,.78),smoothstep(0.,.55,e));
    c+=vec3(.5,.42,.25)*pow(max(dot(v,normalize(vec3(.5,.8,.35))),0.),60.);
    float far=.075+.018*n(az+2.),mid=.050+.016*n(az*2.);if(e<far)c=vec3(.50,.63,.60);if(e<mid)c=mix(vec3(.24,.40,.31),vec3(.33,.48,.36),clamp(e/mid,0.,1.));o=vec4(c,1.);}`);
  /* four meshes: a ball, a rounded rod running from y=0 to y=1, the disc, and the print on top of it */
  const lathe=(pts,n)=>{const v=[],ix=[];pts.forEach(([r,y,nr,ny])=>{for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;v.push(Math.cos(a)*r,y,Math.sin(a)*r,Math.cos(a)*nr,ny,Math.sin(a)*nr)}});
    for(let j=0;j<pts.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ix.push(a,b,a+1,b,b+1,a+1)}return{v,ix}};
  const ball=[];for(let i=0;i<=8;i++){const a=-Math.PI/2+i/8*Math.PI;ball.push([Math.cos(a),Math.sin(a),Math.cos(a),Math.sin(a)])}
  const rod=[[0,-.02,0,-1],[.7,.0,.6,-.8],[1,.08,1,-.1],[1,.92,1,.1],[.7,1,.6,.8],[0,1.02,0,1]];
  /* the disc cut through the middle, in metres, from the center of the top, over the edge, around the rim and back underneath.
     An Ultra-Star is 27.4 cm wide and about 3.8 cm tall; the rim's thickness is judged by eye. */
  const disc=[[0,.012,0,1],[.06,.011,.04,1],[.095,.008,.12,1],[.118,.003,.3,.95],[.13,-.005,.75,.66],[.137,-.014,1,0],[.1355,-.022,.9,-.4],[.1315,-.026,.2,-1],[.1275,-.026,-.2,-1],[.1235,-.022,-1,-.1],[.1225,-.004,-1,0],[.1225,-.004,-.3,-1],[.113,.001,-.1,-1],[.06,.0085,0,-1],[0,.0095,0,-1]];
  const print=[[0,.0135,0,1],[.045,.0131,.03,1],[.076,.0116,.08,1]];
  const MAX=700,mk=m=>{const vao=gl.createVertexArray();gl.bindVertexArray(vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.v),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);
    const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(m.ix),gl.STATIC_DRAW);
    const inst=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,inst);gl.bufferData(gl.ARRAY_BUFFER,MAX*80,gl.DYNAMIC_DRAW);for(let i=0;i<5;i++){gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,80,i*16);gl.vertexAttribDivisor(2+i,1)}
    return{vao,inst,n:m.ix.length,data:new Float32Array(MAX*20),c:0,max:MAX}};
  const flat=(d)=>{const vao=gl.createVertexArray();gl.bindVertexArray(vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);return vao};
  const qv=gl.createVertexArray();gl.bindVertexArray(qv);const qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);[[3,0],[2,12],[4,20],[1,36]].forEach(([n,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o)});
  const tex=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
  const fade=prog(`layout(location=0)in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`,`uniform float a;out vec4 o;void main(){o=vec4(.03,.08,.05,a);}`);
  const men=prog(`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 k;layout(location=3)in vec2 t;layout(location=4)in float part;
   uniform mat4 vp;uniform vec4 j[${PARTS*4}];out vec3 vn,wp;out vec4 vc;out vec2 uv;out float vd;vec3 A,B,C;
   vec3 at(float t){const float w=.2;if(t<=1.-w)return mix(A,B,t);if(t>=1.+w)return mix(B,C,t-1.);float u=(t-1.+w)/(2.*w);return mix(mix(mix(A,B,1.-w),B,u),mix(B,mix(B,C,w),u),u);}
   void main(){int q=int(part+.5)*4;A=j[q].xyz;B=j[q+1].xyz;C=j[q+2].xyz;vec3 d=j[q+3].xyz,w,N;
    if(part<5.5){w=A*p.x+B*p.y+C*p.z+d;N=normalize(A)*n.x+normalize(B)*n.y+normalize(C)*n.z;}
    else{vec3 D=normalize(at(p.y+.04)-at(p.y-.04)),W=normalize(d-D*dot(d,D)),U=cross(D,W);w=at(p.y)+(U*p.x+W*p.z)*length(d);N=U*n.x+D*n.y+W*n.z;}
    gl_Position=vp*vec4(w,1.);vn=N;vc=k;uv=t;wp=w;vd=gl_Position.w;}`,
   HAZE+`in vec3 vn,wp;in vec4 vc;in vec2 uv;in float vd;out vec4 o;
   void main(){vec3 n=normalize(vn),S=normalize(vec3(.5,.8,.35)),k=vc.rgb;float near=clamp(1.-vd/16.,0.,1.);
    if(vc.a>1.5){float a=uv.x*6.2832,s=sin(a*34.+sin(uv.y*9.+a*3.)*2.2)*.5+sin(a*71.+uv.y*6.)*.5;k*=1.+.30*near*s;k+=.05*near*max(0.,s);} // strands of hair
    else if(vc.a>.5&&near>0.){float a=uv.x*6.2832,q=sin(a*3.+uv.y*19.+sin(a*2.+uv.y*7.)*1.6)*.6+sin(a*5.-uv.y*31.+sin(uv.y*13.))*.4; // folds in the cloth
     vec3 dx=dFdx(wp),dy=dFdy(wp),r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);n=normalize(abs(det)*n-.0016*near*sign(det)*(dFdx(q)*r1+dFdy(q)*r2)+n*1e-9);}
    float d=dot(n,S),l=vc.a<.5?max((d+.25)/1.25,0.):max(d,0.);
    vec3 c=k*(mix(vec3(.30,.36,.30),vec3(.52,.58,.66),n.y*.5+.5)+vec3(.78,.72,.58)*l);c*=mix(.82,1.,smoothstep(0.,.9,wp.y));o=vec4(haze(c,vd),1.);}`);
  const g={men:{},menP:men,fade,solid,ground,quad,sky,ball:mk(lathe(ball,20)),rod:mk(lathe(rod,10)),disc:mk(lathe(disc,40)),print:mk(lathe(print,32)),gv:flat([-200,-200,200,-200,-200,200,200,200]),sv:flat([-1,-1,3,-1,-1,3]),qv,qb,atlas:tex(),panel:tex()};
  scene.G=g;for(const id of EVERYONE())for(const far of[false,true])g.men[id+(far?100:0)]=build(id,far);makeAtlas();document.fonts?.ready.then(()=>{if(scene.G)makeAtlas()});
}
function makeAtlas(){const c=document.createElement('canvas');c.width=1024;c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='700 118px "Barlow Semi Condensed","Arial Narrow",sans-serif';
  for(let i=0;i<10;i++)g.fillText(i,i*100+50,68);gl.bindTexture(gl.TEXTURE_2D,scene.G.atlas);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D)}
export function flush(){for(const m of[scene.G.ball,scene.G.rod,scene.G.disc,scene.G.print]){gl.bindBuffer(gl.ARRAY_BUFFER,m.inst);gl.bufferSubData(gl.ARRAY_BUFFER,0,m.data,0,m.c*20)}gl.bindBuffer(gl.ARRAY_BUFFER,scene.G.qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(scene.Q),gl.DYNAMIC_DRAW)}
export function inv4(m){const o=new Float32Array(16),a=m,b=[a[0]*a[5]-a[1]*a[4],a[0]*a[6]-a[2]*a[4],a[0]*a[7]-a[3]*a[4],a[1]*a[6]-a[2]*a[5],a[1]*a[7]-a[3]*a[5],a[2]*a[7]-a[3]*a[6],a[8]*a[13]-a[9]*a[12],a[8]*a[14]-a[10]*a[12],a[8]*a[15]-a[11]*a[12],a[9]*a[14]-a[10]*a[13],a[9]*a[15]-a[11]*a[13],a[10]*a[15]-a[11]*a[14]],
  d=1/(b[0]*b[11]-b[1]*b[10]+b[2]*b[9]+b[3]*b[8]-b[4]*b[7]+b[5]*b[6]);
  [a[5]*b[11]-a[6]*b[10]+a[7]*b[9],a[2]*b[10]-a[1]*b[11]-a[3]*b[9],a[13]*b[5]-a[14]*b[4]+a[15]*b[3],a[10]*b[4]-a[9]*b[5]-a[11]*b[3],a[6]*b[8]-a[4]*b[11]-a[7]*b[7],a[0]*b[11]-a[2]*b[8]+a[3]*b[7],a[14]*b[2]-a[12]*b[5]-a[15]*b[1],a[8]*b[5]-a[10]*b[2]+a[11]*b[1],a[4]*b[10]-a[5]*b[8]+a[7]*b[6],a[1]*b[8]-a[0]*b[10]-a[3]*b[6],a[12]*b[4]-a[13]*b[2]+a[15]*b[0],a[9]*b[2]-a[8]*b[4]-a[11]*b[0],a[5]*b[7]-a[4]*b[9]-a[6]*b[6],a[0]*b[9]-a[1]*b[7]+a[2]*b[6],a[13]*b[1]-a[12]*b[3]-a[14]*b[0],a[8]*b[3]-a[9]*b[1]+a[10]*b[0]].forEach((v,i)=>o[i]=v*d);return o}
export function paint(vp){const T=partyOn()?F.party:thrower();gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
  gl.useProgram(scene.G.solid.p);gl.uniformMatrix4fv(scene.G.solid.u.vp,false,vp);for(const m of[scene.G.ball,scene.G.rod,scene.G.disc,scene.G.print]){gl.bindVertexArray(m.vao);gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,m.c)}
  gl.useProgram(scene.G.menP.p);gl.uniformMatrix4fv(scene.G.menP.u.vp,false,vp);for(const c of scene.CAST){gl.uniform4fv(scene.G.menP.u['j[0]'],c.u);gl.bindVertexArray(c.m.vao);gl.drawElements(gl.TRIANGLES,c.m.n,gl.UNSIGNED_SHORT,0)}
  gl.useProgram(scene.G.ground.p);gl.uniformMatrix4fv(scene.G.ground.u.vp,false,vp);gl.uniform2f(scene.G.ground.u.off,T.x,T.y);gl.bindVertexArray(scene.G.gv);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  gl.useProgram(scene.G.sky.p);gl.depthFunc(gl.LEQUAL);gl.uniformMatrix4fv(scene.G.sky.u.inv,false,inv4(vp));gl.bindVertexArray(scene.G.sv);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.useProgram(scene.G.quad.p);gl.uniformMatrix4fv(scene.G.quad.u.vp,false,vp);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,scene.G.panel);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,scene.G.atlas);gl.uniform1i(scene.G.quad.u.atlas,0);gl.uniform1i(scene.G.quad.u.panel,1);gl.bindVertexArray(scene.G.qv);gl.drawArrays(gl.TRIANGLES,0,scene.Q.length/10);
  const b=F.blink,al=b<.15?0:b<.38?(b-.15)/.23:b<.8?1-(b-.42)/.38:0;if(al>0){gl.disable(gl.DEPTH_TEST);gl.useProgram(scene.G.fade.p);gl.uniform1f(scene.G.fade.u.a,Math.min(1,al));gl.bindVertexArray(scene.G.sv);gl.drawArrays(gl.TRIANGLES,0,3)}gl.depthMask(true)}

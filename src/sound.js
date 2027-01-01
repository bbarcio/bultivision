/* Every sound is made here, with no sound files. */
let au=null;
export function ac(){try{au=au||new(window.AudioContext||window.webkitAudioContext)();au.resume();if(!crowd){crowd=0;mixCrowd().then(b=>crowd=b,()=>{})}}catch{}}
/* one big crowd roar: many voices each holding an open "ahh" or "ohh", so nobody says a word, blurred together by a stadium echo, with applause underneath.
   It swells, holds and fades. Mixed once, ahead of time, so it costs nothing during play. */
export let crowd=null;
async function mixCrowd(){const R=au.sampleRate,L=5.5,c=new OfflineAudioContext(1,R*L,R),rnd=(a,b)=>a+Math.random()*(b-a),mix=c.createGain(),swell=c.createGain(),low=c.createBiquadFilter(),echo=c.createConvolver(),wet=c.createGain(),dry=c.createGain();
  const ir=c.createBuffer(1,R*1.1,R),q=ir.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.exp(-i/R/.28);echo.buffer=ir;
  low.type='lowpass';low.frequency.value=4000;wet.gain.value=.8;dry.gain.value=.3;mix.connect(dry).connect(swell);mix.connect(echo).connect(wet).connect(swell);swell.connect(low).connect(c.destination);
  const e=swell.gain;e.setValueAtTime(.0001,0);e.exponentialRampToValueAtTime(.25,.12);e.linearRampToValueAtTime(1,.9);e.setValueAtTime(1,2.3);e.exponentialRampToValueAtTime(.3,4);e.linearRampToValueAtTime(0,L-.05);
  for(const[F1,F2]of[[980,1600],[900,1450],[740,1200],[1080,1850]]){const a=c.createBiquadFilter(),b=c.createBiquadFilter(),h=c.createGain(),inn=c.createGain();a.type=b.type='bandpass';a.Q.value=3;b.Q.value=5;a.frequency.value=F1;b.frequency.value=F2;h.gain.value=.6;inn.connect(a).connect(mix);inn.connect(b).connect(h).connect(mix);
    for(let k=0;k<20;k++){const o=c.createOscillator(),g=c.createGain(),f=k%3?rnd(330,620):rnd(190,320),s=rnd(0,.5),n=L-.1;o.type='sawtooth';o.frequency.setValueAtTime(f*.9,s);o.frequency.linearRampToValueAtTime(f*1.12,s+rnd(.5,1));for(let t=s+1.2;t<n;t+=rnd(.3,.6))o.frequency.linearRampToValueAtTime(f*rnd(.97,1.13),t);
      g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(rnd(.3,1),s+rnd(.3,.7));o.connect(g).connect(inn);o.start(s);o.stop(n)}}
  const cb=c.createBuffer(1,R*L,R),x=cb.getChannelData(0);for(let k=0;k<26;k++){const step=rnd(.17,.27),w=rnd(.5,1);for(let t=rnd(.2,.8);t<L-.3;t+=step*rnd(.9,1.1)){const i0=t*R|0;for(let i=0;i<R*.03;i++)x[i0+i]+=(Math.random()*2-1)*w*Math.exp(-i/R/.006)}}
  const cs=c.createBufferSource(),cf=c.createBiquadFilter(),cg=c.createGain();cs.buffer=cb;cf.type='bandpass';cf.frequency.value=1400;cf.Q.value=1.1;cg.gain.value=1.1;cs.connect(cf).connect(cg).connect(mix);cs.start();
  const b=await c.startRendering(),y=b.getChannelData(0);let m=0;for(const v of y)m=Math.max(m,Math.abs(v));for(let i=0;i<y.length;i++)y[i]=.95*Math.tanh(2.2*y[i]/m);return b} // squeeze the peaks so the whole roar can be louder
function cheer(){if(!crowd)return;const n=au.createBufferSource();n.buffer=crowd;n.connect(au.destination);n.start()}
/* the stall count: a blip that climbs the scale each second. The last three are longer. */
export function snd(k,n=1){if(!au)return;if(k==='cheer'){try{cheer()}catch{}return}try{const t=au.currentTime,o=au.createOscillator(),g=au.createGain(),[f,f2,d,v,ty]={tick:[1,1,n>7?.34:.16,.4,'triangle'].map((v,i)=>i<2?392*2**([0,2,4,5,7,9,11,12,14,16][n-1]/12):v),throw:[300,900,.22,.07,'sine'],catch:[180,90,.12,.35,'triangle'],miss:[200,110,.35,.12,'sawtooth']}[k];
  o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(au.destination);o.start(t);o.stop(t+d)}catch{}}

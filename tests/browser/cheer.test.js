/* The crowd is a recording: it loads, it has sound in it, and it plays once when someone scores. */
const test=require('node:test'),{open,assert}=require('./harness');
for(const vr of[false,true])test('the crowd cheers '+(vr?'in the headset':'on a screen'),async t=>{
  const{page,until}=await open(t,{vr,size:[400,300],seed:5});await until(()=>FV.crowd?.length);
  const r=await page.evaluate(async()=>{const x=FV.crowd.getChannelData(0),loud=(a,b)=>{let s=0;const R=FV.crowd.sampleRate;for(let i=a*R|0;i<b*R;i++)s+=x[i]**2;return Math.sqrt(s/(b-a)/R)};
    let plays=0;const was=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer===FV.crowd)plays++;return was.apply(this,a)};const snd=await import('./src/sound.js');snd.snd('cheer');AudioBufferSourceNode.prototype.start=was;
    return{secs:FV.crowd.duration,mid:loud(1,3),end:loud(FV.crowd.duration-.1,FV.crowd.duration),plays}});
  assert.ok(r.secs>5&&r.secs<6.5,`${r.secs} s`);assert.ok(r.mid>.2,`loud enough: ${r.mid}`);assert.ok(r.end<.02,`fades out: ${r.end}`);assert.equal(r.plays,1);
});

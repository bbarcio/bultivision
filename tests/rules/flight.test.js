/* While the disc is in the air, nobody stands and watches. */
const test=require('node:test'),assert=require('node:assert'),E=require('./load-engine')(),{PRESETS}=E;
for(const P of PRESETS)test(P.name+': everyone is moving while the disc flies, the thrower too',()=>{let all=0,on=0,old=0,frames=0,wrong=0,thrown=0;
  for(let s=1;s<=15;s++)for(const i of[1,3,4,5,6]){const r=E.runThrow(P,s*7,1.6,{i});thrown++;if(r.result.kind==='catch'&&r.result.i!==i)wrong++;
    for(let f=Math.round(r.thrown*60)+27;f<r.frames.length;f++){frames++;for(let k=0;k<7;k++){const v=Math.hypot(r.frames[f][k*4+2],r.frames[f][k*4+3])>1;if(k===r.T)old+=v;else{all++;on+=v}}}}
  assert.ok(frames>300);assert.ok(on/all>.8,`${(on/all*100).toFixed(0)}% moving`);assert.ok(old/frames>.6,`the thrower ${(old/frames*100).toFixed(0)}%`);assert.ok(wrong/thrown<.06,`${wrong} of ${thrown} caught by the wrong teammate`)});

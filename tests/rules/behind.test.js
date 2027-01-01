const test=require('node:test'),assert=require('node:assert'),E=require('./load-engine')(),{throwsBehind}=require('./behind');
/* real swings that pass just behind a running cutter: [yards behind, how many times farther the disc would fly on] */
for(const[back,past]of[[0,1],[1,1],[2,1.4],[2,1.9]])test(`a throw ${back} yards behind a cutter is still theirs (flies on ${past}x)`,()=>{
  const a=throwsBehind(E,back,past,{reps:2}),share=f=>a.filter(f).length/a.length;assert.ok(a.length>15,`only ${a.length} throws`);
  assert.ok(share(q=>q.mine)>=.92,`the cutter went for ${(share(q=>q.mine)*100).toFixed(0)}%`);assert.ok(share(q=>q.byMe)>=.75,`and caught ${(share(q=>q.byMe)*100).toFixed(0)}%`)});

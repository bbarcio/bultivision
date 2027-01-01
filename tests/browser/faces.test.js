const test=require('node:test'),{open,assert}=require('./harness');
test('everyone has a mouth you can see, near and far',async t=>{
  const g=await open(t,{size:[240,160]});
  /* look straight at the face, along a line at the height of the mouth: the first thing in the way has to be lips, not skin */
  const r=await g.page.evaluate(async()=>{const{shape,OFF,DEF,HEAD}=await import('./src/draw/looks.js'),out=[];
    for(const id of[0,1,2,3,4,5,6,20,21,22,23,24,25,26])for(const near of[true,false]){const{V,I}=shape(id,id<20?OFF:DEF,near),p=i=>V.subarray(i*13,i*13+13),isLip=q=>q[6]/q[7]>1.72&&q[1]>-.07&&q[1]<-.05&&q[2]>.06,lipY=[];
      for(let i=0;i<V.length/13;i++)if(p(i)[12]===HEAD&&isLip(p(i)))lipY.push(p(i)[1]);
      const y=(Math.min(...lipY)+Math.max(...lipY))/2,x=.0013;let lips=-1,skin=-1;
      for(let i=0;i<I.length;i+=3){const[a,b,c]=[p(I[i]),p(I[i+1]),p(I[i+2])];if(a[12]!==HEAD)continue;const area=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(area)<1e-12)continue;
        const v=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/area,w=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/area;if(v<0||w<0||v+w>1)continue;
        const z=a[2]+v*(b[2]-a[2])+w*(c[2]-a[2]);if(isLip(a)&&isLip(b)&&isLip(c))lips=Math.max(lips,z);else skin=Math.max(skin,z)}
      out.push({id,near,found:lipY.length,mm:+((lips-skin)*1000).toFixed(1)})}
    return out});
  const bad=r.filter(q=>!q.found||!(q.mm>1&&q.mm<8));assert.deepEqual(bad,[],'lips should be 1 to 8 mm in front of the skin');
  t.diagnostic('lips in front of the skin, mm: '+r.map(q=>q.mm).join(' '));
});

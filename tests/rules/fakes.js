/* What is a fake worth? node tests/rules/fakes.js [another copy of the game]
   One cutter, one defender: how many yards ahead of his defender he is toward the spot, one second after he breaks. */
const load=require('./load-engine');
function worth(E,stance,to,fake,reps=40){const P0=E.PRESETS[1],i=5;let sum=0,n=0;
  const P={...P0,stance,force:'straight',o:P0.o.map(q=>q.n===6?{...q,cut:{to,alt:null,fake,when:{k:'start'}}}:{...q,cut:undefined})};
  for(let seed=1;seed<=reps;seed++){const r=new E.Rep(P,seed);let t0=null,u;
    while(r.step()){const q=r.o[i],D=r.d[i];if(t0===null&&q.st==='go'){t0=r.t;const a=to[0]-q.x,b=to[1]-q.y,l=Math.hypot(a,b);u=[a/l,b/l]}
      if(t0!==null&&r.t>=t0+1){sum+=(q.x-D.x)*u[0]+(q.y-D.y)*u[1];n++;break}}}
  return sum/n}
const CASES=[['guarded under, cuts under after a deep fake','under',[25,42],[25,60]],['guarded deep, goes deep after an under fake','deep',[25,80],[25,50]],['guarded under, cuts right after a left fake','under',[38,55],[20,55]]];
module.exports={worth,CASES};
if(require.main===module){const E=load(process.argv[2]);for(const[name,st,to,fk]of CASES){const a=worth(E,st,to,null),b=worth(E,st,to,fk);console.log(name.padEnd(46),'no fake',a.toFixed(2).padStart(5),'| fake',b.toFixed(2).padStart(5),'| worth',(b-a).toFixed(2),'yd')}}

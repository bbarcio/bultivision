/* How hard is the defense? node tests/rules/balance.js [another copy of the game] [reps]
   Prints how often a cutter is open while cutting, and how long each window lasts. */
const load=require('./load-engine'),E=load(process.argv[2]),reps=+process.argv[3]||20;
for(const P0 of E.PRESETS)for(const force of['flick','straight'])for(const stance of['under','deep','mixed']){
  const P={...P0,force,stance};let cut=0,open=0,win=0,len=0,none=0;
  for(let n=1;n<=reps;n++){const S=E.scout(P,n*13);E.scoutSome(S,1e9);let any=false;
    S.open.forEach((o,i)=>{let run=0;o.forEach((v,k)=>{const w=S.snaps[k];if(i!==w.T&&w.o[i].st==='go')cut++;if(v){open++;any=true;if(!run++)win++;len++}else run=0})});if(!any)none++}
  console.log(P.name.padEnd(17),force.padEnd(9),stance.padEnd(6),'open',(open/cut*100).toFixed(0).padStart(3)+'% of cutting time |',(win/reps).toFixed(1),'windows a play,',(len/win*.2).toFixed(2),'s each | nobody open in',none,'of',reps)}

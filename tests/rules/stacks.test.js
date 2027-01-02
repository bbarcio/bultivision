/* How cutters work together: diamond cuts in the horizontal stack, and the vertical stack's timing and place. */
const test=require('node:test'),assert=require('node:assert'),E=require('./load-engine')(),{PRESETS,Rep}=E,[V,H]=PRESETS;
const eachRep=(P,f)=>{for(const stance of['under','deep','mixed'])for(let s=1;s<=8;s++)f(new Rep({...P,stance},s*13))};
test('when both of a pair are cutting, one is under and the other deep, and they swap',()=>{let both=0,opp=0,swaps=0;
  eachRep(H,r=>{const unders={};while(r.step())for(const[a,b]of r.pairs){const A=r.o[a],B=r.o[b];if(A.st!=='go'||B.st!=='go')continue;both++;const line=r.o[r.T].y+16;if(A.gy>line!==B.gy>line)opp++;const u=A.gy<B.gy?a:b;if(unders[a]!=null&&unders[a]!==u)swaps++;unders[a]=u}});
  assert.ok(both>500&&opp/both>.95,`${opp} of ${both}`);assert.ok(swaps>24,`${swaps} swaps`)});
test('they use their whole half, not a lane, and stay out of the other half',()=>{const wide=[];let out=0,all=0;
  eachRep(H,r=>{const at={};while(r.step())for(const i of r.pairs.flat()){const x=r.o[i].x;(at[i]??=[]).push(x);all++;if(i<5?x>21:x<19)out++}for(const k in at)wide.push(Math.max(...at[k])-Math.min(...at[k]))});
  wide.sort((a,b)=>a-b);assert.ok(wide[wide.length>>1]>9, // they turn back early when a defender beats them to the space
    `usually ${wide[wide.length>>1].toFixed(1)} yd side to side`);assert.ok(out/all<.05,`${(out/all*100).toFixed(1)}% in the other half`)});
test('the pairs are still pairs after a catch',()=>{let n=0;for(let s=1;s<=10;s++)for(const i of[3,4,5,6]){const r=E.runThrow(H,s*7,1.5,{i});if(r.result.kind!=='catch'||r.result.goal)continue;n++;assert.equal(new Rep(E.carryOn(H,H,r).play,1).pairs.length,2)}assert.ok(n>10)});
test('if one of a pair is given their own cut, the other one still cuts',()=>{const P=structuredClone(H);delete P.o[3].cut.pair;const r=new Rep(P,5);assert.equal(r.pairs.length,1);let went=false;while(r.step())went||=r.o[4].st==='go';assert.ok(went)});
test('vertical: the next cutter is moving before the last one clears',()=>{let early=0,n=0;
  eachRep(V,r=>{while(r.step())for(const q of r.o)if(q.st==='go'&&q.role==='S'&&q.ext>=0&&r.t-q.ext>.5&&r.t-q.ext<.52){n++;if(r.o.some(p=>p!==q&&p.role==='S'&&(p.st==='fake'||p.st==='go')))early++}});assert.ok(n>20&&early/n>.6,`${early} of ${n}`)});
test('vertical: after a pass to one side, the stack sets up on the other',()=>{let n=0;for(let s=1;s<=25;s++)for(const i of[3,4,5,6]){const r=E.runThrow(V,s*7,2,{i});if(r.result.kind!=='catch'||r.result.goal)continue;const o=E.carryOn(V,V,r).play.o,X=o.find(q=>q.role==='T').x;if(Math.abs(X-20)<4)continue;n++;for(const q of o)if(q.role==='S')assert.ok((q.x-20)*(X-20)<0)}assert.ok(n>10)});

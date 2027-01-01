/* The seven players. Both teams have the same seven, so neither team is better, and everyone is guarded by someone a lot like them, but never their twin.
   tall: inches, 5'7" to 6'3". The rest go from 1 to 9, and 5 is average. fast: top speed. quick: speeding up, stopping and turning their hips. spring: jumping.
   Keep each of those three averaging 5, and height 5'11", and the game stays as fair as it is. */
export const PLAYERS=[
  {tall:70, fast:5, quick:5, spring:5},
  {tall:67, fast:8, quick:8, spring:6},
  {tall:73, fast:5, quick:3, spring:4},
  {tall:70, fast:7, quick:7, spring:7},
  {tall:71, fast:4, quick:6, spring:5},
  {tall:71, fast:3, quick:4, spring:4},
  {tall:75, fast:3, quick:2, spring:4}];
/* who guards whom: the closest match in all four numbers. GUARDS[i] is which of the seven guards player i. If you change the seven, a test says when this should change too. */
export const GUARDS=[4,3,6,1,5,0,2];
export const RANGE={tall:[67,75],fast:[1,9],quick:[1,9],spring:[1,9]};
const middle=PLAYERS.reduce((s,p)=>s+p.tall,0)/PLAYERS.length;
/* What the numbers are worth: each step is 1% of top speed, 2% of quickness, or an inch of jump.
   high = how much higher than average they can get a hand to the disc (yd). Arms are longer on taller people too. */
export const athlete=p=>({tall:p.tall,fast:1+(p.fast-5)*.01,quick:1+(p.quick-5)*.02,high:((p.tall-middle)*1.3+p.spring-5)/36});
export const AVERAGE={fast:1,quick:1,high:0};
/* A player's numbers in a play, and their defender's: the usual ones, or what you set on the board. The play keeps only what you set, as able (the player) and ableD (their defender). */
export const numbers=(play,i,defender)=>({...usual(i,defender),...play.o[i][defender?'ableD':'able']});
export const usual=(i,defender)=>PLAYERS[defender?GUARDS[i%7]:i%7];
export const validAble=a=>{const ok=Object.keys(RANGE).filter(k=>a&&Number.isInteger(a[k])&&a[k]>=RANGE[k][0]&&a[k]<=RANGE[k][1]);return ok.length?Object.fromEntries(ok.map(k=>[k,a[k]])):undefined};
/* Four digits for the board: height, speed, quickness, jump. Height counts inches: 5'7" is 1, 5'11" is 5 and 6'3" is 9. */
export const code=p=>[p.tall-66,p.fast,p.quick,p.spring].join('');

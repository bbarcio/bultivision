/* Did a cleanup change the game? Plays one scripted game in two copies and compares every picture, pixel by pixel.
   node tests/browser/same-pictures.js old-folder [new-folder]
   Time, luck and input are all scripted, so the same code always draws the same pictures. */
const {chromium}=require('playwright-core'),path=require('path'),serve=require('./serve');
const SCENES={
  /* each: where to click, then [picture number, what happens] */
  screen:{button:'#step',frames:900,script:{150:()=>FV.throwAt({i:3}),420:()=>{FV.F.run=null;FV.newRep()},560:()=>{FV.F.want=1},640:()=>FV.throwAt({x:12,y:55}),800:()=>document.querySelector('#again').click()}},
  asCutter:{button:'#step',frames:300,script:{5:()=>FV.enter(4)}},
  asDefender:{button:'#step',frames:300,script:{5:()=>FV.enter(11)}},
  goal:{button:'#step',frames:700,script:{5:()=>{for(const q of FV.F.tpl.o){q.y+=38;if(q.cut)for(const k of['to','alt','fake'])if(q.cut[k])q.cut[k][1]=Math.min(106,q.cut[k][1]+38)}FV.newRep()},
    160:()=>{for(let i=6;i>2;i--){FV.throwAt({i});const r=FV.F.run.result;if(r.goal&&r.kind==='catch')return;FV.F.run=null;FV.F.mode='live'}}}},
  dives:{button:'#step',frames:1500,script:Object.fromEntries([['5','()=>{FV.TUNE.layouts=1;window.__kinds=[]}'],...Array.from({length:10},(_,n)=>[10+n*150,`()=>{FV.newRep();const F=FV.F;F.mode='live';F.t=1+${n%5}*.9;F.pitch=-.12;${n%4===3?"F.mp=[1.05,-.1,1.1];FV.throwAt({rx:.4,ry:.1,rh:1.1,sw:{dx:0,dy:1,h:7,el:0,tilt:0,grip:'fore'}})":`FV.throwAt({i:${2+n%5}})`};if(F.run){__kinds.push((F.run.result.pick?'pick':F.run.result.kind)+(F.run.lay?'+dive':''));F.t=Math.max(F.t,F.run.hit-.6)}}`])])},
  headset:{vr:true,button:'#vr',frames:1000,script:{40:()=>{FV.F.intro=false;FV.newRep()},130:()=>{__x.look=.5},200:()=>{__x.look=0;__x.head=[.3,1.6,.1]},260:()=>{__x.btn.left[1]=1},275:()=>{__x.btn.left[1]=0},
    330:()=>{__swing({v:6,B:[[0,-1,0],[0,0,1],[-1,0,0]]})},700:()=>{__x.btn.right[4]=1},715:()=>{__x.btn.right[4]=0},800:()=>{__x.stick=-1},860:()=>{__x.stick=0},920:()=>{__x.btn.right[5]=1},935:()=>{__x.btn.right[5]=0}}},
  results:{vr:true,button:'#vr',frames:900,script:{40:()=>{FV.F.intro=false;FV.newRep()},300:()=>FV.throwAt({x:3,y:70}),620:()=>{__x.btn.right[4]=1},635:()=>{__x.btn.right[4]=0},700:()=>{__x.stick=-1},740:()=>{__x.stick=0},800:()=>{__x.btn.right[5]=1},815:()=>{__x.btn.right[5]=0}}},
  practice:{vr:true,button:'#vr',frames:700,script:{40:()=>{__x.btn.right[4]=1},55:()=>{__x.btn.right[4]=0},100:()=>{__swing({v:8,roll:2.27,from:[.25,1.9,.15],d:[0,-.25,-1],B:[[0,-1,0],[0,0,1],[-1,0,0]]})},400:()=>{__x.look=-2},450:()=>{__x.btn.right[4]=1},465:()=>{__x.btn.right[4]=0}}}};
/* a clock that only moves when we say so */
const CLOCK=()=>{let now=1000,queue=[],r=7;performance.now=()=>now;window.requestAnimationFrame=f=>queue.push(f);window.cancelAnimationFrame=()=>{};
  Math.random=()=>(r=r*16807%2147483647)/2147483647;window.__luck=s=>r=s;
  window.__step=()=>{now+=1000/60;const q=queue;queue=[];for(const f of q)f(now)}};
async function film(browser,url,{vr,button,frames,script}){
  const page=await(await browser.newContext({viewport:{width:480,height:320}})).newPage(),errors=[];page.on('pageerror',e=>errors.push(e.stack));
  await page.addInitScript(CLOCK);if(vr)await page.addInitScript({path:path.join(__dirname,'fake-headset.js')});
  await page.goto(url);await page.waitForFunction(()=>window.FV);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1500); // the players' shapes are built during this wait
  const board=await page.evaluate(()=>{__luck(7);__step();__step();return document.querySelector('#b').toDataURL().length+':'+document.querySelector('#which').innerHTML.length});
  await page.click(button);await page.waitForTimeout(200);
  const pictures=await page.evaluate(async([frames,script])=>{__luck(99);const out=[],c=document.querySelector('#v'),small=document.createElement('canvas'),hash=d=>{let h=0;for(let i=0;i<d.length;i++)h=Math.imul(h^d[i],16777619)>>>0;return h};small.width=c.width;small.height=c.height;const g=small.getContext('2d',{willReadFrequently:true});
    for(let k=0;k<frames;k++){if(script[k]){(0,eval)('('+script[k]+')')();await 0}__step();await 0;
      if(k%5===0||script[k]){g.drawImage(c,0,0);out.push([k,hash(g.getImageData(0,0,c.width,c.height).data),FV.F.mode,document.querySelector('#fp').innerText.replace(/\s+/g,' ')].join('|'))}}
    return out},[frames,Object.fromEntries(Object.entries(script).map(([k,f])=>[k,String(f)]))]);
  const kinds=await page.evaluate(()=>window.__kinds?.join(' ')||'');const more=vr?await page.evaluate(()=>__x.err):[];await page.context().close();return{pictures:[board,...pictures],errors:[...errors,...more],kinds}}
async function main(){
  const dirs=[process.argv[2],process.argv[3]||path.join(__dirname,'..','..')],sites=await Promise.all(dirs.map(d=>serve(d)));let bad=0;
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-unsafe-swiftshader',...(process.platform==='darwin'?['--use-angle=metal']:[])]});
  for(const[name,scene]of Object.entries(SCENES)){const[a,b]=await Promise.all(sites.map(s=>film(browser,s.url,scene))),diff=a.pictures.findIndex((p,i)=>p!==b.pictures[i]),modes=[...new Set(b.pictures.slice(1).map(p=>p.split('|')[2]))].join(' ');
    const different=new Set(b.pictures.map(p=>p.split('|')[1])).size,ok=diff<0&&a.pictures.length===b.pictures.length&&!a.errors.length&&!b.errors.length;if(!ok)bad++;
    console.log(ok?'same     ':'DIFFERENT',name.padEnd(11),b.pictures.length,'pictures,',different,'of them unique |',b.kinds||modes,ok?'':`\n  first at ${diff}: ${a.pictures[diff]}\n  now       ${b.pictures[diff]}\n  ${[...a.errors,'--',...b.errors].slice(0,3).join('\n  ')}`)}
  await browser.close();sites.forEach(s=>s.close());process.exit(bad?1:0)}
main().catch(e=>{console.error(e);process.exit(1)});

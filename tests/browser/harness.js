/* Opens the game in a hidden, silent Chrome. GAME=/some/folder tests another copy of the game. */
const {chromium}=require('playwright-core'),path=require('path'),assert=require('node:assert'),serve=require('./serve');
const ROOT=process.env.GAME||path.join(__dirname,'..','..');
const GRAPHICS=process.platform==='darwin'?['--use-angle=metal']:[];

async function open(t,{vr=false,size=[500,340],seed}={}){
  const site=await serve(ROOT),browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required',...GRAPHICS]});
  const page=await(await browser.newContext({viewport:{width:size[0],height:size[1]}})).newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  t.after(async()=>{const headset=vr?await page.evaluate(()=>__x.err.slice(0,2)).catch(()=>[]):[];await browser.close();site.close();assert.deepEqual([...errors,...headset],[],'errors in the game')});
  if(vr)await page.addInitScript({path:path.join(__dirname,'fake-headset.js')});
  if(seed)await page.addInitScript(s=>{let r=s;Math.random=()=>(r=r*16807%2147483647)/2147483647},seed); // the same "luck" every time
  const start=async()=>{await page.waitForFunction(()=>window.FV);await page.click(vr?'#vr':'#step');await page.waitForTimeout(400)};
  await page.goto(site.url);await start();
  const wait=ms=>page.waitForTimeout(ms);
  /* press and let go of a headset button: 0 trigger, 1 grip, 4 lower (X, or A on the right), 5 upper (Y, or B) */
  const press=async(button,hand=button>3?'left':'right')=>{await page.evaluate(([h,b])=>__x.btn[h][b]=1,[hand,button]);await wait(180);await page.evaluate(([h,b])=>__x.btn[h][b]=0,[hand,button]);await wait(220)};
  const until=(check,arg,timeout=20000)=>page.waitForFunction(check,arg,{timeout});
  return{page,wait,press,until,start};
}
module.exports={open,assert};

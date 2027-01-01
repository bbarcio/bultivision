/* The crowd is a recording. Every other sound is made here. */
import {VERSION} from './version.js';

let au=null;
/* the sound can only start once you've clicked something. The crowd is fetched then too, so it's ready long before a goal */
export function ac(){try{au=au||new(window.AudioContext||window.webkitAudioContext)();au.resume();if(!crowd){crowd=0;getCrowd().then(b=>crowd=b,()=>{crowd=null})}}catch{}}
/* real people cheering a win, trimmed and faded: sounds/crowd.m4a, from "Crowd Cheer" by FoolBoyMedia, freesound.org/s/397434, public domain (CC0) */
export let crowd=null;
const getCrowd=async()=>au.decodeAudioData(await(await fetch(new URL('../sounds/crowd.m4a?'+VERSION,import.meta.url))).arrayBuffer());
function cheer(){if(!crowd)return;const n=au.createBufferSource();n.buffer=crowd;n.connect(au.destination);n.start()}
/* the stall count: a blip that climbs the scale each second. The last three are longer. */
export function snd(k,n=1){if(!au)return;if(k==='cheer'){try{cheer()}catch{}return}try{const t=au.currentTime,o=au.createOscillator(),g=au.createGain(),[f,f2,d,v,ty]={tick:[1,1,n>7?.34:.16,.4,'triangle'].map((v,i)=>i<2?392*2**([0,2,4,5,7,9,11,12,14,16][n-1]/12):v),throw:[300,900,.22,.07,'sine'],catch:[180,90,.12,.35,'triangle'],miss:[200,110,.35,.12,'sawtooth']}[k];
  o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(au.destination);o.start(t);o.stop(t+d)}catch{}}

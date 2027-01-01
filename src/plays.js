/* The built-in plays. */
const W=(k,v)=>k==='stall'?{k,s:v}:{k,n:v};
export const PRESETS=[
 {id:'vert',name:'Vertical stack',force:'flick',stance:'mixed',cushion:2.2,react:260,o:[
  {n:1,role:'T',x:20,y:40},
  {n:2,role:'D',x:22,y:35,cut:{fake:[23.2,35],to:[13,35],alt:null,when:W('stall',5)}},
  {n:3,role:'S',x:20,y:50,cut:{fake:[21.1,50.4],to:[10,48],alt:null,when:W('break',7)}},
  {n:4,role:'S',x:20,y:53,cut:{fake:null,to:[29,50],alt:[28,72],when:W('clear',5)}},
  {n:5,role:'S',x:20,y:56,cut:{fake:null,to:[29,50],alt:[28,73],when:W('clear',6)}},
  {n:6,role:'S',x:20,y:59,cut:{fake:null,to:[30,50],alt:[28,74],when:W('clear',7)}},
  {n:7,role:'S',x:20,y:62,cut:{fake:null,to:[30,51],alt:[28,76],when:{k:'start'}}}]},
 {id:'ho',name:'Horizontal stack',force:'flick',stance:'mixed',cushion:2.2,react:260,o:[
  {n:1,role:'T',x:20,y:40},
  {n:2,role:'D',x:29,y:35,cut:{fake:[30.2,35],to:[24,34.5],alt:null,when:W('stall',6)}},
  {n:3,role:'D',x:10,y:35,cut:{fake:[8.8,35],to:[14,34.5],alt:null,when:W('stall',5)}},
  {n:4,role:'C',x:6,y:55,cut:{pair:5,fake:null,to:[11,46],alt:[8,74],when:W('clear',6)}},
  {n:5,role:'C',x:15,y:55,cut:{pair:4,fake:null,to:[14,46],alt:[16,76],when:W('clear',7)}},
  {n:6,role:'C',x:25,y:55,cut:{pair:7,fake:null,to:[29,46],alt:[26,78],when:{k:'start'}}},
  {n:7,role:'C',x:34,y:55,cut:{pair:6,fake:null,to:[34,45],alt:[34,78],when:W('break',6)}}]},
 /* no set cuts: the players follow the rules in rules/hex.js */
 {id:'hex',name:'Hex',hex:true,force:'flick',stance:'mixed',cushion:2.2,react:260,o:[
  {n:1,role:'T',x:12,y:40},
  {n:2,role:'D',x:22.5,y:34},
  {n:3,role:'C',x:33,y:40},
  {n:4,role:'C',x:22.5,y:46},
  {n:5,role:'C',x:12,y:52},
  {n:6,role:'C',x:22.5,y:58},
  {n:7,role:'C',x:33,y:52}]}
];

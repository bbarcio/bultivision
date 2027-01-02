/* The game's rules, without a browser. They touch no screen, sound or headset, so they can run anywhere. */
const path=require('path');
module.exports=(root=path.join(__dirname,'..','..'))=>{
  const from=f=>require(path.resolve(root,'src',f));
  return{...from('rules/settings.js'),...from('rules/math.js'),...from('rules/movement.js'),...from('rules/rep.js'),...from('rules/scout.js'),...from('rules/carry-on.js'),...from('rules/pull.js'),...from('rules/bodies.js'),...from('rules/offense.js'),...from('rules/flow.js'),...from('rules/stack.js'),...from('rules/dump.js'),...from('rules/pump.js'),...from('plays.js')}};

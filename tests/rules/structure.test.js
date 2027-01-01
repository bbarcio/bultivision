/* Keeps the pieces apart, and the version number in step. */
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),{withVersion,current,at,files}=require('../../tools/version');
test('the rules and plays never reach for the screen, the sound or the headset',()=>{
  for(const f of[...fs.readdirSync(at('src/rules')).map(f=>'src/rules/'+f),'src/plays.js']){const code=fs.readFileSync(at(f),'utf8');
    for(const[,from]of code.matchAll(/from '([^']+)'/g)){const to=path.posix.join(path.posix.dirname(f),from);assert.ok(to.startsWith('src/rules/'),`${f} uses ${to}`)}
    assert.doesNotMatch(code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,''),/\b(document|window|localStorage|navigator|performance)\b/,f)}
});
test('index.html lists every file at the current version (if not: npm run version)',()=>{const html=fs.readFileSync(at('index.html'),'utf8');assert.equal(withVersion(html,current()),html)});
test('every file that is asked for exists, capital letters and all (GitHub is strict about them, a Mac is not)',()=>{const all=new Set(files());
  for(const f of all)for(const[,to]of fs.readFileSync(at(f),'utf8').matchAll(/^import .*?'([^']+)'/gm)){const g=path.posix.join(path.posix.dirname(f),to);assert.ok(all.has(g),`${f} asks for ${g}`)}
  assert.ok(all.has('src/main.js'))});

/* npm run version 0.14.1 sets the version everywhere. npm run version on its own refreshes the file list after adding or removing a file.
   index.html lists every file with the version on the end, so a browser never mixes old files with new ones after an update. */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),at=f=>path.join(root,f);
const files=(dir='src')=>fs.readdirSync(at(dir),{withFileTypes:true}).flatMap(f=>f.isDirectory()?files(dir+'/'+f.name):f.name.endsWith('.js')?[dir+'/'+f.name]:[]).sort();
const current=()=>fs.readFileSync(at('src/version.js'),'utf8').match(/VERSION\s*=\s*'v([^']+)'/)[1];
const fileList=v=>JSON.stringify({imports:Object.fromEntries(files().map(f=>['./'+f,`./${f}?v=${v}`]))},null,1);
const withVersion=(html,v)=>html.replace(/(<script type="importmap">\n)[\s\S]*?(\n<\/script>)/,(_,a,b)=>a+fileList(v)+b).replace(/href="style\.css[^"]*"/,`href="style.css?v=${v}"`);
module.exports={withVersion,current,at,files};
if(require.main===module){
  const v=process.argv[2]||current();if(!/^\d+\.\d+\.\d+$/.test(v))throw Error('a version looks like 0.14.1');
  fs.writeFileSync(at('src/version.js'),fs.readFileSync(at('src/version.js'),'utf8').replace(/VERSION\s*=\s*'[^']+'/,`VERSION='v${v}'`));
  fs.writeFileSync(at('index.html'),withVersion(fs.readFileSync(at('index.html'),'utf8'),v));console.log('v'+v)}

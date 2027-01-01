/* A tiny web server for the tests, and for trying the game on this computer: npm start, then open http://localhost:8000 */
const http=require('http'),fs=require('fs'),path=require('path');
const TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
function serve(root,port=0){
  root=path.resolve(root);
  const server=http.createServer((req,res)=>{
    let name=decodeURIComponent(new URL(req.url,'http://x').pathname);if(name.endsWith('/'))name+='index.html';
    const file=path.join(root,name);
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
    fs.readFile(file,(err,data)=>{
      if(err){res.writeHead(404).end();return}
      res.writeHead(200,{'content-type':TYPES[path.extname(file)]||'application/octet-stream','cache-control':'no-store'}).end(data)});
  });
  return new Promise(done=>server.listen(port,'127.0.0.1',()=>done({url:`http://localhost:${server.address().port}/`,close:()=>{server.closeAllConnections();server.close()}})));
}
module.exports=serve;
if(require.main===module)serve(path.join(__dirname,'..','..'),+process.argv[2]||8000).then(s=>console.log('Bultivision is at '+s.url));

import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.resolve(fileURLToPath(new URL('./public/',import.meta.url)));
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
  let pathname;
  try{pathname=new URL(req.url,'http://localhost').pathname;}catch{res.writeHead(400);return res.end('Bad request');}
  if(pathname==='/healthz'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({ok:true,mode:'prototype',payments:false}));}
  if(pathname.startsWith('/api/')){res.writeHead(501,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'Server persistence and payments are not enabled in this MVP.'}));}
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
  try{
    const decoded=decodeURIComponent(pathname);
    const file=path.resolve(root,'.'+(decoded==='/'?'/index.html':decoded));
    if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
    const data=await readFile(file);
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});
    res.end(req.method==='HEAD'?undefined:data);
  }catch{res.writeHead(404);res.end('Not found');}
});
const port=Number(process.env.PORT)||3000;
server.listen(port,process.env.HOST||'127.0.0.1',()=>console.log(`\nИЗ ОБЩАГИ В ОЛИГАРХИ\nОткройте http://localhost:${port}\nОстановить: Ctrl+C\n`));
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Порт занят. Закройте другой экземпляр игры.':e.message);process.exit(1);});

process.on('SIGTERM',()=>{server.close(()=>process.exit(0));setTimeout(()=>process.exit(0),10000).unref();});

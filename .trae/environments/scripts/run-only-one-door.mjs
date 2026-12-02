import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,extname,sep} from 'node:path';

const root=resolve(fileURLToPath(new URL('../../../2026-11-20/only-one-door-replica/outputs/',import.meta.url)));
const host=process.env.OOD_HOST||'127.0.0.1';
const port=Number(process.env.OOD_PORT||8775);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid OOD_PORT');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png',
  '.svg':'image/svg+xml','.jpg':'image/jpeg','.woff2':'font/woff2','.wav':'audio/wav','.mp3':'audio/mpeg'};
http.createServer(async(req,res)=>{
  try{
    const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    let path=resolve(root,'.'+pathname);
    if(path!==root&& !path.startsWith(root+sep)){res.writeHead(403);res.end();return;}
    if((await stat(path)).isDirectory())path=resolve(path,'index.html');
    const data=await readFile(path);
    res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream',
      'Content-Length':data.length,'Cache-Control':'no-store'});
    res.end(req.method==='HEAD'?undefined:data);
  }catch(error){
    res.writeHead(error.code==='ENOENT'?404:500);res.end();
  }
}).listen(port,host,()=>{
  console.log('只有一道门 ready: http://'+(host==='0.0.0.0'?'127.0.0.1':host)+':'+port+'/');
  console.log('Serving '+root);
});

import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('.',import.meta.url));
const files=new Set(['/index.html','/styles.css','/src/app.mjs','/src/agent.mjs','/src/classifier.mjs','/src/model.mjs']);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8'};
createServer(async(req,res)=>{let path;try{path=new URL(req.url,'http://localhost').pathname;}catch{res.writeHead(400).end();return;}if(path==='/')path='/index.html';if(req.method!=='GET'&&!['HEAD'].includes(req.method)){res.writeHead(405).end();return;}if(!files.has(path)){res.writeHead(404).end('Not found');return;}try{const body=await readFile(resolve(root,'.'+path));res.writeHead(200,{'Content-Type':types[extname(path)],'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",'Referrer-Policy':'no-referrer'});res.end(req.method==='HEAD'?undefined:body);}catch{res.writeHead(500).end('Server error');}}).listen(Number(process.env.PORT||4173),'0.0.0.0',()=>console.log('RoomShift ready on http://localhost:'+ (process.env.PORT||4173)));

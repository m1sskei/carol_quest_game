import http from 'node:http';
import {stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {spawn} from 'node:child_process';
const root=path.dirname(fileURLToPath(import.meta.url));
const port=Number(process.env.PORT||8844);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg','.mp4':'video/mp4','.webm':'video/webm','.wav':'audio/wav','.lrc':'text/plain; charset=utf-8','.srt':'text/plain; charset=utf-8'};
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(pathname!=='/'&&pathname!=='/index.html'&&pathname!=='/chart-tool.html'&&pathname!=='/CHART_WORKSHOP.html'&&pathname!=='/VOICE_WORKSHOP.html'&&pathname!=='/CAROL_QUEST_PLAY.html'&&!/^\/src\/[a-zA-Z0-9_.-]+\.(js|css)$/.test(pathname)&&!/^\/public\/songs\/[a-z0-9-]+\.(mp3|mp4|webm|wav|json|lrc|srt)$/.test(pathname)&&!/^\/public\/voices\/[a-z0-9-]+\.(wav|mp3)$/.test(pathname)){res.writeHead(404);return res.end('Not found');}
  const file=path.join(root,(pathname==='/'||pathname==='/index.html')?'CAROL_QUEST_PLAY.html':pathname.slice(1));
  const info=await stat(file);if(!info.isFile())throw Error('Not a file');
  const size=info.size;
  const headers={'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'};
  const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'');
  res.on('error',()=>{});
  if(range&&(range[1]||range[2])){
   const start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]));
   const end=range[1]&&range[2]?Math.min(Number(range[2]),size-1):size-1;
   if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>end||start>=size){res.writeHead(416,{'Content-Range':`bytes */${size}`});return res.end();}
   res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':end-start+1});
   if(req.method==='HEAD')return res.end();
   const stream=createReadStream(file,{start,end});
   res.on('close',()=>{if(!res.writableEnded)stream.destroy();});
   stream.on('error',()=>{if(!res.destroyed)res.destroy();});
   return stream.pipe(res);
  }
  res.writeHead(200,{...headers,'Content-Length':size});if(req.method==='HEAD')return res.end();
  const stream=createReadStream(file);
  res.on('close',()=>{if(!res.writableEnded)stream.destroy();});
  stream.on('error',()=>{if(!res.destroyed)res.destroy();});
  stream.pipe(res);
 }catch{res.writeHead(404);res.end('Not found');}
});
server.on('error',err=>{console.error('Could not start Carol Quest v5.17.0-20261204:',err.message);if(err.code==='EADDRINUSE')console.error('Port is already in use. Close the old Carol Quest server window (Ctrl+C), then run START_CAROL_QUEST.bat again. No browser opened.');process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>{
 const url=`http://127.0.0.1:${port}/CAROL_QUEST_PLAY.html?build=5.17.0-20261204`;console.log(`Carol Quest v5.17.0-20261204 is ready: ${url}
Keep this window open. Press Ctrl+C to stop.`);
 if(process.argv.includes('--open')){const command=process.platform==='win32'?'cmd':process.platform==='darwin'?'open':'xdg-open';const args=process.platform==='win32'?['/c','start','',url]:[url];const p=spawn(command,args,{detached:true,stdio:'ignore'});p.on('error',()=>console.log('Open the URL manually.'));p.unref();}
});

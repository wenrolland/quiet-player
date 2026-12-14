import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { resolveVideo,engineVersion } from './lib/extractor.mjs';
import { videoId,allowedMediaUrl } from './lib/video-id.mjs';
const root = new URL('./',import.meta.url);
const config=JSON.parse(await readFile(new URL('config.json',root),'utf8'));
const assets=new Map([['/',['public/index.html','text/html; charset=utf-8']],['/app.js',['public/app.js','text/javascript; charset=utf-8']],['/i18n.js',['public/i18n.js','text/javascript; charset=utf-8']],['/theme.js',['public/theme.js','text/javascript; charset=utf-8']],['/style.css',['public/style.css','text/css; charset=utf-8']]]);
function json(res,status,data) { res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data)); }
export function createApp({extract=resolveVideo,version=engineVersion,fetcher=fetch}={}) {
 const streams=new Map(); let active=0;
 return http.createServer(async(req,res)=>{
  const host=req.headers.host;
  const address=req.socket.localPort;
  if (![ `127.0.0.1:${address}`,`localhost:${address}`].includes(host)) return json(res,403,{error:'Invalid host.'});
  const origin='http://'+host;
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Cross-Origin-Resource-Policy','same-origin');
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; media-src 'self' blob:; img-src 'self' data:; frame-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
  if (req.headers.origin && req.headers.origin!==origin) return json(res,403,{error:'Cross-origin access is not allowed.'});
  if (req.headers['sec-fetch-site']==='cross-site') return json(res,403,{error:'Cross-site access is not allowed.'});
  const u=new URL(req.url,origin);
  try {
   if (req.method==='GET' && assets.has(u.pathname)) {
    const [file,type]=assets.get(u.pathname);res.setHeader('Content-Type',type);return res.end(await readFile(new URL(file,root)));
   }
   if (req.method==='GET' && u.pathname==='/api/health') return json(res,200,{app:'Quiet Player',version:'1.0.0',node:process.version,engine:await version()});
   if (req.method==='POST' && u.pathname==='/api/resolve') {
    if(req.headers.origin!==origin) return json(res,403,{error:'Same-origin requests only.'});
    if(active>=config.maxConcurrentExtractions) return json(res,429,{error:'Another video is loading. Please wait.'});
    let body='';for await (const part of req) {body+=part;if(body.length>4096) return json(res,413,{error:'Request too large.'});}
    let data,id;
    try {data=JSON.parse(body);id=videoId(data.url);}catch(e){return json(res,400,{error:e.message});}
    if (!['video','audio'].includes(data.mode)) return json(res,400,{error:'Choose video or audio.'});
    active++;
    try {
     const info=await extract(id,data.mode,config);
     if(!allowedMediaUrl(info.url)) throw new Error('Untrusted media URL rejected.');
     const now=Date.now(); for(const [key,item] of streams) if(item.expires<now) streams.delete(key);
     if(streams.size>=100) streams.delete(streams.keys().next().value);
     const token=randomBytes(24).toString('hex');
     streams.set(token,{...info,expires:now+60*60*1000});
     const {url,headers,...publicInfo}=info;
     return json(res,200,{...publicInfo,src:'/media/'+token});
    } finally {active--;}
   }
   if (req.method==='GET' && u.pathname==='/api/segments') {
    let id;try{id=videoId(u.searchParams.get('v'));}catch(e){return json(res,400,{error:e.message});}
    const endpoint=new URL('https://sponsor.ajay.app/api/skipSegments');
    endpoint.searchParams.set('videoID',id);
    endpoint.searchParams.set('categories',JSON.stringify(['sponsor','selfpromo']));
    endpoint.searchParams.set('actionTypes',JSON.stringify(['skip']));
    try {
     const upstream=await fetcher(endpoint,{signal:AbortSignal.timeout(6000),redirect:'error'});
     if(upstream.status===404) return json(res,200,{segments:[],available:true});
     if(!upstream.ok) throw new Error('Unavailable');
     const data=await upstream.json();
     return json(res,200,{available:true,segments:data.filter(x=>x.actionType==='skip' && Array.isArray(x.segment) && x.segment.length===2 && x.segment.every(Number.isFinite) && x.segment[0]>=0 && x.segment[1]>x.segment[0]).map(x=>({start:x.segment[0],end:x.segment[1],category:x.category}))});
    }catch{return json(res,200,{segments:[],available:false});}
   }
   if (['GET','HEAD'].includes(req.method) && u.pathname.startsWith('/media/')) {
    const item=streams.get(u.pathname.slice(7));
    if(!item || item.expires<Date.now()) return json(res,410,{error:'Stream link expired. Reload the video.'});
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),30000);
    const abort=()=>controller.abort();res.on('close',abort);
    try {
     const headers={...item.headers};
     if(req.headers.range) {
      if(!/^bytes=\d*-\d*$/.test(req.headers.range)) return json(res,416,{error:'Invalid range.'});
      headers.Range=req.headers.range;
     }
     // Google CDN range-query transport avoids inconsistent handling of HTTP Range.
     // Bound open-ended ranges so seeking never depends on one long-lived transfer.
     let upstreamUrl=item.url, range=null;
     if(headers.Range && Number.isSafeInteger(item.totalBytes) && item.totalBytes>0) {
      const [a,b]=headers.Range.slice(6).split('-');
      const start=a ? Number(a) : Math.max(0,item.totalBytes-Number(b));
      const end=Math.min(b && a ? Number(b) : item.totalBytes-1,start+1024*1024-1,item.totalBytes-1);
      if(!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start>end || start>=item.totalBytes) {
       res.setHeader('Content-Range','bytes */'+item.totalBytes);
       return json(res,416,{error:'Range outside stream.'});
      }
      range={start,end};const target=new URL(item.url);target.searchParams.set('range',start+'-'+end);upstreamUrl=target.href;delete headers.Range;
     }
     const upstream=await fetcher(upstreamUrl,{method:req.method,headers,signal:controller.signal,redirect:'error'});
     clearTimeout(timeout);
     if(![200,206,416].includes(upstream.status)) return json(res,502,{error:'Upstream stream failed. Reload the video or update the engine.'});
     if(range && Number(upstream.headers.get('content-length'))!==range.end-range.start+1) {
      await upstream.body?.cancel();return json(res,502,{error:'CDN range response changed. Update the engine.'});
     }
     for(const h of ['content-type','content-length','content-range','accept-ranges']) if(upstream.headers.has(h)) res.setHeader(h,upstream.headers.get(h));
     if(range) {res.setHeader('Content-Range',`bytes ${range.start}-${range.end}/${item.totalBytes}`);res.setHeader('Accept-Ranges','bytes');}
     res.writeHead(range ? 206 : upstream.status);
     if(req.method==='HEAD' || !upstream.body) return res.end();
     await pipeline(Readable.fromWeb(upstream.body),res);
    } finally {clearTimeout(timeout);res.off('close',abort);controller.abort();}
    return;
   }
   json(res,404,{error:'Not found.'});
  }catch(e){ if(!res.headersSent) json(res,502,{error:e.message});else res.destroy(); }
 });
}
if(process.argv[1]===fileURLToPath(import.meta.url)) {
 const port=Number(process.env.PORT || config.port);
 const server=createApp();
 server.requestTimeout=120000;
 server.on('error',e=>{console.error(e.code==='EADDRINUSE' ? 'Port already in use. Quiet Player may already be running.' : e.message);process.exitCode=1;});
 server.listen(port,'127.0.0.1',()=>console.log('Quiet Player: http://127.0.0.1:'+port+'\nKeep this window open. Ctrl+C to stop.'));
}

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createApp} from '../server.mjs';
import {videoId,allowedMediaUrl} from '../lib/video-id.mjs';
test('strict URL parser accepts supplied target and common links',()=>{
 for(const input of ['MWT6DYq4uas','https://skipcut.com/?v=MWT6DYq4uas','https://youtu.be/MWT6DYq4uas?t=10','https://www.youtube.com/shorts/MWT6DYq4uas','https://music.youtube.com/watch?v=MWT6DYq4uas'])assert.equal(videoId(input),'MWT6DYq4uas');
});
test('reject arbitrary origins, credentials, ports, command strings and playlists',()=>{
 for(const input of ['https://evil.test/?v=MWT6DYq4uas','https://youtube.com.evil.test/watch?v=MWT6DYq4uas','file:///MWT6DYq4uas','--exec evil','https://youtube.com/playlist?list=abc',['https://','user:pass@youtube.com/watch?v=MWT6DYq4uas'].join(''),'https://youtube.com:4433/watch?v=MWT6DYq4uas'])assert.throws(()=>videoId(input));
});
test('media upstream is HTTPS Google CDN only',()=>{
 assert.ok(allowedMediaUrl('https://rr1.googlevideo.com/videoplayback'));
 for(const u of ['http://rr1.googlevideo.com/a','https://googlevideo.com.evil.test/a','https://127.0.0.1/a','https://rr1.googlevideo.com:8443/a','https://user@rr1.googlevideo.com/a'])assert.equal(allowedMediaUrl(u),false);
});
async function fixture(t,options={}){
 const server=createApp({version:async()=>({installed:true,version:'test'}),extract:async(id)=>({id,title:'Test video',url:'https://rr1.googlevideo.com/test',headers:{},author:'Test',duration:10}),...options});
 server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));
 const origin='http://127.0.0.1:'+server.address().port;
 return {origin,request:(path,options)=>fetch(origin+path,options)};
}
test('same-origin resolve yields opaque token and never leaks signed URL',async t=>{
 const {origin,request}=await fixture(t);
 const response=await request('/api/resolve',{method:'POST',headers:{Origin:origin},body:JSON.stringify({url:'MWT6DYq4uas',mode:'audio'})});
 assert.equal(response.status,200);const info=await response.json();
 assert.match(info.src,/^\/media\/[a-f0-9]{48}$/);assert.equal(info.url,undefined);assert.equal(info.headers,undefined);
});
test('reject cross-origin and originless mutation',async t=>{
 const {request}=await fixture(t);
 for(const headers of [{},{Origin:'https://evil.test'}])assert.equal((await request('/api/resolve',{method:'POST',headers,body:'{}'})).status,403);
});
test('validate JSON and ID before extraction',async t=>{
 let calls=0;const {origin,request}=await fixture(t,{extract:async()=>{calls++;}});
 for(const body of ['{','{"url":"https://evil.test","mode":"audio"}','{"url":"MWT6DYq4uas","mode":"evil"}'])assert.equal((await request('/api/resolve',{method:'POST',headers:{Origin:origin},body})).status,400);
 assert.equal(calls,0);
});
test('media proxy forwards ranges and prevents arbitrary proxy destinations',async t=>{
 let seen;const {origin,request}=await fixture(t,{fetcher:async(url,opts)=>{seen={url,opts};return new Response(new Uint8Array([1,2,3]),{status:206,headers:{'content-type':'audio/mp4','content-range':'bytes 0-2/10','content-length':'3'}});}});
 const info=await (await request('/api/resolve',{method:'POST',headers:{Origin:origin},body:'{"url":"MWT6DYq4uas","mode":"audio"}'})).json();
 const r=await request(info.src,{headers:{Range:'bytes=0-2'}});
 assert.equal(r.status,206);assert.equal(r.headers.get('content-range'),'bytes 0-2/10');assert.equal((await r.arrayBuffer()).byteLength,3);
 assert.equal(seen.opts.headers.Range,'bytes=0-2');assert.equal(seen.url,'https://rr1.googlevideo.com/test');
 assert.equal((await request('/media/nonexistent')).status,410);
 assert.equal((await request(info.src,{headers:{Range:'bytes=1-2,4-5'}})).status,416);
});
test('SponsorBlock failure does not stop playback',async t=>{
 const {request}=await fixture(t,{fetcher:async()=>{throw new Error('offline');}});
 assert.deepEqual(await (await request('/api/segments?v=MWT6DYq4uas')).json(),{available:false,segments:[]});
});
test('no iframe or remote script, restrictive security headers',async t=>{
 const {request}=await fixture(t);const r=await request('/');const html=await r.text();
 assert.equal(r.status,200);assert.match(r.headers.get('content-security-policy'),/frame-src 'none'/);assert.doesNotMatch(html,/<iframe|<script[^>]+https:/);
});
test('busy extractor is bounded',async t=>{
 let release,ready,calls=0;const gate=new Promise(r=>release=r),started=new Promise(r=>ready=r);
 const {origin,request}=await fixture(t,{extract:async()=>{if(++calls===2)ready();await gate;throw new Error('test');}});
 const options={method:'POST',headers:{Origin:origin},body:'{"url":"MWT6DYq4uas","mode":"audio"}'};
 const a=request('/api/resolve',options),b=request('/api/resolve',options);
 await started;const r=await request('/api/resolve',options);assert.equal(r.status,429);release();await Promise.all([a,b]);
});

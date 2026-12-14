import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createApp} from '../server.mjs';
async function setup(t,wrongLength=false){
 const requests=[];
 const server=createApp({version:async()=>({installed:true}),extract:async id=>({id,title:'Range fixture',url:'https://rr1.googlevideo.com/a?clen=3000000',headers:{},totalBytes:3000000}),fetcher:async(url,options)=>{
  const range=new URL(url).searchParams.get('range');requests.push({range,headers:options.headers});
  const [a,b]=range.split('-').map(Number),length=wrongLength?1:b-a+1;
  return new Response(new Uint8Array(length),{headers:{'content-length':String(length),'content-type':'audio/mp4'}});
 }});
 server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(r=>{server.close(r);server.closeAllConnections();}));
 const origin='http://127.0.0.1:'+server.address().port;
 const info=await (await fetch(origin+'/api/resolve',{method:'POST',headers:{Origin:origin},body:'{"url":"MWT6DYq4uas","mode":"audio"}'})).json();
 return {url:origin+info.src,requests};
}
test('open range is bounded and transformed to valid partial response',async t=>{
 const {url,requests}=await setup(t);const r=await fetch(url,{headers:{Range:'bytes=0-'}});
 assert.equal(r.status,206);assert.equal(r.headers.get('content-range'),'bytes 0-1048575/3000000');
 assert.equal((await r.arrayBuffer()).byteLength,1048576);assert.equal(requests[0].range,'0-1048575');assert.equal(requests[0].headers.Range,undefined);
});
test('suffix and end-of-file ranges respect total length',async t=>{
 const {url}=await setup(t);
 for(const range of ['bytes=-100','bytes=2999900-']){
  const r=await fetch(url,{headers:{Range:range}});assert.equal(r.status,206);assert.equal(r.headers.get('content-range'),'bytes 2999900-2999999/3000000');assert.equal((await r.arrayBuffer()).byteLength,100);
 }
 for(const range of ['bytes=3000000-','bytes=100-50','bytes=-0','bytes=-']){
  const r=await fetch(url,{headers:{Range:range}});assert.equal(r.status,416);
 }
});
test('changed CDN range semantics fail closed instead of corrupting media',async t=>{
 const {url}=await setup(t,true);const r=await fetch(url,{headers:{Range:'bytes=0-10'}});assert.equal(r.status,502);assert.match((await r.json()).error,/range response changed/);
});

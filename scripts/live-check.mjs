import {resolveVideo,engineVersion} from '../lib/extractor.mjs';
import {readFile} from 'node:fs/promises';
const config=JSON.parse(await readFile(new URL('../config.json',import.meta.url)));
console.log(await engineVersion());
const id=process.argv[2] || 'MWT6DYq4uas';
for(const mode of ['audio','video']){
 try{
  const info=await resolveVideo(id,mode,config);
  const response=await fetch(info.url,{headers:{...info.headers,Range:'bytes=0-1023'},redirect:'error',signal:AbortSignal.timeout(30000)});
  console.log(JSON.stringify({mode,id,title:info.title,format:info.format,status:response.status,type:response.headers.get('content-type')}));
  await response.body?.cancel();
  if(!response.ok)process.exitCode=1;
 }catch(e){console.error(mode+': '+e.message);process.exitCode=1;}
}

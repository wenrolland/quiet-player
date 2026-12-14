// No engine or external-service access in deterministic UI tests.
import {createApp} from '../../server.mjs';
const server=createApp({
  version:async()=>({installed:true,version:'fixture'}),
  extract:async id=>({id,title:'Fixture video',author:'Test',duration:5,url:'https://rr1.googlevideo.com/fixture',headers:{}}),
  fetcher:async()=>{throw new Error('External access disabled in UI fixture.');},
});
server.listen(4174,'127.0.0.1',()=>console.log('UI fixture ready'));

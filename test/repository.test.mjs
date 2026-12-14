import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {createApp} from '../server.mjs';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');

test('Windows launcher starts with a clean URL, without a sample video',async()=>{
 const launcher=await read('Start Quiet Player.cmd');
 assert.match(launcher,/http:\/\/127\.0\.0\.1:4173\//);
 assert.doesNotMatch(launcher,/\?v=|MWT6DYq4uas/);
});
test('theme boot script runs before CSS without enabling inline scripts',async t=>{
 const server=createApp();server.listen(0,'127.0.0.1');await once(server,'listening');
 t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));
 const origin='http://127.0.0.1:'+server.address().port;
 const response=await fetch(origin);const html=await response.text();
 assert.ok(html.indexOf('src="/theme.js"')<html.indexOf('href="/style.css"'));
 assert.match(response.headers.get('content-security-policy'),/script-src 'self'/);
 assert.doesNotMatch(response.headers.get('content-security-policy'),/unsafe-inline/);
 const theme=await fetch(origin+'/theme.js');
 assert.equal(theme.status,200);assert.match(theme.headers.get('content-type'),/javascript/);
 assert.match(await theme.text(),/quiet\.theme/);
});
test('repository has publication and contribution essentials',async()=>{
 for(const file of ['LICENSE','THIRD_PARTY_NOTICES.md','README.md','CONTRIBUTING.md','SECURITY.md','.gitignore','.gitattributes','.github/workflows/ci.yml','.github/dependabot.yml']){
  assert.ok((await read(file)).length>0,file);
 }
 const pkg=JSON.parse(await read('package.json'));
 assert.equal(pkg.private,true);assert.equal(pkg.license,'MIT');assert.ok(pkg.scripts['test:ui']);
 const ignores=await read('.gitignore');
 for(const entry of ['/research/','/node_modules/','/tools/*','.env','/test-results/'])assert.ok(ignores.includes(entry));
});

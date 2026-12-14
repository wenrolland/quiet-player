import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdir,readFile,access} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
test('all public Markdown guides are English-first and French-second',async()=>{
 const docs=(await readdir(root)).filter(name=>name.endsWith('.md'));
 for(const name of docs){
  const text=await readFile(path.join(root,name),'utf8');
  const en=text.indexOf('## English'),fr=text.indexOf('## Français');
  assert.ok(en>=0 && fr>en,name);
  assert.equal((text.match(/^# /gm)||[]).length,1,name+' must have one document title');
  assert.ok(text.includes('<a id="english"></a>') && text.includes('<a id="francais"></a>'),name);
  assert.equal((text.match(/^```/gm)||[]).length%2,0,name+' code fences');
 }
});
test('bilingual collaboration templates keep English first',async()=>{
 for(const name of ['.github/ISSUE_TEMPLATE/bug_report.md','.github/ISSUE_TEMPLATE/feature_request.md','.github/pull_request_template.md']){
  const text=await readFile(path.join(root,name),'utf8');
  assert.ok(text.indexOf('## English')>=0 && text.indexOf('## Français')>text.indexOf('## English'),name);
 }
});
test('local Markdown links resolve to source files or explicit language anchors',async()=>{
 for(const name of (await readdir(root)).filter(name=>name.endsWith('.md'))){
  const text=await readFile(path.join(root,name),'utf8');
  for(const match of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)){
   const target=match[1];
   if(/^https?:\/\//.test(target))continue;
   if(target.startsWith('#')){
    assert.ok(text.includes('id="'+target.slice(1)+'"'),name+': '+target);continue;
   }
   await access(path.resolve(root,decodeURIComponent(target.split('#')[0])));
  }
 }
});
test('canonical MIT license remains unmodified English legal text',async()=>{
 const text=await readFile(path.join(root,'LICENSE'),'utf8');
 assert.ok(text.startsWith('MIT License\n'));
 assert.ok(text.includes('THE SOFTWARE IS PROVIDED "AS IS"'));
 assert.ok(!text.includes('## Français'));
});

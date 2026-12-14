import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileIssues,checkUpload} from '../scripts/check-upload.mjs';

test('publication audit rejects private/generated/binary artifacts',()=>{
 for(const name of ['research/capture.json','node_modules/x/index.js','tools/yt-dlp.exe','.env','auth.json','cookies.txt','artifact.zip','private.pem','test-results/result.json']){
  assert.ok(fileIssues(name,'').length,name);
 }
 assert.deepEqual(fileIssues('public/app.js','export const ready=true;'),[]);
 assert.deepEqual(fileIssues('tools/.gitkeep',''),[]);
 assert.deepEqual(fileIssues('.env.example','PORT=4173'),[]);
});
test('publication audit flags credential patterns and oversized sources',()=>{
 for(const content of ['ghp_'+'A'.repeat(36),'sk-'+'B'.repeat(30),'-----BEGIN '+'PRIVATE KEY-----',['https://','person:secret@github.com/repo'].join('')]){
  assert.ok(fileIssues('source.txt',content).length);
 }
 assert.ok(fileIssues('large.txt','',1024*1024+1).length);
});
test('publication audit checks staged content even if working copy has been cleaned',async t=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'quiet-upload-test-'));t.after(()=>rm(root,{recursive:true,force:true}));
 const git=args=>execFileSync('git',['-C',root,...args],{encoding:'utf8'});
 git(['init','-q']);
 const file=path.join(root,'example.txt');
 await writeFile(file,'ghp_'+'A'.repeat(36));git(['add','example.txt']);
 await writeFile(file,'Safe working copy');
 const result=await checkUpload(root);
 assert.ok(result.issues.some(issue=>issue.file==='example.txt' && issue.reason.startsWith('staged: GitHub token')));
 assert.ok(result.issues.every(issue=>!issue.reason.includes('A'.repeat(36))));
});

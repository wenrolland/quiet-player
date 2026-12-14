import {execFileSync} from 'node:child_process';
import {readFile,lstat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const defaultRoot=fileURLToPath(new URL('../',import.meta.url));
export function fileIssues(name,content,bytes=Buffer.byteLength(content)){
 const issues=[];
 const parts=name.replaceAll('\\','/').split('/');
 if(parts.some(part=>['.git','.pi','node_modules','research','artifacts','test-results','playwright-report','blob-report','coverage'].includes(part)))issues.push('local/generated directory');
 if(parts[0]==='tools' && name!=='tools/.gitkeep')issues.push('downloaded engine or engine metadata');
 if(parts.some(part=>/^\.env(?:\.|$)/i.test(part) && part!=='.env.example') || /(?:cookies|auth|credentials|secrets?)(?:[._-]|$)/i.test(path.basename(name)))issues.push('credential-bearing filename');
 if(/\.(?:exe|dll|zip|7z|tar|gz|pfx|p12|pem|key|log|tmp|previous)$/i.test(name))issues.push('binary, credential or temporary artifact');
 if(bytes>1024*1024)issues.push('file exceeds 1 MiB source-review limit');
 const patterns=[
  ['private key',/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['GitHub token',/(?:gh[pousr]_[A-Za-z0-9_]{30,}|github_pat_[A-Za-z0-9_]{40,})/],
  ['API secret',/\bsk-[A-Za-z0-9_-]{24,}/],
  ['credential in URL',/https?:\/\/[^\s/"'<>]+:[^\s/@"'<>]+@[^\s/"'<>]+/],
  ['signed media URL',/https:\/\/[^\s"'<>]*googlevideo\.com\/videoplayback\?[^\s"'<>]+/],
 ];
 for(const [label,re] of patterns)if(re.test(content))issues.push(label+' pattern');
 return issues;
}
export async function checkUpload(root=defaultRoot){
 const git=args=>execFileSync('git',['-C',root,...args],{encoding:'utf8',maxBuffer:16*1024*1024});
 let files,staged;
 try{
  files=[...new Set(git(['ls-files','--cached','--others','--exclude-standard','-z']).split('\0').filter(Boolean))].sort();
  staged=new Map(git(['ls-files','--stage','-z']).split('\0').filter(Boolean).map(entry=>{
   const tab=entry.indexOf('\t');return [entry.slice(tab+1),entry.slice(0,tab).split(' ')];
  }));
 }catch{throw new Error('Run this check inside a Git source repository. Install Git and run git init if needed.');}
 const issues=[],present=[];
 for(const name of files){
  if(staged.get(name)?.[0]==='120000')issues.push({file:name,reason:'staged symbolic link'});
  if(staged.has(name)){
   const size=Number(git(['cat-file','-s',':'+name]).trim());
   const indexed=size<=1024*1024?git(['show',':'+name]):'';
   for(const reason of fileIssues(name,indexed,size))issues.push({file:name,reason:'staged: '+reason});
  }
  let info;
  try{info=await lstat(path.join(root,name));}catch(e){if(e.code==='ENOENT')continue;throw e;}
  if(!info.isFile()){issues.push({file:name,reason:'non-regular file or symbolic link'});continue;}
  present.push(name);
  // Avoid loading large local binaries into memory just to reject them.
  const content=info.size<=1024*1024?await readFile(path.join(root,name),'utf8'):'';
  for(const reason of fileIssues(name,content,info.size))issues.push({file:name,reason});
 }
 return {files:present,issues};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 try{
  const result=await checkUpload();
  if(result.issues.length){for(const issue of result.issues)console.error(issue.file+': '+issue.reason);process.exitCode=1;}
  else console.log('Publication check passed: '+result.files.length+' source files. Local engines/captures/dependencies excluded. Review git diff --cached before publishing; this is not a full secret/security audit.');
 }catch(e){console.error(e.message);process.exitCode=1;}
}

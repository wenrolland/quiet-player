import {execFileSync} from 'node:child_process';
import {mkdtemp,mkdir,copyFile,rm,readFile,writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkUpload} from './check-upload.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const result=await checkUpload(root);
if(result.issues.length)throw new Error('Publication check failed. Run npm run check:upload for file names and reasons.');
const output=path.join(root,'artifacts','quiet-player-source.zip');
await mkdir(path.dirname(output),{recursive:true});
const temp=await mkdtemp(path.join(os.tmpdir(),'quiet-player-export-'));
try{
 for(const name of result.files){
  const dest=path.join(temp,name);await mkdir(path.dirname(dest),{recursive:true});await copyFile(path.join(root,name),dest);
 }
 // A temporary repository provides a source-only ZIP without changing the
 // working repository's index, commits, identity, remotes or configuration.
 const env={...process.env};for(const name of ['GIT_DIR','GIT_WORK_TREE','GIT_INDEX_FILE'])delete env[name];
 const git=args=>execFileSync('git',['-C',temp,...args],{encoding:'utf8',env});
 git(['init','-q']);git(['add','--force','--all']);
 const staged=git(['ls-files','-z']).split('\0').filter(Boolean).sort();
 if(JSON.stringify(staged)!==JSON.stringify([...result.files].sort()))throw new Error('Temporary archive inventory does not match reviewed source files.');
 const tree=git(['write-tree']).trim();
 git(['archive','--format=zip','--prefix=quiet-player/','--output='+output,tree]);
 const bytes=await readFile(output);
 const {createHash}=await import('node:crypto');
 const digest=createHash('sha256').update(bytes).digest('hex');
 await writeFile(output+'.sha256',digest+'  quiet-player-source.zip\n');
 console.log('Created '+output+' ('+bytes.length+' bytes, '+result.files.length+' source files).');
 console.log('SHA256 '+digest+'\nNo commit or remote changes made. Install the engine on first launch.');
}finally{await rm(temp,{recursive:true,force:true});}

// The ONLY YouTube extraction adapter. Keep this contract stable when updating engines.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { allowedMediaUrl } from './video-id.mjs';
const exec = promisify(execFile);
export const enginePath = process.env.YTDLP_PATH || fileURLToPath(new URL(process.platform === 'win32' ? '../tools/yt-dlp.exe' : '../tools/yt-dlp', import.meta.url));
export async function engineVersion() {
  if (!existsSync(enginePath)) return {installed:false, version:null};
  try { const {stdout}=await exec(enginePath,['--ignore-config','--version'],{timeout:10000,windowsHide:true}); return {installed:true,version:stdout.trim()}; }
  catch { return {installed:false,version:null}; }
}
export async function resolveVideo(id, mode, config) {
  if (!existsSync(enginePath)) throw new Error('Playback engine missing. Run Update engine.cmd, then retry.');
  const args=['--ignore-config','--no-playlist','--no-warnings','--check-formats','--skip-download','--dump-single-json',
    '--js-runtimes', 'node:'+process.execPath, '--socket-timeout','20',
    '--format',mode === 'audio' ? config.audioFormat : config.videoFormat,
    '--', 'https://www.youtube.com/watch?v='+id];
  let stdout;
  try { ({stdout} = await exec(enginePath,args,{timeout:config.extractorTimeoutMs,maxBuffer:16*1024*1024,windowsHide:true})); }
  catch(e) {
    const detail = String(e.stderr || e.message).replace(/https?:\/\/\S+/g,'[URL]').slice(-1400);
    throw new Error('YouTube could not provide a playable stream. Update the engine and retry. Restricted videos may not be available. '+detail);
  }
  const info=JSON.parse(stdout);
  if (!allowedMediaUrl(info.url)) throw new Error('No supported direct media stream. Try audio mode or update the engine.');
  const headers={};
  for (const key of ['User-Agent','Referer','Origin']) {
    const value = info.http_headers?.[key];
    if (typeof value === 'string' && !/[\r\n]/.test(value)) headers[key]=value;
  }
  return {id,title:info.title || id,author:info.uploader || '',duration:info.duration || null,
    url:info.url,headers,totalBytes:Number(new URL(info.url).searchParams.get('clen')) || info.filesize || null,
    format:info.format_note || info.ext || mode,live:!!info.is_live};
}

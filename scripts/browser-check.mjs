import {chromium} from '@playwright/test';
import {createApp} from '../server.mjs';
import {once} from 'node:events';
import {writeFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const out=new URL('../research/',import.meta.url);await mkdir(out,{recursive:true});
const server=createApp();server.listen(0,'127.0.0.1');await once(server,'listening');
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'msedge',headless:true});
const report={date:new Date().toISOString(),reference:{},ui:{},playback:[]};
try{
 const page=await browser.newPage({viewport:{width:1280,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('https://skipcut.com/?v=MWT6DYq4uas',{waitUntil:'domcontentloaded',timeout:45000});
 await page.waitForTimeout(7000);
 report.reference={url:page.url(),title:await page.title(),frames:await page.locator('iframe').evaluateAll(els=>els.map(el=>el.src)),errors:[...errors]};
 await page.screenshot({path:new URL('skipcut-desktop.png',out).pathname.replace(/^\/([A-Z]:)/,'$1'),fullPage:false});
 errors.length=0;
 await page.goto(base);
 await page.getByLabel('YouTube video link',{exact:true}).fill('https://evil.test/watch?v=MWT6DYq4uas');
 await page.getByRole('button',{name:'Load video',exact:true}).click();
 await page.getByRole('status').filter({hasText:'Use a YouTube video link'}).waitFor();
 await page.getByRole('button',{name:'Enter focus mode'}).click();
 assert.equal(await page.locator('#load-form').isVisible(),false);
 await page.keyboard.press('Escape');assert.equal(await page.locator('#load-form').isVisible(),true);
 await page.reload();await page.screenshot({path:new URL('local-desktop.png',out).pathname.replace(/^\/([A-Z]:)/,'$1'),fullPage:true});
 await page.setViewportSize({width:390,height:844});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.screenshot({path:new URL('local-mobile.png',out).pathname.replace(/^\/([A-Z]:)/,'$1'),fullPage:true});
 await page.setViewportSize({width:320,height:780});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 report.ui={invalidLink:true,focus:true,escape:true,noOverflow390:true,noOverflow320:true};
 await page.setViewportSize({width:1280,height:900});
 for(const mode of ['audio','video']){
  await page.goto(base);await page.locator('#mode').selectOption(mode);
  await page.getByLabel('YouTube video link',{exact:true}).fill('https://www.youtube.com/watch?v=MWT6DYq4uas');
  await page.getByRole('button',{name:'Load video',exact:true}).click();
  await page.waitForFunction(()=>!document.getElementById('loading').hidden?false:document.getElementById('title').textContent!=='Nothing playing yet',null,{timeout:120000});
  const el=page.locator(mode==='audio'?'#audio':'#player');
  await el.evaluate(e=>{e.muted=true;});
  try{
   await el.evaluate(e=>e.play());
   await page.waitForFunction(selector=>document.querySelector(selector).currentTime>1,mode==='audio'?'#audio':'#player',{timeout:45000});
   const state=await el.evaluate(e=>({currentTime:e.currentTime,duration:e.duration,readyState:e.readyState,paused:e.paused,width:e.videoWidth||null}));
   assert.ok(state.currentTime>1);await el.evaluate(e=>{e.currentTime=60;});
   await page.waitForFunction(selector=>document.querySelector(selector).currentTime>60.5,mode==='audio'?'#audio':'#player',{timeout:30000});
   report.playback.push({mode,passed:true,...state,seekPassed:true});
   await page.screenshot({path:new URL('local-'+mode+'.png',out).pathname.replace(/^\/([A-Z]:)/,'$1'),fullPage:true});
  }catch(e){report.playback.push({mode,passed:false,error:e.message,status:await page.locator('#status').textContent()});}
 }
 report.ui.errors=errors;
}finally{await writeFile(new URL('browser-check.json',out),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
if(report.playback.some(p=>!p.passed))process.exitCode=1;

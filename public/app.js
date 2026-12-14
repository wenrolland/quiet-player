import {normalizeLanguage, translate, errorKey} from './i18n.js';

const $=id=>document.getElementById(id);
const video=$('player'),audio=$('audio');
let current=null,segments=[],deadline=0,loadSequence=0;
const store={get(key,fallback){try{return JSON.parse(localStorage.getItem('quiet.'+key))??fallback;}catch{return fallback;}},set(key,value){try{localStorage.setItem('quiet.'+key,JSON.stringify(value));}catch{}}};
let language=normalizeLanguage(store.get('language','en'));
const t=(key,params)=>translate(language,key,params);
// Store message identities, not rendered strings, so live states can be
// retranslated without touching the player, pending requests or timer.
const textState=new Map([
 ['empty-message',{key:'emptyReady'}],['title',{key:'nothingPlaying'}],
 ['byline',{key:'initialByline'}],['sponsor-note',{key:'sponsorNote'}],
 ['health',{key:'healthChecking'}],
]);
function text(id,key,params={}){
 textState.set(id,{key,params});
 $(id).textContent=key?t(key,params):'';
}
function literal(id,value){textState.delete(id);$(id).textContent=value;}
function status(key=null,params={},error=false){text('status',key,params);$('status').classList.toggle('error',error);}
const schemeMeta=document.querySelector('meta[name="color-scheme"]');
const systemScheme=matchMedia('(prefers-color-scheme: dark)');
function describeScheme(){
 const rendered=schemeMeta.content==='light dark' ? (systemScheme.matches?'dark':'light') : schemeMeta.content;
 $('theme').title=t(rendered==='dark'?'day':'night');
}
function applyLanguage(value){
 language=normalizeLanguage(value);
 document.documentElement.lang=language;
 document.querySelector('meta[name="description"]').content=t('description');
 for(const el of document.querySelectorAll('[data-i18n]'))el.textContent=t(el.dataset.i18n);
 for(const el of document.querySelectorAll('[data-i18n-label]'))el.setAttribute('aria-label',t(el.dataset.i18nLabel));
 for(const [id,state] of textState)$(id).textContent=state.key?t(state.key,state.params):'';
 const english=language==='en';
 $('language').textContent=english?'FR':'EN';
 $('language').lang=english?'fr':'en';
 const action=english?'Passer en français':'Switch to English';
 $('language').setAttribute('aria-label',action);$('language').title=action;
 $('focus').textContent=t(document.body.classList.contains('focus')?'focusExit':'focusEnter');
 const speedFormat=new Intl.NumberFormat(language,{minimumFractionDigits:2,maximumFractionDigits:2});
 for(const option of $('speed').options)option.textContent=speedFormat.format(Number(option.value))+'×';
 for(const option of $('sleep').options)option.textContent=option.value==='0'?t('sleepOff'):t('minutes',{count:Number(option.value)});
 describeScheme();
}
$('language').addEventListener('click',()=>{
 const next=language==='en'?'fr':'en';store.set('language',next);applyLanguage(next);
});
$('theme').addEventListener('click',()=>{
 const rendered=schemeMeta.content==='light dark' ? (systemScheme.matches?'dark':'light') : schemeMeta.content;
 const target=rendered==='dark'?'light':'dark';
 const system=systemScheme.matches?'dark':'light';
 const override=target===system ? null : target;
 schemeMeta.content=override || 'light dark';describeScheme();
 try {
  if(override)localStorage.setItem('quiet.theme',JSON.stringify(override));
  else localStorage.removeItem('quiet.theme');
 }catch{} // Switching still works when preferences cannot be persisted.
});
window.addEventListener('storage',event=>{
 if(event.key==='quiet.theme' || event.key===null){
  const saved=store.get('theme',null);
  schemeMeta.content=['light','dark'].includes(saved)?saved:'light dark';describeScheme();
 }
 if(event.key==='quiet.language' || event.key===null)applyLanguage(store.get('language','en'));
});
// CSS responds to OS changes directly; a stored override stays pinned.
systemScheme.addEventListener('change',describeScheme);
$('mode').value=store.get('mode','video');
$('sponsor').checked=store.get('sponsor',false);
$('remember').checked=store.get('remember',false);
applyLanguage(language);
function media(){return $('mode').value==='audio'?audio:video;}
function uiError(key){return Object.assign(new Error(key),{uiKey:key});}
async function api(path,options){
 let response,result;
 try{response=await fetch(path,options);result=await response.json();}
 catch{throw uiError('error.connection');}
 if(!response.ok)throw uiError(errorKey(result.error));
 return result;
}
function stop(){for(const el of [video,audio]){el.pause();el.removeAttribute('src');el.load();el.hidden=true;}}
async function sponsors(id,sequence=loadSequence){
 segments=[];
 if(!$('sponsor').checked)return;
 const stillCurrent=()=>sequence===loadSequence && $('sponsor').checked && current?.id===id;
 try {
  const data=await api('/api/segments?v='+encodeURIComponent(id));
  if(!stillCurrent())return;
  segments=data.segments;
  text('sponsor-note',data.available?'sponsorCount':'sponsorUnavailable',{count:segments.length});
 }catch{if(stillCurrent())text('sponsor-note','sponsorUnavailable');}
}
async function load(url,{resume=0,play=false}={}){
 const sequence=++loadSequence;
 stop();current=null;segments=[];
 $('load').disabled=true;$('mode').disabled=true;$('loading').hidden=false;$('retry').hidden=true;
 $('empty').hidden=false;$('empty-hint').hidden=true;text('empty-message','preparing');status();
 try {
  const info=await api('/api/resolve',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url,mode:$('mode').value})});
  if(sequence!==loadSequence)return;
  current=info;
  literal('title',info.title);
  literal('byline',[info.author,info.format].filter(Boolean).join(' · '));
  $('retry').hidden=false;
  const el=media();el.src=info.src;el.hidden=false;
  el.playbackRate=Number($('speed').value);
  $('empty').hidden=$('mode').value==='video';
  text('empty-message','justAudio');
  if(resume || play)el.addEventListener('loadedmetadata',async()=>{
   if(sequence!==loadSequence)return;
   if(resume && Number.isFinite(el.duration))el.currentTime=Math.min(resume,el.duration);
   if(play && !(deadline && Date.now()>=deadline))try{await el.play();}catch{status('readyResume');}
  },{once:true});
  status('ready');
  history.replaceState(null,'','/?v='+info.id);
  if($('remember').checked){
   const items=store.get('history',[]).filter(x=>x.id!==info.id);
   store.set('history',[{id:info.id,title:info.title},...items].slice(0,10));renderHistory();
  }
  sponsors(info.id,sequence);
 }catch(e){
  if(sequence!==loadSequence)return;
  text('empty-message','emptyFailed');
  text('title','playbackUnavailable');text('byline','failureByline');
  status(e.uiKey || 'error.request',{},true);$('retry').hidden=false;
 }finally{if(sequence===loadSequence){$('load').disabled=false;$('mode').disabled=false;$('loading').hidden=true;}}
}
$('load-form').addEventListener('submit',e=>{e.preventDefault();load($('url').value);});
$('retry').addEventListener('click',()=>{const el=media();load(current?.id||$('url').value,{resume:el.currentTime||0,play:!el.paused});});
$('mode').addEventListener('change',()=>{
 store.set('mode',$('mode').value);
 if(current){const old=$('mode').value==='audio'?video:audio;load(current.id,{resume:old.currentTime||0,play:!old.paused});}
});
$('speed').addEventListener('change',()=>{media().playbackRate=Number($('speed').value);});
$('focus').addEventListener('click',()=>{
 const focus=document.body.classList.toggle('focus');
 $('focus').setAttribute('aria-pressed',String(focus));$('focus').textContent=t(focus?'focusExit':'focusEnter');
});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && document.body.classList.contains('focus'))$('focus').click();});
$('sponsor').addEventListener('change',()=>{
 store.set('sponsor',$('sponsor').checked);segments=[];text('sponsor-note','sponsorNote');
 if(current)sponsors(current.id);
});
$('sleep').addEventListener('change',()=>{
 const minutes=Number($('sleep').value);deadline=minutes?Date.now()+minutes*60000:0;
 status(minutes?'timerSet':'timerOff',{minutes});
});
function checkSleep(){
 if(deadline && Date.now()>=deadline){video.pause();audio.pause();deadline=0;$('sleep').value='0';status('timerEnded');}
}
setInterval(checkSleep,1000);document.addEventListener('visibilitychange',checkSleep);
for(const el of [video,audio]){
 el.addEventListener('play',()=>{
  checkSleep();
  if(!el.paused && current)status(deadline?'playingTimer':'playing');
  if('mediaSession' in navigator && current)navigator.mediaSession.metadata=new MediaMetadata({title:current.title,artist:current.author});
 });
 el.addEventListener('error',()=>{if(current)status('mediaFailed',{},true);});
 el.addEventListener('timeupdate',()=>{
  checkSleep();if(el.paused)return;
  const segment=segments.find(s=>el.currentTime>=s.start && el.currentTime<s.end-.15);
  if(segment && Number.isFinite(el.duration)){el.currentTime=Math.min(segment.end,el.duration);status('segmentSkipped');}
 });
}
if('mediaSession' in navigator){
 for(const [action,handler] of Object.entries({play:()=>media().play().catch(()=>{}),pause:()=>media().pause(),seekbackward:()=>{media().currentTime=Math.max(0,media().currentTime-10);},seekforward:()=>{const el=media();if(Number.isFinite(el.duration))el.currentTime=Math.min(el.duration,el.currentTime+10);}})){
  try{navigator.mediaSession.setActionHandler(action,handler);}catch{}
 }
}
function renderHistory(){
 $('history-list').replaceChildren();
 const items=$('remember').checked?store.get('history',[]):[];
 $('history').hidden=!items.length;
 for(const item of items){const li=document.createElement('li'),button=document.createElement('button');button.type='button';button.textContent=item.title;button.addEventListener('click',()=>{$('url').value='https://www.youtube.com/watch?v='+item.id;load(item.id);});li.append(button);$('history-list').append(li);}
}
$('remember').addEventListener('change',()=>{store.set('remember',$('remember').checked);if(!$('remember').checked)store.set('history',[]);renderHistory();});
$('clear').addEventListener('click',()=>{store.set('history',[]);renderHistory();});
async function health(){
 try{const data=await api('/api/health');text('health',data.engine.installed?'healthReady':'healthMissing',{version:data.engine.version,node:data.node});}
 catch{text('health','healthOffline');}
}
$('diagnostics').addEventListener('click',health);
renderHistory();health();
const initial=new URL(location.href).searchParams.get('v');
if(initial){$('url').value='https://www.youtube.com/watch?v='+initial;load(initial);}

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {messages,normalizeLanguage,translate,errorKey} from '../public/i18n.js';
import {videoId} from '../lib/video-id.mjs';

test('English and French cover the same messages and interpolation fields',()=>{
 assert.deepEqual(Object.keys(messages.en).sort(),Object.keys(messages.fr).sort());
 const fields=s=>[...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort();
 for(const key of Object.keys(messages.en)){
  assert.ok(messages.fr[key].trim(),key);
  assert.deepEqual(fields(messages.en[key]),fields(messages.fr[key]),key);
 }
});
test('every static translation key in HTML exists in both dictionaries',async()=>{
 const html=await readFile(new URL('../public/index.html',import.meta.url),'utf8');
 for(const match of html.matchAll(/data-i18n(?:-label)?="([^"]+)"/g)){
  for(const language of ['en','fr'])assert.equal(typeof messages[language][match[1]],'string',match[1]);
 }
});
test('unsupported preferences fall back to English',()=>{
 for(const value of [null,undefined,'de','FR',{},42])assert.equal(normalizeLanguage(value),'en');
 assert.equal(normalizeLanguage('fr'),'fr');
});
test('dynamic numbers and sponsor plurals follow the chosen language',()=>{
 assert.match(translate('en','sponsorCount',{count:1}),/^1 known sponsor segment\./);
 assert.match(translate('en','sponsorCount',{count:2}),/^2 known sponsor segments\./);
 assert.match(translate('fr','sponsorCount',{count:1}),/^1 passage sponsorisé répertorié\./);
 assert.match(translate('fr','sponsorCount',{count:2}),/^2 passages sponsorisés répertoriés\./);
 assert.match(translate('fr','timerSet',{minutes:15}),/15 minutes/);
});
test('known backend errors translate without passing raw engine diagnostics into UI',()=>{
 const invalid=['not a link','https://example.com/?v=MWT6DYq4uas','file:///MWT6DYq4uas'];
 for(const input of invalid){
  try{videoId(input);assert.fail('Invalid fixture');}catch(e){assert.notEqual(errorKey(e.message),'error.request');}
 }
 const engine=messages.en['error.extractor']+' [external diagnostic]';
 assert.equal(errorKey(engine),'error.extractor');
 assert.doesNotMatch(translate('fr',errorKey(engine)),/external diagnostic|YouTube could not/);
 assert.equal(errorKey('<script>untrusted error</script>'),'error.request');
});

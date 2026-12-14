import {test,expect} from '@playwright/test';

test.beforeEach(async({context})=>{
 await context.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
});
const french=page=>page.getByRole('button',{name:'Passer en français',exact:true}).click();
const english=page=>page.getByRole('button',{name:'Switch to English',exact:true}).click();

test('French toggle translates the interface, accessibility labels and formatted speeds',async({page})=>{
 await page.goto('/');await french(page);
 await expect(page.locator('html')).toHaveAttribute('lang','fr');
 await expect(page.locator('#content')).toHaveText('Place à l’écoute.');
 await expect(page.getByLabel('Lien de la vidéo YouTube',{exact:true})).toBeVisible();
 await expect(page.locator('#load')).toHaveText('Charger la vidéo');
 await expect(page.locator('#empty-hint')).toHaveText('Collez un lien ci-dessus pour commencer.');
 await expect(page.locator('#player')).toHaveAttribute('aria-label','Lecteur vidéo');
 await expect(page.locator('#loading')).toHaveAttribute('aria-label','Chargement du contenu');
 await expect(page.locator('#speed option:checked')).toHaveText('1,00×');
 await expect(page.locator('#speed')).toHaveValue('1.00');
 await expect(page.locator('summary')).toHaveText('Moteur de lecture et dépannage');
 await expect(page.locator('#health')).toContainText('Installé');
 await expect(page.locator('footer')).toContainText('Fonctionne sur votre ordinateur.');
 await page.locator('summary').click();
 await expect(page.locator('details')).toContainText('Update engine.cmd -Channel nightly');
 await expect(page.locator('details')).toContainText('Les sous-titres et transcriptions');
 await english(page);
 await expect(page.locator('html')).toHaveAttribute('lang','en');
 await expect(page.locator('#load')).toHaveText('Load video');
 await expect(page.locator('#speed option:checked')).toHaveText('1.00×');
});

test('language persists across reloads and synchronizes across tabs',async({page,context})=>{
 await page.goto('/');const other=await context.newPage();await other.goto('/');
 await french(page);
 await expect(other.locator('html')).toHaveAttribute('lang','fr');
 await page.reload();await expect(page.locator('html')).toHaveAttribute('lang','fr');
 await english(other);await expect(page.locator('html')).toHaveAttribute('lang','en');
 await page.evaluate(()=>localStorage.clear());
 await expect(other.locator('html')).toHaveAttribute('lang','en');
 await other.close();
});

test('blocked storage still allows language switching without page errors',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}}));
 await page.goto('/');await french(page);
 await expect(page.locator('html')).toHaveAttribute('lang','fr');
 await english(page);await expect(page.locator('html')).toHaveAttribute('lang','en');
 expect(errors).toEqual([]);
});

test('invalid stored language falls back to English',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('quiet.language','"unknown"'));
 await page.goto('/');await expect(page.locator('html')).toHaveAttribute('lang','en');
 await expect(page.locator('#language')).toHaveText('FR');
});

test('language switches during loading and retranslates ready state without another request',async({page})=>{
 let finish,count=0;const pending=new Promise(r=>finish=r);
 await page.route('**/api/resolve',async route=>{count++;await pending;await route.continue();});
 await page.goto('/');await page.locator('#mode').selectOption('audio');
 await page.locator('#speed').selectOption('1.15');
 await page.locator('#url').fill('MWT6DYq4uas');await page.locator('#load').click();
 try{
  await expect(page.locator('#empty-message')).toHaveText('Preparing your stream…');
  await french(page);
  await expect(page.locator('#empty-message')).toHaveText('Préparation de la lecture…');
 }finally{finish();}
 await expect(page.locator('#title')).toHaveText('Fixture video');
 await expect(page.locator('#empty-message')).toHaveText('Rien que l’audio.');
 await expect(page.locator('#status')).toContainText('Le contenu est prêt.');
 await expect(page.locator('#empty-hint')).toBeHidden();
 const src=await page.locator('#audio').getAttribute('src');
 await english(page);
 await expect(page.locator('#empty-message')).toHaveText('Just the audio.');
 await expect(page.locator('#title')).toHaveText('Fixture video');
 await expect(page.locator('#audio')).toHaveAttribute('src',src);
 expect(await page.locator('#audio').evaluate(el=>el.playbackRate)).toBeCloseTo(1.15);
 expect(count).toBe(1);
});

test('validation, engine failures and offline errors are translated and remain switchable',async({page})=>{
 await page.goto('/');await french(page);
 await page.locator('#url').fill('not a video');await page.locator('#load').click();
 await expect(page.locator('#title')).toHaveText('Lecture indisponible');
 await expect(page.locator('#status')).toHaveText('Ce lien vidéo n’est pas valide.');
 await english(page);await expect(page.locator('#status')).toHaveText('This is not a valid video link.');
 await page.route('**/api/resolve',route=>route.fulfill({status:502,json:{error:'Playback engine missing. Run Update engine.cmd, then retry.'}}));
 await french(page);await page.locator('#url').fill('MWT6DYq4uas');await page.locator('#load').click();
 await expect(page.locator('#status')).toContainText('Le moteur de lecture est absent.');
 await page.unroute('**/api/resolve');
 await page.route('**/api/resolve',route=>route.abort());
 await page.locator('#load').click();await expect(page.locator('#status')).toContainText('Impossible de joindre le serveur local.');
});

test('French timer and sponsor messages preserve state and retranslate',async({page})=>{
 await page.route('**/api/segments*',route=>route.fulfill({json:{available:true,segments:[{start:1,end:2},{start:3,end:4}]}}));
 await page.goto('/');await french(page);await page.locator('#sponsor').check();
 await page.locator('#url').fill('MWT6DYq4uas');await page.locator('#load').click();
 await expect(page.locator('#sponsor-note')).toContainText('2 passages sponsorisés');
 await page.locator('#sleep').selectOption('15');
 await expect(page.locator('#status')).toContainText('dans 15 minutes');
 await english(page);await expect(page.locator('#sponsor-note')).toContainText('2 known sponsor segments');
 await expect(page.locator('#status')).toContainText('in 15 minutes');
 await expect(page.locator('#sleep')).toHaveValue('15');
 await french(page);await page.locator('#sleep').selectOption('0');
 await expect(page.locator('#status')).toHaveText('Minuterie désactivée.');
});

test('language switching does not reset the running sleep deadline',async({page})=>{
 await page.clock.install();await page.goto('/');
 await page.locator('#sleep').selectOption('15');
 await page.clock.fastForward(10*60*1000);
 await french(page);await expect(page.locator('#status')).toContainText('dans 15 minutes');
 await page.clock.fastForward(5*60*1000+1000);
 await expect(page.locator('#status')).toHaveText('La minuterie est écoulée. La lecture est en pause.');
 await expect(page.locator('#sleep')).toHaveValue('0');
 await english(page);await expect(page.locator('#status')).toHaveText('Sleep timer ended. Playback paused.');
});

for(const colorScheme of ['light','dark']){
 test(`French ${colorScheme} layout fits small screens and focus mode`,async({page},testInfo)=>{
  await page.emulateMedia({colorScheme});await page.goto('/');await french(page);
  for(const width of [1280,390,320]){
   await page.setViewportSize({width,height:900});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const id of ['language','theme','focus']){
    const box=await page.locator('#'+id).boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.x+box.width).toBeLessThanOrEqual(width);
   }
   if(width!==320)await page.screenshot({path:testInfo.outputPath(`fr-${colorScheme}-${width}.png`),fullPage:true});
  }
  await page.locator('#focus').click();await expect(page.locator('#focus')).toHaveText('Quitter le mode concentration');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.locator('#language').click();await expect(page.locator('#focus')).toHaveText('Exit focus mode');
  await expect(page.locator('#load-form')).toBeHidden();
  await page.keyboard.press('Escape');await expect(page.locator('#load-form')).toBeVisible();
 });
}

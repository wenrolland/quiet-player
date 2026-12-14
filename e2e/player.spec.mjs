import {test, expect} from '@playwright/test';

const themeMeta='meta[name="color-scheme"]';
const scheme=page=>page.locator(themeMeta).getAttribute('content');

// Fail unexpected external access instead of depending on live services.
test.beforeEach(async({context})=>{
  await context.route('**/*',async route=>{
    if(new URL(route.request().url()).hostname!=='127.0.0.1') return route.abort();
    await route.continue();
  });
});

test('starts empty and never resolves a video on normal launch',async({page})=>{
  let resolves=0;
  page.on('request',r=>{if(r.url().includes('/api/resolve'))resolves++;});
  await page.goto('/');
  await expect(page.locator('#health')).toContainText('fixture');
  await expect(page.locator('#url')).toHaveValue('');
  await expect(page.locator('#title')).toHaveText('Nothing playing yet');
  await expect(page.locator('#empty-hint')).toBeVisible();
  await expect(page.locator('#link-help')).not.toContainText('SkipCut');
  await expect(page.locator('#player')).toBeHidden();
  await expect(page.locator('#audio')).toBeHidden();
  await page.evaluate(()=>{
    localStorage.setItem('quiet.remember','true');
    localStorage.setItem('quiet.history',JSON.stringify([{id:'MWT6DYq4uas',title:'Saved fixture'}]));
  });
  await page.reload();
  await expect(page.getByRole('button',{name:'Saved fixture'})).toBeVisible();
  await expect(page.locator('#url')).toHaveValue('');
  expect(resolves).toBe(0);
});

test('audio-only placeholder hides the empty prompt during loading and after load',async({page},testInfo)=>{
  let finish;
  const pending=new Promise(resolve=>finish=resolve);
  await page.route('**/api/resolve',async route=>{await pending;await route.continue();});
  await page.goto('/');await page.locator('#mode').selectOption('audio');
  await expect(page.locator('#empty-hint')).toBeVisible();
  await page.locator('#url').fill('MWT6DYq4uas');
  await page.getByRole('button',{name:'Load video',exact:true}).click();
  try{
    await expect(page.locator('#empty-message')).toHaveText('Preparing your stream…');
    await expect(page.locator('#empty-hint')).toBeHidden();
  }finally{finish();}
  await expect(page.locator('#title')).toHaveText('Fixture video');
  await expect(page.locator('#empty-message')).toHaveText('Just the audio.');
  await expect(page.locator('#empty')).toBeVisible();
  await expect(page.locator('#audio')).toBeVisible();
  await expect(page.locator('#empty-hint')).toBeHidden();
  await page.screenshot({path:testInfo.outputPath('audio-loaded.png'),fullPage:true});
  await page.locator('#mode').selectOption('video');
  await expect(page.locator('#player')).toBeVisible();
  await page.locator('#mode').selectOption('audio');
  await expect(page.locator('#audio')).toBeVisible();
  await expect(page.locator('#empty-message')).toHaveText('Just the audio.');
  await expect(page.locator('#empty-hint')).toBeHidden();
});

test('failed loading does not reintroduce the initial paste prompt',async({page})=>{
  await page.goto('/');await page.locator('#mode').selectOption('audio');
  await page.locator('#url').fill('not a video link');
  await page.getByRole('button',{name:'Load video',exact:true}).click();
  await expect(page.locator('#title')).toHaveText('Playback unavailable');
  await expect(page.locator('#empty-message')).toHaveText('This stream could not be loaded.');
  await expect(page.locator('#empty-hint')).toBeHidden();
});

test('explicit shared video links remain supported',async({page})=>{
  await page.goto('/?v=MWT6DYq4uas');
  await expect(page.locator('#title')).toHaveText('Fixture video');
  await expect(page.locator('#url')).toHaveValue('https://www.youtube.com/watch?v=MWT6DYq4uas');
});

test('system-aware toggle persists, survives OS changes and can return to system',async({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('/');
  expect(await scheme(page)).toBe('light dark');
  await page.getByRole('button',{name:'Use night colors',exact:true}).click();
  expect(await scheme(page)).toBe('dark');
  await page.reload();
  expect(await scheme(page)).toBe('dark');
  await expect(page.getByRole('button',{name:'Use day colors',exact:true})).toBeVisible();
  await page.emulateMedia({colorScheme:'dark'});
  expect(await page.evaluate(()=>localStorage.getItem('quiet.theme'))).toBe('"dark"');
  await page.emulateMedia({colorScheme:'light'});
  expect(await scheme(page)).toBe('dark');
  await page.getByRole('button',{name:'Use day colors',exact:true}).click();
  expect(await scheme(page)).toBe('light dark');
  expect(await page.evaluate(()=>localStorage.getItem('quiet.theme'))).toBeNull();
  await page.emulateMedia({colorScheme:'dark'});
  await expect(page.getByRole('button',{name:'Use day colors',exact:true})).toBeVisible();
});

test('supports day override on a dark system',async({page})=>{
  await page.emulateMedia({colorScheme:'dark'});
  await page.goto('/');
  await page.getByRole('button',{name:'Use day colors',exact:true}).click();
  expect(await scheme(page)).toBe('light');
  await page.reload();
  expect(await scheme(page)).toBe('light');
  await expect(page.getByRole('button',{name:'Use night colors',exact:true})).toBeVisible();
});

test('synchronizes color choice across tabs',async({page,context})=>{
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('/');
  const other=await context.newPage();
  await other.emulateMedia({colorScheme:'light'});
  await other.goto('/');
  await page.getByRole('button',{name:'Use night colors',exact:true}).click();
  await expect(other.locator(themeMeta)).toHaveAttribute('content','dark');
  await other.getByRole('button',{name:'Use day colors',exact:true}).click();
  await expect(page.locator(themeMeta)).toHaveAttribute('content','light dark');
  await other.close();
});

test('blocked storage does not break theme switching or startup',async({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage blocked');}}));
  await page.goto('/');
  await page.getByRole('button',{name:'Use night colors',exact:true}).click();
  expect(await scheme(page)).toBe('dark');
  await page.getByRole('button',{name:'Use day colors',exact:true}).click();
  expect(await scheme(page)).toBe('light dark');
  expect(errors).toEqual([]);
});

test('invalid saved preference falls back to the system',async({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  await page.addInitScript(()=>localStorage.setItem('quiet.theme','"invalid"'));
  await page.goto('/');
  expect(await scheme(page)).toBe('light dark');
  await expect(page.getByRole('button',{name:'Use night colors',exact:true})).toBeVisible();
});

test('CSS follows the system even without JavaScript',async({browser,baseURL})=>{
  const context=await browser.newContext({javaScriptEnabled:false,colorScheme:'dark'});
  try{
    const page=await context.newPage();await page.goto(baseURL);
    await expect(page.locator('.theme-to-day')).toBeVisible();
    await expect(page.locator('.theme-to-night')).toBeHidden();
    await page.emulateMedia({colorScheme:'light'});
    await expect(page.locator('.theme-to-night')).toBeVisible();
    await expect(page.locator('.theme-to-day')).toBeHidden();
  }finally{await context.close();}
});

test('theme button stays keyboard-accessible in focus mode',async({page})=>{
  await page.emulateMedia({colorScheme:'light'});await page.goto('/');
  await page.getByRole('button',{name:'Enter focus mode'}).click();
  await expect(page.locator('#load-form')).toBeHidden();
  const toggle=page.getByRole('button',{name:'Use night colors',exact:true});
  await toggle.focus();await page.keyboard.press('Enter');
  expect(await scheme(page)).toBe('dark');
  await page.keyboard.press('Escape');
  await expect(page.locator('#load-form')).toBeVisible();
});

test('theme control shows only the action emoji and keeps its accessible name',async({page})=>{
  await page.emulateMedia({colorScheme:'light'});await page.goto('/');
  const toggle=page.getByRole('button',{name:'Use night colors',exact:true});
  await expect(toggle).toHaveAttribute('title','Use night colors');
  await expect(page.locator('.theme-to-night > [aria-hidden="true"]')).toHaveText('🌙');
  await expect(page.locator('.theme-to-day')).toBeHidden();
  await toggle.click();
  await expect(page.getByRole('button',{name:'Use day colors',exact:true})).toHaveAttribute('title','Use day colors');
  await expect(page.locator('.theme-to-day > [aria-hidden="true"]')).toHaveText('☀️');
  await expect(page.locator('.theme-to-night')).toBeHidden();
});

for(const mode of ['audio','video']){
  test(`${mode} speed has exact 0.05 steps and applies before and after loading`,async({page})=>{
    await page.goto('/');await page.locator('#mode').selectOption(mode);
    const speeds=['0.85','0.90','0.95','1.00','1.05','1.10','1.15','1.20','1.25'];
    await expect(page.locator('#speed')).toHaveValue('1.00');
    expect(await page.locator('#speed option').evaluateAll(els=>els.map(el=>el.value))).toEqual(speeds);
    const player=page.locator(mode==='audio'?'#audio':'#player');
    for(const speed of speeds){
      await page.locator('#speed').selectOption(speed);
      expect(await player.evaluate(el=>el.playbackRate)).toBeCloseTo(Number(speed));
    }
    await page.locator('#speed').selectOption('1.15');
    await page.locator('#url').fill('MWT6DYq4uas');
    await page.getByRole('button',{name:'Load video',exact:true}).click();
    await expect(page.locator('#title')).toHaveText('Fixture video');
    expect(await player.evaluate(el=>el.playbackRate)).toBeCloseTo(1.15);
    await page.locator('#speed').selectOption('0.85');
    expect(await player.evaluate(el=>el.playbackRate)).toBeCloseTo(.85);
  });
}

for(const colorScheme of ['light','dark']){
  test(`${colorScheme} scheme stays readable and fits mobile`,async({page},testInfo)=>{
    await page.emulateMedia({colorScheme});await page.goto('/');
    const pairs=await page.evaluate(()=>{
      const css=getComputedStyle(document.documentElement);
      return [['--ink','--bg'],['--muted','--bg'],['--muted','--panel'],['--accent','--bg'],['--accent-ink','--accent'],['--error','--bg']].map(([a,b])=>{
        const el=document.createElement('span');document.body.append(el);
        el.style.color=css.getPropertyValue(a);const fg=getComputedStyle(el).color;
        el.style.color=css.getPropertyValue(b);const bg=getComputedStyle(el).color;el.remove();
        return {a,b,fg,bg};
      });
    });
    function luminance(rgb){return rgb.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);}
    for(const pair of pairs){const a=luminance(pair.fg),b=luminance(pair.bg);expect((Math.max(a,b)+.05)/(Math.min(a,b)+.05),JSON.stringify(pair)).toBeGreaterThanOrEqual(4.5);}
    for(const width of [1280,390,320]){
      await page.setViewportSize({width,height:900});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      for(const id of ['theme','focus']){
        const box=await page.locator('#'+id).boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.x+box.width).toBeLessThanOrEqual(width);
      }
      if(width!==320)await page.screenshot({path:testInfo.outputPath(`${colorScheme}-${width}.png`),fullPage:true});
    }
  });
}

test('switching colors and language does not interrupt audio playback',async({page})=>{
  // A generated silent WAV provides real browser playback without external media.
  const samples=44100*5, wav=Buffer.alloc(44+samples*2);
  wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
  wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
  wav.writeUInt32LE(44100,24);wav.writeUInt32LE(88200,28);wav.writeUInt16LE(2,32);
  wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(samples*2,40);
  await page.route('**/media/**',route=>route.fulfill({status:200,contentType:'audio/wav',body:wav}));
  await page.goto('/');await page.locator('#mode').selectOption('audio');
  await page.locator('#url').fill('MWT6DYq4uas');await page.getByRole('button',{name:'Load video',exact:true}).click();
  await expect(page.locator('#title')).toHaveText('Fixture video');
  await page.locator('#audio').evaluate(el=>{el.muted=true;return el.play();});
  await expect.poll(()=>page.locator('#audio').evaluate(el=>el.currentTime)).toBeGreaterThan(.2);
  const before=await page.locator('#audio').evaluate(el=>({src:el.src,time:el.currentTime}));
  await page.locator('#theme').click();
  await page.locator('#language').click();
  await expect(page.locator('html')).toHaveAttribute('lang','fr');
  const after=await page.locator('#audio').evaluate(el=>({src:el.src,time:el.currentTime,paused:el.paused}));
  expect(after.src).toBe(before.src);expect(after.time).toBeGreaterThanOrEqual(before.time);expect(after.paused).toBe(false);
});

import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {server} from './local-preview.mjs';
import {languagePath} from './site-pages.mjs';
const {chromium}=createRequire(process.execPath)('playwright');
const base='http://127.0.0.1:'+(process.env.QSE_PREVIEW_PORT||4173);
const path='/services/custom-crm-ai';
const out=process.env.QSE_SCREENSHOTS;
const browser=await chromium.launch({channel:'msedge',headless:true});
try {
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  page.setDefaultTimeout(4000);
  await page.clock.install();
  const demo=page.locator('#qse-automation-demo');
  const phase=async value=>assert.equal(await demo.locator('.qd-status').getAttribute('data-phase'),value);
  const click=selector=>demo.locator(selector).evaluate(el=>el.click());
  const shot=async name=>{
    if(out) await demo.screenshot({path:out+'/'+name+'.png',animations:'disabled'});
  };
  await page.goto(base+languagePath(path,'ru'));
  for(const lang of ['ru','en','et']){
    if(lang!=='ru') await page.locator('.language-switcher a[data-language='+lang+']').click();
    await page.waitForURL(base+languagePath(path,lang));
    await demo.locator('.qd-tab').first().waitFor({state:'visible'});
    assert.equal(page.url(),base+languagePath(path,lang));
    assert.equal(await page.locator('.qse-page-grid--pair + #qse-automation-demo + #demo video source[src*="nikita"]').count(),1);
    assert.equal(await demo.locator('.qd-tab').count(),5);
    for(const width of [1440,390,320,768,1024]){
      await page.setViewportSize({width,height:900});
      await click('[data-scenario=orders]');
      const hero=page.locator('.crm-hero');
      assert.equal(await hero.locator('a[href="#demo"]').count(),1);
      assert.equal(await hero.locator('a[href*="project=crm"]').count(),1);
      await page.locator('.crm-hero img,.qd-feature img').evaluateAll(nodes=>Promise.all(nodes.map(n=>n.decode())));
      assert.equal(await demo.locator('.qd-feature').count(),5);
      assert.equal(await demo.locator('button.qd-feature').count(),5);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
      if(out && [1440,390,1024].includes(width)){
        console.log('Hero',lang,width,(await hero.boundingBox()).height);
        await hero.screenshot({path:out+'/'+lang+'-'+width+'-hero.png'});
        console.log('Card height', (await demo.locator('.qd-feature').first().boundingBox()).height);
        await page.screenshot({path:out+'/'+lang+'-'+width+'-page.png',fullPage:true});
      }
      if([1440,390].includes(width)) await shot(lang+'-'+width+'-idle');
      for(const id of ['orders','booking','crm','assistant','office']){
        await click('[data-feature='+id+']');
        assert.equal(await demo.locator('.qd-tab[aria-pressed=true]').getAttribute('data-scenario'),id);
        await phase('idle');
        await click('.qd-primary');
        await page.clock.fastForward(1150);
        await click('.qd-pause');
        assert.equal(await demo.locator('.qd-tab[aria-pressed=true]').getAttribute('data-scenario'),id);
        await page.clock.fastForward(5000);
        await phase('paused');
        assert.equal(await demo.locator('[data-state=complete]').count(),1);
        await click('.qd-pause');
        for(let i=0;i<3;i++)await page.clock.fastForward(1150);
        await phase('done');
        assert.equal(await demo.locator('.qd-notice').count(),1);
        assert.equal(await demo.locator('[data-state=complete]').count(),4);
        const overflow=await demo.evaluate(el=>[el,...el.querySelectorAll('*')].filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+1).map(n=>n.className));
        if(overflow.length) console.log('overflow',lang,width,id,overflow);
        if([1440,390].includes(width)&&['orders','assistant'].includes(id))await shot(lang+'-'+width+'-'+id);
        await click('.qd-primary');
        await phase('running');
        await click('.qd-reset');
        await phase('idle');
      }
      await click('.qd-primary');
      await click('[data-scenario=crm]');
      assert.equal(await demo.locator('.qd-feature[aria-pressed=true]').getAttribute('data-feature'),'crm');
      await page.clock.fastForward(5000);
      await phase('idle');
      console.log('OK',lang,width);
    }
    await page.setViewportSize({width:1440,height:1000});
    await demo.locator('.qd-cta').click();
    await page.waitForURL(/contact\?project=crm/);
    await page.waitForLoadState('load');
    console.log(page.url(), errors);
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.equal(await page.locator('[name=project_type]').inputValue(),'crm');
    await page.goto(base+languagePath(path,lang));
  }
  assert.deepEqual(errors,[]);
  const fallback=await browser.newPage({javaScriptEnabled:false});
  await fallback.goto(base+'/ru'+path);
  assert.ok(await fallback.locator('.qd-cta').isVisible());
  assert.ok(await fallback.locator('.qd-tabs').isHidden());
  assert.ok(await fallback.locator('.qd-features').isHidden());
  console.log('Languages, contacts and fallback OK');
} finally {
  await browser.close();
  if(!process.env.QSE_KEEP_PREVIEW)server.close();
}

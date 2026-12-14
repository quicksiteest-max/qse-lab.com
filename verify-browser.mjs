import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import pages from './netlify/edge-functions/generated/pages.js';
const require=createRequire(process.execPath);
const {chromium}=require('playwright');
const {server}=await import('./local-preview.mjs');
const browser=await chromium.launch({headless:true,channel:'msedge'});
const base='http://127.0.0.1:'+(process.env.QSE_PREVIEW_PORT||4173);
const localeUrl=(route,lang)=>lang==='ru'?'/ru'+route:route+'?lang='+lang;
const results=[],errors=[];
const interactionsOnly=process.argv.includes('--interactions');
const headerGeometry=page=>page.locator('.qse-site-header').evaluate(header=>{
  const elements=[header,header.querySelector('.qse-brand'),header.querySelector('.qse-site-nav'),
    ...header.querySelectorAll('.qse-site-nav > a, .qse-site-nav > details > summary'),
    header.querySelector('.language-switcher'),...header.querySelectorAll('.language-switcher a')];
  return elements.map(element=>{
    const {x,y,width,height}=element.getBoundingClientRect();
    const {fontSize,padding}=getComputedStyle(element);
    return {x,y,width,height,fontSize,padding};
  });
});
for(const width of interactionsOnly?[390]:[360,768,1440]){
 const context=await browser.newContext({viewport:{width,height:900}});
 await context.addInitScript(()=>{
   window.__vitals={lcp:0,cls:0};
   new PerformanceObserver(list=>{for(const e of list.getEntries())window.__vitals.lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});
   new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__vitals.cls+=e.value;}).observe({type:'layout-shift',buffered:true});
 });
 const page=await context.newPage();
 await page.route('https://subtle-pothos-f050bf.netlify.app/**',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Existing quiz destination</title>'}));
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto(base+'/');
 assert.equal(await page.locator('html').getAttribute('lang'),'en','English on a fresh visit');
 assert.equal(await page.evaluate(()=>localStorage.getItem('quicksite-language')),null);
 const referenceHeaders=new Map();
 for(const lang of ['ru','et','en']){
   await page.goto(base+localeUrl('/business-start/',lang));
   referenceHeaders.set(lang,await headerGeometry(page));
 }
 for(const route of interactionsOnly?['/','/services','/portfolio','/services/wordpress-development','/services/quizzes-calculators','/contact','/business-start/']:Object.keys(pages))for(const lang of ['ru','et','en']){
   const url=base+localeUrl(route,lang);
   const response=await page.goto(url,{waitUntil:'load'});assert.equal(response.status(),200);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('h1').count(),1);
   assert.ok(await page.locator('h1').isVisible());
   assert.deepEqual(await page.locator('a[data-language], a[data-lang]').allTextContents(),['EN','ET','RU']);
   const primaryNav=page.locator('.qse-site-nav');
   if(await primaryNav.count()){
     assert.deepEqual(await headerGeometry(page),referenceHeaders.get(lang),`${route} ${lang}: same header geometry as Business Start`);
     const items=await primaryNav.locator(':scope > a, :scope > details > summary').evaluateAll(elements=>elements.map(element=>{
       const style=getComputedStyle(element);
       return {active:element.hasAttribute('aria-current'),height:element.getBoundingClientRect().height,radius:style.borderRadius,border:style.borderWidth,background:style.backgroundColor};
     }));
     const active=items.find(item=>item.active);
     assert.equal(items.filter(item=>item.active).length,['/terms','/payment','/privacy','/legal'].includes(route)?0:1);
     assert.equal(new Set(items.map(item=>JSON.stringify([item.height,item.radius,item.border]))).size,1,`${route} ${lang}: consistent menu buttons`);
     if(active)assert.notEqual(active.background,items.find(item=>!item.active).background);
   }
   if(lang==='ru'&&!interactionsOnly&&['/','/services','/services/custom-crm-ai','/portfolio','/contact'].includes(route))
     await page.screenshot({path:`output/qa-${route==='/'?'home':route.slice(1).replaceAll('/','-')}-${width}.png`});
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   assert.ok(overflow<=1,`${width} ${route} ${lang}: horizontal overflow ${overflow}`);
   const metadata=await page.evaluate(()=>({title:document.title,canonical:document.querySelector('link[rel="canonical"]').href,description:document.querySelector('meta[name="description"]').content,vitals:window.__vitals}));
   assert.equal(metadata.canonical,'https://qse-lab.com'+localeUrl(route,lang));
   const broken=await page.locator('img').evaluateAll(images=>images.filter(i=>!i.closest('dialog')&&i.loading!=='lazy'&&(!i.complete||!i.naturalWidth)).map(i=>i.src));assert.deepEqual(broken,[]);
   if(route==='/'){
     assert.equal(await page.locator('#portfolio, #contact, dialog, .qse-extras').count(),0);
     assert.equal(await page.locator('.qse-plans + #business-start-promo + #ai-solutions').count(),1);
     assert.equal(await page.locator('.qse-plan-price').allTextContents().then(prices=>prices.map(p=>p.match(/€\d+/)[0]).join()),'€350,€700,€1500');
     await page.locator('#faq summary').first().click();
     assert.ok(await page.locator('#faq details[open]').count());
     assert.equal(await page.locator('#faq a[href^="/terms"]').count(),0);
     assert.equal(await page.locator('[aria-labelledby="transparency-title"] a').count(),2);
     await page.locator('[data-footer-contact]').click();
     assert.equal(page.url(),base+localeUrl('/contact',lang));
     await page.goto(url);
     await page.locator('#ai-solutions a').click();
     assert.equal(page.url(),base+localeUrl('/services',lang));
     await page.goto(url);
     const menu=page.locator('.qse-site-services');
     await menu.locator('summary').click();
     assert.equal(await menu.locator('a:visible').count(),4);
     assert.ok(await menu.locator('.qse-service-menu').evaluate(element=>{
       const rect=element.getBoundingClientRect();
       return rect.left>=0 && rect.right<=innerWidth+1;
     }));
     await page.keyboard.press('Escape');
     assert.ok(!(await menu.locator('.qse-service-menu').isVisible()));
     await menu.locator('summary').click();
     await menu.locator('a[href*="/services/custom-crm-ai"]').click();
     assert.equal(page.url(),base+localeUrl('/services/custom-crm-ai',lang));
     assert.equal(await page.locator('html').getAttribute('lang'),lang);
     await page.locator('.qse-page-actions--top .qse-page-button--primary').click();
     await page.waitForLoadState('domcontentloaded');
     assert.equal(await page.locator('[name="project_type"]').inputValue(),'crm');
     assert.equal(await page.locator('[data-form-language]').inputValue(),lang.toUpperCase());
     await page.goto(url);
     await page.locator('[data-plan="starter"]').click();
     await page.waitForLoadState('domcontentloaded');
     assert.equal(await page.locator('[name="project_type"]').inputValue(),'starter');
     assert.equal(await page.locator('[name="budget"]').inputValue(),'starter');
     await page.goto(url);
     await page.locator('#business-start-promo a').click();
     assert.equal(page.url(),base+localeUrl('/business-start/',lang));
   }else if(route==='/business-start/'){
     if(width>960){
       const layout=await page.locator('.qse-start-hero').evaluate(hero=>{
         const bounds=hero.getBoundingClientRect();
         const benefits=[...hero.querySelectorAll('.qse-start-highlights li span')].map(label=>label.getBoundingClientRect());
         const elements=[...hero.querySelectorAll('h1, .qse-start-hero-intro, .qse-start-upfront, .qse-start-highlights, .qse-start-hero-actions, .qse-start-hero-visual')];
         return {
           row:benefits.every(benefit=>Math.abs(benefit.top-benefits[0].top)<1&&Math.abs(benefit.height-benefits[0].height)<1),
           contentVisible:elements.every(element=>{
             const rect=element.getBoundingClientRect();
             return rect.top>=bounds.top-1&&rect.bottom<=innerHeight+1;
           }),
           plansBelowFold:document.getElementById('subscription-plans').getBoundingClientRect().top>=innerHeight
         };
       });
       assert.deepEqual(layout,{row:true,contentVisible:true,plansBelowFold:true},`Business Start desktop hero in ${lang}`);
     }
     await page.locator('.qse-start-hero-details').click();
     assert.equal(new URL(page.url()).hash,'#subscription-plans');
     await page.goto(url);
     const dialog=page.locator('#business-start-request');
     const form=dialog.locator('form');
     const select=form.locator('select');
     const heroButton=page.locator('[data-select-start-package=""]');
     await heroButton.click();
     assert.equal(await select.inputValue(),'');
     await page.keyboard.press('Escape');
     assert.ok(!(await dialog.isVisible()));
     assert.ok(await heroButton.evaluate(button=>button===document.activeElement));
     for(const [id,amount] of [['start',29],['business',49],['ai-business',89]]){
       await page.locator(`[data-select-start-package="${id}"]`).click();
       assert.equal(await select.locator('option:checked').getAttribute('data-plan'),id);
       assert.ok((await form.locator('output').innerText()).includes(String(amount)));
       await dialog.locator('[data-start-close]').click();
     }
     await page.locator('[data-select-start-package="start"]').click();
     const submit=form.locator('button[type="submit"]');
     await submit.click();
     assert.equal(await form.locator(':invalid').count(),2);
     await form.locator('[name="name"]').fill('Local test');
     await form.locator('[name="company"]').fill('Example Company');
     await form.locator('[name="email"]').fill('local@example.com');
     await select.selectOption('QSE Business Start — BUSINESS');
     assert.ok((await form.locator('output').innerText()).includes('49'));
     await page.route(base+'/thank-you',route=>route.fulfill({status:503}),{times:1});
     await submit.click();
     await form.locator('[role="alert"]').waitFor({state:'visible'});
     assert.equal(await form.locator('[name="company"]').inputValue(),'Example Company');
     const [received]=await Promise.all([page.waitForResponse(base+'/thank-you'),submit.click()]);
     assert.equal(received.status(),204);
     const payload=new URLSearchParams(received.request().postData());
     assert.equal(payload.get('form-name'),'project-request');
     assert.equal(payload.get('project_type'),'QSE Business Start — BUSINESS');
     assert.ok(payload.get('budget').includes('49'));
     assert.equal(payload.get('language'),lang.toUpperCase());
     assert.equal(payload.get('company'),'Example Company');
     await dialog.locator('.qse-start-form-success').waitFor({state:'visible'});
     await dialog.locator('[data-start-close]').click();
     const nextLanguage=lang==='en'?'et':'en';
     await page.locator(`.language-switcher a[data-language="${nextLanguage}"]`).click();
     assert.equal(page.url(),base+route+'?lang='+nextLanguage);
     assert.equal(await page.locator('html').getAttribute('lang'),nextLanguage);
     assert.equal(await page.locator('footer a[href*="/business-start/"]').count(),0);
     await page.locator('.qse-site-nav a[href*="/business-start/"]').click();
     assert.equal(page.url(),base+route+'?lang='+nextLanguage);
   }else if(route==='/services'){
     assert.ok(await page.locator('.qse-extras').isVisible());
     const accent=page.locator('.qse-service-card.qse-accent-quiz');
     for(const selector of ['h2','.qse-page-link'])
       assert.equal(await accent.locator(selector).evaluate(el=>getComputedStyle(el).color),'rgb(167, 139, 250)');
   }else if(route==='/portfolio'){
     assert.equal(await page.locator('.qse-project-card').count(),6);
     const portrait=page.locator('.qse-project-card--consultant img');
     assert.equal(await portrait.evaluate(img=>getComputedStyle(img).objectPosition),'50% 2%');
     if(lang==='ru'&&!interactionsOnly){
       await portrait.scrollIntoViewIfNeeded();
       await portrait.evaluate(img=>img.decode());
       await portrait.screenshot({path:`output/qa-portfolio-portrait-${width}.png`});
     }
     for(const key of ['beauty','consultant','clinic','wordpress']){
       await page.locator(`.qse-project-card--${key} a`).first().click();
       await page.waitForLoadState('domcontentloaded');
       const back=page.locator(key==='wordpress'?'.demo-bar [data-qse-demo-return]':'.qse-demo-navigation a');
       if(key!=='wordpress'){
         assert.equal(await page.locator('.qse-demo-context').count(),0);
         assert.equal(await page.locator('footer a[href*="/portfolio"]').getAttribute('href'),localeUrl('/portfolio',lang));
       }
       await back.click();
       assert.equal(page.url(),url);
     }
   }else if(route.startsWith('/services/')){
     const video=page.locator('video');
     assert.equal(await video.count(),1);
     if(lang==='en'){
       const source=await video.locator('source').getAttribute('src');
       const segment=await page.request.get(base+source,{headers:{Range:'bytes=0-63'}});
       assert.equal(segment.status(),206);
       assert.equal(segment.headers()['content-type'],'video/mp4');
       assert.equal((await segment.body()).length,64);
       await page.locator('.language-switcher a[data-language="et"]').click();
       assert.equal(new URL(page.url()).pathname,route);
       assert.equal(await page.locator('html').getAttribute('lang'),'et');
     }
     if(route==='/services/wordpress-development'){
       await page.goto(url);
       await page.locator('.qse-page-actions--top a[href^="/demos/"]').click();
       await page.waitForLoadState('domcontentloaded');
       const alternate=page.locator(`.language-switch a[lang="${lang==='ru'?'en':'ru'}"]`);
       await alternate.click();
       await page.waitForLoadState('domcontentloaded');
       await page.locator('.demo-bar [data-qse-demo-return]').click();
       assert.equal(page.url(),url);
     }
     if(route==='/services/quizzes-calculators'){
       await page.goto(url);
       await page.locator('.qse-page-actions--top a[href^="/demos/ai-business-audit/"]').click();
       await page.waitForLoadState('domcontentloaded');
       assert.equal(await page.locator('html').getAttribute('lang'),lang);
       assert.equal(new URL(await page.locator('#quiz').getAttribute('src')).searchParams.get('lang'),lang);
       const back=page.locator('#quiz-back');
       assert.equal(await back.innerText(),{ru:'← Вернуться к услугам',en:'← Back to services',et:'← Tagasi teenuste juurde'}[lang]);
       assert.ok(await back.evaluate(el=>el.getBoundingClientRect().height>=44 && el.getBoundingClientRect().right<=innerWidth));
       await back.click();
       assert.equal(page.url(),url);
     }
   }
   results.push({width,route,lang,...metadata});
 }
 // Saved selections apply to unqualified entries, while explicit links retain their language.
 await page.goto(base+'/?lang=en');
 await page.locator('a[data-language="et"]').click();
 await page.goto(base+'/');
 await page.waitForURL(base+'/?lang=et');
 assert.equal(await page.locator('html').getAttribute('lang'),'et');
 await page.goto(base+'/ru/terms');
 assert.equal(await page.locator('html').getAttribute('lang'),'ru');
 assert.equal(await page.evaluate(()=>localStorage.getItem('quicksite-language')),'et');
 await page.locator('a[data-language="ru"]').click();
 await page.goto(base+'/business-start/?source=check#subscription-plans');
 await page.waitForURL(base+'/ru/business-start/?source=check#subscription-plans');
 assert.equal(await page.locator('html').getAttribute('lang'),'ru');
 await page.goto(base+'/?lang=en');
 assert.equal(await page.locator('html').getAttribute('lang'),'en');
 assert.equal(await page.evaluate(()=>localStorage.getItem('quicksite-language')),'ru');
 await page.locator('a[data-language="en"]').click();
 await page.goto(base+'/');
 assert.equal(page.url(),base+'/');
 assert.equal(await page.locator('html').getAttribute('lang'),'en');
 assert.equal(await page.evaluate(()=>localStorage.getItem('quicksite-language')),'en');
 await page.goto(base+'/contact?project=starter&lang=en');
 await page.locator('[name="name"]').fill('Local test');
 await page.locator('[name="email"]').fill('local@example.com');
 await page.locator('[name="message"]').fill('Local form submission check');
 let payload;
 await page.route(url=>url.pathname==='/thank-you'&&url.searchParams.get('lang')==='en',async route=>{
   if(route.request().method()!=='POST')return route.continue();
   payload=new URLSearchParams(route.request().postData());
   await route.fulfill({status:303,headers:{Location:base+'/thank-you?lang=en'}});
 },{times:1});
 await Promise.all([page.waitForURL(base+'/thank-you?lang=en'),page.locator('button[type="submit"]').click()]);
 assert.equal(payload.get('form-name'),'project-request');
 assert.equal(payload.get('project_type'),'starter');
 assert.equal(payload.get('budget'),'starter');
 assert.equal(payload.get('language'),'EN');
 assert.equal(payload.get('email'),'local@example.com');
 assert.equal(await page.locator('html').getAttribute('lang'),'en');
 assert.deepEqual(await headerGeometry(page),referenceHeaders.get('en'));
 await page.locator('.language-switcher a[data-language="ru"]').click();
 assert.equal(await page.locator('html').getAttribute('lang'),'ru');
 assert.deepEqual(await headerGeometry(page),referenceHeaders.get('ru'));
 assert.equal(await page.locator('main [data-i18n="back"]').getAttribute('href'),'/ru/contact');
 await context.close();
}
await browser.close();server.close();assert.deepEqual(errors,[],'browser JavaScript errors');
if(!interactionsOnly)fs.writeFileSync('output/qse-browser-check-results.json',JSON.stringify(results,null,2));
console.log(`Browser checks passed: ${results.length} pages at ${interactionsOnly?'390':'360/768/1440'}px, menus, language navigation, project demos, media range and intercepted form submit. No JS errors or horizontal overflow. No message sent.`);

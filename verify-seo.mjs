import fs from 'node:fs';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import pages from './netlify/edge-functions/generated/pages.js';
import edge from './netlify/edge-functions/social-preview.js';
import { businessStartCopy } from './business-start-copy.mjs';
const origin='https://qse-lab.com',langs=['en','et','ru'];
const localeUrl=(route,lang)=>lang==='ru'?'/ru'+route:lang!=='et'?route:route+'?lang='+lang;
const titles=new Set(),descriptions=new Set(),headings=new Set();
for(const [route,versions] of Object.entries(pages))for(const lang of langs){
 const canonical=origin+localeUrl(route,lang);
 const response=await edge(new Request(canonical),{next:()=>{throw Error('Unexpected fallback');}});
 assert.equal(response.status,200);assert.equal(response.headers.get('content-language'),lang);
 const html=await response.text(),{document:d}=parseHTML(html);
 assert.equal(d.documentElement.lang,lang);assert.equal(d.querySelectorAll('h1').length,1,`${canonical}: one H1`);
 assert.ok(!headings.has(d.querySelector('h1').textContent));headings.add(d.querySelector('h1').textContent);
 assert.ok(!titles.has(d.title),`unique title ${canonical}`);titles.add(d.title);
 const description=d.querySelector('meta[name="description"]').content;
 assert.ok(description&&!descriptions.has(description),`unique description ${canonical}`);descriptions.add(description);
 assert.equal(d.querySelector('link[rel="canonical"]').href,canonical);
 assert.equal(d.querySelector('meta[name="robots"]').content.includes('noindex'),route==='/clinic-demo');
 for(const code of [...langs,'x-default'])assert.equal(d.querySelector(`link[hreflang="${code}"]`).href,origin+localeUrl(route,code));
 const localeLinks=[...d.querySelectorAll('a[data-language], a[data-lang]')];
 assert.deepEqual(localeLinks.map(link=>link.dataset.language??link.dataset.lang),langs);
 for(const [index,link] of localeLinks.entries())assert.equal(link.href,localeUrl(route,langs[index]));
 const graph=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent)['@graph'];
 assert.equal(graph.find(x=>x['@type']==='WebPage').inLanguage,lang);
 assert.ok(!html.includes('src="https://cdn.tailwindcss.com"')&&!html.includes('@tailwindcss/browser'));
 for(const script of d.querySelectorAll('script:not([src]):not([type="application/ld+json"])'))new Function(script.textContent);
 for(const img of d.querySelectorAll('img')){assert.ok(img.getAttribute('alt')||img.getAttribute('alt')===''&&img.getAttribute('role')==='presentation');assert.ok(img.hasAttribute('width')&&img.hasAttribute('height'));assert.ok(fs.existsSync('dist/'+img.getAttribute('src')));}
 for(const a of d.querySelectorAll('a[href]')){
   const target=new URL(a.getAttribute('href'),canonical);if(target.origin!==origin)continue;
   if(target.pathname===new URL(canonical).pathname&&target.hash)assert.ok(d.getElementById(decodeURIComponent(target.hash.slice(1))),`${canonical}: broken anchor ${target.hash}`);
   const destination=target.pathname.replace(/^\/ru(?=\/|$)/,'');
   if(Object.hasOwn(pages,destination)&&!a.hasAttribute('data-language')&&!a.hasAttribute('data-lang')&&!a.getAttribute('href').startsWith('#')){
     const expected=new URL(localeUrl(destination,lang),origin);
     assert.equal(target.pathname,expected.pathname,`${canonical}: language link ${a.href}`);
     assert.equal(target.searchParams.get('lang'),expected.searchParams.get('lang'),`${canonical}: language link ${a.href}`);
   }
 }
 const primaryNav=d.querySelector('.qse-site-nav');
 assert.equal(Boolean(primaryNav),!d.querySelector('.qse-demo-navigation'),`${canonical}: shared QSE Lab header`);
 if(primaryNav){
   const active=[...primaryNav.querySelectorAll(':scope > a[aria-current], :scope > details > summary[aria-current]')];
   const legal=['/terms','/payment','/privacy','/legal'].includes(route);
   assert.equal(active.length,legal?0:1,`${canonical}: active primary menu item`);
   if(route.startsWith('/services')) assert.equal(active[0].tagName,'SUMMARY');
   else if(!legal) assert.equal(active[0].href,localeUrl(route,lang));
 }
 if(route==='/'){
   const text=d.querySelector('h1').textContent;
   assert.equal(text.trim().replace(/\s+/g,' '),{ru:'Сайты, за которыми стоят живые люди',et:'Veebilehed, mille taga on päris inimesed',en:'Websites created by real people'}[lang]);
   assert.equal(d.querySelector('form[name="project-request"]'),null);
   assert.ok(d.querySelector('.qse-site-nav a[href*="/services"]'));
   assert.equal(d.querySelector('#portfolio, #contact, dialog, .qse-extras'),null);
   assert.ok(d.querySelector('#faq') && d.querySelector('#transparency-title'));
   assert.equal(d.querySelectorAll('#faq details').length,12);
   assert.ok(d.querySelector('.qse-plans + #business-start-promo + #ai-solutions'));
   assert.equal(d.querySelector('#business-start-promo a').href,localeUrl('/business-start/',lang));
   assert.equal(d.querySelector('#faq a[href^="/terms"]'),null);
   assert.equal(d.querySelector('[data-footer-contact]').href,localeUrl('/contact',lang));
 } else if(route==='/contact'){
   assert.equal(d.querySelector('form[name="project-request"]').getAttribute('action'),'/thank-you?lang='+lang);
   assert.equal(d.querySelector('[data-form-language]').getAttribute('value'),lang.toUpperCase());
 } else if(route==='/business-start/'){
   assert.equal(d.querySelectorAll('.qse-start-plan').length,3);
   assert.equal(d.querySelector('h1').textContent,`${businessStartCopy[lang].title} ${businessStartCopy[lang].fromPrice} ${{ru:'29 €/месяц',en:'€29/month',et:'29 €/kuu'}[lang]}`);
   assert.equal(d.querySelector('.qse-start-hero-details').href,'#subscription-plans');
   assert.equal(d.querySelectorAll('.qse-start-features li:first-child').length,3);
   for(const feature of d.querySelectorAll('.qse-start-features li:first-child')) assert.equal(feature.textContent,businessStartCopy[lang].freeDevelopment);
   assert.equal(d.querySelectorAll('.qse-start-terms-list li, .qse-start-steps li').length,14);
   for(const item of d.querySelectorAll('.qse-start-terms-list li, .qse-start-steps li')) assert.ok(!item.textContent.endsWith('.'));
   assert.equal(d.querySelectorAll('.qse-start-comparison tbody th[scope="row"]').length,35);
   assert.equal(d.querySelectorAll('[aria-labelledby="subscription-extras"] tbody tr').length,12);
   assert.equal(d.querySelectorAll('.qse-start-steps li').length,7);
   assert.equal(d.querySelector('#faq, #portfolio'),null);
   assert.equal(d.querySelector('meta[property="og:url"]').content,canonical);
   const registered=parseHTML(fs.readFileSync('dist/contact.html','utf8')).document.querySelector('form[data-netlify]');
   for(const field of d.querySelectorAll('[data-start-form] [name]')){
     assert.ok(registered.querySelector(`[name="${field.name}"]`)||registered.querySelector(`[name="${field.getAttribute('name')}"]`),`Netlify form field: ${field.getAttribute('name')}`);
   }
 } else if(route.includes('demo')||route==='/beauty'){
   assert.equal(d.querySelector('.qse-demo-context'),null);
   const top=d.querySelectorAll('.qse-demo-navigation a');
   assert.equal(top.length,1);
   const bottom=d.querySelector('footer a[href*="/portfolio"]');
   assert.equal(top[0].href,localeUrl('/portfolio',lang));
   assert.equal(bottom.href,top[0].href);
   assert.equal(graph.filter(x=>['Dentist','MedicalClinic','BeautySalon','Review','AggregateRating'].includes(x['@type'])).length,0);
 }
 if(route==='/services') assert.equal(d.querySelectorAll('.qse-extras li').length,6);
 const head=await edge(new Request(canonical,{method:'HEAD'}),{next:()=>null});assert.equal(await head.text(),'');
}
for(const route of Object.keys(pages)){
 const fallback=await edge(new Request(origin+route),{next:()=>null});
 assert.equal(fallback.status,200);
 assert.equal(fallback.headers.get('content-language'),'en');
 assert.equal(parseHTML(await fallback.text()).document.querySelector('link[rel="canonical"]').href,origin+localeUrl(route,'en'));
 const htmlAlias=(route==='/'||route.endsWith('/'))?route+'index.html':route+'.html';
 for(const [alias,destination] of [[route+'?lang=en',route],[route+'?lang=en&project=test',route+'?project=test'],[htmlAlias,route],[route+'?lang=ru',localeUrl(route,'ru')],['/ru'+htmlAlias,localeUrl(route,'ru')],[route+'?lang=unsupported',route]]){
   const res=await edge(new Request(origin+alias),{next:()=>null});
   assert.equal(res.status,301,alias);assert.equal(res.headers.get('location'),origin+destination);
 }
}
let forwarded=false;await edge(new Request(origin+'/thank-you',{method:'POST',body:'form-name=project-request'}),{next:()=>{forwarded=true;return new Response('form');}});assert.ok(forwarded,'Netlify form POST forwarded');
const sitemap=parseHTML(fs.readFileSync('sitemap.xml','utf8').replaceAll(' />','></xhtml:link>')).document;
const indexed=Object.keys(pages).filter(route=>route!=='/clinic-demo');
const versions=indexed.length*langs.length;
assert.equal(sitemap.querySelectorAll('url > loc').length,versions);
assert.equal(sitemap.querySelectorAll('url > xhtml\\:link').length,versions*(langs.length+1));
const sitemapUrls=[...sitemap.querySelectorAll('url > loc')].map(entry=>entry.textContent);
for(const route of indexed)for(const lang of langs)assert.ok(sitemapUrls.includes(origin+localeUrl(route,lang)));
assert.ok(!fs.readFileSync('robots.txt','utf8').includes('Disallow: /thank-you'));
const thanks=parseHTML(fs.readFileSync('dist/thank-you.html','utf8')).document;
assert.ok(thanks.querySelector('meta[name="robots"]').content.includes('noindex'));
assert.ok(thanks.querySelector('.qse-site-header'));
assert.equal(thanks.querySelectorAll('template[data-site-header-language]').length,2);
console.log(`SEO checks passed: ${versions} indexable HTML responses, unique metadata, one H1, self-canonical, reciprocal hreflang, schema, links, assets, redirects, HEAD, form POST and sitemap.`);

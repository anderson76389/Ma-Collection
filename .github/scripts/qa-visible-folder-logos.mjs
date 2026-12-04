/* Régression : une couverture complète ne doit jamais être recouverte
 * d'un second logo ou d'un titre, même au survol ou au focus.
 * La bibliothèque Ma-Art, les métadonnées et le bandeau restent intacts.
 */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const cases=[{width:320,height:700},{width:390,height:844},{width:768,height:1024},{width:1440,height:900}];
try{
 for(const size of cases){
  const context=await browser.newContext({viewport:size,isMobile:size.width<=800,hasTouch:size.width<=800});
  const page=await context.newPage(),errors=[],forbidden=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',req=>{const u=new URL(req.url()),host=u.hostname;if(host==='kaptain.stream'||host.endsWith('.kaptain.stream')||host==='imkaptain.github.io'||(host==='raw.githubusercontent.com'&&/^\/ImKaptain\//i.test(u.pathname)))forbidden.push(req.url());});
  await page.goto('http://127.0.0.1:8877/',{waitUntil:'domcontentloaded',timeout:60000});
  await page.locator('#title-screen-start').click();
  await page.waitForFunction(()=>window.collectionData?.length>=16&&document.querySelectorAll('.nv-card').length>20&&window.MaCollectionStudio?.open,null,{timeout:60000});
  const facts=await page.evaluate(()=>{
   const cards=[...document.querySelectorAll('.nv-card')],withLogo=cards.filter(c=>c.__folder?.titleLogoUrl);
   return {total:cards.length,metadataLogos:withLogo.length,overlaidLogos:cards.filter(c=>c.querySelector('.nv-card-logo')).length,
     wrongCaptions:cards.filter(c=>!c.classList.contains('is-art-missing')&&!c.querySelector('.nv-card-caption')?.hidden).length,
     heroSrc:document.querySelector('#nv-hero-logo')?.getAttribute('src')||'',viewport:document.querySelector('.nv-emulator')?.className};
  });
  assert(facts.metadataLogos>300,'Les logos doivent rester dans le catalogue');
  assert.equal(facts.overlaidLogos,0,'Aucun logo ne doit être dupliqué sur les cartes');
  assert.equal(facts.wrongCaptions,0,'Aucun titre ne doit être dupliqué sur une couverture disponible');
  assert(facts.heroSrc.includes('ma-art-images-static.mailpromahe.workers.dev'),'Logo du bandeau conservé');
  assert(facts.viewport.includes(size.width<=800?'device-mobile':'device-tv'));
  const card=page.locator('.nv-card:has(.nv-card-img)').first();
  await card.scrollIntoViewIfNeeded();
  await card.locator('.nv-card-img').evaluate(el=>{el.dispatchEvent(new Event('load'));});
  await card.hover();
  const caption=card.locator('.nv-card-caption');
  assert(await caption.isHidden(),'Le survol ne doit pas faire revenir le titre');
  await card.evaluate(el=>{el.classList.add('is-focused');el.querySelector('.nv-card-img').dispatchEvent(new Event('load'));});
  assert(await caption.isHidden(),'Le focus ne doit pas faire revenir le titre');
  // Simuler une erreur réseau puis une récupération : aucune donnée modifiée.
  const fallback=await card.evaluate(el=>{
   const img=el.querySelector('.nv-card-img'),title=el.querySelector('.nv-card-caption');
   img.dispatchEvent(new Event('error'));
   const missing=el.classList.contains('is-art-missing')&&!title.hidden&&title.classList.contains('is-fallback')&&title.textContent===el.__folder.title;
   img.dispatchEvent(new Event('load'));
   return {missing,recovered:!el.classList.contains('is-art-missing')&&title.hidden};
  });
  assert(fallback.missing&&fallback.recovered,'Titre de secours et récupération de la couverture');
  await page.evaluate(()=>{const card=[...document.querySelectorAll('.nv-card')].find(x=>x.__folder?.titleLogoUrl);window.openPreviewDetail(card.__folder,card.__category);});
  assert(await page.locator('#preview-detail .nv-detail-logo').count()>0,'Logo distinct dans la fiche détail conservé');
  await page.evaluate(()=>document.querySelector('#preview-detail .nv-detail-close')?.click());
  await page.evaluate(()=>{
    selectedViewMode = 'TABBED_GRID';
    const folder = {id:'qa-grille',title:'Dossier de test',sources:[
      {provider:'addon',title:'Premier aperçu'}, {provider:'addon',title:'Second aperçu'}
    ]};
    window.openPreviewDetail(folder,{title:'Collection de test'});
  });
  const choices=page.locator('#preview-detail .nv-faux-tab');
  assert.equal(await choices.count(),2);
  await choices.nth(1).focus();
  await page.keyboard.press('Enter');
  assert.equal(await choices.nth(1).getAttribute('aria-pressed'),'true');
  assert.equal(await choices.first().getAttribute('aria-pressed'),'false');
  assert.equal(await page.locator('#preview-detail .nv-faux-note').innerText(),'Aucun titre disponible pour cet aperçu.');
  await page.locator('#preview-detail').getByRole('button',{name:'Fermer',exact:true}).click();
  await page.evaluate(()=>window.MaCollectionStudio.open('accueil'));
  await page.locator('#mc-studio-root [data-action="canvas-open"]').first().click();
  assert(await page.locator('#mc-studio-root .mc-cinema-art img').count()>0);
  assert.equal(await page.locator('#mc-studio-root .mc-cinema-art-logo,#mc-studio-root .mc-cinema-art-title').count(),0);
  assert(await page.locator('#mc-studio-root .mc-cinema-tile-label').count()>0,'Titres séparés sous les cartes');
  await page.evaluate(()=>window.MaCollectionStudio.open('apercu'));
  assert.equal(await page.locator('#mc-studio-root .mc-studio-preview-logo').count(),0);
  assert(await page.locator('#mc-studio-root .mc-studio-preview-art img').count()>0);
  assert.deepEqual(forbidden,[]);assert.deepEqual(errors,[]);
  console.log('DOSSIER_ARTWORK_SANS_SUPERPOSITION_OK',size.width+'x'+size.height,JSON.stringify(facts));
  await context.close();
 }
}finally{await browser.close();}

/** Les seuls comptes utilisés sont les profils jetables du navigateur QA. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const base='http://127.0.0.1:8877/';
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:width<500?844:900},hasTouch:width<500,acceptDownloads:true});
  page.setDefaultTimeout(20000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
  await page.goto(base,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>window.collectionData?.length>10&&window.MaCollectionExport?.assembleFilteredDatabase&&window.MaCollectionProfileSuite?.open&&document.querySelector('#title-screen-overlay')?.classList.contains('active'));
  const overlay=page.locator('#customize-overlay');
  const current=()=>page.evaluate(()=>JSON.stringify({selected:window.selectedMap,customize:window.maCollectionCustomize,order:window.collectionData.map(x=>x.id)},(_,v)=>v instanceof Set?[...v]:v));
  // Vérifier qu'une animation réelle tourne et peut être mise en pause.
  const col=page.locator('.mc-wall-column').first();
  const toggle=page.locator('#home-motion-toggle');
  await toggle.waitFor();
  assert.equal(await col.evaluate(e=>getComputedStyle(e).animationName),'mc-home-poster-float');
  assert.equal(await col.evaluate(e=>getComputedStyle(e).animationPlayState),'running');
  await toggle.click();
  assert.equal(await col.evaluate(e=>getComputedStyle(e).animationPlayState),'paused');
  await toggle.click();
  // Annulation de l'express : ni choix, ni région, ni ordre modifiés.
  const before=await current();
  await page.locator('#title-screen-import-all').click();
  await overlay.waitFor();
  await page.locator('#cust-country').selectOption('CA');
  await page.locator('#cust-btn-next').click();
  await page.locator('.cust-filter-card:has(#ex-anime)').click();
  assert(await page.locator('#ex-anime').isChecked());
  await page.locator('#customize-close').click();
  await overlay.waitFor({state:'hidden'});
  assert.equal(await current(),before,'Annulation destructive');
  assert(await page.locator('#title-screen-overlay').evaluate(e=>e.classList.contains('active')));
  // Configuration manuelle, les cinq étapes, puis retour avec état conservé.
  await page.locator('#title-screen-simple').click();
  await overlay.waitFor();
  async function step(n){
    assert.equal(await page.locator('.cust-prog-seg.active').count(),1);
    assert.match(await page.locator('.cust-prog-badge').innerText(),new RegExp(''+n+'\\s+(?:sur|/)\\s+5','i'));
    const rect=await overlay.locator('.cust-step').evaluate(e=>({w:e.scrollWidth,c:e.clientWidth}));
    assert(rect.w<=rect.c+2,'Débordement assistant '+width+' étape '+n);
  }
  await step(1);
  assert.equal(await page.locator('#cust-country').inputValue(),'FR');
  await page.locator('#cust-btn-next').click();await step(2);
  await page.locator('.cust-filter-card:has(#ex-anime)').click();
  assert(await page.locator('#ex-anime').isChecked());
  await page.locator('#cust-btn-next').click();await step(3);
  const catOrder=()=>page.locator('#cat-grid > label').evaluateAll(nodes=>nodes.map(n=>n.dataset.dragId));
  const order=await catOrder();
  assert(order.length>1);
  await page.locator('.cust-order-tools select').selectOption('1');
  await page.locator('[data-order-move=up]').click();
  const reordered=await catOrder();
  assert.equal(reordered[0],order[1]);
  await page.locator('#cust-btn-next').click();await step(4);
  const stream=page.locator('#stream-grid .cust-logo-card');
  assert(await stream.count()>0);
  assert(await stream.first().locator('.cust-logo-title').isVisible());
  await page.locator('#stream-select-none').click();
  await stream.first().click();
  const selectedStream=await stream.first().locator('input').inputValue();
  await page.locator('#cust-btn-next').click();await step(5);
  await page.locator('#net-select-none').click();
  await page.locator('#cust-btn-prev').click();await step(4);
  assert.equal(await page.locator('#stream-grid input:checked').count(),1);
  assert.equal(await page.locator('#stream-grid input:checked').inputValue(),selectedStream);
  await page.locator('#cust-btn-prev').click();await step(3);
  assert.deepEqual(await catOrder(),reordered,'Tri perdu lors du retour');
  await page.locator('#cust-btn-prev').click();await step(2);
  assert(await page.locator('#ex-anime').isChecked());
  await page.locator('#cust-btn-next').click();
  await page.locator('#cat-select-none').click();
  await page.locator('#cust-btn-next').click();
  await page.locator('#stream-select-none').click();
  await page.locator('#cust-btn-next').click();
  await page.locator('#cust-btn-next').click();
  assert(await page.locator('#cust-validation').isVisible(),'Sélection vide acceptée');
  await page.locator('#cust-btn-prev').click();
  await page.locator('#stream-grid .cust-logo-card').first().click();
  await page.locator('#cust-btn-next').click();
  await page.locator('#cust-btn-next').click();
  await overlay.waitFor({state:'hidden'});
  assert(await page.locator('#mc-destinations').isHidden(),'Express annulé a laissé un envoi différé');
  const data=await page.evaluate(()=>window.MaCollectionExport.assembleFilteredDatabase());
  assert(Array.isArray(data)&&data.length>0&&data.every(c=>c.folders?.length),'Export manuel vide');
  // Préréglages Studio : le réglage choisi est appliqué et stocké dans un profil
  // local uniquement. Les données de compte et les services ne sont pas contactés.
  await page.evaluate(()=>window.MaCollectionProfileSuite.open('presets'));
  const root=page.locator('#mc-profile-suite');
  const presets=await root.locator('[data-suite-preset]').evaluateAll(nodes=>nodes.map(n=>n.dataset.suitePreset));
  assert.equal(presets.length,7);
  for(const id of presets){
    await root.locator('[data-suite-preset="'+id+'"]').click();
    assert.equal(await root.locator('[data-suite-preset="'+id+'"]').getAttribute('aria-pressed'),'true');
    await root.locator('[data-suite-action=apply-preset]').click();
    const save=root.locator('[data-suite-save-top]');
    if(await save.isEnabled())await save.click();
    assert(await save.isDisabled());
  }
  const store=await page.evaluate(()=>JSON.parse(localStorage.getItem('ma_collection_profile_suite_v1')));
  assert.equal(store.profiles.find(p=>p.id===store.activeId).settings.playerStyle,'minimal');
  await root.locator('[data-suite-close]').click();
  await root.waitFor({state:'hidden'});
  assert.deepEqual(errors,[]);
  console.log('CONFIGURATION_COMPLETE_OK',width,'5 étapes, annulation, ordre, export manuel, 7 préréglages');
  await page.close();
 }
 // Test indépendant de la voie automatique : appliquer les cinq étapes puis
 // choisir la destination, sans déclencher de connexion réelle.
 const express=await browser.newPage({viewport:{width:1440,height:900}});
 await express.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
 await express.goto(base,{waitUntil:'domcontentloaded',timeout:60000});
 await express.waitForFunction(()=>window.collectionData?.length>10&&document.querySelector('#title-screen-overlay')?.classList.contains('active'));
 await express.locator('#title-screen-import-all').click();
 for(let i=0;i<5;i++)await express.locator('#cust-btn-next').click();
 await express.locator('#mc-destinations:not([hidden])').waitFor();
 assert(await express.locator('#mc-choice-kovelyx-cloud').isVisible());
 assert(await express.locator('#mc-choice-kovelyx').isVisible());
 await express.locator('#mc-destinations-close').click();
 console.log('CONFIGURATION_EXPRESS_OK 5 étapes et choix de destination');
 await express.close();
}finally{await browser.close();}

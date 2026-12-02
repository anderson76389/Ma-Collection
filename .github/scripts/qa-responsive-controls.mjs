import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const base='http://127.0.0.1:8877/';
try{
 for(const width of [320,390,768,1440]){
  const page=await browser.newPage({viewport:{width,height:width<500?740:900},hasTouch:width<800});
  page.setDefaultTimeout(15000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  // Ne pas dépendre du réseau des images pour vérifier les dimensions.
  await page.route('**/*',route=>new URL(route.request().url()).origin===new URL(base).origin?route.continue():route.abort());
  await page.goto(base,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>window.MaCollectionStudio?.open&&window.MaCollectionProfileSuite?.open&&window.collectionData?.length>10&&document.querySelector('#title-screen-overlay')?.classList.contains('active'));
  async function measure(sel,min,within=true){
   const el=page.locator(sel).first();
   await el.waitFor({state:'visible'});
   const b=await el.evaluate(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,v:innerWidth};});
   assert(b.h>=min-1,sel+' trop petit '+width+' : '+JSON.stringify(b));
   if(within)assert(b.x>=-2&&b.right<=width+2,sel+' hors écran '+JSON.stringify(b));
   return b;
  }
  await measure('#title-screen-import-all',54);
  await measure('#home-search',54);
  await measure('#home-tools-menu',44);
  await measure('#home-view-collection',50);
  await measure('#home-open-studio',50);
  await measure('#home-open-gallery',50);
  await page.locator('#home-open-studio').click();
  await measure('#mc-profile-suite [data-suite-close]',44);
  await page.evaluate(()=>window.MaCollectionProfileSuite.open('player'));
  await measure('#mc-profile-suite [data-suite-choice="playerStyle"]',24);
  await measure('#mc-profile-suite [data-suite-save-top]',44);
  await measure('#mc-profile-suite [data-suite-back]',44);
  await page.locator('#mc-profile-suite [data-suite-choice="playerStyle"][data-value="minimal"]').click();
  const save=page.locator('#mc-profile-suite [data-suite-save-top]');
  assert(await save.isEnabled());
  assert(await page.locator('#mc-profile-suite').evaluate(el=>el.scrollWidth<=innerWidth+2),'Suite hors écran '+width);
  // Enregistrer exclusivement dans le profil local jetable du navigateur QA.
  // Une fermeture avec un brouillon non enregistré est correctement bloquée.
  await save.click();
  await page.waitForFunction(()=>document.querySelector('#mc-profile-suite [data-suite-save-top]').disabled);
  await page.locator('#mc-profile-suite [data-suite-close]').click();
  await page.locator('#mc-profile-suite').waitFor({state:'hidden'});
  await page.evaluate(()=>window.MaCollectionStudio.open('affiches'));
  await page.locator('#mc-studio-root').waitFor({state:'visible'});
  await measure('#mc-studio-root [data-action=close]',44);
  const tab=page.locator('#mc-studio-root [data-tab=affiches]');
  if(!await tab.isVisible())await page.locator('#mc-studio-root [data-action=studio-menu]').click();
  await measure('#mc-studio-root [data-tab=affiches]',46,false);
  await tab.click();
  assert.equal(await tab.getAttribute('aria-selected'),'true');
  assert(await page.locator('#mc-studio-root').evaluate(el=>el.scrollWidth<=innerWidth+2),'Studio hors écran '+width);
  await page.locator('#mc-studio-root [data-action=close]').click();
  await page.locator('#mc-studio-root').waitFor({state:'hidden'});
  await page.locator('#home-view-collection').click();
  await page.waitForFunction(()=>!document.querySelector('#title-screen-overlay')?.classList.contains('active'));
  assert.deepEqual(errors,[]);
  console.log('RESPONSIVE_CONTROLS_OK',width);
  await page.close();
 }
}finally{await browser.close();}

/* Vérifie le vrai CSS et le moteur de mouvement, pas une capture simulée. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const base=process.env.MA_COLLECTION_TEST_BASE||'http://127.0.0.1:8877/';
try{
 for(const reducedMotion of ['no-preference','reduce']){
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion});
  await page.goto(base,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>window.MaCollectionMotion?.screen&&window.MaCollectionProfileSuite?.open&&window.collectionData?.length>10);
  const check=await page.evaluate(()=>{
    const button=document.querySelector('#title-screen-studio');
    if(!button)throw Error('Bouton Studio introuvable');
    const style=getComputedStyle(button);
    const selection=getComputedStyle(document.documentElement,'::selection');
    const target=document.createElement('div');document.body.append(target);
    const unrelated=target.animate([{opacity:1},{opacity:.99}],{duration:5000});
    const first=window.MaCollectionMotion.screen(target);
    const count1=target.getAnimations().length;
    window.MaCollectionMotion.screen(target);
    const count2=target.getAnimations().length;
    const unrelatedKept=unrelated.playState!=='idle';
    const own=target.getAnimations().find(a=>a!==unrelated);
    const frames=own?.effect.getKeyframes()||[];
    const layoutSafe=frames.every(f=>!('transform'in f));
    unrelated.cancel();target.remove();
    return {duration:style.transitionDuration,properties:style.transitionProperty,selection:selection.backgroundColor,count1,count2,unrelatedKept,layoutSafe};
  });
  assert.equal(check.selection,'rgb(99, 57, 188)','Surlignage violet lisible');
  assert(check.unrelatedKept,'Les animations existantes ne doivent pas être annulées');
  assert(check.layoutSafe,'Le fondu de page ne doit pas déplacer les barres fixes');
  assert.equal(check.count1,reducedMotion==='reduce'?1:2);
  assert.equal(check.count2,reducedMotion==='reduce'?1:2,'Pas d’empilement de transitions');
  if(reducedMotion==='reduce')assert.equal(check.properties,'none');
  else{
   assert(check.properties.includes('scale'),'Retour tactile non animé');
   assert(!check.properties.includes('all'),'Ne pas animer la géométrie');
  }
  await page.evaluate(()=>window.MaCollectionProfileSuite.open('profiles'));
  const close=page.locator('#mc-profile-suite [data-suite-close]');
  await close.waitFor({state:'visible'});
  await page.keyboard.press('Tab');
  await close.focus();
  // Le focus clavier est visible et la couleur est définie dans le thème.
  assert(await close.evaluate(el=>document.activeElement===el));
  const result=await close.evaluate(el=>getComputedStyle(el).outlineStyle);
  assert.equal(result,'solid');
  console.log('SMOOTH_UI_OK',reducedMotion,JSON.stringify(check));
  await page.close();
 }
}finally{await browser.close();}

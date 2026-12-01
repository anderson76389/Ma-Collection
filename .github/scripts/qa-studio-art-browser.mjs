/* Validation réelle de Ma-Art depuis le navigateur, sans simulation de médias. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const base=process.env.MA_COLLECTION_URL||'http://127.0.0.1:8877/';
try{
  for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
    const page=await browser.newPage({viewport});
    page.setDefaultTimeout(25000);
    const errors=[],upstream=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',req=>{
      const u=new URL(req.url());
      if(u.hostname==='kaptain.stream'||u.hostname.endsWith('.kaptain.stream')||u.hostname==='imkaptain.github.io'||
        (u.hostname==='raw.githubusercontent.com'&&/^\/imkaptain\//i.test(u.pathname)))upstream.push(u.href);
    });
    await page.goto(base,{waitUntil:'domcontentloaded',timeout:60000});
    await page.waitForFunction(()=>window.MaCollectionStudio?.open&&window.collectionData?.length>10,null,{timeout:60000});
    const target=await page.evaluate(()=>{
      const s=window.collectionData.find(c=>c.folders?.some(f=>f.title==='Netflix'||f.name==='Netflix'));
      const f=s?.folders.find(f=>f.title==='Netflix'||f.name==='Netflix');
      if(!s||!f)throw Error('Netflix absent');
      return {sectionId:String(s.id),folderId:String(f.id)};
    });
    const before=await page.evaluate(()=>JSON.stringify(window.collectionData));
    await page.evaluate(t=>window.MaCollectionStudio.open('affiches',t),target);
    const root=page.locator('#mc-studio-root');
    await root.locator('.mc-archive-heading h3').filter({hasText:'Netflix'}).waitFor();
    await page.waitForFunction(()=>document.querySelector('.mc-archive-heading p')?.textContent.includes('Inventaire Ma-Art :'),null,{timeout:60000});
    const variants=root.locator('.mc-studio-gallery-pips button');
    assert(await variants.count()>=10,'Moins de dix variantes Netflix');
    const card=root.locator('[data-archive-card][data-path="media/art.kaptain.stream/38ce428a8c96d8f466c71c48.png"]');
    await card.scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>{const el=document.querySelector('[data-path="media/art.kaptain.stream/38ce428a8c96d8f466c71c48.png"] img');return !!el?.naturalWidth;},null,{timeout:45000});
    const favorite=card.locator('[data-action="archive-favorite"]');
    await favorite.click();assert.equal(await favorite.getAttribute('aria-pressed'),'true');
    assert(await page.evaluate(()=>JSON.parse(localStorage.getItem('ma_collection_art_favorites_v1')).includes('media/art.kaptain.stream/38ce428a8c96d8f466c71c48.png')));
    await root.locator('[data-action="archive-favorites"]').click();
    assert.equal(await root.locator('[data-archive-card]').count(),1);
    await root.locator('[data-archive-group]').selectOption('streaming-services');
    assert.equal(await root.locator('[data-archive-card]').count(),1);
    const choose=card.locator('[data-action="archive-use"]');
    await choose.click();
    await page.waitForFunction(()=>document.querySelector('[data-art="coverImageUrl"]')?.value.includes('38ce428a8c96d8f466c71c48.png'),null,{timeout:45000});
    const cover=await root.locator('[data-art="coverImageUrl"]').inputValue();
    const animation=await root.locator('[data-art="focusGifUrl"]').inputValue();
    assert(new URL(cover).hostname.endsWith('.mailpromahe.workers.dev'));
    assert(animation,'L’animation associée doit être chargée');
    assert.equal(await page.evaluate(()=>JSON.stringify(window.collectionData)),before,'Mutation avant validation du profil');
    const trueStory=await page.evaluate(()=>{
      const s=window.collectionData.find(c=>c.folders?.some(f=>/histoires? vraies?|true story/i.test(f.title||f.name||'')));
      const f=s?.folders.find(f=>/histoires? vraies?|true story/i.test(f.title||f.name||''));
      if(!s||!f)throw Error('Dossier Histoires vraies absent');
      return {sectionId:String(s.id),folderId:String(f.id)};
    });
    await page.evaluate(t=>window.MaCollectionStudio.open('affiches',t),trueStory);
    await root.locator('[data-art-language]').selectOption('fr');
    await page.waitForFunction(()=>document.querySelector('.mc-look.current img[data-carousel-language="fr"]')?.naturalWidth>0,null,{timeout:60000});
    assert.equal(await root.locator('[data-archive-language]').inputValue(),'fr');
    assert.equal(await root.locator('.mc-studio-gallery-pips button').count(),13,'Les 13 styles FR de True Story');
    const carousel=await root.locator('.mc-look img').evaluateAll(imgs=>imgs.map(img=>({lang:img.dataset.carouselLanguage,path:img.dataset.carouselArt,src:img.src})));
    const realIndex=await page.evaluate(async()=>{const p=await import('./studio-art-provider.mjs?v=7');return p.artInventory().filter(x=>x.language==='fr'&&x.group==='based-on'&&x.key==='true-story'&&x.kind==='cover').map(x=>x.path);});
    assert.equal(realIndex.length,13);
    assert(carousel.every(x=>x.lang==='fr'&&realIndex.includes(x.path)&&new URL(x.src).hostname==='ma-art-images-static.mailpromahe.workers.dev'),'Carrousel FR servi par Ma-Art');
    await root.locator('[data-archive-language]').selectOption('original');
    assert.equal(await root.locator('[data-art-language]').inputValue(),'original');
    assert.equal(await root.locator('.mc-look img[data-carousel-language="fr"]').count(),0);
    await root.locator('[data-art-language]').selectOption('fr');
    await page.waitForFunction(()=>document.querySelector('.mc-look.current img[data-carousel-language="fr"]')?.naturalWidth>0,null,{timeout:45000});
    await root.locator('[data-action="art-use"]').click();
    await page.waitForFunction(paths=>paths.some(p=>document.querySelector('[data-art="coverImageUrl"]')?.value.endsWith('/'+p)),realIndex,{timeout:45000});
    assert.equal(await page.evaluate(()=>JSON.stringify(window.collectionData)),before,'La sélection FR ne modifie pas la collection avant validation');
    console.log('STUDIO_FR_CAROUSEL_OK',viewport.width,realIndex.length);
    assert.deepEqual(errors,[],'Erreurs JS');assert.deepEqual(upstream,[],'Requête Kaptain détectée');
    console.log('STUDIO_ART_BROWSER_OK',viewport.width,'variants',await variants.count(),'cover',cover,'animation',animation);
    await page.close();
  }
}finally{await browser.close();}

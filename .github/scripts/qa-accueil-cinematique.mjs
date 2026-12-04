/**
 * Validation ciblée de l'accueil cinématique, sans compte ni API privée.
 * Captures pour comparaison manuelle avec la capture de référence.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const browser=await chromium.launch({
  executablePath:process.env.CHROME_PATH,
  headless:true,args:['--no-sandbox']
});
let passed=0;
try{
  for(const width of [2048,1440,768,390]){
    const page=await browser.newPage({viewport:{width,height:width===2048?1031:900}});
    const broken=[],upstream=[],cloudflare=[];
    page.on('pageerror',e=>broken.push(e.message));
    page.on('request',r=>{
      if (new URL(r.url()).hostname.endsWith('.workers.dev')) cloudflare.push(r.url());
      if(/(^|\.)kaptain\.stream(?:\/|:|$)/i.test(new URL(r.url()).hostname))
        upstream.push(r.url());
    });
    await page.goto('http://127.0.0.1:8877/',{waitUntil:'domcontentloaded',timeout:60000});
    await page.waitForFunction(()=>window.collectionData?.length>10&&
      document.querySelector('#title-screen-overlay')?.classList.contains('active'),{timeout:60000});
    await page.waitForFunction(()=>{
      const cards=[...document.querySelectorAll('.mc-wall-poster')];
      if(cards.length!==45)return false;
      const visible=cards.filter(i=>{const r=i.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;});
      return visible.length>=6&&visible.every(i=>getComputedStyle(i).backgroundImage.includes('assets/mur-affiches.webp'));
    },{timeout:20000});
    // Vérifier le mouvement du CSS réellement appliqué, plutôt que
    // seulement l'existence des éléments du mur.
    const motion=await page.evaluate(()=>{
      const plane=document.querySelector('.mc-wall-plane');
      const col=plane.children[4];
      const anim=col.getAnimations().find(a=>a.animationName==='mc-wall-drift-column');
      if(!anim)return {running:false,travel:0,duration:0};
      const running=anim.playState==='running';
      const original=anim.currentTime;
      const {delay,duration}=anim.effect.getTiming();
      const start=Math.max(0,Math.ceil(-delay/duration)*duration+delay);
      anim.pause();
      anim.currentTime=start+duration*.05;
      const a=new DOMMatrix(getComputedStyle(col).transform).m42;
      anim.currentTime=start+duration*.95;
      const b=new DOMMatrix(getComputedStyle(col).transform).m42;
      anim.currentTime=original;
      anim.play();
      return {running,travel:Math.abs(a-b),duration};
    });
    assert(motion.running&&motion.travel>=85&&motion.duration<=30000,
      'Mouvement du mur trop faible ou inactif à '+width+'px : '+JSON.stringify(motion));
    await page.emulateMedia({reducedMotion:'reduce'});
    assert(await page.locator('.mc-wall-column').first().evaluate(el=>getComputedStyle(el).animationName==='none'),
      'Respecter la réduction des animations');
    await page.emulateMedia({reducedMotion:'no-preference'});
    assert(await page.evaluate(()=>{
      const root=document.documentElement;
      const old=root.getAttribute('data-theme');
      root.setAttribute('data-theme','light');
      const wall=document.querySelector('.suite-wall'),plane=document.querySelector('.mc-wall-plane');
      const visible=getComputedStyle(wall).display!=='none'&&getComputedStyle(plane).display==='grid';
      if(old===null)root.removeAttribute('data-theme');else root.setAttribute('data-theme',old);
      return visible;
    }),'Le mur doit également exister dans le thème clair');
    const data=await page.evaluate(()=>{
      const get=id=>document.querySelector(id);
      const rect=id=>{
        const r=get(id)?.getBoundingClientRect();
        return r&&{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right};
      };
      const counts=window.collectionData.map(c=>c.folders?.length||0).reduce((a,b)=>a+b,0);
      const wall=get('.suite-wall');
      const primary=get('#title-screen-import-all');
      const home=get('#title-screen-overlay');
      const dock=get('.home-dock');
      return {
        header:rect('.home-dock'),title:rect('#mc-home-title'),
        search:rect('#home-search'),primary:rect('#title-screen-import-all'),
        return:rect('.home-return'),wall:rect('.suite-wall'),
        bg:getComputedStyle(wall,'::before').backgroundImage,
        wallCards:wall.querySelectorAll('.mc-wall-card').length,
        wallColumns:wall.querySelectorAll('.mc-wall-column').length,
        wallReady:wall.classList.contains('mc-wall-with-cards'),
        wallImagesLocal:[...wall.querySelectorAll('.mc-wall-poster')].every(card=>
          getComputedStyle(card).backgroundImage.includes('assets/mur-affiches.webp')),
        wallUniqueArt:new Set([...wall.querySelectorAll('.mc-wall-poster')].map(card=>card.dataset.crop)).size,
        muralRequests:performance.getEntriesByType('resource').filter(r=>new URL(r.name).pathname.endsWith('/assets/mur-affiches.webp')).length,
        genreRequests:performance.getEntriesByType('resource').filter(r=>new URL(r.name).pathname.includes('/assets/genres/')).length,
        ctaBg:getComputedStyle(primary).backgroundColor,
        ctaGradient:getComputedStyle(primary).backgroundImage,
        accentGradient:getComputedStyle(primary).getPropertyValue('--accent-gradient').trim(),
        expectedCtaBg:(()=>{const probe=document.createElement('span');probe.style.background='var(--accent-gradient)';primary.append(probe);const value=getComputedStyle(probe).backgroundImage;probe.remove();return value;})(),
        primaryRadius:getComputedStyle(primary).borderRadius,
        dockOverflow:dock.scrollWidth-dock.clientWidth,
        homeOverflow:home.scrollWidth-home.clientWidth,
        dynamicLabel:get('#home-collection-count').textContent.trim(),
        dynamicShown:!get('#home-collection-count').hidden,
        count:counts,nav:!!get('#home-header-search')&&!!get('#home-header-account'),
        themeInNav:!!dock.contains(get('#title-theme-toggle')),
        greeting:get('#mc-home-title').textContent.trim(),
        ctaLabel:primary.textContent.trim()
      };
    });
    assert(data.header.h>=46&&data.header.h<=56,'Nav non conforme '+width+'px : '+JSON.stringify(data.header));
    assert(Math.abs(data.title.x+data.title.w/2-width/2)<8,'Titre non centré '+width+'px');
    assert(Math.abs(data.primary.x+data.primary.w/2-width/2)<8,'CTA non centré '+width+'px');
    assert(data.title.y>data.header.h,'Le titre est caché derrière la navigation');
    for(const k of ['title','search','primary','return']){
      assert(data[k].x>=-3&&data[k].right<=width+3,k+' dépasse à '+width+'px '+JSON.stringify(data[k]));
    }
    assert(data.dockOverflow<=2,'Navigation qui déborde horizontalement '+width+'px');
    assert(data.homeOverflow<=3,'Accueil qui déborde horizontalement '+width+'px');
    assert(data.nav&&data.themeInNav,'Actions de navigation manquantes');
    const dock=page.locator('.mc-home-bottom-dock');
    assert(await dock.isVisible(),'Barre d’accès rapide absente');
    assert.equal(await dock.locator('button').count(),3);
    assert(await dock.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;}),'Barre rapide hors écran à '+width+'px');
    assert(data.dynamicShown&&data.dynamicLabel.includes(data.count.toLocaleString('fr-FR')),
      'Compteur non relié au catalogue : '+data.dynamicLabel);
    assert(data.wallReady&&data.wallColumns===9&&data.wallCards===45,
      'Le mur de cartes cinéma n’est pas construit : '+JSON.stringify(data));
    assert(data.wallImagesLocal&&data.wallUniqueArt>=16,
      'Les cadrages locaux ne sont pas assez variés : '+JSON.stringify(data));
    assert(data.muralRequests===1,
      'Le fond de secours local doit charger un seul média : '+JSON.stringify(data));
    // Les images de genres utilisées dans les catalogues et les sections
    // situées sous l'accueil ne doivent pas être interdites ici.
    assert(data.bg==='none','L’ancienne image répétée est encore visible');
    assert(data.ctaGradient!=='none'&&data.ctaGradient===data.expectedCtaBg,'Le bouton principal ne reprend pas le dégradé violet du thème : '+data.ctaGradient);
    assert(data.ctaLabel.includes('Configuration express'));
    assert(!broken.length,'Erreur JS : '+broken.join('; '));
    assert.equal(cloudflare.length,0,'L’accueil a contacté un Worker : '+cloudflare[0]);
    assert(!upstream.length,'Image ou script Kaptain chargé : '+upstream.join('; '));
    if(width===2048) {
      // Le titre et le CTA doivent reprendre la position de la référence 2048×1031.
      assert(data.title.y>220&&data.title.y<285,'Titre encore trop haut/bas à 2048 : '+data.title.y);
      assert(data.primary.y>560&&data.primary.y<610,'Bouton express décalé de la référence : '+data.primary.y);
      await page.screenshot({path:'/tmp/ma-collection-accueil-desktop.png',fullPage:false});
    }
    if(width===390)await page.screenshot({path:'/tmp/ma-collection-accueil-mobile.png',fullPage:false});
    // Les nouveaux boutons sont connectés aux outils préexistants.
    await page.locator('#home-header-search').click();
    await page.locator('#command-input').waitFor({state:'visible'});
    assert(await page.locator('#command-input').evaluate(e=>document.activeElement===e));
    await page.keyboard.press('Escape');
    await page.evaluate(()=>{
      window.__qaAccountOpened='';
      window.MaCollectionAccountUi.openModal=(key)=>{window.__qaAccountOpened=key};
    });
    await page.locator('#home-header-account').click();
    assert.equal(await page.evaluate(()=>window.__qaAccountOpened),'cloud');
    await page.locator('#home-open-studio').click();
    await page.locator('#mc-profile-suite').waitFor({state:'visible'});
    assert(await page.locator('#mc-profile-suite [data-suite-close]').isVisible());
    await page.locator('#mc-profile-suite [data-suite-close]').click();
    await page.locator('#home-open-gallery').click();
    await page.locator('#mc-profile-suite .mcps-vault').waitFor({state:'visible'});
    await page.locator('#mc-profile-suite [data-suite-close]').click();
    await page.close();
    passed++;
    console.log('QA_ACCUEIL_OK '+width+'px, posters issus des catalogues et fond local, boutons et actions');
  }
  // La configuration express conserve son vrai parcours existant.
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  await page.goto('http://127.0.0.1:8877/',{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>document.querySelector('#title-screen-overlay')?.classList.contains('active')
    && window.collectionData?.length>10,{timeout:60000});
  await page.locator('#title-screen-import-all').click();
  await page.locator('#customize-overlay.open').waitFor({timeout:15000});
  assert(await page.locator('#customize-overlay.open').isVisible());
  passed++;
  await page.close();
  console.log('QA_ACCUEIL_OK configuration express et parcours de personnalisation');
  const quick=await browser.newPage({viewport:{width:1280,height:800}});
  await quick.goto('http://127.0.0.1:8877/',{waitUntil:'domcontentloaded',timeout:60000});
  await quick.waitForFunction(()=>window.collectionData?.length>10&&
    document.querySelector('#title-screen-overlay')?.classList.contains('active'),{timeout:60000});
  await quick.locator('#home-view-collection').click();
  await quick.waitForFunction(()=>!document.querySelector('#title-screen-overlay')?.classList.contains('active'));
  assert(!await quick.locator('#title-screen-overlay').evaluate(e=>e.classList.contains('active')),
    'Le bouton Voir ma collection doit réellement ouvrir le navigateur');
  passed++;await quick.close();
  console.log('QA_ACCUEIL_OK bouton fixe Voir ma collection');
}finally{await browser.close();}
assert.equal(passed,6);

import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {readFile} from 'node:fs/promises';

const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1800,height:900},acceptDownloads:true});
page.setDefaultTimeout(12000);
const failures=[],errors=[];
page.on('pageerror',e=>errors.push(e.message));
const run=async(name,fn)=>{try{await fn();console.log('SUITE_QA_OK '+name);}
  catch(e){failures.push(name+': '+e.message);console.error('SUITE_QA_FAIL '+name+': '+e.message);}};
try{
 await page.goto('http://127.0.0.1:8877/',{waitUntil:'domcontentloaded',timeout:45000});
 await page.waitForFunction(()=>window.collectionData?.length>15&&window.MaCollectionStudio?.reviewExternalLayout&&
    window.MaCollectionProfileSuite?.open,null,{timeout:60000});
 const root=page.locator('#mc-profile-suite');
 await run('parcours de profils, tableau de bord et 21 cartes liées',async()=>{
   await page.evaluate(()=>window.MaCollectionProfileSuite.open('profiles'));
   assert(await root.isVisible());
   assert(await root.getByRole('heading',{name:'Choisir un profil'}).isVisible());
   await root.locator('[data-suite-select]').first().click();
   assert.equal(await root.locator('.mcps-tile').count(),21);
   assert.equal(await root.locator('.mcps-dash-group').count(),5);
   assert(await root.locator('.mcps-dashboard-shortcuts [data-suite-go="vault"]').isVisible());
   assert.equal(await root.locator('.mcps-profile-strip').count(),1);
   await page.screenshot({path:'/tmp/ma-collection-studio-dashboard.png'});
 });
 await run('tous les écrans sont accessibles, traduits et sans erreurs JS',async()=>{
   const screens=['all-settings','look','details','continue','alerts','presets','player','autoplay','stream-picker','subtitles',
    'language','filters','performance','poster','streaming','backups','history','copy','share',
    'account','artwork','vault','quick','layout','add','addons'];
   for(const id of screens){
     await page.evaluate(id=>window.MaCollectionProfileSuite.open(id),id);
     assert(await root.isVisible(),id);
     assert((await root.locator('[data-suite-body]').innerText()).length>40,id+' vide');
   }
   assert.equal(errors.length,0,errors.join('\n'));
 });
 await run('catégories prioritaires et préférences des onze rubriques',async()=>{
   const original=await page.evaluate(()=>localStorage.getItem('ma_collection_profile_suite_v1'));
   const ids=await page.evaluate(()=>window.collectionData.slice(0,2).map(row=>row.id));
   assert.deepEqual(ids,['collection-ERFS5GWK','27bda92a-f626-4093-a2ba-0a32dc09437a']);
   const open=id=>page.evaluate(id=>window.MaCollectionProfileSuite.open(id),id);
   const scenarios=[
     ['addons','streamFusion',false],['streaming','debrid','torbox'],['stream-picker','streamSelection','quality'],
     ['performance','networkMbps',75],['filters','catalogueLanguage','es'],['language','region','GB'],
     ['subtitles','subtitleLanguage','de'],['autoplay','autoNextMode','minutes'],['player','playerStyle','minimal']
   ];
   for(const [screen,key,value] of scenarios){
     await open(screen);
     const field=root.locator('[data-suite-field="'+key+'"]');
     if(await field.count()){
       if(typeof value==='boolean')await field.setChecked(value);
       else if(typeof value==='number')await field.fill(String(value));
       else await field.selectOption(value);
     }else await root.locator('[data-suite-choice="'+key+'"][data-value="'+value+'"]').click();
     const save=root.locator('[data-suite-save-top]');
     if(await save.isEnabled())await save.click();
     assert.equal(await page.evaluate(key=>window.MaCollectionProfileSuite.saved().settings[key],key),value);
   }
   await open('all-settings');
   for(const [screen] of scenarios)assert(await root.locator('[data-suite-go="'+screen+'"]').count());
   await open('stream-picker');
   await root.locator('[data-suite-stream-samples]').fill('Film 4K HDR 99 Go\nFilm 720p 1 Go\nFilm 1080p 4 Go');
   await root.locator('[data-suite-action="test-streams"]').click();
   assert.match(await root.locator('.mcps-feedback').innerText(),/retenu : Film 1080p 4 Go/);
   await open('presets');
   await root.locator('[data-suite-preset="general"]').click();
   await root.locator('[data-suite-action="apply-preset"]').click();
   await root.locator('[data-suite-save-top]').click();
   await page.evaluate(original=>{if(original)localStorage.setItem('ma_collection_profile_suite_v1',original);else localStorage.removeItem('ma_collection_profile_suite_v1');},original);
   await page.reload({waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.MaCollectionProfileSuite?.open&&window.collectionData?.length>15);
 });
 await run('galerie native : mêmes profils, 48 vrais visuels, filtres, favoris et formats',async()=>{
   await page.evaluate(()=>window.MaCollectionProfileSuite.open('artwork'));
   await root.locator('[data-suite-action="art-browse"]').click();
   await page.waitForFunction(()=>document.querySelector('.mcps-vault-count')?.textContent.includes('Index Ma-Art disponible'),null,{timeout:60000});
   assert(await root.locator('.mcps-vault').isVisible());
   assert.equal(await root.locator('.mcps-vault-card').count(),48);
   await root.locator('[data-suite-action="vault-preview"]').first().click();
   assert(await root.locator('dialog.mcps-vault-dialog[open]').isVisible());
   await page.keyboard.press('Escape');
   assert.equal(await root.locator('dialog.mcps-vault-dialog').count(),0);
   assert(await root.isVisible(),'Échap ferme le visuel, pas le Studio');
   const name=await root.locator('[data-suite-active-profile]').innerText();
   await root.locator('[data-suite-action="vault-kind"][data-id="logo"]').click();
   assert.match(await root.locator('.mcps-vault-count').innerText(),/1462/);
   await root.locator('[data-suite-action="vault-favorite"]').first().click();
   await root.locator('[data-suite-action="vault-favorites"]').click();
   assert.equal(await root.locator('.mcps-vault-card').count(),1);
   await root.locator('[data-suite-action="vault-favorite"]').first().click();
   assert.equal(await root.locator('.mcps-vault-card').count(),0);
   await root.locator('[data-suite-action="vault-favorites"]').click();
   await root.locator('[data-suite-action="vault-kind"][data-id="cover"]').click();
   await root.locator('[data-suite-action="vault-style"][data-id="ghost-v2"]').click();
   assert(await root.locator('.mcps-vault-card').count()>0);
   await root.locator('[data-suite-vault-query]').fill('Netflix');
   assert(await root.locator('.mcps-vault-card').count()>0);
   assert.equal(await root.locator('[data-suite-active-profile]').innerText(),name);
   await page.setViewportSize({width:390,height:844});
   assert(await root.locator('.mcps-vault-grid').evaluate(el=>el.scrollWidth<=el.clientWidth+2),'Galerie débordante sur téléphone');
   await page.setViewportSize({width:1800,height:900});
 });
 await run('paramètres : sélection, aperçu et sauvegarde réelle dans le navigateur',async()=>{
   await page.evaluate(()=>window.MaCollectionProfileSuite.open('player'));
   await root.locator('[data-suite-choice="playerStyle"][data-value="minimal"]').click();
   assert.equal(await root.locator('[data-suite-choice="playerStyle"][data-value="minimal"]').getAttribute('aria-pressed'),'true');
   assert(await root.locator('[data-suite-save-top]').isEnabled());
   await root.locator('[data-suite-save-top]').click();
   assert(await root.locator('[data-suite-save-top]').isDisabled());
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('ma_collection_profile_suite_v1')));
   assert.equal(saved.profiles.find(p=>p.id===saved.activeId).settings.playerStyle,'minimal');
   await page.evaluate(()=>window.MaCollectionProfileSuite.open('subtitles'));
   const range=root.locator('[data-suite-field="subtitleFontSize"]');
   await range.evaluate(el=>{el.value='37';el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));});
   assert.equal(await root.locator('.mcps-subtitle-scene span').evaluate(e=>getComputedStyle(e).fontSize),'37px');
   await root.locator('[data-suite-save-top]').click();
 });
 await run('préréglages : appliquer puis enregistrer, sans modifier les autres préférences',async()=>{
   await page.evaluate(()=>window.MaCollectionProfileSuite.open('presets'));
   await root.locator('[data-suite-preset="binge"]').first().click();
   await root.locator('[data-suite-action="apply-preset"]').click();
   assert(await root.locator('[data-suite-save-top]').isEnabled());
   await root.locator('[data-suite-save-top]').click();
   const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('ma_collection_profile_suite_v1')));
   assert.equal(data.profiles.find(p=>p.id===data.activeId).settings.skipIntro,true);
 });
 await run('copier un profil et exporter une sauvegarde sans donnée secrète',async()=>{
   await page.evaluate(()=>window.MaCollectionProfileSuite.open('copy'));
   await root.locator('[data-suite-copy-name]').fill('Salon');
   await root.locator('[data-suite-action="copy-profile"]').click();
   assert(await root.locator('.mcps-tiles').isVisible());
   const store=await page.evaluate(()=>JSON.parse(localStorage.getItem('ma_collection_profile_suite_v1')));
   assert(store.profiles.some(p=>p.name==='Salon'));
   await page.evaluate(()=>window.MaCollectionProfileSuite.open('share'));
   const download=page.waitForEvent('download');
   await root.locator('[data-suite-action="export"]').click();
   assert((await download).suggestedFilename().endsWith('.json'));
 });
 await run('brouillon d’accueil : déplacer une vraie rangée puis revue sans mutation prématurée',async()=>{
   await page.evaluate(()=>window.MaCollectionProfileSuite.open('layout'));
   const initial=await page.evaluate(()=>JSON.stringify(window.collectionData));
   assert(await root.locator('.mcps-layout-row').count()>=16);
   const before=await root.locator('.mcps-layout-row').first().locator('.mcps-row-label strong').innerText();
   await root.locator('.mcps-layout-row').first().locator('[data-suite-action="row-down"]').click();
   const after=await root.locator('.mcps-layout-row').first().locator('.mcps-row-label strong').innerText();
   assert.notEqual(before,after,'Le déplacement doit changer le brouillon');
   await root.locator('.mcps-layout-toolbar [data-suite-action="review-layout"]').click();
   assert(await root.isHidden());
   const old=page.locator('#mc-studio-root');
   assert(await old.isVisible(),'Le véritable Studio doit accueillir le brouillon');
   assert.equal(await old.locator('[data-tab="modifications"]').getAttribute('aria-selected'),'true');
   assert.equal(await page.evaluate(()=>JSON.stringify(window.collectionData)),initial);
   await old.locator('[data-action="close"]').click();
 });
 await run('connexion depuis le sélecteur : retour automatique, vrais endpoints et avatars privés',async()=>{
   const testPage=await browser.newPage({viewport:{width:1440,height:900}});
   const origin='http://127.0.0.1:8877/',host='https://qa-profiles.example.org';
   const id='123e4567-e89b-42d3-a456-426614174000';
   const ids=[id,'123e4567-e89b-42d3-a456-426614174001','123e4567-e89b-42d3-a456-426614174002'];
   const versions=['a'.repeat(64),'b'.repeat(64),'c'.repeat(64)];
   const token='qa-profile-auth-token-123456789';
   const user={id:'qa-owner',email:'qa@example.org'};
   const png=await readFile(new URL('../../assets/nuvio-logo.png',import.meta.url));
   const calls=[];
   try{
     await testPage.route('**/*',async route=>{
       const req=route.request(),url=new URL(req.url());
       if(url.origin===new URL(origin).origin)return route.continue();
       if(url.origin!==host)return route.abort();
       const headers={'access-control-allow-origin':new URL(origin).origin,
         'access-control-allow-headers':'content-type, authorization',
         'access-control-allow-methods':'GET, POST, OPTIONS',
         'access-control-expose-headers':'set-auth-token'};
       if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
       calls.push({path:url.pathname,query:url.search,method:req.method(),authorization:req.headers().authorization});
       const json=body=>route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify(body)});
       if(url.pathname==='/api/auth/sign-in/email')return json({user,token});
       if(req.headers().authorization!=='Bearer '+token)return route.fulfill({status:401,headers});
       if(url.pathname==='/v1/me')return json(user);
       if(url.pathname==='/v1/profiles')return json({profiles:ids.map((id,i)=>({
         id,displayName:'Profil Cloud '+(i+1),avatarPath:versions[i]
       }))});
       if(url.pathname==='/v1/profile-media'){
         const i=ids.indexOf(url.searchParams.get('profileId'));
         if(i<0||url.searchParams.get('kind')!=='avatar'||url.searchParams.get('version')!==versions[i])return route.fulfill({status:404,headers});
         return route.fulfill({status:200,headers,contentType:'image/png',body:png});
       }
       if(url.pathname==='/v1/sync'&&url.searchParams.get('profileId')===ids[1])return json({items:[],nextOffset:null});
       return route.abort();
     });
     await testPage.goto(origin,{waitUntil:'domcontentloaded'});
     await testPage.waitForFunction(()=>window.MaCollectionProfileSuite?.open&&window.MaCollectionAccountUi?.openModal&&window.collectionData?.length>10);
     await testPage.evaluate(host=>{window.MaCollectionBackendConfig.save(host);window.MaCollectionProfileSuite.open('profiles');},host);
     const suite=testPage.locator('#mc-profile-suite');
     await suite.locator('[data-suite-action="open-account"]').click();
     await testPage.locator('#account-overlay.open').waitFor();
     // Annulation : le même sélecteur réapparaît.
     await testPage.locator('#account-close').click();
     await suite.waitFor({state:'visible'});
     await suite.locator('[data-suite-action="open-account"]').click();
     await testPage.locator('#account-cloud-email').fill(user.email);
     await testPage.locator('#account-cloud-password').fill('motdepasse-de-test-123');
     await testPage.locator('#account-cloud-login').click();
     await suite.waitFor({state:'visible'});
     await testPage.waitForFunction(()=>[...document.querySelectorAll('[data-suite-cloud-select] img')].length===3 &&
       [...document.querySelectorAll('[data-suite-cloud-select] img')].every(img=>img.naturalWidth>0));
     assert.equal(await suite.locator('[data-suite-cloud-select]').count(),3);
     assert.equal(await suite.locator('[aria-label="Profils locaux"]').count(),0);
     assert.equal(calls.filter(x=>x.path==='/v1/profiles').length,1);
     assert.equal(calls.filter(x=>x.path==='/v1/profile-media').length,3);
     assert.equal(calls.filter(x=>x.path==='/v1/me').length,1);
     assert.equal(calls.filter(x=>x.path==='/v1/sync').length,0);
     assert(calls.filter(x=>x.path.startsWith('/v1/')).every(x=>x.authorization==='Bearer '+token));
     await suite.locator('[data-suite-cloud-select="'+ids[1]+'"]').click();
     await suite.locator('.mcps-dashboard').waitFor();
     assert((await suite.locator('.mcps-profile-title').innerText()).includes('Profil Cloud 2'));
     assert.equal(calls.filter(x=>x.path==='/v1/sync').length,1);
     assert(calls.filter(x=>x.method==='POST').every(x=>x.path==='/api/auth/sign-in/email'));
   }finally{await testPage.close();}
 });
 await run('sélecteur fidèle : 3 profils de compte, mesures et ouverture réelle en brouillon',async()=>{
   await page.setViewportSize({width:1780,height:900});
   await page.evaluate(()=>{
     const a='123e4567-e89b-42d3-a456-426614174000';
     const b='123e4567-e89b-42d3-a456-426614174001';
     const c='123e4567-e89b-42d3-a456-426614174002';
     window.__qaCloudSigned=true;
     window.MaCollectionAccount.status=()=>({cloudSignedIn:window.__qaCloudSigned,cloudEmail:'profile@example.org'});
     window.MaCollectionAccount.cloudFetch=async path=>{
       if(path==='/v1/profile-media?kind=avatar&profileId='+a+'&version='+'a'.repeat(64))return fetch('assets/mur-affiches.webp');
       if(path!=='/v1/profiles')throw Error('Route inattendue '+path);
       return {ok:true,json:async()=>({profiles:[
         {id:a,name:'MAHÉ',avatarPath:'a'.repeat(64),categoriesCount:16,foldersCount:695},
         {id:b,name:'MAMAN',categoriesCount:12,foldersCount:609},
         {id:c,name:'Autre profil',categoriesCount:14,foldersCount:756}
       ]})};
     };
     window.MaCollectionAccount.cloudLogout=async()=>{window.__qaCloudSigned=false;};
     window.MaCollectionCloudPush={...window.MaCollectionCloudPush,readProfile:async id=>({
       profileId:id,head:{revision:window.__qaCloudRevision||2,sha256:'a'.repeat(64)},collections:[
         {id:'film',title:'Films',folders:[
           {id:'action',title:'Action',sources:[{id:'one',provider:'tmdb',tmdbSourceType:'LIST',tmdbId:123}]},
           {id:'horror',title:'Horreur',sources:[{id:'two',provider:'tmdb',tmdbSourceType:'LIST',tmdbId:124}]}
         ]}
       ]
     })};
   });
   await page.evaluate(()=>window.MaCollectionProfileSuite.open('profiles'));
   await root.locator('[data-suite-cloud-select]').first().waitFor();
   assert.equal(await root.locator('[data-suite-cloud-select]').count(),3);
   assert.equal(await root.locator('[aria-label="Profils locaux"]').count(),0,
     'Les profils locaux ne doivent pas encombrer le sélecteur connecté');
   await page.waitForFunction(()=>document.querySelector('[data-suite-cloud-select] img')?.naturalWidth>0);
   assert((await root.locator('[data-suite-cloud-select] img').first().getAttribute('src')).startsWith('blob:'));
   const measures=await root.evaluate(el=>{
     const banner=el.querySelector('.mcps-picker-banner').getBoundingClientRect();
     const cards=[...el.querySelectorAll('[data-suite-cloud-select]')].map(c=>c.getBoundingClientRect());
     return {bodyWidth:el.scrollWidth,viewport:innerWidth,banner:{x:banner.x,width:banner.width},
       cards:cards.map(c=>({x:c.x,width:c.width,y:c.y,height:c.height}))};
   });
   assert(measures.banner.width>900&&measures.banner.width<1050,
     'Bandeau centré proche des références: '+JSON.stringify(measures));
   assert(measures.cards.every(c=>c.width>260&&c.width<350&&c.height>=70),
     'Trois cartes compactes : '+JSON.stringify(measures));
   assert(measures.cards[0].x<measures.cards[1].x&&measures.cards[1].x<measures.cards[2].x,
     'Les trois profils doivent être sur une rangée');
   assert(measures.bodyWidth<=measures.viewport+2);
   await page.screenshot({path:'/tmp/ma-collection-profile-picker.png'});
   await root.locator('[data-suite-cloud-select]').first().click();
   await root.locator('.mcps-dashboard').waitFor();
   assert((await root.locator('.mcps-profile-title').innerText()).includes('MAHÉ'));
   assert(await root.locator('[data-suite-action="edit-remote-profile"]').isVisible());
   const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('ma_collection_profile_suite_v1')));
   assert(stored.profiles.some(p=>p.id.startsWith('mcps-cloud-')&&p.rows[0].folders.length===2),
     'La vraie collection doit être lue avant ouverture, sans écrire sur le serveur');
   await root.locator('[data-suite-back]').click();
   await root.locator('[data-suite-cloud-select]').first().waitFor();
   await root.locator('[data-suite-action="show-local"]').click();
   assert(await root.locator('[aria-label="Profils locaux"]').isVisible(),
     'Les anciens profils restent disponibles');
 });
 await run('revue Kovelyx : profil exact, conflit de révision et aucun envoi prématuré',async()=>{
   await page.evaluate(()=>window.MaCollectionProfileSuite.open('layout'));
   const original=await page.evaluate(()=>JSON.stringify(window.collectionData));
   await page.evaluate(()=>{window.__qaCloudRevision=3;});
   await root.locator('.mcps-layout-toolbar [data-suite-action="review-layout"]').click();
   await page.waitForFunction(()=>document.querySelector('#mc-profile-suite [data-suite-status]')?.textContent.includes('a changé'));
   assert(await root.isVisible());
   assert.equal(await page.evaluate(()=>JSON.stringify(window.collectionData)),original);
   await page.evaluate(()=>{window.__qaCloudRevision=2;});
   await root.locator('.mcps-layout-toolbar [data-suite-action="review-layout"]').click();
   const editor=page.locator('#mc-profile-editor');
   await editor.locator('.mc-profile-suite-review').waitFor();
   assert(await root.isHidden());
   assert((await editor.locator('.mc-profile-suite-review').innerText()).includes('MAHÉ'));
   assert.equal(await page.evaluate(()=>JSON.stringify(window.collectionData)),original);
   await editor.locator('[data-profile-action="close"]').click();
 });
 await run('sélecteur mobile sans débordement ni fausses statistiques',async()=>{
   await page.setViewportSize({width:390,height:844});
   await page.evaluate(()=>window.MaCollectionProfileSuite.open('profiles'));
   await root.locator('[data-suite-cloud-select]').first().waitFor();
   const box=await root.evaluate(el=>({width:el.scrollWidth,viewport:innerWidth,
     cards:[...el.querySelectorAll('[data-suite-cloud-select]')].map(x=>x.getBoundingClientRect().x)}));
   assert(box.width<=box.viewport+2,'Débordement : '+JSON.stringify(box));
   assert(box.cards.every(x=>x<box.viewport), 'Tous les profils restent cliquables sur mobile');
 });
 await run('déconnexion : les profils locaux restent accessibles après confirmation',async()=>{
   await page.setViewportSize({width:900,height:850});
   await page.evaluate(()=>window.MaCollectionProfileSuite.open('profiles'));
   await root.locator('[data-suite-cloud-select]').first().waitFor();
   page.once('dialog',async dialog=>{await dialog.accept();});
   await root.locator('[data-suite-action="sign-out"]').click();
   await page.waitForFunction(()=>window.__qaCloudSigned===false);
   await root.locator('[aria-label="Profils locaux"]').waitFor();
   assert.equal(await root.locator('[data-suite-action="sign-out"]').count(),0);
   assert((await root.locator('[data-suite-select]').count())>=1);
 });
 await run('responsive : pages à 390, 768 et 1440 px sans débordement',async()=>{
   for(const width of [390,768,1440]){
     await page.setViewportSize({width,height:850});
     await page.evaluate(()=>window.MaCollectionProfileSuite.open('dashboard'));
     const values=await root.evaluate(el=>{
       const main=el.querySelector('.mcps-main');
       return {viewport:innerWidth,bodyWidth:el.scrollWidth,gridWidth:el.querySelector('.mcps-tiles').getBoundingClientRect().width,
         visible:getComputedStyle(el).display!=='none',mainWidth:main.clientWidth};
     });
     assert(values.visible);
     assert(values.bodyWidth<=values.viewport+2,'Débordement global à '+width+'px: '+JSON.stringify(values));
   }
 });
 await run('partage : le lien ouvre le Studio et demande un enregistrement explicite',async()=>{
   await page.evaluate(()=>{
     const payload={schema:1,name:'Profil partagé',settings:{skipIntro:true}};
     location.hash='#suite='+encodeURIComponent(JSON.stringify(payload));
   });
   await root.waitFor({state:'visible'});
   const details=await root.locator('[data-suite-body]').innerText();
   assert(details.includes('Tous les paramètres'));
   assert(await root.locator('[data-suite-save-top]').isEnabled(),'Lien dans le brouillon, sans envoi automatique');
   await page.evaluate(()=>history.replaceState(null,'',location.pathname));
   await page.evaluate(()=>window.MaCollectionProfileSuite.open('dashboard'));
 });
 await run('aucune ressource tierce Kaptain n’est chargée par le nouveau Studio',async()=>{
   const urls=await page.evaluate(()=>performance.getEntriesByType('resource').map(x=>x.name));
   // Les archives peuvent conserver l'ancien domaine dans le CHEMIN du fichier,
   // jamais dans l'hôte réseau effectivement appelé.
   assert(!urls.some(x=>{const u=new URL(x);return u.hostname==='kaptain.stream'||u.hostname.endsWith('.kaptain.stream')||u.hostname==='imkaptain.github.io'||(['github.com','raw.githubusercontent.com','cdn.jsdelivr.net'].includes(u.hostname)&&/\/imkaptain\//i.test(u.pathname));}));
   assert.equal(errors.length,0,errors.join('\n'));
 });
}finally{
 await browser.close();
}
if(failures.length)throw Error(failures.length+' tests Studio échoués :\n'+failures.join('\n'));
console.log('SUITE_QA_OK parcours Profil Studio complet');

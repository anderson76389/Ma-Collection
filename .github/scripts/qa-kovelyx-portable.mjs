/**
 * Exercice local Ma Collection + KOVELYX. Node 22+, Python 3, Playwright et
 * Chromium, dépendances du serveur portable installées. Aucun compte réel.
 * node .github/scripts/qa-kovelyx-portable.mjs ../Kovelyx 1800
 */
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createServer} from 'node:net';
import {chromium} from 'playwright';
import {spawn,execFileSync} from 'node:child_process';
import {writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {setTimeout as sleep} from 'node:timers/promises';
import {once} from 'node:events';
import assert from 'node:assert/strict';
const seconds=Number(process.argv[3]??30);
assert(Number.isInteger(seconds)&&seconds>=1&&seconds<=7200,'Durée de 1 à 7200 secondes');
const root=fileURLToPath(new URL('../../',import.meta.url));
const cwd=resolve(process.argv[2]||join(root,'../Kovelyx'),'services/kovelyx-cloudflare');
async function freePort(){
  const probe=createServer();
  probe.listen(0,'127.0.0.1');
  await once(probe,'listening');
  const port=probe.address().port;
  await new Promise(ok=>probe.close(ok));
  return port;
}
const [backendPort,sitePort]=await Promise.all([freePort(),freePort()]);
const base='http://127.0.0.1:'+backendPort,origin='http://127.0.0.1:'+sitePort;
const dir=mkdtempSync(join(tmpdir(),'mc-integration-'));
const db=join(dir,'local.sqlite'),secret=join(dir,'signing.txt');
let service,site,browser;
async function start(){
 service=spawn(process.execPath,['portable/server.mjs'],{cwd,env:{...process.env,KOVELYX_AUTH_SECRET_FILE:secret,KOVELYX_DB_FILE:db,KOVELYX_BIND_HOST:'127.0.0.1',KOVELYX_PUBLIC_URL:base,KOVELYX_PORT:String(backendPort),KOVELYX_OWNER_USER_ID:'',KOVELYX_REGISTRATION_OPEN:'true'}});
 for(let i=0;i<70;i++){
  if(service.exitCode!==null||site.exitCode!==null)throw Error('Démarrage local impossible');
  try{
    if((await fetch(base+'/ready')).ok && (await fetch(origin+'/',{method:'HEAD'})).ok)return;
  }catch{}
  await sleep(200);
 }
 throw Error('server not ready');
}
async function stop(){
 if(service?.exitCode===null){
  const done=once(service,'exit');service.kill('SIGTERM');await done;
 }
}
try {
 writeFileSync(secret,randomUUID()+randomUUID(),{mode:0o600});
 execFileSync('python3',['portable/prepare.py','--empty','--output',db],{cwd});
 site=spawn('python3',['-m','http.server',String(sitePort),'--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
 await start();
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
 const errors=[];
 const pass='Test-'+randomUUID();
 async function openClient(width,register){
  const page=await browser.newPage({viewport:{width,height:840}});
  page.on('pageerror',e=>errors.push(e.name));
  // Same origin in the browser. Serve assets from the local checkout only.
  // Prevent requests to third parties, including remote poster services.
  await page.route('**/*',async r=>{
   const u=new URL(r.request().url());
   if(u.origin!==base)return r.abort();
   if(/^\/(api|v1)\//.test(u.pathname)||u.pathname==='/ready')return r.continue();
   return r.fulfill({response:await r.fetch({url:origin+u.pathname+u.search})});
  });
  await page.goto(base+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.MaCollectionCloudPush?.writeProfile&&window.MaCollectionProfileHistory?.open);
  await page.evaluate(async({base,pass,register})=>{
   window.MaCollectionBackendConfig.save(base);
   const api=window.MaCollectionAccount;
   const email='person@example.test';
   if(register)await api.cloudSignup(email,pass);
   await api.cloudLogin(email,pass);
  },{base,pass,register});
  return page;
 }
 const page=await openClient(1280,true);
 const profile=await page.evaluate(async()=>{
  const api=window.MaCollectionAccount;
  const {profile}=await (await api.cloudFetch('/v1/profiles',{method:'POST',body:{displayName:'Test local'}})).json();
  return profile.id;
 });
 console.log('Profil temporaire créé.');
 const results=await page.evaluate(async profileId=>{
   const cloud=window.MaCollectionCloudPush;
   const source=[{id:'cinema',title:'Cinéma 🎬',folders:Array.from({length:110},(_,i)=>({id:'f'+i,title:'Série '+i,sources:[{provider:'tmdb',tmdbId:451,mediaType:'MOVIE',tmdbSourceType:'LIST'}]}))}];
   const before=await cloud.readProfile(profileId);
   const written=await cloud.writeProfile(profileId,source,before.head);
   let conflict=false;
   try{await cloud.writeProfile(profileId,[],before.head)}catch(e){conflict=e.message.includes('changé')}
   return {count:written.collections[0].folders.length,parts:written.head.parts,conflict,layout:written.layoutStatus};
 },profile);
 assert.equal(results.count,110);
 assert.ok(results.parts>1&&results.conflict);
 assert.match(results.layout,/enregistrés et relus/);
 // Deux contextes isolés partent de la même révision. Le second finit ses
 // blocs, puis le premier publie avant que le serveur reçoive le manifeste du second.
 const other=await openClient(390,false);
 const read=client=>client.evaluate(id=>window.MaCollectionCloudPush.readProfile(id),profile);
 const publish=(client,snapshot)=>client.evaluate(({profileId,collections,head})=>
   window.MaCollectionCloudPush.writeProfile(profileId,collections,head),snapshot);
 const [first,second]=await Promise.all([read(page),read(other)]);
 assert.deepEqual(first,second);
 first.collections[0].title='Cinéma ordinateur';
 second.collections[0].title='Cinéma mobile';
 second.collections[0].folders[0].title='Série mobile';
 let winner,publicationError;
 const manifest=base+'/v1/catalogue-manifest';
 await other.route(manifest,async route=>{
   try{
     winner=await publish(page,first);
   }catch(error){
     publicationError=error;
     return route.abort();
   }
   await route.continue();
 },{times:1});
 const statuses=[];
 const onManifest=response=>{
   if(response.url()===manifest&&response.request().method()==='POST')statuses.push(response.status());
 };
 other.on('response',onManifest);
 const outcome=await publish(other,second).then(()=>null,error=>error.message);
 other.off('response',onManifest);
 if(publicationError)throw publicationError;
 assert.deepEqual(statuses,[409]);
 assert.match(outcome,/conflit de révision/i);
 assert.deepEqual(winner.collections,first.collections);
 assert.equal(winner.head.revision,first.head.revision+1);
 assert.match(winner.layoutStatus,/enregistrés et relus/);
 const confirmed=await read(other);
 assert.deepEqual(confirmed.collections,winner.collections);
 assert.deepEqual(confirmed.head,winner.head);
 await page.evaluate(async profileId=>{
   const api=window.MaCollectionAccount;
   for(let p=0;p<10;p++){
      const items=Array.from({length:25},(_,i)=>({category:'watch_progress',itemKey:'movie:'+(25*p+i),revision:0,deleted:false,payload:{title:'Épisode '+(25*p+i),lastPositionMs:500,durationMs:1000}}));
      await api.cloudFetch('/v1/sync-batch',{method:'POST',body:{profileId,items}});
   }
   await api.cloudFetch('/v1/sync',{method:'POST',body:{category:'watch_progress',profileId,itemKey:'movie:99',revision:1,deleted:true,payload:{}}});
 },profile);
 await stop();
 const failed=await page.evaluate(async id=>{try{await window.MaCollectionCloudPush.readProfile(id);return false}catch{return true}},profile);
 assert.ok(failed);
 await start();
 const recovered=await Promise.all([read(page),read(other)]);
 for(const snapshot of recovered)assert.deepEqual(snapshot,confirmed);
 assert.equal(confirmed.collections[0].folders.length,110);
 // Après relecture, le mobile réapplique uniquement sa modification de dossier.
 // Le titre publié sur ordinateur et tous les autres dossiers doivent rester intacts.
 const edited=structuredClone(recovered[1]);
 edited.collections[0].folders[0].title=second.collections[0].folders[0].title;
 const retry=await publish(other,edited);
 assert.equal(retry.head.revision,confirmed.head.revision+1);
 assert.match(retry.layoutStatus,/enregistrés et relus/);
 const expected={profileId:profile,head:retry.head,collections:edited.collections};
 for(const snapshot of await Promise.all([read(page),read(other)]))assert.deepEqual(snapshot,expected);
 await other.evaluate(()=>window.MaCollectionAccount.cloudLogout());
 await other.close();
 console.log('Deux sessions indépendantes, conflit HTTP 409, reprise après redémarrage et modifications conservées.');
 const begin=performance.now();
 const samples=[];
 do{
   const width=samples.length%2===0?390:1440;
   await page.setViewportSize({width,height:840});
   const start=performance.now();
   await page.evaluate(()=>window.MaCollectionProfileHistory.open());
   await page.locator('[data-history=profile]').selectOption(profile);
   await page.locator('[data-history=view]:enabled').waitFor();
   await page.locator('[data-history=view]').selectOption('progress');
   assert.match(await page.locator('[data-history=status]').innerText(),/249 titres/);
   await page.locator('[data-history=more]').click();
   assert.equal(await page.locator('[data-history=rows] li').count(),100);
   await page.locator('[data-history=search]').fill('episode 99');
   assert.equal(await page.locator('[data-history=rows] li').count(),0);
   await page.locator('[data-history=search]').fill('episode 240');
   assert.equal(await page.locator('[data-history=rows] li').count(),1);
   if(!samples.length){
     const search=page.locator('[data-history=search]');
     await search.fill('épisode 24');
     const matches=await page.locator('[data-history=rows] li').count();
     assert.ok(matches>1);
     await search.fill('episode 240');
     assert.equal(await page.locator('[data-history=rows] li').count(),1);
     await search.fill('episode 24');
     assert.equal(await page.locator('[data-history=rows] li').count(),matches);
     await search.fill('');
     assert.equal(await page.locator('[data-history=rows] li').count(),50);
   }
   const elapsed=Math.round(performance.now()-start);
   assert.deepEqual(errors,[]);
   samples.push(elapsed);
   if(samples.length%25===0)console.log('Cycles',samples.length,'durée (s)',Math.round((performance.now()-begin)/1000));
   const remaining=seconds*1000-(performance.now()-begin);
   if(remaining<=0)break;
   await sleep(Math.min(remaining,Math.max(0,5000-elapsed)));
   if(performance.now()-begin>=seconds*1000)break;
   await page.locator('[data-history=close]').click();
   await page.waitForFunction(()=>!document.querySelector('[data-history=rows] li'));
 }while(true);
 const [download]=await Promise.all([
   page.waitForEvent('download'),page.locator('[data-history=export]').click()
 ]);
 const historyPath=await download.path();
 const [portable]=await Promise.all([
   page.waitForEvent('download'),page.locator('[data-history=portable]').click()
 ]);
 const copy=join(dir,'historique.html');
 await portable.saveAs(copy);
 await page.evaluate(()=>window.MaCollectionAccount.cloudLogout());
 assert.equal(await page.locator('[data-history=rows] li').count(),0);
 assert.ok(await page.locator('[data-history=export]').isDisabled());
 assert.ok(await page.locator('[data-history=portable]').isDisabled());
 await page.context().setOffline(true);
 await page.locator('[data-history=file]').setInputFiles(historyPath);
 await page.locator('[data-history=view]:enabled').waitFor();
 await page.locator('[data-history=view]').selectOption('progress');
 assert.match(await page.locator('[data-history=status]').innerText(),/249 titres/);
 assert.equal(await page.locator('[data-history=profile]').isDisabled(),true);
 await page.locator('[data-history=search]').fill('episode 240');
 assert.equal(await page.locator('[data-history=rows] li').count(),1);
 await page.evaluate(()=>window.dispatchEvent(new Event('mc-cloud-session-changed')));
 assert.equal(await page.locator('[data-history=rows] li').count(),0);
 assert.ok(await page.locator('[data-history=export]').isDisabled());
 assert.ok(await page.locator('[data-history=portable]').isDisabled());
 // Import the same HTML as data while offline, after the session changed.
 await page.locator('[data-history=file]').setInputFiles(copy);
 await page.locator('[data-history=view]:enabled').waitFor();
 await page.locator('[data-history=view]').selectOption('progress');
 assert.match(await page.locator('[data-history=status]').innerText(),/249 titres/);
 assert.equal(await page.locator('[data-history=profile]').isDisabled(),true);
 await page.locator('[data-history=search]').fill('episode 240');
 assert.equal(await page.locator('[data-history=rows] li').count(),1);
 await page.evaluate(()=>window.dispatchEvent(new Event('mc-cloud-session-changed')));
 assert.equal(await page.locator('[data-history=rows] li').count(),0);
 const offline=await browser.newPage({offline:true,viewport:{width:360,height:720}});
 offline.on('pageerror',e=>errors.push(e.name));
 const requests=[];
 offline.on('request',r=>requests.push(r.url()));
 await offline.goto(pathToFileURL(copy).href);
 assert.match(await offline.locator('[data-history=status]').innerText(),/249 titres/);
 assert.equal(await offline.locator('li').count(),50);
 await offline.locator('[data-history=more]').click();
 assert.equal(await offline.locator('li').count(),100);
 await offline.locator('input').fill('episode 240');
 assert.equal(await offline.locator('li').count(),1);
 await offline.locator('select').selectOption('watched');
 await offline.locator('select').selectOption('progress');
 assert.equal(await offline.locator('li').count(),1);
 assert.deepEqual(requests,[pathToFileURL(copy).href]);
 assert.equal(await offline.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await offline.close();
 console.log('Historique JSON et copie HTML autonome vérifiés hors connexion après déconnexion.');

 assert.deepEqual(errors,[]);
 samples.sort((a,b)=>a-b);
 console.log('KOVELYX_PORTABLE_OK',JSON.stringify({dossiers:results.count,blocs:results.parts,
   historique:249,cycles:samples.length,secondes:Math.round((performance.now()-begin)/1000),
   cycleMedianMs:samples[Math.floor(samples.length/2)],cycleP95Ms:samples[Math.ceil(samples.length*.95)-1]}));
}finally{
 await browser?.close();
 if(site)site.kill('SIGTERM');
 await stop();
 rmSync(dir,{recursive:true,force:true});
}

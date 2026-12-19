/* Test end-to-end : sauvegarde de tous les profils puis restauration sur un autre navigateur. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const base='http://127.0.0.1:8877/';
async function ready(page) {
  await page.goto(base,{waitUntil:'domcontentloaded',timeout:45000});
  await page.waitForFunction(()=>window.MaCollectionStudio?.open&&window.collectionData?.length>=16,
    null,{timeout:60000});
  await page.evaluate(()=>window.MaCollectionStudio.open());
  await page.locator('[data-action=studio-menu]').click();
  await page.locator('[data-tab=profils]').click();
}
try{
  const first=await browser.newContext({acceptDownloads:true});
  const p=await first.newPage();
  await ready(p);
  await p.locator('[data-profile-name]').fill('Salon de secours');
  await p.locator('[data-profile-name]').press('Tab');
  await p.locator('[data-action=save]').click();
  await p.locator('[data-action=backup-now]').click();
  await p.waitForFunction(()=>document.querySelectorAll('.mc-studio-backup-item').length===1);
  const created=await p.evaluate(()=>{
    const c=window.collectionData[0];
    return window.MaCollectionCustomFolders.createRecord({
      title:'Dossier personnel restaurable',categoryId:c.id,type:'COLLECTION',
      tmdbId:451,mediaType:'MOVIE',region:'FR',
      coverImageUrl:'',heroBackdropUrl:'',tileShape:'POSTER'
    });
  });
  assert.equal(created.ok,true,'Création du dossier personnel impossible');
  await p.evaluate(()=>localStorage.setItem('test-secret-not-for-export','NEVER_IN_BACKUP_1234'));
  const [file]=await Promise.all([p.waitForEvent('download'),
    p.locator('[data-action=export-all]').click()]);
  assert(file.suggestedFilename().startsWith('ma-collection-sauvegarde-complete-'));
  const binary=await readFile(await file.path());
  const stored=JSON.parse(binary.toString('utf8'));
  assert.equal(stored.schema,1);
  assert.equal(stored.profiles.length,1);
  assert.equal(stored.backups.length,1);
  assert.equal(stored.customFolders.length,1);
  assert(!binary.toString('utf8').includes('NEVER_IN_BACKUP_1234'));
  await first.close();

  // Force a quota failure after the profile write, before the folder write.
  // Both the pending IDB transaction and localStorage must be rolled back.
  const interrupted=await browser.newContext();
  const failing=await interrupted.newPage();
  await ready(failing);
  const keys=['ma_collection_studio_profiles_v1','ma_collection_custom_folders_v1','ma_collection_affiches_fr_pack_v1'];
  const original=await failing.evaluate(keys=>{
    const write=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){
      if(key===keys[1])throw new DOMException('Quota de test','QuotaExceededError');
      return write.call(this,key,value);
    };
    return keys.map(k=>localStorage.getItem(k));
  },keys);
  failing.once('dialog',dialog=>dialog.accept());
  await failing.locator('[data-recovery-file]').setInputFiles({
    name:'interruption.json',mimeType:'application/json',buffer:binary
  });
  await failing.getByText(/Import annulé/).first().waitFor();
  assert.deepEqual(await failing.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),keys),original);
  assert.equal(await failing.evaluate(async()=>{
    const {createStudioBackupStore}=await import('./studio-backups.mjs?v=2');
    return (await createStudioBackupStore().list()).length;
  }),0);
  await interrupted.close();

  const restored=await browser.newContext({acceptDownloads:true});
  const p2=await restored.newPage();
  await ready(p2);
  assert.equal(await p2.locator('.mc-studio-profile-card').count(),0);
  p2.once('dialog',dialog=>dialog.accept());
  await p2.locator('[data-recovery-file]').setInputFiles({
    name:'ma-collection-sauvegarde-complete.json',mimeType:'application/json',buffer:binary
  });
  await p2.waitForFunction(()=>document.querySelectorAll('.mc-studio-profile-card').length===1);
  assert.equal(await p2.locator('.mc-studio-backup-item').count(),1);
  const personal=await p2.evaluate(()=>({
    saved:window.MaCollectionCustomFolders.readRecords().length,
    live:window.collectionData.some(c=>(c.folders||[]).some(
      f=>f.title==='Dossier personnel restaurable'))
  }));
  assert.equal(personal.saved,1);
  assert.equal(personal.live,true);
  assert.equal(await p2.locator('[data-profile-name]').inputValue(),'Salon de secours');
  const [reexport]=await Promise.all([
    p2.waitForEvent('download'),p2.locator('[data-action=export-all]').click()
  ]);
  const verify=JSON.parse((await readFile(await reexport.path())).toString('utf8'));
  assert.equal(verify.profiles.length,1);
  assert.equal(verify.backups.length,1);
  assert.equal(verify.customFolders.length,1);
  p2.once('dialog',dialog=>dialog.accept());
  await p2.locator('[data-recovery-file]').setInputFiles({
    name:'seconde-lecture.json',mimeType:'application/json',buffer:binary
  });
  await p2.getByText(/Archive locale restaurée.*0 profils/).first().waitFor();
  assert.equal(await p2.locator('.mc-studio-profile-card').count(),1);
  assert.equal(await p2.locator('.mc-studio-backup-item').count(),1);
  await restored.close();
  console.log('STUDIO_REPRISE_COMPLETE_OK profils=1 historique=1 dossiersPersonnels=1 secretsExclus=true');
}finally{await browser.close();}

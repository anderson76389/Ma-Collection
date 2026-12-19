import {searchSettings} from './studio-settings-search.mjs';
import {createSearchRender,captureView,animateScreen,renderView} from './site-ui-motion.mjs?v=3';
import {ART_STYLES,makeFolderArt} from './studio-art-generator.mjs';
import {renderStudioCanvas} from './studio-cinema-canvas.mjs?v=3';
import {STUDIO_WORKSPACE_TITLES,studioNavigationHtml} from './studio-workspace-nav.mjs?v=2';
import {studioIcon} from './studio-icons.mjs?v=2';
import {addonInventoryFromDraft,buildAddonManifestFile} from './studio-addon-manifests.mjs';
import {MAX_BACKUP_BYTES,collectionBackupToDraft} from './studio-collection-import.mjs';
import {
  STUDIO_LIMIT, STUDIO_FIELDS, STUDIO_SHAPES, assetUrl, cleanLabel,
  folderId, sourceKey, captureDraft, validateDraft, applyDraft,
  originalsFor, decorateExport, previewLayout, searchDraft,
  captureStudioUndo, restoreStudioUndo, compareStudioDrafts, uid
} from './studio-avance-core.mjs?v=3';
import {createStudioBackupStore,makeStudioBackup} from './studio-backups.mjs?v=2';
import {studioFolderKey,studioTidy,studioApplyBatch} from './studio-workshop-core.mjs';
import {ARTWORK_KINDS,listStudioArtworks,searchStudioArtworks,useStudioArtwork} from './studio-art-library.mjs?v=2';
import {archivedChoices,archivedUrl,isArchivedSelection,isMotionVideo,VAULT_STYLES,vaultStyle,vaultShape,filterVault,vaultMotion,vaultGroupLabel,readArtFavorites,writeArtFavorites,vaultArtLanguage} from './studio-archived-art.mjs?v=11';
import {artInventory,loadArtIndex,artIndexState,artPreviewUrl,rememberArt,folderArtChoices,matchingStyle,prepareArtPack,applyArtPack} from './studio-art-provider.mjs?v=10';
import {enrichMaArtLogos,searchMaArtLogos,applyMaArtLogo,mergeMaArtLogoInventory} from './studio-ma-art-logos.mjs?v=5';
import {frenchPackTemplate,validateFrenchPack,planFrenchPack,applyFrenchPack} from './studio-fr-art.mjs';
import {buildRecoveryPackage,validateRecoveryPackage,planRecoveryMerge,sameRecoveryProfile} from './studio-recovery-core.mjs?v=2';

/* Atelier indépendant : thème existant conservé, aucune connexion à Kaptain. */
(() => {
  'use strict';
  const STORE='ma_collection_studio_profiles_v1';
  const FR_STORE='ma_collection_affiches_fr_pack_v1';
  const backupStore=createStudioBackupStore();
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const data=()=>Array.isArray(window.collectionData)?window.collectionData:[];
  const selections=()=>window.selectedMap||{};
  let profiles=[],draft=null,applied=null,originals=null,root=null;
  let collectionImportPlan=null,collectionImportError='';
  let generatedStyle='cinema';
  let tab='organisation',selectedSection='',selectedFolder='',query='',message='';
  let dragging=null;
  let cinemaMode=false,cinemaActiveOnly=false,cinemaExpanded=new Set();
  let navigationOpen=false, previousTab='',baseDraftSignature='';
  let previewDevice='tv',globalQuery='',globalActiveOnly=false,globalNoCover=false,undoLast=null;
  let backups=[],backupError='',applying=false;
  let workshopSearch='',workshopSection='all',workshopSelected=new Set(),workshopMode='active-first';
  let workshopSortSections=true,workshopSortFolders=true,workshopUndo=null;
  let libraryQuery='',libraryFilter='all',libraryKind='cover',libraryPage=0,libraryUndo=null;
  let archiveKind='cover',archiveAll=false,archiveStyle='all',archiveShape='all',archiveQuery='',archiveMotion=true,archiveIndexState='idle';
  let archiveGroup='all',archiveFavoritesOnly=false,archiveLanguage='all';
  const scheduleSearch=createSearchRender();
  let archiveFavorites=new Set();try{archiveFavorites=readArtFavorites(window.localStorage);}catch{}
  const archiveResolved=new Map(),archiveFailed=new Set();
  const archiveInventory=artInventory;
  let artApplying=false;
  async function loadPublishedStudioArt(refresh=false){
    archiveIndexState='loading';
    const result=await loadArtIndex({refresh});
    archiveIndexState=result.state;
    archiveFailed.clear();
    if(root&&!root.hidden&&['affiches','bibliotheque','logos-ma-art'].includes(tab)){
      draw();
    }
    return result;
  }
  async function applySelectedArt(f,entry){
    if(artApplying)return false;
    const targetDraft=draft;
    artApplying=true;message='Vérification de l’affiche et de son animation…';draw();
    try{
      const pack=await prepareArtPack(entry,archiveInventory(),{motion:archiveMotion});
      if(draft!==targetDraft||root?.hidden)return false;
      if(!pack)throw Error('Illustration indisponible sur Ma-Art.');
      applyArtPack(f,pack);
      message=pack.focusGifEnabled?'Affiche et animation ajoutées au brouillon.':'Affiche ajoutée au brouillon. Aucune animation correspondante n’a pu être chargée.';
      artLookIndex=0;return true;
    }catch(e){message=e.message;return false;}
    finally{artApplying=false;if(draft===targetDraft&&!root?.hidden)draw();}
  }
  let logoQuery='',logoGroup='all',logoUndo=null,logoPage=0;
  const logoRows=()=>enrichMaArtLogos(mergeMaArtLogoInventory(window.MA_ART_LOGOS||[],archiveInventory()),data());
  const logoResults=()=>searchMaArtLogos(logoRows(),logoQuery,{group:logoGroup,limit:72,offset:logoPage*72});
  const addonManifestUrls=Object.create(null); // En mémoire seulement : aucune clé/URL privée en localStorage.
  let frPack=null,frStyle='',frSection='all',frActiveOnly=true,frUndo=null,frError='';
  let artLookIndex=0, artSearch='', artMoreOnly=false, artNeedsAttention=false, showBatch=false;
  const findCategory=id=>data().find(c=>String(c.id)===String(id));
  const findFolder=(cid,fid)=>findCategory(cid)?.folders?.find(f=>folderId(f)===String(fid));
  const section=()=>draft?.sections.find(c=>c.id===selectedSection);
  const folder=()=>section()?.folders.find(f=>f.id===selectedFolder);
  const html=()=>root?.querySelector('.mc-studio-content');
  const button=(label,action,extra='')=>'<button type="button" data-action="'+action+'" '+extra+'>'+esc(label)+'</button>';
  const badge=n=>'<span class="mc-studio-muted">'+esc(n)+'</span>';
  function load(){
    try{
      const stored=JSON.parse(localStorage.getItem(STORE)||'[]');
      const arr=Array.isArray(stored)?stored:[];
      profiles=arr.slice(0,STUDIO_LIMIT).map(x=>{try{return validateDraft(x,data())}catch{return null}}).filter(Boolean);
    }catch{profiles=[];}
  }
  function persist(){
    try{localStorage.setItem(STORE,JSON.stringify(profiles));return true;}
    catch{return false;}
  }
  function copy(value){return JSON.parse(JSON.stringify(value));}
  function getBase(){return captureDraft(data(),selections(),'Ma configuration actuelle');}
  function getAppliedSnapshot(){
    // La carte des sources reflète l'état actuel, même modifié par l'éditeur rapide.
    const current=getBase();
    if(applied?.sections){
      const sections=new Map(applied.sections.map(s=>[s.id,s]));
      for(const sec of current.sections){
        const prior=sections.get(sec.id);
        if(!prior)continue;
        sec.label=prior.label;
        const folders=new Map(prior.folders.map(f=>[f.id,f]));
        for(const f of sec.folders){
          const old=folders.get(f.id);
          if(old){f.label=old.label;f.looks=copy(old.looks||[]);}
        }
      }
      current.name=applied.name;
      current.avatarUrl=applied.avatarUrl;
      current.syncQuickEditor=applied.syncQuickEditor;
    }
    return current;
  }
  async function refreshBackups(){
    try{backups=await backupStore.list();backupError='';}
    catch(error){backups=[];backupError=error.message||'Sauvegardes indisponibles.';}
    if(root&&!root.hidden&&tab==='profils')draw();
  }
  async function saveManualBackup(){
    try{
      const entry=makeStudioBackup(draft,data(),'manual');
      await backupStore.save(entry);
      await refreshBackups();
      message='Sauvegarde conservée dans ce navigateur. Tu peux la restaurer ou exporter en JSON.';
    }catch(error){message='Sauvegarde impossible : '+error.message;}
    draw();
  }
  function getBackup(id){return backups.find(b=>b.id===id);}
  function loadBackup(id){
    const entry=getBackup(id);if(!entry)return;
    if(!window.confirm('Charger cette sauvegarde dans le brouillon ? Les modifications non enregistrées du brouillon seront remplacées. Rien ne sera appliqué sans ta confirmation.'))return;
    try{
      draft=validateDraft(entry.profile,data());
      draft.id=uid();draft.updatedAt=new Date().toISOString();
      pickSection();tab='organisation';
      message='Sauvegarde chargée dans le brouillon. Vérifie-la, puis clique sur « Appliquer » si elle te convient.';
      draw();
    }catch(error){message='Restauration impossible : '+error.message;draw();}
  }
  async function deleteBackup(id){
    const entry=getBackup(id);if(!entry)return;
    if(!window.confirm('Supprimer cette sauvegarde locale ? Le profil et la collection actuels ne seront pas modifiés.'))return;
    try{
      await backupStore.remove(id);
      await refreshBackups();message='Sauvegarde supprimée. Le Studio reste inchangé.';
    }catch(error){message='Suppression impossible : '+error.message;}
    draw();
  }
  function exportBackup(id){
    const entry=getBackup(id);if(!entry)return;
    try{
      const safe=validateDraft(entry.profile,data());
      download('ma-collection-sauvegarde-'+entry.createdAt.slice(0,10)+'.json',JSON.stringify(safe,null,2));
      message='Sauvegarde exportée en JSON, sans clés privées ni identifiants.';
    }catch(error){message='Export impossible : '+error.message;}
    draw();
  }
  function pickSection(id){
    selectedSection=id||draft?.sections[0]?.id||'';
    selectedFolder=section()?.folders[0]?.id||'';
  }
  function saveCurrent(){
    try{
      const safe=validateDraft(draft,data());
      const old=profiles.findIndex(x=>x.id===safe.id);
      if(old<0 && profiles.length>=STUDIO_LIMIT)throw Error('Maximum : '+STUDIO_LIMIT+' profils sauvegardés.');
      if(old<0)profiles.push(safe);else profiles[old]=safe;
      if(!persist())throw Error('Stockage local plein ou désactivé. Exporte une copie JSON.');
      draft=copy(safe);message='Profil sauvegardé localement.';return true;
    }catch(e){message=e.message;return false;}
  }
  function create(){
    draft=getBase();draft.name='Nouveau profil';
    draft.id=uid();message='Nouveau profil basé sur ta sélection actuelle.';
    pickSection();tab='organisation';draw();
  }
  function duplicate(){
    if(!draft)return;
    draft=copy(draft);draft.id=uid();draft.name=(draft.name+' (copie)').slice(0,60);
    message='Copie créée. Enregistre-la pour la conserver.';draw();
  }
  function remove(){
    if(!draft||!profiles.some(x=>x.id===draft.id))return;
    if(!window.confirm('Supprimer ce profil sauvegardé ? Les collections du site ne seront pas effacées.'))return;
    profiles=profiles.filter(x=>x.id!==draft.id);
    if(!persist()){message='Impossible de supprimer : stockage inaccessible.';return draw();}
    draft=getBase();pickSection();message='Profil supprimé. Ta collection actuelle reste inchangée.';draw();
  }
  function reset(){
    if(!window.confirm('Réinitialiser uniquement ce brouillon ? Aucun catalogue du site ne sera effacé.'))return;
    const name=draft.name,id=draft.id;
    draft=getBase();draft.name=name;draft.id=id;
    pickSection();message='Brouillon réinitialisé à la collection actuelle.';draw();
  }
  function move(items,id,delta){
    const i=items.findIndex(x=>x.id===id),j=i+delta;
    if(i<0||j<0||j>=items.length)return;
    [items[i],items[j]]=[items[j],items[i]];
    message='Ordre mis à jour. Applique le profil pour voir le résultat.';draw();
  }
  function setCategoryEnabled(section,enabled){
    section.enabled=enabled;
    if(enabled){
      for(const f of section.folders){
        if(!f.enabled)continue;
        if(!f.selectedKeys.length){
          f.selectedKeys=(findFolder(section.id,f.id)?.sources||[]).map(sourceKey);
        }
      }
    }
    draw();
  }
  function download(name,raw){
    const blob=new Blob([raw],{type:'application/json;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download=name;
    document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
  }
  function exportProfile(){
    try{
      const safe=validateDraft(draft,data());
      const slug=(safe.name||'profil').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').slice(0,50);
      download('ma-collection-profil-'+slug+'.json',JSON.stringify(safe,null,2));
      message='Fichier de préréglage téléchargé (sans clé API ni mot de passe).';draw();
    }catch(e){message=e.message;draw();}
  }
  async function exportAllRecovery(){
    try{
      const history=await backupStore.list();
      const custom=window.MaCollectionCustomFolders;
      if(!custom?.readRecords||!custom?.validateRecord)
        throw Error('Module de dossiers personnels indisponible : impossible d’assurer une copie complète.');
      const saved=buildRecoveryPackage({
        draft,profiles,backups:history,customFolders:custom.readRecords(),
        theme:localStorage.getItem('ma_collection_theme')||'dark',frPack
      },data(),new Date(),custom.validateRecord);
      download('ma-collection-sauvegarde-complete-'+saved.createdAt.slice(0,10)+'.json',
        JSON.stringify(saved,null,2));
      message='Archive locale complète exportée : '+saved.profiles.length+' profils, '+
        saved.backups.length+' sauvegardes et '+saved.customFolders.length+
        ' dossiers personnels, sans clés API ni sessions.';
    }catch(error){message='Archive locale impossible : '+error.message;}
    draw();
  }
  let restoring=false;
  async function importAllRecovery(file){
    if(!file||restoring)return;
    restoring=true;
    try{
      if(file.size>24*1024*1024)throw Error('Archive trop volumineuse (24 Mo maximum).');
      const parsed=JSON.parse(await file.text());
      const CUSTOM_KEY='ma_collection_custom_folders_v1';
      const keys=[STORE,CUSTOM_KEY,FR_STORE];
      const previous=keys.map(key=>localStorage.getItem(key));
      const custom=window.MaCollectionCustomFolders;
      if(!custom?.readRecords||!custom?.validateRecord||!custom?.createFolder||!custom?.insertSavedFolders)
        throw Error('Module de dossiers personnels indisponible. Recharge la page.');
      // Préparer un catalogue de validation sans modifier le catalogue vivant.
      // Évite de perdre des dossiers personnels absents sur le nouvel appareil.
      const staged=data().map(c=>({...c,folders:[...(c.folders||[])]}));
      const pending=Array.isArray(parsed.customFolders)?parsed.customFolders:[];
      if(pending.length>100)throw Error('Trop de dossiers personnels');
      for(const raw of pending){
        const row=custom.validateRecord(raw);
        if(!row)throw Error('Dossier personnel incompatible');
        const cat=staged.find(c=>c.id===row.categoryId);
        if(!cat)throw Error('Catégorie personnelle absente : '+row.categoryId);
        if(!cat.folders.some(f=>f.id===row.id))cat.folders.push(custom.createFolder(row));
      }
      const safe=validateRecoveryPackage(parsed,staged,custom.validateRecord);
      const stored=JSON.parse(previous[0]||'[]');
      if(!Array.isArray(stored)||stored.length!==profiles.length||
          stored.some((row,i)=>!sameRecoveryProfile(validateDraft(row,staged),profiles[i])))
        throw Error('Les profils enregistrés ont changé. Recharge le Studio avant de réessayer.');
      const plan=planRecoveryMerge(profiles,safe.profiles);
      const existingCustom=custom.readRecords();
      const idMap=new Map(existingCustom.map(row=>[row.id,row]));
      const newCustom=[];
      for(const row of safe.customFolders){
        if(idMap.has(row.id)){
          if(JSON.stringify(idMap.get(row.id))!==JSON.stringify(row))
            throw Error('Collision de dossier personnalisé : aucun dossier ne sera écrasé.');
          continue;
        }
        idMap.set(row.id,row);newCustom.push(row);
      }
      if(idMap.size>100)throw Error('Limite de 100 dossiers personnels dépassée : aucune donnée modifiée.');
      const oldBackups=await backupStore.list();
      const known=new Map(oldBackups.map(x=>[x.id,x]));
      const nextBackups=safe.backups.filter(entry=>{
        const prior=known.get(entry.id);
        if(!prior)return true;
        if(prior.createdAt!==entry.createdAt||prior.kind!==entry.kind||
            !sameRecoveryProfile(validateDraft(prior.profile,staged),entry.profile))
          throw Error('Deux sauvegardes différentes portent le même identifiant. Aucune modification.');
        return false;
      });
      if(oldBackups.length+nextBackups.length>8)
        throw Error('Historique plein : exporte ou supprime des sauvegardes existantes avant import. Rien ne change.');
      if(!window.confirm('Importer '+plan.added+' profil(s), '+nextBackups.length+
          ' sauvegarde(s), '+newCustom.length+' dossier(s) personnel(s) et charger le brouillon ?'+
          ' Les éléments existants ne seront pas écrasés.'))return;
      const next=[plan.added?JSON.stringify([...stored,...plan.profiles.slice(stored.length)]):previous[0],
        newCustom.length?JSON.stringify([...existingCustom,...newCustom]):previous[1],
        safe.frPack?JSON.stringify(safe.frPack):previous[2]];
      const written=[];
      try{
        await backupStore.restore(nextBackups,()=>{
          if(keys.some((key,i)=>localStorage.getItem(key)!==previous[i]))
            throw Error('Les profils ont changé pendant la restauration. Recharge le Studio.');
          for(const [i,key] of keys.entries()){
            if(next[i]===previous[i])continue;
            localStorage.setItem(key,next[i]);
            written.push(i);
          }
        });
      }catch(error){
        // localStorage cannot join the IndexedDB transaction. Undo only our
        // own writes, leaving any subsequent edits in another tab intact.
        let restored=true;
        for(const i of written.reverse()){
          try{
            if(localStorage.getItem(keys[i])!==next[i]){restored=false;continue;}
            if(previous[i]===null)localStorage.removeItem(keys[i]);
            else localStorage.setItem(keys[i],previous[i]);
          }catch{restored=false;}
        }
        if(!restored)throw Error('Retour incomplet. Vérifie les profils locaux avant de réessayer.');
        throw Error('Import annulé. '+error.message);
      }
      profiles=plan.profiles;
      if(safe.frPack){frPack=safe.frPack;frStyle=frPack.styles[0]?.id||'';}
      custom.insertSavedFolders();
      draft=safe.draft;pickSection();tab='profils';
      if(typeof window.applyTheme==='function')window.applyTheme(safe.theme);
      await refreshBackups();
      message='Archive locale restaurée : '+plan.added+' profils, '+nextBackups.length+
        ' sauvegardes et '+newCustom.length+' dossiers personnels. Aucun changement appliqué aux catalogues.';
    }catch(error){message='Restauration refusée : '+error.message;}
    finally{restoring=false;}
    draw();
  }
  async function inspectBackup(file){
    if(!file)return;
    collectionImportPlan=null;collectionImportError='';
    try{
      if(file.size>MAX_BACKUP_BYTES)throw Error('Fichier trop volumineux (16 Mo maximum).');
      const incoming=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
      collectionImportPlan=collectionBackupToDraft(incoming,data());
      message='Fichier analysé localement. Vérifie le diagnostic avant de charger le brouillon.';
    }catch(error){collectionImportError=error.message;}
    draw();
  }
  function renderCollectionImport(){
    const r=collectionImportPlan?.report;
    return '<div class="mc-studio-column"><h3>Importer une collection Kovelyx / Nuvio</h3>'+
      '<p class="mc-studio-hint">Ouvre une sauvegarde de catégories (.json) pour retrouver tes dossiers, leur ordre et leurs titres dans le Studio. Le fichier reste sur cet appareil.</p>'+
      button('Choisir une sauvegarde JSON','collection-file')+'<input data-collection-file type="file" accept=".json,application/json" hidden>'+
      (collectionImportError?'<p role="alert">'+esc(collectionImportError)+'</p>':'')+
      (r?'<h4>Diagnostic de la sauvegarde</h4><p>'+r.categories+' catégories · '+r.folders+' dossiers · '+r.emptyFolders+' dossier(s) sans source</p>'+
      '<p>'+r.addonSources+' sources d’extensions ('+r.addonInstances+' instance(s)) · '+r.tmdbSources+' sources TMDB · '+r.traktSources+' sources Trakt</p>'+
      '<p class="mc-studio-hint">MDBList fournit les notes et le suivi du compte. Il ne remplace pas les extensions des catalogues. Les sources TMDB nécessitent une clé TMDB valide dans Kovelyx.</p>'+
      '<p>'+r.kaptainImages+' liens d’images Kaptain détectés. La migration utilise les visuels indépendants déjà présents dans Ma-Collection.</p>'+
      '<h4>Migration vers le catalogue Ma-Collection</h4><p>'+r.matchedFolders+' dossiers et '+r.matchedSources+' sources retrouvés. '+r.unmatchedFolders+' dossiers et '+r.unmatchedSources+' sources sans correspondance.</p>'+
      '<p class="mc-studio-hint">Les définitions des sources viennent du catalogue actuel de Ma-Collection : certains contenus et filtres peuvent différer de ta sauvegarde. Les éléments sans correspondance ne seront pas sélectionnés. Conserve ton fichier original.</p>'+
      button('Charger cette migration dans le brouillon','collection-load')+button('Télécharger le JSON pour Kovelyx','collection-download'):'')+'</div>';
  }
  async function importProfile(file){
    if(!file)return;
    try{
      if(file.size>MAX_BACKUP_BYTES)throw Error('Profil trop volumineux (limite 16 Mo).');
      const parsed=JSON.parse(await file.text()), safe=validateDraft(parsed,data());
      safe.id=uid();
      safe.name=cleanLabel(safe.name+' (importé)',60);
      draft=safe;pickSection();tab='organisation';
      message='Profil importé dans le brouillon : vérifie-le avant d’appliquer.';draw();
    }catch(e){message='Import refusé : '+e.message;draw();}
  }
  async function apply(){
    if(applying)return;
    applying=true;
    const applyButton=root?.querySelector('[data-action="apply"]');
    if(applyButton)applyButton.disabled=true;
    try{
      const safe=validateDraft(draft,data());
      if(!originals)originals=originalsFor(data());
      let warning='';
      // Écriture terminée avant toute mutation de l'accueil.
      // Si IndexedDB est désactivé, l'application et l'annulation en mémoire
      // restent utilisables, avec un avertissement explicite.
      try{
        await backupStore.save(makeStudioBackup(getAppliedSnapshot(),data(),'before-apply'));
        await refreshBackups();
      }catch(error){warning=' (sauvegarde automatique indisponible : '+error.message+')';}
      const before=captureStudioUndo(data(),selections());
      const previousApplied=applied;
      try{
        applied=applyDraft(safe,data(),selections(),originals);
      }catch(error){
        restoreStudioUndo(before,data(),selections());
        applied=previousApplied;
        throw error;
      }
      undoLast={before,previousApplied};
      if(safe.syncQuickEditor) window.MaCollectionStudioAdapter?.applySettings?.(safe.name,safe.avatarUrl);
      if(typeof window.onCollectionEdited==='function')window.onCollectionEdited();
      if(typeof window.switchCategory==='function')window.switchCategory(-2);
      if(typeof window.hideTitleScreen==='function')window.hideTitleScreen();
      close();
      if(typeof window.showToast==='function')window.showToast('Profil appliqué.'+warning,warning?'warning':'success');
    }catch(error){message='Application annulée : '+error.message;draw();}
    finally{applying=false;if(applyButton)applyButton.disabled=false;}
  }
  function undoApplication(){
    if(!undoLast)return;
    if(!window.confirm('Annuler la dernière application dans Ma-Collection ? Cela rétablit l’ordre, les affiches et les sources d’avant. Les éventuels réglages de nom/avatar de l’éditeur rapide ne sont pas concernés.'))return;
    try{
      restoreStudioUndo(undoLast.before,data(),selections());
      applied=undoLast.previousApplied;
      undoLast=null;
      if(typeof window.onCollectionEdited==='function')window.onCollectionEdited();
      draft=getBase();pickSection();tab='organisation';
      message='Dernière application annulée : ordre, sources et visuels rétablis.';
      draw();
    }catch(error){message='Restauration impossible : '+error.message;draw();}
  }
  function choose(id){
    const found=profiles.find(x=>x.id===id);
    if(!found)return;
    draft=copy(found);baseDraftSignature=JSON.stringify(draft);pickSection();message='Profil chargé dans le Studio. Ta collection ne change pas avant « Appliquer ».';
    tab='organisation';draw();
  }
  function setNavigation(open){
    navigationOpen=!!open;
    if(!root)return;
    root.classList.toggle('mc-studio-nav-open',navigationOpen);
    root.querySelectorAll('[data-action="studio-menu"],[data-action="studio-hub-menu"]')
      .forEach(toggle=>toggle.setAttribute('aria-expanded',String(navigationOpen)));
    const nav=root.querySelector('.mc-studio-tabs');
    if(nav)nav.setAttribute('aria-hidden',String(!navigationOpen));
    if('inert' in HTMLElement.prototype && nav)nav.inert=!navigationOpen;
    root.querySelector('.mc-studio-nav-scrim')?.setAttribute('aria-hidden',String(!navigationOpen));
  }
  function close(){
    if(!root)return;
    setNavigation(false);
    root.querySelector('.mc-vault-lightbox')?.remove();
    archiveObserver?.disconnect();
    root.hidden=true;
    document.removeEventListener('keydown',onStudioKeydown,true);
  }
  function onStudioKeydown(e){
    if(!root||root.hidden||document.querySelector('#mc-profile-editor:not([hidden])'))return;
    if(e.key==='Escape'){
      if(e.defaultPrevented)return;
      e.preventDefault();
      e.stopPropagation();
      const zoom=root.querySelector('.mc-vault-lightbox');if(zoom){zoom.remove();return;}
      if(navigationOpen){
        setNavigation(false);
        root.querySelector('[data-action="studio-menu"]')?.focus();
      }else close();
      return;
    }
    // Menu à activation manuelle : les flèches déplacent le focus sans
    // changer le brouillon ni quitter la navigation. Entrée choisit l'onglet.
    const current=e.target instanceof Element?e.target.closest('.mc-studio-tabs [data-tab]'):null;
    if(navigationOpen&&current&&(e.key==='Enter'||e.key===' ')){
      e.preventDefault();
      current.click();
      return;
    }
    if(navigationOpen&&current&&['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
      const buttons=[...root.querySelectorAll('.mc-studio-tabs [data-tab]')];
      const index=buttons.indexOf(current);
      if(index<0)return;
      const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:
        (index+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;
      e.preventDefault();
      buttons[next]?.focus();
      return;
    }
    // Le Studio est un dialogue modal : Tab ne doit pas ramener le focus
    // vers l'accueil en arrière-plan, y compris à la fin du menu.
    if(e.key!=='Tab'||e.altKey||e.ctrlKey||e.metaKey)return;
    const focusables=[...root.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )].filter(el=>el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden'&&
      !el.closest('[hidden],[inert],[aria-hidden="true"]'));
    if(!focusables.length)return;
    const activeIndex=focusables.indexOf(document.activeElement);
    const nextIndex=activeIndex<0?(e.shiftKey?focusables.length-1:0):
      (activeIndex+(e.shiftKey?-1:1)+focusables.length)%focusables.length;
    e.preventDefault();
    focusables[nextIndex].focus();
  }
  function open(initialTab='organisation',target=null){
    if(!data().length){if(typeof window.showToast==='function')window.showToast('Collections non chargées. Réessaie.','error');return;}
    if(!originals)originals=originalsFor(data());
    load();draft=getBase();baseDraftSignature=JSON.stringify(draft);pickSection();tab=initialTab;query='';message='';
    cinemaMode=false;cinemaActiveOnly=false;cinemaExpanded=new Set();
    artLookIndex=0;artSearch='';artMoreOnly=false;artNeedsAttention=false;showBatch=false;previewDevice='tv';globalQuery='';globalActiveOnly=false;globalNoCover=false;
    workshopSelected=new Set();workshopUndo=null;workshopSearch='';workshopSection='all';
    libraryQuery='';libraryFilter='all';libraryKind='cover';libraryPage=0;libraryUndo=null;archiveKind='cover';archiveAll=initialTab==='bibliotheque';archiveStyle='all';archiveShape='all';archiveQuery='';archiveMotion=true;archiveGroup='all';archiveFavoritesOnly=false;
    logoQuery='';logoGroup='all';logoUndo=null;logoPage=0;
    frUndo=null;frSection='all';frActiveOnly=true;loadFrenchArt();
    archivePage=0;
    if(target){pickSection(String(target.sectionId));if(section()?.folders.some(f=>f.id===String(target.folderId)))selectedFolder=String(target.folderId);}
    if(!root)mount();
    root.hidden=false;navigationOpen=false;previousTab='';
    setNavigation(false);draw();loadPublishedStudioArt();refreshBackups();document.addEventListener('keydown',onStudioKeydown,true);
    root.querySelector('[data-action="studio-menu"]')?.focus();
  }
  /**
   * Recevoir les rangées du nouveau tableau de bord sans mutation du catalogue.
   * L'utilisateur voit TOUJOURS « Avant / Après » puis doit confirmer l'application.
   */
  function reviewExternalLayout(payload){
    if(!Array.isArray(payload?.rows)||payload.rows.length>100)return false;
    if(!data().length)return false;
    open('modifications');
    const rows=new Map(draft.sections.map(section=>[section.id,section]));
    const incoming=[],seen=new Set();
    let sectionsTouched=0,foldersTouched=0,artTouched=0;
    for(const item of payload.rows){
      const id=String(item?.id||''),sec=rows.get(id);
      if(!sec||seen.has(id))continue;
      seen.add(id);incoming.push(sec);sectionsTouched++;
      sec.enabled=item.enabled!==false;
      try {sec.label=cleanLabel(item.name||sec.label,85);}catch{}
      if(!Array.isArray(item.folders))continue;
      const folders=new Map(sec.folders.map(folder=>[folder.id,folder]));
      const ordered=[],used=new Set();
      for(const folder of item.folders){
        const fid=String(folder?.id||''),existing=folders.get(fid);
        if(!existing||used.has(fid))continue;
        used.add(fid);ordered.push(existing);foldersTouched++;
        existing.enabled=folder.enabled!==false;
        try{existing.label=cleanLabel(folder.name||existing.label,85);}catch{}
        if(existing.enabled&&!existing.selectedKeys.length){
          existing.selectedKeys=(findFolder(sec.id,existing.id)?.sources||[]).map(sourceKey);
        }
        const requestedCover=String(folder.cover||'');
        if(requestedCover&&(requestedCover!==existing.artwork.coverImageUrl||folder.artPack)){
          try{
            const url=assetUrl(requestedCover);
            existing.artwork.coverImageUrl=url;artTouched++;
            // Un pack déjà validé côté profil doit garder sa vidéo, son format et son logo.
            const p=folder.artPack;
            if(p&&typeof p==='object'&&assetUrl(p.coverImageUrl||'')===url){
              const pack={coverImageUrl:url,keepExistingAnimation:p.keepExistingAnimation===true,focusGifUrl:assetUrl(p.focusGifUrl||''),
                heroBackdropUrl:assetUrl(p.heroBackdropUrl||''),titleLogoUrl:assetUrl(p.titleLogoUrl||''),
                shape:STUDIO_SHAPES.includes(p.shape)?p.shape:'',
                hideTitle:p.hideTitle===true,focusGifEnabled:p.focusGifEnabled===true&&!!p.focusGifUrl};
              applyArtPack(existing,pack);
            }
          }catch{
            // Ignorer les images inaccessibles, actives ou liées à Kaptain.
            // Aucun URL refusé ne doit empêcher la mise à jour des rangées.
          }
        }
        // Un logo, un fond ou une animation choisis séparément ne remplacent
        // jamais les autres champs d'illustration ni les sources du dossier.
        if(folder.artPatch&&typeof folder.artPatch==='object'){
          for(const field of ['titleLogoUrl','heroBackdropUrl','focusGifUrl']){
            if(!Object.prototype.hasOwnProperty.call(folder.artPatch,field))continue;
            try{
              const url=assetUrl(folder.artPatch[field]);if(!url)continue;
              existing.artwork[field]=url;artTouched++;
              if(field==='focusGifUrl')existing.focusGifEnabled=true;
            }catch{}
          }
        }
      }
      for(const folder of sec.folders)if(!used.has(folder.id))ordered.push(folder);
      sec.folders=ordered;
    }
    for(const sec of draft.sections)if(!seen.has(sec.id))incoming.push(sec);
    draft.sections=incoming;
    pickSection();tab='modifications';
    message='Brouillon reçu : '+sectionsTouched+' rangées, '+foldersTouched+
      ' dossiers et '+artTouched+' affiches. Vérifie les changements puis clique sur Appliquer.';
    if(payload.artTarget){
      const target=draft.sections.find(s=>s.id===payload.artTarget.sectionId);
      if(target?.folders.some(f=>f.id===payload.artTarget.folderId)){
        pickSection(target.id);selectedFolder=payload.artTarget.folderId;
        archiveAll=true;archiveKind='cover';archiveStyle='all';archiveShape='all';archiveQuery='';archiveGroup='all';archiveFavoritesOnly=false;archivePage=0;
        artLookIndex=0;tab='bibliotheque';
      }
    }
    draw();
    return true;
  }
  function loadFrenchArt(){
    frPack=null;frError='';
    try{
      const raw=localStorage.getItem(FR_STORE);
      if(raw)frPack=validateFrenchPack(JSON.parse(raw),draft);
      frStyle=frPack?.styles[0]?.id||'';
    }catch(error){
      frError='Pack local inutilisable : '+error.message;
    }
  }
  function exportFrenchTemplate(){
    try{
      const labeler=text=>window.MaCollectionFrenchLabels?.naturalizeTitle?.(text)||text;
      download('ma-collection-affiches-fr-modele.json',JSON.stringify(frenchPackTemplate(draft,labeler),null,2));
      message='Modèle de pack français exporté avec les identifiants de tes dossiers. Renseigne les URL HTTPS de tes propres affiches.';draw();
    }catch(error){message='Export du modèle impossible : '+error.message;draw();}
  }
  async function importFrenchArt(file){
    if(!file)return;
    try{
      if(file.size>1800000)throw Error('Pack trop volumineux (1,8 Mo maximum).');
      const value=validateFrenchPack(JSON.parse(await file.text()),draft);
      if(!value.entries.length)throw Error('Aucune affiche française avec URL valide dans ce pack.');
      localStorage.setItem(FR_STORE,JSON.stringify(value));
      frPack=value;frStyle=value.styles[0].id;frError='';
      message='Pack français importé dans ce navigateur : '+value.entries.length+' affiches disponibles. Rien n’a été appliqué.';
    }catch(error){message='Pack refusé : '+error.message;}
    draw();
  }
  function removeFrenchArt(){
    if(!frPack)return;
    if(!window.confirm('Retirer le catalogue du pack français de ce navigateur ? Les affiches des profils déjà appliqués restent inchangées.'))return;
    localStorage.removeItem(FR_STORE);
    frPack=null;frStyle='';frUndo=null;frError='';
    message='Pack français retiré du navigateur. La collection et les images restent intactes.';draw();
  }
  function renderSections(){
    const s=section();
    const sections=draft.sections.map((c,i)=>{
      const total=c.folders.length,checked=c.folders.filter(f=>f.enabled&&f.selectedKeys.length).length;
      return '<div class="mc-studio-entry '+(c.id===selectedSection?'selected':'')+'" draggable="true" data-drag-kind="section" data-drag-id="'+esc(c.id)+'">'+
        '<button type="button" class="mc-studio-item" data-action="section" data-id="'+esc(c.id)+'">'+
        '<strong>'+esc(c.label)+'</strong><small>'+checked+'/'+total+' dossiers</small></button>'+
        '<label class="mc-studio-tick" title="Activer cette section"><input type="checkbox" data-section-toggle="'+esc(c.id)+'" '+(c.enabled?'checked':'')+' aria-label="Activer '+esc(c.label)+'"></label>'+
        '<div class="mc-studio-arrows">'+button('↑','section-up','data-id="'+esc(c.id)+'" aria-label="Monter la section" '+(i===0?'disabled':''))+
        button('↓','section-down','data-id="'+esc(c.id)+'" aria-label="Descendre la section" '+(i===draft.sections.length-1?'disabled':''))+'</div></div>';
    }).join('');
    const cat=findCategory(selectedSection);
    const shown=(s?.folders||[]).filter(f=>!query||f.label.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
    const folders=shown.map(f=>{
      const i=s.folders.findIndex(x=>x.id===f.id);
      const count=f.selectedKeys.length;
      const cover=f.artwork.coverImageUrl||'';
      return '<div class="mc-studio-entry mc-studio-folder-entry '+(f.id===selectedFolder?'selected':'')+'" draggable="true" data-drag-kind="folder" data-drag-id="'+esc(f.id)+'">'+
        '<button type="button" class="mc-studio-item" data-action="folder" data-id="'+esc(f.id)+'">'+
        (cover?'<img loading="lazy" src="'+esc(localGenreCovers.get(cover) || cover)+'" alt="">':'<span class="mc-studio-empty-cover">▣</span>')+
        '<span><strong>'+esc(f.label)+'</strong><small>'+count+' source'+(count===1?'':'s')+'</small></span></button>'+
        '<label class="mc-studio-tick" title="Activer le dossier"><input type="checkbox" data-folder-toggle="'+esc(f.id)+'" '+(f.enabled?'checked':'')+' aria-label="Activer '+esc(f.label)+'"></label>'+
        '<div class="mc-studio-arrows">'+button('↑','folder-up','data-id="'+esc(f.id)+'" aria-label="Monter le dossier" '+(i===0?'disabled':''))+
        button('↓','folder-down','data-id="'+esc(f.id)+'" aria-label="Descendre le dossier" '+(i===s.folders.length-1?'disabled':''))+'</div></div>';
    }).join('');
    return '<div class="mc-cinema-open-link">'+button('Voir mes rangées et affiches','canvas-open')+'</div>'+ 
      '<div class="mc-studio-columns">'+
      '<div class="mc-studio-column"><div class="mc-studio-heading"><strong>Sections</strong>'+badge(draft.sections.length)+'</div>'+
      '<div class="mc-studio-scroll">'+sections+'</div></div>'+
      '<div class="mc-studio-column"><div class="mc-studio-heading"><strong>Dossiers de '+esc(s?.label||'')+'</strong>'+badge(s?.folders.length||0)+'</div>'+
      '<label class="mc-studio-field">Nom de section dans les exports<input type="text" maxlength="85" data-section-label value="'+esc(s?.label||'')+'" placeholder="Nom de section"></label>'+
      '<input type="search" class="mc-studio-search" data-search placeholder="Rechercher un dossier…" value="'+esc(query)+'" aria-label="Rechercher un dossier">'+
      '<div class="mc-studio-scroll">'+(folders||'<p class="mc-studio-muted">Aucun dossier trouvé.</p>')+'</div>'+
      '<p class="mc-studio-hint">La sélection et le tri n’effacent aucune source. Le nom exporté est séparé du nom technique utilisé par le site.</p>'+
      (cat?button('Personnaliser l’affiche du dossier choisi','goto-art'):'')+
      button('+ Créer un dossier TMDB','create-folder')+
      '</div></div>';
  }

  function availableLooks(custom, real, includeStyles=true) {
    const items=[],seen=new Set();
    function add(url,label,meta={}) {
      if(!url || seen.has(url))return;
      seen.add(url);items.push({url,label,...meta});
    }
    add(custom?.artwork?.coverImageUrl,'Affiche sélectionnée');
    add(originals?.[custom?.id]?.coverImageUrl || real?.coverImageUrl,'Affiche d’origine');
    const original=originals?.[custom?.id]||real||{};
    for(const entry of custom?.looks||[])add(entry.url,entry.label||'Variante personnelle');
    if(custom){
      const variants=folderArtChoices(archiveInventory(),custom,original);
      for(const entry of variants){
        const url=artPreviewUrl(entry.path);
        const known=items.find(item=>item.url===url||isArchivedSelection(item.url,entry.path));
        const label=entry.label+(vaultArtLanguage(entry)==='fr'?' · FR':'');
        if(known){known.label=label;known.archive=entry;}
        else add(url,label,{archive:entry});
      }
    }
    // Les styles dessinés localement restent dans « Créer l'affiche »,
    // pas dans la galerie des véritables images.
    return includeStyles&&archiveLanguage!=='all'?items.filter(x=>x.archive?vaultArtLanguage(x.archive)===archiveLanguage:archiveLanguage==='original'):items;
  }
  function artRowFolders() {
    let rows=section()?.folders||[];
    if(artSearch)rows=rows.filter(f=>f.label.toLocaleLowerCase().includes(artSearch.toLocaleLowerCase()));
    if(artMoreOnly)rows=rows.filter(f=>availableLooks(f,findFolder(selectedSection,f.id),false).length>1);
    if(artNeedsAttention)rows=rows.filter(f=>!f.artwork.coverImageUrl);
    return rows;
  }
  function artTheater(f,real) {
    const choices=availableLooks(f,real);
    artLookIndex=Math.min(Math.max(artLookIndex,0),Math.max(choices.length-1,0));
    const current=choices[artLookIndex],rows=artRowFolders();
    const currentMotion=vaultMotion(current?.archive,archiveInventory());
    const count=section()?.folders.length||0;
    const toolbar='<div class="mc-studio-art-toolbar">'+
      '<label class="mc-studio-field">Section<select data-art-section>'+
      draft.sections.map(c=>'<option value="'+esc(c.id)+'" '+(c.id===selectedSection?'selected':'')+'>'+esc(c.label)+'</option>').join('')+
      '</select></label>'+
      '<label class="mc-studio-field">Langue des affiches<select data-art-language>'+[['all','Toutes les langues'],['fr','Français'],['original','Visuels originaux']].map(([id,label])=>'<option value="'+id+'" '+(archiveLanguage===id?'selected':'')+'>'+label+'</option>').join('')+'</select></label>'+
      '<label class="mc-studio-field">Trouver un dossier<input type="search" data-art-search placeholder="Netflix, saga, studio…" value="'+esc(artSearch)+'"></label>'+
      '<label class="mc-studio-check"><input data-art-other type="checkbox" '+(artMoreOnly?'checked':'')+'> Autres affiches</label>'+
      '<label class="mc-studio-check"><input data-art-needs type="checkbox" '+(artNeedsAttention?'checked':'')+'> À compléter</label>'+
      button('Style de toute la section ('+count+')','batch-open')+
      '</div>';
    const searchResults='<div class="mc-studio-art-nav" aria-label="Dossiers de la section">'+
       rows.slice(0,130).map(row=>button(row.label,'art-folder','data-id="'+esc(row.id)+'" class="'+(row.id===selectedFolder?'active':'')+'"')).join('')+
       (rows.length>130?'<span class="mc-studio-muted">Affinez la recherche pour voir les autres dossiers.</span>':'')+
       '</div>';
    const visibleOffsets=[0,-1,1,-2,2];
    const visibleIndexes=new Set();
    const carousel=visibleOffsets.map(offset=>{
      if(!choices.length)return '';
      const index=(artLookIndex+offset+choices.length*2)%choices.length;
      if(visibleIndexes.has(index))return '';
      visibleIndexes.add(index);
      const item=choices[index];
      const picture='<img src="'+esc(localGenreCovers.get(item.url) || item.url)+'" alt="'+esc(item.label)+'" decoding="async" '+(item.archive?'data-carousel-art="'+esc(item.archive.path)+'"':'')+'><span class="mc-look-label">'+esc(item.label)+'</span>';
      if(offset===0)return '<div class="mc-look current">'+picture+'</div>';
      return '<button type="button" class="mc-look" data-offset="'+offset+'" data-action="art-select" data-id="'+index+'" aria-label="Voir le visuel '+esc(item.label)+'">'+picture+'</button>';
    }).join('');
    const theater='<div class="mc-studio-theater">'+
      '<div class="mc-studio-theater-title"><div><strong>'+esc(f.label)+'</strong><small>'+esc(section()?.label||'')+
      ' · Visuel '+(choices.length?artLookIndex+1:0)+' sur '+choices.length+' · '+esc(current?.label||'')+'</small></div>'+
      '<label class="mc-studio-check"><input type="checkbox" data-flag="focusGifEnabled" '+(f.focusGifEnabled?'checked':'')+'> Animations</label></div>'+
      '<div class="mc-studio-stage">'+
      button('‹','art-prev','aria-label="Affiche précédente" '+(choices.length<2?'disabled':''))+
      '<div class="mc-look-track">'+(carousel||'<span>'+(archiveLanguage==='fr'?'Aucune variante française pour ce dossier.':'Aucune affiche disponible')+'</span>')+'</div>'+
      button('›','art-next','aria-label="Affiche suivante" '+(choices.length<2?'disabled':''))+
      '</div>'+
      '<div class="mc-studio-gallery-pips">'+choices.map((item,i)=>'<button type="button" data-action="art-select" data-id="'+i+
      '" aria-label="Choisir '+esc(item.label)+'" class="'+(i===artLookIndex?'active':'')+'"></button>').join('')+'</div>'+
      '<div class="mc-studio-gallery-actions">'+
      button('🖼️ Explorer toutes les images','art-open-library')+
      (currentMotion?button(/\.jpe?g$/i.test(currentMotion.path)?'Aperçu au survol':'▶ Aperçu animé','archive-motion-preview','data-path="'+esc(currentMotion.path)+'" '+(archiveMotion?'':'disabled')):'')+
      button('🔗 Ajouter mon image','art-add')+
      (current?.archive&&vaultStyle(current.archive)?button('Appliquer ce style à la rangée','art-row-style',artApplying?'disabled':''):'')+
      button(current?.url===f.artwork.coverImageUrl?'Affiche actuelle':'Utiliser cette affiche','art-use',''+(!current||current.url===f.artwork.coverImageUrl||(current.archive&&!archiveResolved.has(current.archive.path))||artApplying?'disabled':''))+
      button('Retirer la variante ajoutée','art-remove',''+(!current||!(f.looks||[]).some(x=>x.url===current.url)?'disabled':''))+
      '</div>'+
      '<p class="mc-studio-hint">Les variantes sont des fichiers réels conservés par Ma-Art. Les styles créés localement restent disponibles dans les réglages avancés ci-dessous.</p>'+
      '</div>';
    const batch=showBatch?'<div class="mc-studio-batch"><strong>Appliquer des réglages à toute la section : '+esc(section()?.label||'')+'</strong>'+
      '<p class="mc-studio-hint">Les '+count+' dossiers gardent chacun leur propre affiche et leurs sources. Seuls les réglages ci-dessous changent.</p>'+
      '<div class="mc-studio-batch-options"><label class="mc-studio-field">Format<select data-batch-shape>'+
      STUDIO_SHAPES.map(k=>'<option value="'+k+'">'+esc(k)+'</option>').join('')+'</select></label>'+
      '<label class="mc-studio-check"><input type="checkbox" data-batch-title> Masquer les titres</label>'+
      '<label class="mc-studio-check"><input type="checkbox" data-batch-glow> Lueur au focus</label>'+
      '<label class="mc-studio-check"><input type="checkbox" data-batch-motion> Activer les animations déjà présentes</label>'+
      '</div>'+button('Appliquer les réglages de la section','batch-apply')+button('Annuler','batch-close')+'</div>':'';
    return toolbar+theater+batch+searchResults;
  }


  function archiveBaseItems(f,real){
    const inventory=archiveInventory();
    return archiveAll?inventory.filter(x=>x.kind===archiveKind):archivedChoices(inventory,f,originals?.[f.id]||real||{},archiveKind);
  }
  function archiveItems(f,real){
    return filterVault(archiveBaseItems(f,real),{query:archiveQuery,style:archiveStyle,shape:archiveShape,group:archiveGroup,language:archiveLanguage,favorites:archiveFavoritesOnly?archiveFavorites:null});
  }
  let archivePage=0;
  function renderArchivedChoices(f,real){
    const base=archiveBaseItems(f,real),pageSize=30;
    const baseFiltered=filterVault(base,{query:archiveQuery,shape:archiveShape,group:archiveGroup,language:archiveLanguage,favorites:archiveFavoritesOnly?archiveFavorites:null});
    const items=archiveStyle==='all'?baseFiltered:baseFiltered.filter(x=>vaultStyle(x)===archiveStyle);
    archivePage=Math.min(archivePage,Math.max(0,Math.ceil(items.length/pageSize)-1));
    const current=items.slice(archivePage*pageSize,(archivePage+1)*pageSize);
    const tabs=Object.entries(ARTWORK_KINDS).map(([id,k])=>button(k.label,'archive-kind','data-id="'+id+'" aria-pressed="'+(archiveKind===id)+'"')).join('');
    const counts=new Map();
    for(const x of baseFiltered){const k=vaultStyle(x);counts.set(k,(counts.get(k)||0)+1);}
    const styles=VAULT_STYLES.map(([id,label])=>button(label+' · '+(id==='all'?baseFiltered.length:counts.get(id)||0),'archive-style','data-id="'+id+'" aria-pressed="'+(archiveStyle===id)+'"')).join('');
    const groups=[...new Set(base.map(x=>x.group).filter(Boolean))].sort((a,b)=>vaultGroupLabel(a).localeCompare(vaultGroupLabel(b),'fr'));
    const groupOptions='<option value="all">Toutes les catégories</option>'+groups.map(g=>'<option value="'+esc(g)+'" '+(archiveGroup===g?'selected':'')+'>'+esc(vaultGroupLabel(g))+'</option>').join('');
    const groupFilter=archiveAll?'<label>Catégorie<select data-archive-group>'+groupOptions+'</select></label>':'';
    const shapes=[['all','Tous les formats'],['landscape','16:9'],['poster','2:3']].map(([id,label])=>button(label,'archive-shape','data-id="'+id+'" aria-pressed="'+(archiveShape===id)+'"')).join('');
    const cards=current.map(x=>{
      const field=ARTWORK_KINDS[x.kind].field;
      const chosen=isArchivedSelection(f.artwork[field],x.path);
      const motion=vaultMotion(x,archiveInventory());
      const shape=vaultShape(x);
      return '<article class="mc-archive-card" data-archive-card data-path="'+esc(x.path)+'">'+
        '<div class="mc-archive-preview" '+(shape?'data-shape="'+shape+'"':'')+'>'+
        (isMotionVideo(x.path)?'<video muted playsinline preload="metadata" data-archive-media>':'<img loading="lazy" decoding="async" alt="'+esc(x.label)+'" data-archive-media>')+
        (isMotionVideo(x.path)?'</video>':'')+
        button('⤢','archive-zoom','class="mc-vault-zoom" aria-label="Agrandir le visuel" disabled')+'</div>'+
        '<strong>'+esc(x.label)+'</strong>'+
        '<small class="mc-vault-meta">'+esc([x.key,vaultGroupLabel(x.group),vaultArtLanguage(x)==='fr'?'FR':'',shape==='poster'?'2:3':shape==='landscape'?'16:9':'',motion?(/\.jpe?g$/i.test(motion.path)?'Visuel de survol':'Animation disponible'):''].filter(Boolean).join(' · '))+'</small>'+
        '<small data-archive-state>Vérification du fichier…</small>'+
        '<div class="mc-vault-card-actions">'+
        button(archiveFavorites.has(x.path)?'★ Favori':'☆ Favori','archive-favorite','data-path="'+esc(x.path)+'" aria-pressed="'+archiveFavorites.has(x.path)+'" aria-label="'+(archiveFavorites.has(x.path)?'Retirer des favoris':'Ajouter aux favoris')+'"')+
        (motion?button(/\.jpe?g$/i.test(motion.path)?'Voir le survol':'Animer','archive-motion-preview','data-path="'+esc(motion.path)+'" disabled'):'')+
        button(chosen?'Sélectionné':'Changer le visuel','archive-use','data-path="'+esc(x.path)+'" data-kind="'+esc(x.kind)+'" disabled')+'</div></article>';
    }).join('');
    const status=archiveIndexState==='ready'?('Inventaire Ma-Art : '+artIndexState().count+' références. La disponibilité des médias est vérifiée séparément.'):archiveIndexState==='loading'?'Chargement de l’inventaire Ma-Art…':archiveIndexState==='unavailable'?'Le nouvel inventaire Ma-Art n’est pas accessible. Les anciennes références restent visibles.':'Inventaire local.';
    return '<section class="mc-archive-picker"><div class="mc-archive-heading"><div><h3>Bibliothèque d’illustrations · '+esc(f.label)+'</h3><p>'+esc(status)+'</p></div>'+
      '<div class="mc-vault-heading-actions">'+button(archiveMotion?'Animations : activées':'Animations : désactivées','archive-motion','aria-pressed="'+archiveMotion+'"')+button(archiveAll?'Ce dossier seulement':'Toute la bibliothèque','archive-toggle')+button('Favoris ('+archiveFavorites.size+')','archive-favorites','aria-pressed="'+archiveFavoritesOnly+'"')+
      (archiveIndexState!=='loading'?button(archiveIndexState==='unavailable'?'Réessayer':'Actualiser Ma-Art','archive-retry'):'')+'</div></div>'+
      '<div class="mc-archive-tabs">'+tabs+'</div>'+
      '<div class="mc-vault-styles" aria-label="Styles disponibles">'+styles+'</div>'+
      '<div class="mc-vault-filters"><label>Rechercher<input type="search" data-archive-query value="'+esc(archiveQuery)+'" placeholder="Netflix, Ghost, acteurs…"></label>'+groupFilter+'<label>Langue<select data-archive-language>'+[['all','Toutes les langues'],['fr','Français'],['original','Visuels originaux']].map(([id,label])=>'<option value="'+id+'" '+(archiveLanguage===id?'selected':'')+'>'+label+'</option>').join('')+'</select></label><div class="mc-vault-shapes" aria-label="Format">'+shapes+'</div></div>'+
      '<p class="mc-studio-hint">'+items.length+' fichiers référencés pour ces filtres. La sélection est activée après vérification du chargement.</p>'+
      '<div class="mc-archive-grid">'+(cards||'<p>Aucun fichier ne correspond aux filtres. Aucun visuel fictif n’a été ajouté.</p>')+'</div>'+
      '<div class="mc-archive-pages">'+button('Précédent','archive-prev',archivePage?'':'disabled')+'<span>Page '+(archivePage+1)+' / '+Math.max(1,Math.ceil(items.length/pageSize))+'</span>'+button('Suivant','archive-next',(archivePage+1)*pageSize<items.length?'':'disabled')+'</div></section>';
  }
  function showArchiveZoom(url,label){
    if(!url)return;
    root.querySelector('.mc-vault-lightbox')?.remove();
    const box=document.createElement('div');box.className='mc-vault-lightbox';
    box.setAttribute('role','dialog');box.setAttribute('aria-label',label||'Aperçu du visuel');
    box.innerHTML='<div class="mc-vault-lightbox-content"><button type="button" data-action="archive-zoom-close" aria-label="Fermer l’aperçu">×</button><div class="mc-vault-lightbox-media"></div><p>'+esc(label)+'</p></div>';
    const media=document.createElement(isMotionVideo(url)?'video':'img');
    if(media.tagName==='VIDEO'){media.controls=true;media.autoplay=true;media.muted=true;media.loop=true;media.playsInline=true;}else media.alt=label||'';
    const item=archiveInventory().find(x=>isArchivedSelection(url,x.path));
    let retried=false;
    media.addEventListener(media.tagName==='VIDEO'?'loadedmetadata':'load',()=>{
      if(item)archiveResolved.set(item.path,media.currentSrc||media.src);
    });
    media.addEventListener('error',()=>{
      if(item&&!retried){retried=true;media.src=archivedUrl(item.path,url===archivedUrl(item.path)?1:0);return;}
      const fallback=document.createElement('p');fallback.textContent='Ce fichier n’est pas accessible sur Ma-Art.';
      media.replaceWith(fallback);
    });
    media.src=url;
    box.querySelector('.mc-vault-lightbox-media').appendChild(media);
    root.appendChild(box);box.querySelector('button').focus();
    box.addEventListener('click',e=>{if(e.target===box)box.remove();});
  }

  let archiveObserver;
  function bindArchivedPreviews(body){
    archiveObserver?.disconnect();
    archiveObserver=null;
    for(const card of body.querySelectorAll('[data-archive-card]')){
      const path=card.dataset.path,media=card.querySelector('[data-archive-media]'),status=card.querySelector('[data-archive-state]'),btn=card.querySelector('[data-action="archive-use"]');
      let url=artPreviewUrl(path);
      let retried=false;
      const load=()=>{if(media.getAttribute('src')!==url)media.src=url;};
      const ready=()=>{
        if(!card.isConnected)return;
        btn.dataset.url=media.currentSrc||media.src;
        archiveResolved.set(path,btn.dataset.url);rememberArt(path,btn.dataset.url);
        btn.disabled=false;status.textContent='Disponible sur Ma-Art';
        const zoom=card.querySelector('[data-action="archive-zoom"]');if(zoom){zoom.disabled=false;zoom.dataset.url=btn.dataset.url;}
        const motion=card.querySelector('[data-action="archive-motion-preview"]');if(motion)motion.disabled=!archiveMotion;
        card.classList.add('available');
      };
      media.addEventListener(media.tagName==='VIDEO'?'loadedmetadata':'load',ready);
      media.addEventListener('error',()=>{
        if(!card.isConnected)return;
        if(!retried){
          retried=true;url=archivedUrl(path,url===archivedUrl(path,0)?1:0);load();return;
        }
        status.textContent='Fichier non disponible sur ton hébergement';
        card.classList.add('unavailable');btn.disabled=true;
      });
      if(media.tagName==='VIDEO' && 'IntersectionObserver' in window){
        if(!archiveObserver)archiveObserver=new IntersectionObserver((entries,observer)=>{
          for(const entry of entries)if(entry.isIntersecting){
            observer.unobserve(entry.target);
            entry.target.src=entry.target.dataset.previewUrl;
          }
        },{rootMargin:'160px'});
        media.dataset.previewUrl=url;
        archiveObserver.observe(media);
      }else load();
    }
  }

  function renderArtwork(){
    const s=section(),f=folder(),orig=findFolder(s?.id,f?.id);
    if(!f||!orig)return '<p class="mc-studio-hint">Sélectionne d’abord un dossier dans Organisation.</p>';
    const sources=(orig.sources||[]).map(src=>{
      const key=sourceKey(src);
      return '<label class="mc-studio-source"><input type="checkbox" data-source="'+esc(key)+'" '+(f.selectedKeys.includes(key)?'checked':'')+'>'+
        '<span>'+esc(src.title||src.name||key)+'</span><small>'+esc(src.provider||'TMDB')+'</small></label>';
    }).join('');
    const artfields=[
      ['coverImageUrl','Affiche / couverture','Affiche principale du dossier'],
      ['heroBackdropUrl','Fond cinématique','Arrière-plan du dossier'],
      ['titleLogoUrl','Logo du titre','Logo transparent facultatif'],
      ['focusGifUrl','GIF au survol','Animation facultative']
    ].map(([key,label,tip])=>'<label class="mc-studio-field">'+esc(label)+
       '<input type="url" data-art="'+key+'" value="'+esc(f.artwork[key]||'')+'" placeholder="https://ma-art-images-static.mailpromahe.workers.dev/media/...">'+
       '<small>'+esc(tip)+'</small></label>').join('');
    return '<div class="mc-studio-artwork-screen">'+artTheater(f,orig)+renderArchivedChoices(f,orig)+'<div class="mc-studio-art-layout"><div class="mc-studio-art-preview">'+
      (f.artwork.heroBackdropUrl?'<img class="mc-studio-hero" src="'+esc(f.artwork.heroBackdropUrl)+'" alt="Fond du dossier">':'')+
      (f.artwork.coverImageUrl?'<img class="mc-studio-cover" src="'+esc(localGenreCovers.get(f.artwork.coverImageUrl) || f.artwork.coverImageUrl)+'" alt="Couverture du dossier">':'<div class="mc-studio-no-cover">Aucune affiche</div>')+
      (f.artwork.titleLogoUrl?'<img class="mc-studio-title-logo" src="'+esc(f.artwork.titleLogoUrl)+'" alt="Logo du titre">':'')+
      '<strong>'+esc(f.label)+'</strong><small>Prévisualisation des fichiers choisis</small>'+
      button('Restaurer les visuels d’origine','original-art')+'</div>'+
      '<div class="mc-studio-art-form"><div class="mc-studio-heading"><strong>Personnaliser '+esc(f.label)+'</strong></div>'+
      '<label class="mc-studio-field">Titre du dossier dans les exports<input type="text" maxlength="85" data-folder-label value="'+esc(f.label)+'"></label>'+
      '<div class="mc-studio-actions-grid"><label class="mc-studio-field">Style autonome en français<select data-generated-style>'+ART_STYLES.map(x=>'<option value="'+x.id+'" '+(x.id===generatedStyle?'selected':'')+'>'+x.label+'</option>').join('')+'</select></label>'+button('Créer l’affiche de ce dossier','generate-cover')+button('Créer les affiches de cette section','generate-section')+'</div><p class="mc-studio-hint">Illustrations originales produites sur ton appareil, intégrées au JSON sans hébergeur d’images. Les fonds, GIF et sources restent conservés.</p>'+
      '<div class="mc-studio-art-grid">'+artfields+'</div>'+
      '<div class="mc-studio-art-options"><label class="mc-studio-field">Format<select data-shape>'+
      STUDIO_SHAPES.map(v=>'<option value="'+v+'" '+(f.shape===v?'selected':'')+'>'+({POSTER:'Affiche verticale',LANDSCAPE:'Paysage',SQUARE:'Carré'}[v])+'</option>').join('')+
      '</select></label><label class="mc-studio-check"><input type="checkbox" data-flag="hideTitle" '+(f.hideTitle?'checked':'')+'> Masquer le titre</label>'+
      '<label class="mc-studio-check"><input type="checkbox" data-flag="focusGlowEnabled" '+(f.focusGlowEnabled?'checked':'')+'> Lueur de sélection</label>'+
      '<label class="mc-studio-check"><input type="checkbox" data-flag="focusGifEnabled" '+(f.focusGifEnabled?'checked':'')+'> Activer le GIF existant</label></div>'+
      '<div class="mc-studio-heading"><strong>Sources de ce dossier</strong>'+badge(f.selectedKeys.length+'/'+(orig.sources||[]).length)+'</div>'+
      '<div class="mc-studio-sources">'+sources+'</div>'+
      '<p class="mc-studio-hint">Seules les URL HTTPS d’images sont acceptées. Pour rester autonome, privilégie tes propres images Ma-Art. Les changements restent dans ce brouillon jusqu’à « Appliquer ».</p>'+
      '</div></div></div>';
  }
  function renderPreview(){
    const rows=previewLayout(draft,originals||{},24);
    const rowCount=rows.length;
    const folderCount=rows.reduce((sum,s)=>sum+s.total,0);
    const controls='<div class="mc-studio-preview-toolbar"><div><strong>Aperçu de ton écran d’accueil</strong>'+
      '<p class="mc-studio-hint">Prévisualisation du brouillon : seules les rangées et les sources actives apparaissent. Aucun changement n’est envoyé à Nuvio ou Kovelyx.</p></div>'+
      '<div class="mc-studio-preview-devices" role="group" aria-label="Format de prévisualisation">'+
      button('Télévision','preview-device','data-id="tv" aria-pressed="'+(previewDevice==='tv')+'" class="'+(previewDevice==='tv'?'active':'')+'"')+
      button('Mobile','preview-device','data-id="mobile" aria-pressed="'+(previewDevice==='mobile')+'" class="'+(previewDevice==='mobile'?'active':'')+'"')+'</div></div>';
    if(!rowCount) return '<div class="mc-studio-preview">'+controls+
      '<p class="mc-studio-hint">Aucune rangée active. Active une section, un dossier et au moins une de ses sources dans « Sections & dossiers ».</p></div>';
    const sections=rows.map(s=>'<section class="mc-studio-preview-section" aria-label="'+esc(s.label)+'">'+
      '<header class="mc-studio-preview-section-head"><div><h3>'+esc(s.label)+'</h3>'+
      '<small>'+s.total+' dossier'+(s.total>1?'s':'')+' actif'+(s.total>1?'s':'')+'</small></div>'+
      button('Modifier','preview-edit','data-section="'+esc(s.id)+'"')+'</header>'+
      '<div class="mc-studio-preview-row">'+s.folders.map(f=>
        '<button type="button" class="mc-studio-preview-tile" data-action="preview-edit" data-section="'+esc(s.id)+'" data-id="'+esc(f.id)+'" title="Personnaliser '+esc(f.label)+'">'+
        '<span class="mc-studio-preview-art">'+
        (f.coverImageUrl?'<img src="'+esc(localGenreCovers.get(f.coverImageUrl) || f.coverImageUrl)+'" loading="lazy" alt="">':
          '<span class="mc-studio-preview-placeholder" aria-hidden="true">▣</span>')+
        '</span><strong>'+esc(f.label)+'</strong><small>'+f.sourceCount+' source'+(f.sourceCount>1?'s':'')+'</small></button>'
      ).join('')+
      (s.omitted?'<div class="mc-studio-preview-more">+'+s.omitted+' dossiers actifs non affichés dans cet aperçu</div>':'')+
      '</div></section>').join('');
    return '<div class="mc-studio-preview '+(previewDevice==='mobile'?'mc-studio-preview-mobile':'')+'">'+controls+
      '<p class="mc-studio-preview-summary">'+rowCount+' rangée'+(rowCount>1?'s':'')+' · '+folderCount+' dossiers activés</p>'+
      '<div class="mc-studio-preview-rows">'+sections+'</div>'+
      '<p class="mc-studio-hint">L’aperçu limite l’affichage à 24 dossiers par rangée pour préserver les performances. Les autres restent dans le profil et dans l’export.</p></div>';
  }
  function renderChanges(){
    const before=getAppliedSnapshot();
    const diff=compareStudioDrafts(before,draft,15);
    const labels=[
      ['Ordre des sections',diff.total.sectionOrder],
      ['Ordre des dossiers',diff.total.folderOrders],
      ['Sections activées',diff.total.sectionsEnabled],
      ['Sections désactivées',diff.total.sectionsDisabled],
      ['Dossiers activés',diff.total.foldersEnabled],
      ['Dossiers désactivés',diff.total.foldersDisabled],
      ['Sources activées',diff.total.sourcesEnabled],
      ['Sources désactivées',diff.total.sourcesDisabled],
      ['Affiches / fonds / logos / GIF',diff.total.artworks],
      ['Noms de sections / dossiers',diff.total.labels],
      ['Options de présentation',diff.total.presentation]
    ];
    return '<div class="mc-studio-diff">'+
      '<div class="mc-studio-diff-intro"><div><h3>Avant d’appliquer ce profil</h3>'+
      '<p class="mc-studio-hint">Comparaison entre ta collection actuellement chargée et ce brouillon. Le calcul est local et ne change ni source ni image.</p></div>'+
      '<span class="mc-studio-diff-total">'+diff.changeCount+' modification'+(diff.changeCount>1?'s':'')+'</span></div>'+
      '<div class="mc-studio-diff-stats">'+labels.map(([label,count])=>
        '<div class="mc-studio-diff-stat '+(count?'is-changed':'')+'"><strong>'+count+'</strong><span>'+esc(label)+'</span></div>').join('')+'</div>'+
      (diff.examples.length?'<div class="mc-studio-diff-examples"><h4>Exemples des changements</h4>'+
        '<ul>'+diff.examples.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul>'+
        '<p class="mc-studio-hint">Cette liste est un échantillon. Les compteurs portent sur tous les dossiers chargés.</p></div>':
        '<p class="mc-studio-hint">Aucune différence détectée par rapport à la configuration actuellement chargée.</p>')+
      '<div class="mc-studio-actions-grid">'+button('Revenir à l’organisation','diff-organisation')+
      button('Vérifier les affiches','diff-artworks')+'</div>'+
      '<p class="mc-studio-hint">Si tu appliques le brouillon, une sauvegarde automatique de la configuration précédente est tentée. Les changements restent annulables pendant cette session.</p>'+
      '</div>';
  }
  function workshopFolders(){
    const needle=workshopSearch.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').trim();
    const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr');
    return (draft?.sections||[]).flatMap(sec=>
      (sec.folders||[]).filter(f=>(workshopSection==='all'||workshopSection===sec.id)&&
        (!needle||normalize(sec.label+' '+f.label).includes(needle)))
      .map(f=>({section:sec,folder:f,key:studioFolderKey(sec.id,f.id)}))
    );
  }
  function renderFrenchArt(){
    const plan=frPack?planFrenchPack(draft,frPack,{style:frStyle,sectionId:frSection,activeOnly:frActiveOnly}):null;
    const choices='<option value="all">Toutes les catégories</option>'+
      (draft?.sections||[]).map(section=>
        '<option value="'+esc(section.id)+'" '+(frSection===section.id?'selected':'')+'>'+esc(section.label)+'</option>').join('');
    const styleOptions=(frPack?.styles||[]).map(style=>
      '<option value="'+esc(style.id)+'" '+(frStyle===style.id?'selected':'')+'>'+esc(style.label)+'</option>').join('');
    const comparisons=(plan?.examples||[]).map(item=>
      '<div class="mc-studio-fr-item">'+
      '<div class="mc-studio-fr-comparison">'+
      (item.before?'<img src="'+esc(item.before)+'" loading="lazy" alt="Avant" />':'<span>Sans affiche</span>')+
      '<span aria-hidden="true">→</span><img src="'+esc(item.after)+'" loading="lazy" alt="Affiche française proposée" />'+
      '</div><strong>'+esc(item.label)+'</strong></div>'
    ).join('');
    const introduction='<p class="mc-studio-hint">Comme les packs linguistiques du Studio de référence, tu peux changer le style des affiches de toute une catégorie ou de la collection. Ici, seules les créations que tu héberges toi-même sont utilisées : aucun téléchargement depuis Kaptain.</p>';
    return '<div class="mc-studio-fr">'+
      '<header><h3>Affiches françaises · Mes packs</h3>'+introduction+'</header>'+
      '<div class="mc-studio-fr-panel">'+
      '<h4>Importer tes affiches françaises</h4>'+
      '<p class="mc-studio-hint">Un pack JSON associe chaque dossier à une image française hébergée en HTTPS, idéalement sur Ma-Art. Le titre traduit est inscrit dans le visuel lui-même, pas simplement affiché en dessous.</p>'+
      '<div class="mc-studio-actions-grid">'+button('Importer un pack français (.json)','fr-import')+
      button('Exporter le modèle de mes dossiers','fr-template')+
      (frPack?button('Retirer le pack local','fr-remove'):'')+'</div>'+
      '<input data-fr-file type="file" accept=".json,application/json" hidden>'+
      (frError?'<p class="mc-studio-fr-warning" role="status">'+esc(frError)+'</p>':'')+
      (!frPack?'<p class="mc-studio-fr-warning">Aucun pack français indépendant importé. Les illustrations traduites de Kaptain ne figurent pas dans ton ZIP HTML. Cette galerie ne prétend pas les posséder.</p>':
      '<p class="mc-studio-fr-count">'+esc(frPack.name)+' · '+frPack.entries.length+' affiche(s) françaises répertoriées · '+frPack.styles.length+' style(s)</p>')+
      '</div>'+
      (frPack?'<div class="mc-studio-fr-panel"><h4>Choisir le style et la portée</h4>'+
      '<div class="mc-studio-fr-controls">'+
      '<label class="mc-studio-field">Style français<select data-fr-style>'+styleOptions+'</select></label>'+
      '<label class="mc-studio-field">Catégories<select data-fr-section>'+choices+'</select></label></div>'+
      '<label class="mc-studio-check"><input type="checkbox" data-fr-active '+(frActiveOnly?'checked':'')+'> Uniquement les dossiers actifs</label>'+
      '<p class="mc-studio-fr-count">'+plan.available+' dossiers couverts sur '+plan.eligible+
      ' · '+plan.missing+' sans illustration correspondante · '+plan.changes.length+' affiche(s) à changer</p>'+
      '<div class="mc-studio-fr-grid">'+(comparisons||'<p class="mc-studio-muted">Aucune affiche à remplacer avec ces paramètres.</p>')+'</div>'+
      '<div class="mc-studio-actions-grid">'+button('Utiliser ces affiches françaises','fr-apply',plan.changes.length?'':'disabled')+
      (frUndo?button('↶ Annuler le changement de pack','fr-undo'):'')+'</div>'+
      '<p class="mc-studio-hint">Les dossiers sans variante française restent exactement comme avant. Les images originales ne sont pas supprimées. « Appliquer ce profil » en bas valide ensuite tes changements.</p>'+
      '</div>':'')+'</div>';
  }
  function renderArtLibrary(){
    const entries=listStudioArtworks(draft,originals||{});
    const kind=ARTWORK_KINDS[libraryKind]||ARTWORK_KINDS.cover;
    const found=searchStudioArtworks(entries,libraryQuery,{
      sectionId:libraryFilter,kind:libraryKind,limit:72,offset:libraryPage*72
    });
    const current=section(),target=folder();
    const opts='<option value="all">Toutes les catégories</option>'+
      draft.sections.map(s=>'<option value="'+esc(s.id)+'" '+(libraryFilter===s.id?'selected':'')+'>'+esc(s.label)+'</option>').join('');
    const kinds=Object.entries(ARTWORK_KINDS).map(([id,v])=>
      '<option value="'+id+'" '+(libraryKind===id?'selected':'')+'>'+esc(v.label)+'</option>'
    ).join('');
    const tiles=found.results.map((item,index)=>
      '<article class="mc-studio-library-card mc-art-picker-card" data-art-kind="'+esc(item.kind)+'">'+
      '<div class="mc-art-picker-image">'+
        (item.kind==='animation'
          ?'<img src="'+esc(item.url)+'" alt="Aperçu animé '+esc(item.folderLabel)+'" loading="lazy" decoding="async">'
          :'<img src="'+esc(localGenreCovers.get(item.url)||item.url)+'" alt="'+esc(item.kindLabel)+' de '+esc(item.folderLabel)+'" loading="lazy" decoding="async">')+
      '</div>'+
      '<div class="mc-studio-library-details"><strong>'+esc(item.folderLabel)+'</strong>'+
      '<small>'+esc(item.sectionLabel)+' · '+esc(item.kindLabel)+' · '+esc(item.origin)+'</small></div>'+
      button(kind.action,'library-use','data-index="'+index+'"')+'</article>'
    ).join('');
    const pagination='<div class="mc-art-picker-pagination">'+
      button('← Précédentes','library-prev',libraryPage?'':'disabled')+
      '<span>'+esc(String(found.total?found.offset+1:0))+'–'+esc(String(Math.min(found.offset+72,found.total)))+
      ' sur '+esc(String(found.total))+'</span>'+
      button('Suivantes →','library-next',found.hasNext?'':'disabled')+'</div>';
    const archive=target?renderArchivedChoices(target,findFolder(current?.id,target.id)):'';
    return archive+'<div class="mc-studio-library mc-art-picker">'+
      '<div class="mc-art-picker-header"><div><h3>Choisir mes affiches et illustrations</h3>'+
      '<p class="mc-studio-hint">Parcours les images, fonds, logos et animations déjà présents dans ta collection. Choisis un visuel pour ton dossier sans modifier ses sources.</p></div>'+
      button('Voir les logos Ma-Art','library-logos')+'</div>'+
      '<div class="mc-studio-library-target"><div><strong>Destination : '+esc(target?.label||'Aucun dossier sélectionné')+'</strong>'+
      '<small>'+esc(current?.label||'')+'</small></div>'+
      button('Choisir un autre dossier','library-target')+'</div>'+
      '<div class="mc-studio-workshop-grid mc-art-picker-filters">'+
      '<label class="mc-studio-field">Rechercher<input type="search" data-library-search value="'+esc(libraryQuery)+'" placeholder="Action, aventure, Netflix, anime…" autocomplete="off"></label>'+
      '<label class="mc-studio-field">Type d’image<select data-library-kind>'+kinds+'</select></label>'+
      '<label class="mc-studio-field">Catégorie<select data-library-filter>'+opts+'</select></label></div>'+
      '<p class="mc-studio-hint">'+found.total+' visuel(s) correspondant(s). Aucun nouveau fichier privé n’est publié par cette galerie.</p>'+
      '<div class="mc-studio-library-gallery mc-art-picker-grid">'+(tiles||'<p class="mc-studio-muted">Aucune image correspondante. Essaie une autre catégorie ou un autre type.</p>')+'</div>'+
      pagination+
      '<div class="mc-studio-actions-grid">'+(libraryUndo?button('↶ Annuler le dernier choix','library-undo'):'')+'</div>'+
      '<p class="mc-studio-hint">Après ton choix, clique sur « Appliquer » dans le Studio. Les originaux et les autres visuels du dossier sont conservés. Les archives privées de Ma-Art ne sont pas mises en ligne automatiquement.</p></div>';
  }
  function renderMaArtLogos(){
    const rows=logoRows();
    const found=searchMaArtLogos(rows,logoQuery,{group:logoGroup,limit:72,offset:logoPage*72});
    logoPage=Math.floor(found.offset/72);
    const current=section(),target=folder();
    const groups=[...new Set(rows.map(x=>x.group))].sort((a,b)=>
      a==='Mes collections'?-1:b==='Mes collections'?1:a.localeCompare(b,'fr'));
    const options='<option value="all">Tous les logos</option>'+
      groups.map(group=>'<option value="'+esc(group)+'" '+(logoGroup===group?'selected':'')+'>'+esc(group)+'</option>').join('');
    const tiles=found.results.map((item,index)=>
      '<div class="mc-studio-logo-card">'+
      '<div class="mc-studio-logo-image"><img src="'+esc(item.url)+'" alt="Logo '+esc(item.label)+'" loading="lazy" decoding="async" onerror="this.remove()"></div>'+
      '<div class="mc-studio-library-details"><strong>'+esc(item.label)+'</strong>'+
      '<small>'+esc(item.category)+'</small></div>'+
      button('Utiliser ce logo','maart-logo-use','data-path="'+esc(item.path)+'" '+(target?'':'disabled'))+
      '</div>'
    ).join('');
    return '<div class="mc-studio-library mc-studio-logos">'+
      '<header class="mc-studio-logos-heading" data-art-ready="'+(archiveIndexState==='ready')+'"><h3>Logos Ma-Art</h3>'+
      '<p class="mc-studio-hint">'+rows.length+' logos originaux archivés sur ton Cloudflare, utilisables sur téléphone, ordinateur et dans tes exports Kovelyx. Aucun accès à Kaptain requis.</p></header>'+
      '<div class="mc-studio-library-target"><div><strong>Destination : '+esc(target?.label||'Choisis un dossier')+'</strong>'+
      '<small>'+esc(current?.label||'Sélectionne une catégorie dans « Affiches »')+'</small></div>'+
      button('Choisir le dossier','maart-logo-target')+'</div>'+
      '<div class="mc-studio-workshop-grid mc-studio-logo-controls">'+
      '<label class="mc-studio-field">Rechercher un logo<input type="search" data-logo-search value="'+esc(logoQuery)+'" autocomplete="off" placeholder="Acteur, genre, plateforme…"></label>'+
      '<label class="mc-studio-field">Type<select data-logo-group>'+options+'</select></label></div>'+
      '<p class="mc-studio-hint" aria-live="polite">'+found.total+' logo(s) trouvé(s) · '+(found.total?found.offset+1:0)+'–'+Math.min(found.offset+72,found.total)+'</p>'+
      '<div class="mc-studio-library-gallery mc-studio-logo-gallery">'+(tiles||'<p class="mc-studio-muted">Aucun logo correspondant.</p>')+'</div>'+
      '<div class="mc-archive-pages">'+button('Précédents','maart-logo-prev',logoPage?'':'disabled')+'<span>Page '+(logoPage+1)+' / '+Math.max(1,Math.ceil(found.total/72))+'</span>'+button('Suivants','maart-logo-next',found.hasNext?'':'disabled')+'</div>'+
      '<div class="mc-studio-actions-grid">'+(logoUndo?button('↶ Annuler le choix du logo','maart-logo-undo'):'')+'</div>'+
      '<p class="mc-studio-hint">Modifier le logo ne change ni affiche, ni GIF, ni sources, ni filtres. Clique sur « Appliquer à ma collection » pour enregistrer le résultat et l’exporter.</p></div>';
  }
  function renderWorkshop(){
    const all=workshopFolders(),shown=all.slice(0,100);
    const keys=new Set(all.map(x=>x.key));
    const selected=[...workshopSelected].filter(k=>keys.has(k)).length;
    const preview=studioTidy(draft,{mode:workshopMode,sections:workshopSortSections,folders:workshopSortFolders},true);
    const options='<option value="all">Toutes les sections</option>'+
      draft.sections.map(sec=>'<option value="'+esc(sec.id)+'" '+(workshopSection===sec.id?'selected':'')+'>'+esc(sec.label)+'</option>').join('');
    const names=shown.map(({section:sec,folder:f,key})=>'<label class="mc-studio-workshop-item">'+
      '<input type="checkbox" data-workshop-target="'+esc(key)+'" '+(workshopSelected.has(key)?'checked':'')+'>'+
      (f.artwork?.coverImageUrl?'<img src="'+esc(localGenreCovers.get(f.artwork.coverImageUrl) || f.artwork.coverImageUrl)+'" loading="lazy" alt="">':
      '<span class="mc-studio-workshop-placeholder" aria-hidden="true">▣</span>')+
      '<span><strong>'+esc(f.label)+'</strong><small>'+esc(sec.label)+' · '+(f.selectedKeys||[]).length+' source(s)</small></span></label>').join('');
    const field=(label,attr,items)=>'<label class="mc-studio-field">'+esc(label)+'<select '+attr+'>'+
      items.map(([value,text])=>'<option value="'+esc(value)+'">'+esc(text)+'</option>').join('')+'</select></label>';
    const switches=[['','Ne pas modifier'],['true','Activer'],['false','Désactiver']];
    return '<div class="mc-studio-workshop">'+
      '<div><h3>Outils d’accueil et d’affiches</h3><p class="mc-studio-hint">Organise des centaines de dossiers ou applique les mêmes options à plusieurs affiches. Tout reste dans le brouillon jusqu’à « Appliquer ce profil ».</p></div>'+
      '<section class="mc-studio-workshop-panel"><h4>Rangement intelligent de l’accueil</h4>'+
      '<p class="mc-studio-hint">Réorganise les dossiers sans en supprimer un seul. L’ordre d’origine est préservé entre éléments de même priorité.</p>'+
      '<div class="mc-studio-workshop-grid">'+'<label class="mc-studio-field">Méthode<select data-workshop-mode><option value="active-first" '+(workshopMode==='active-first'?'selected':'')+'>Actifs en premier</option><option value="alphabetical" '+(workshopMode==='alphabetical'?'selected':'')+'>Ordre alphabétique français</option></select></label>'+
      '<label class="mc-studio-check"><input type="checkbox" data-workshop-sortsections '+(workshopSortSections?'checked':'')+'> Trier les sections</label>'+
      '<label class="mc-studio-check"><input type="checkbox" data-workshop-sortfolders '+(workshopSortFolders?'checked':'')+'> Trier les dossiers</label></div>'+
      '<p class="mc-studio-workshop-preview">Prévision : '+preview.sectionsMoved+' section(s) et '+preview.foldersMoved+' dossier(s) changeraient de position.</p>'+
      '<div class="mc-studio-actions-grid">'+button('Ranger ce brouillon','workshop-tidy',preview.changed?'':'disabled')+
      (workshopUndo?button('↶ Annuler le dernier lot','workshop-undo'):'')+'</div></section>'+
      '<section class="mc-studio-workshop-panel"><h4>Personnalisation de plusieurs dossiers</h4>'+
      '<div class="mc-studio-workshop-grid">'+
      '<label class="mc-studio-field">Chercher dans les dossiers<input type="search" data-workshop-search value="'+esc(workshopSearch)+'" placeholder="Nom du dossier…" autocomplete="off"></label>'+
      '<label class="mc-studio-field">Catégorie<select data-workshop-section>'+options+'</select></label></div>'+
      '<div class="mc-studio-actions-grid">'+button('Tout sélectionner dans la liste','workshop-select-visible')+
      button('Effacer la sélection','workshop-clear')+'</div>'+
      '<p class="mc-studio-hint">'+all.length+' dossier(s) trouvés · '+workshopSelected.size+' sélectionné(s). Affichage limité aux 100 premiers ; précise la recherche pour les autres.</p>'+
      '<div class="mc-studio-workshop-list">'+(names||'<p class="mc-studio-muted">Aucun dossier correspondant.</p>')+'</div>'+
      '<div class="mc-studio-workshop-grid">'+
      field('Format','data-workshop-shape',[['','Ne pas modifier'],['POSTER','Affiche verticale'],['LANDSCAPE','Paysage'],['SQUARE','Carré']])+
      field('Titres','data-workshop-hide',[['','Ne pas modifier'],['true','Masquer'],['false','Afficher']])+
      field('Lueur de sélection','data-workshop-glow',switches)+
      field('Animation GIF','data-workshop-gif',switches)+'</div>'+
      '<div class="mc-studio-actions-grid">'+button('Appliquer aux dossiers sélectionnés','workshop-apply',workshopSelected.size?'':'disabled')+'</div>'+
      '<div class="mc-studio-workshop-copy"><strong>Copier depuis le dossier actuellement ouvert dans « Affiches & sources »</strong>'+
      '<p class="mc-studio-hint">Copie uniquement le format et les effets visuels par défaut, sans remplacer les images de chaque dossier.</p>'+
      '<label class="mc-studio-check"><input type="checkbox" data-workshop-copy-art> Copier également les images, fonds, logos et GIF (option explicite)</label>'+
      button('Copier le style du dossier courant','workshop-copy',workshopSelected.size?'':'disabled')+'</div>'+
      '</section></div>';
  }
  function renderGlobalSearch(){
    const hasInput=!!globalQuery.trim()||globalActiveOnly||globalNoCover;
    const found=hasInput?searchDraft(draft,globalQuery,{activeOnly:globalActiveOnly,noCoverOnly:globalNoCover,limit:100}):
      {total:0,results:[],omitted:0};
    const items=found.results.map(item=>'<button type="button" class="mc-studio-global-item" data-action="global-edit" '+
      'data-section="'+esc(item.sectionId)+'" data-id="'+esc(item.folderId)+'">'+
      (item.coverImageUrl?'<img src="'+esc(localGenreCovers.get(item.coverImageUrl) || item.coverImageUrl)+'" loading="lazy" alt="">':
        '<span class="mc-studio-global-empty" aria-hidden="true">▣</span>')+
      '<span class="mc-studio-global-details"><strong>'+esc(item.folderLabel)+'</strong>'+
      '<small>'+esc(item.sectionLabel)+' · '+item.sourceCount+' source'+(item.sourceCount>1?'s':'')+'</small></span>'+
      '<span class="mc-studio-global-status">'+(item.active?'Actif':'Inactif')+'</span>'+
      '<span aria-hidden="true">›</span></button>').join('');
    return '<div class="mc-studio-global-search">'+
      '<h3>Retrouver un dossier</h3><p class="mc-studio-hint">Recherche dans toutes les sections, noms de dossiers et sources sélectionnées. Les accents ne changent pas les résultats.</p>'+
      '<label class="mc-studio-field">Nom de dossier, section ou source'+
      '<input type="search" data-global-search placeholder="Ex. Netflix, Science-fiction, Films…" value="'+esc(globalQuery)+'" autocomplete="off"></label>'+
      '<div class="mc-studio-global-filters"><label class="mc-studio-check"><input type="checkbox" data-global-active '+(globalActiveOnly?'checked':'')+'> Uniquement les dossiers actifs</label>'+
      '<label class="mc-studio-check"><input type="checkbox" data-global-no-cover '+(globalNoCover?'checked':'')+'> Dossiers sans affiche</label></div>'+
      '<p class="mc-studio-global-count">'+(hasInput?found.total+' résultat'+(found.total>1?'s':''):'Entre une recherche ou active un filtre pour afficher les dossiers.')+'</p>'+
      '<div class="mc-studio-global-results">'+(items||'<p class="mc-studio-hint">Aucun dossier correspondant.</p>')+'</div>'+
      (found.omitted?'<p class="mc-studio-hint">+'+found.omitted+' résultats supplémentaires : précise ta recherche.</p>':'')+
      '</div>';
  }
  function renderAddonExport(){
    const inventory=addonInventoryFromDraft(draft,data(),sourceKey,folderId);
    const items=inventory.map(item=>'<div class="mc-studio-column" style="padding:12px;margin:9px 0">'+
      '<label class="mc-studio-field"><strong>'+esc(item.id)+'</strong> · '+item.sources+' sources activées'+
      '<input type="url" data-addon-manifest="'+esc(item.id)+'" spellcheck="false" autocomplete="off" '+
      'placeholder="https://mon-serveur.exemple/config/manifest.json" value="'+esc(addonManifestUrls[item.id]||'')+'"></label>'+
      '</div>').join('');
    return '<div class="mc-studio-columns"><section class="mc-studio-column"><h3>Mes extensions Kovelyx</h3>'+
      '<p class="mc-studio-hint">Inventaire des extensions utilisées dans les sources activées du profil. Le Studio ne peut pas deviner l’URL personnelle d’une extension à partir de son identifiant : colle son manifest HTTPS.</p>'+
      '<p><strong>'+inventory.length+'</strong> extensions référencées par le brouillon.</p>'+
      (items||'<p class="mc-studio-muted">Aucune source d’extension sélectionnée. Les catalogues TMDB et Trakt ne sont pas des extensions.</p>')+
      button('Télécharger le fichier JSON pour Kovelyx','addon-export')+
      '<p class="mc-studio-hint">Après téléchargement : Kovelyx → Extensions → Importer un fichier JSON d’extensions. L’app affiche une confirmation avant toute installation.</p></section>'+
      '<section class="mc-studio-column"><h3>Comprendre les catalogues vides</h3>'+
      '<p>Cloudflare synchronise les catégories et leurs sources, pas les films et séries. Les sources TMDB exigent TMDB, celles de Trakt exigent un accès Trakt, celles d’AIO Metadata exigent l’extension configurée sur chaque appareil.</p>'+
      '<p><strong>MDBList</strong> fournit surtout notes, listes personnelles et suivi ; une connexion MDBList ne répare pas automatiquement une extension AIO Metadata absente.</p>'+
      '<p class="mc-studio-hint">Un ZIP de site Internet comme ton archive de Kaptain ne constitue pas un addon installable. Un vrai manifest doit être hébergé et accessible sur HTTPS.</p>'+
      '<p class="mc-studio-hint">Les adresses configurées restent en mémoire dans cet onglet et ne sont pas incluses dans les sauvegardes Studio. Le fichier JSON téléchargé peut contenir une URL personnelle : conserve-le en privé.</p>'+
      button('Éditer le profil Kovelyx','cloud-picker')+
      '</section></div>';
  }
  function renderPreferences(){
    const currentTheme=window.MaCollectionTheme?.current?.() || 'dark';
    const themeOption=(key,label)=>'<button type="button" data-action="studio-theme" data-theme-value="'+key+
      '" aria-pressed="'+(key===currentTheme?'true':'false')+'">'+label+'</button>';
    return '<div class="mc-studio-column"><label for="mc-settings-query"><strong>Recherche dans les paramètres et le Studio</strong></label>'+
      '<input type="search" id="mc-settings-query" autocomplete="off" placeholder="Thème, profils, TMDB, affiches…" style="width:100%;box-sizing:border-box;padding:12px;border-radius:12px">'+
      '<div data-settings-results class="mc-studio-choice-bar" aria-live="polite"></div></div>'+
      '<div class="mc-studio-preference-layout">'+
      '<section class="mc-studio-column"><h3>Apparence du site</h3>'+
      '<p class="mc-studio-hint">Les réglages sont appliqués immédiatement dans ton navigateur, sans Kaptain ni serveur distant.</p>'+
      '<strong>Thème de Ma-Collection</strong>'+
      '<div class="mc-studio-choice-bar" role="group" aria-label="Thème du site">'+
      themeOption('dark','Sombre')+themeOption('light','Clair')+themeOption('high-contrast','Contraste élevé')+'</div>'+
      '<p class="mc-studio-hint">Cette préférence locale est enregistrée par Ma-Collection. Elle n’envoie aucun réglage dans le lecteur Kovelyx.</p>'+
      '<strong>Appareil utilisé pour l’aperçu</strong>'+
      '<div class="mc-studio-choice-bar" role="group" aria-label="Appareil de prévisualisation">'+
      '<button type="button" data-action="studio-preview-device" data-device-value="tv" aria-pressed="'+(previewDevice==='tv'?'true':'false')+'">Téléviseur</button>'+
      '<button type="button" data-action="studio-preview-device" data-device-value="mobile" aria-pressed="'+(previewDevice==='mobile'?'true':'false')+'">Téléphone</button></div>'+
      button('Ouvrir l’aperçu','studio-preview-open')+'</section>'+
      '<section class="mc-studio-column"><h3>Langue, filtres et compte</h3>'+
      '<p>Interface de Ma-Collection : <strong>Français</strong>. Aucun service de traduction Kaptain n’est appelé.</p>'+
      '<p class="mc-studio-hint">La région, la langue des métadonnées, les exclusions et les services sont configurés dans l’assistant. Leurs modifications n’affectent le catalogue qu’après validation.</p>'+
      button('Configurer langue, région et contenu','studio-open-customize')+
      button('Ouvrir mon compte Kovelyx','cloud-picker')+
      button('Créer un dossier personnel','create-folder')+
      '<p class="mc-studio-hint">Les paramètres avancés du lecteur (sous-titres, flux et lecture automatique) restent propres à Kovelyx. Ils ne sont pas simulés sur ce site sans contrat de synchronisation testé.</p></section>'+
      '</div>';
  }
  function renderSharing(){
    return '<div class="mc-studio-preference-layout">'+
      '<section class="mc-studio-column"><h3>Partager mon profil</h3>'+
      '<p>Transfère ta sélection, tes catégories et tes visuels sous forme de fichier portable. Aucun mot de passe ni session n’est inclus.</p>'+
      button('Télécharger mon profil JSON','export')+
      button('Sauvegarde intégrale du Studio','export-all')+
      button('Importer un profil et vérifier le contenu','studio-go-profiles')+
      '<p class="mc-studio-hint">Le fichier téléchargé conserve les sources. Les vrais films sont toujours chargés par les services TMDB, Trakt et les extensions au moment de l’ouverture dans Kovelyx.</p></section>'+
      '<section class="mc-studio-column"><h3>Mes appareils et comptes</h3>'+
      '<p>Lis, compare et copie tes collections entre profils de ton propre compte Kovelyx avec sauvegarde et vérification avant remplacement.</p>'+
      button('Ouvrir l’éditeur de mon compte Kovelyx','cloud-picker')+
      button('Préparer les extensions nécessaires','studio-go-extensions')+
      button('Examiner les différences avant application','studio-go-diff')+
      '<p class="mc-studio-hint">Le partage par URL publique et le partage familial distant ne sont pas annoncés comme opérationnels tant que le service de droits d’accès n’est pas implémenté.</p></section>'+
      '</div>';
  }
  function studioDestinations(){
    // Le rangement privilégie les mêmes parcours de travail que le site de
    // référence, sans afficher de boutons fictifs pour les réglages lecteur
    // qui n'ont pas encore de synchronisation Kovelyx.
    const tiles=[
      ['organisation','','Écran d’accueil','Organiser visuellement les rangées, les affiches et leur ordre.','canvas-open'],
      ['outils','','Éditeur rapide','Activer et modifier plusieurs dossiers en une seule opération.'],
      ['affiches','','Affiches','Comparer et remplacer les images de chaque dossier.'],
      ['recherche','','Ajouter des rangées et dossiers','Parcourir toutes les catégories et retrouver les contenus à intégrer.'],
      ['createFolder','','Créer un dossier','Créer un catalogue TMDB personnalisé, avec son affiche.','create-folder'],
      ['mes-creations','','Mes créations','Retrouver et organiser les dossiers personnels déjà créés.'],
      ['extensions','','Extensions','Inspecter les sources actives et préparer l’import dans Kovelyx.'],
      ['bibliotheque','','Galerie des visuels','Choisir une illustration indépendante parmi les modèles disponibles.'],
      ['logos-ma-art','','Logos Ma-Art','Explorer et appliquer tous les logos sauvegardés sur ton CDN.'],
      ['affiches-fr','','Affiches françaises','Importer les variantes françaises et gérer les styles.'],
      ['profils','','Sauvegardes et mises à jour','Enregistrer, restaurer et mettre à jour un profil sans perte.'],
      ['historyExport','','Bibliothèque et historique','Consulter les titres enregistrés, vus et en cours sur Kovelyx.','profile-history'],
      ['apercu','','Aperçu des appareils','Comparer la disposition sur téléphone et téléviseur.'],
      ['tuneFilters','','Filtres de contenu','Choisir les genres, plateformes, pays et exclusions de la collection.','studio-open-customize'],
      ['parametres','','Langue et préférences','Modifier le thème, les langues et l’appareil de prévisualisation.'],
      ['modifications','','Avant / Après','Vérifier ce qui change avant de publier la collection.'],
      ['import-collection','','Importer une collection','Lire et diagnostiquer une sauvegarde JSON de Kovelyx.'],
      ['setup','','Configuration rapide','Lancer l’assistant guidé pour personnaliser les catégories.','studio-open-customize'],
      ['copy','','Copier un profil','Ouvrir le compte et copier un profil Kovelyx avec sauvegarde.','cloud-picker'],
      ['partage','','Partager et transférer','Télécharger le JSON et retrouver les options de partage.']
    ];
    return tiles;
  }
  function renderHub(){
    const tiles=studioDestinations();
    // Des rubriques explicites dans l'ordre de travail, pas un tri CSS
    // qui rendrait l'ordre clavier différent de l'ordre visuel.
    const groups=[
      ['organisation','Organiser et créer','Rangées, dossiers et personnalisation de la collection.',['organisation','outils','affiches','recherche','createFolder','mes-creations']],
      ['visuels','Bibliothèque Ma-Art','Visuels, logos et variantes françaises.',['bibliotheque','logos-ma-art','affiches-fr']],
      ['configuration','Configuration et aperçu','Sources, filtres, préférences et aperçu de tes appareils.',['extensions','setup','tuneFilters','parametres','apercu']],
      ['profil','Profils, sauvegardes et transfert','Bibliothèque personnelle, imports et validation avant transfert.',['historyExport','profils','import-collection','copy','modifications','partage']]
    ];
    const renderTile=([key,icon,title,desc,action])=>'<button type="button" '+(action?'data-action="'+action+'"':'data-hub-tab="'+key+'"')+'><i aria-hidden="true">'+studioIcon(key)+'</i><strong>'+title+'</strong><small>'+desc+'</small></button>';
    const tileByKey=new Map(tiles.map(tile=>[tile[0],tile]));
    const grouped=groups.map(([id,title,description,keys])=>'<section class="mc-studio-hub-group" data-hub-group="'+id+'" aria-labelledby="mc-hub-heading-'+id+'"><header><h2 id="mc-hub-heading-'+id+'">'+title+'</h2><p>'+description+'</p></header><div class="suite-tiles">'+keys.map(key=>renderTile(tileByKey.get(key))).join('')+'</div></section>').join('');
    const rows=draft.sections.filter(s=>s.enabled);
    const count=rows.reduce((n,s)=>n+s.folders.filter(f=>f.enabled&&f.selectedKeys.length).length,0);
    return '<div class="suite-hub"><header class="suite-profile"><b aria-hidden="true">'+esc(draft.name.slice(0,1))+'</b><div><h3>'+esc(draft.name)+'</h3><small>'+rows.length+' rangées · '+count+' dossiers actifs</small></div><button type="button" data-hub-tab="profils">Changer de profil</button></header><div class="mc-studio-hub-groups">'+grouped+'</div></div>';
  }
  function renderCurations(){
    const items=window.MaCollectionCustomFolders?.readRecords?.()||[];
    const cards=items.map(item=>{
      const cover=assetUrl(item.coverImageUrl||'');
      const category=findCategory(item.categoryId);
      return '<article class="mc-studio-curation-card">'+
        (cover?'<img class="mc-studio-curation-cover" loading="lazy" src="'+esc(cover)+'" alt="">':
          '<div class="mc-studio-curation-cover mc-studio-curation-placeholder" aria-hidden="true">'+studioIcon('mes-creations')+'</div>')+
        '<div class="mc-studio-curation-details"><h4>'+esc(item.title)+'</h4>'+
        '<small>'+esc(category?.title||'Catégorie personnelle')+' · '+esc(item.type)+' · TMDB '+esc(item.tmdbId)+'</small></div>'+
        '</article>';
    }).join('');
    return '<section class="mc-studio-curations">'+
      '<header class="mc-studio-curations-header"><div><h3>Mes créations</h3>'+
      '<p>Les '+items.length+' dossiers que tu as créés, enregistrés localement dans Ma-Collection. Ils restent disponibles sans Kaptain.</p></div>'+
      button('Créer ou gérer mes dossiers','create-folder')+'</header>'+
      '<div class="mc-studio-curations-grid">'+(cards||'<p class="mc-studio-curations-empty">Aucune création enregistrée pour le moment. Utilise « Créer ou gérer mes dossiers » pour commencer.</p>')+'</div>'+
      '<p class="mc-studio-hint">Pour supprimer un dossier, ouvre le gestionnaire : il te demande confirmation et met à jour les sélections. Les dossiers du catalogue original ne sont jamais modifiés.</p>'+
      '</section>';
  }
  function renderProfiles(){
    const p=profiles.map(x=>{
      const total=x.sections.reduce((n,c)=>n+c.folders.length,0);
      const active=x.sections.filter(c=>c.enabled).length;
      return '<div class="mc-studio-saved mc-studio-profile-card">'+
        (x.avatarUrl?'<img src="'+esc(x.avatarUrl)+'" alt="" class="mc-studio-profile-picture">':
         '<span class="mc-studio-profile-initial">'+esc(x.name[0]?.toUpperCase()||'P')+'</span>')+
        '<div><strong>'+esc(x.name)+'</strong><small>'+active+' sections actives · '+total+' dossiers</small>'+
        '<small>Préréglage local · '+esc((x.updatedAt||'').slice(0,10))+'</small></div>'+
        button('Choisir →','load-profile','data-id="'+esc(x.id)+'"')+
        '</div>';
    }).join('');
    const name=esc(draft?.name||''),avatar=esc(draft?.avatarUrl||'');
    const cards=backups.map(b=>{
      const time=new Date(b.createdAt);
      const when=Number.isFinite(time.getTime())?
        time.toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'}):b.createdAt.slice(0,16);
      return '<div class="mc-studio-backup-item">'+
        '<span class="mc-studio-backup-symbol" aria-hidden="true">↶</span>'+
        '<div class="mc-studio-backup-info"><strong>'+esc(b.name)+'</strong>'+
        '<small>'+esc(when)+' · '+(b.kind==='before-apply'?'Automatique avant application':'Manuelle')+'</small></div>'+
        '<div class="mc-studio-backup-actions">'+
        button('Restaurer','backup-load','data-id="'+esc(b.id)+'"')+
        button('Exporter','backup-export','data-id="'+esc(b.id)+'"')+
        button('Supprimer','backup-delete','data-id="'+esc(b.id)+'"')+
        '</div></div>';
    }).join('');
    const backupsHtml='<section class="mc-studio-backups" aria-label="Historique de sauvegardes">'+
      '<div class="mc-studio-backups-head"><div><h3>Historique de sauvegardes</h3>'+
      '<p class="mc-studio-hint">Jusqu’à 8 sauvegardes dans ce navigateur, même après fermeture. '+
      'Une copie est créée automatiquement avant chaque application. Aucun compte tiers n’est nécessaire.</p></div>'+
      button('Sauvegarder ce brouillon','backup-now')+'</div>'+
      (backupError?'<p class="mc-studio-backup-error" role="alert">'+esc(backupError)+'</p>':'')+
      '<div class="mc-studio-backups-list">'+(cards||'<p class="mc-studio-hint">Aucune sauvegarde pour le moment.</p>')+'</div>'+
      '<p class="mc-studio-hint">« Restaurer » charge un brouillon sans modifier immédiatement ta collection. '+
      'Pour copier une sauvegarde vers un autre appareil, utilise « Exporter » puis « Importer un profil ».</p></section>';
    return '<section class="mc-picker"><h3>Choisir un profil à organiser</h3><p>Ouvre un profil enregistré sur cet appareil ou retrouve les profils de ton compte Kovelyx.</p>'+
      button('Profils de mon compte Kovelyx','cloud-picker')+
      '<div class="mc-picker-grid">'+(p||'<p>Aucun profil enregistré sur cet appareil.</p>')+'</div></section><div class="mc-studio-profile-layout"><div class="mc-studio-column"><div class="mc-studio-heading"><strong>Profil en cours</strong></div>'+
      '<label class="mc-studio-field">Nom du profil<input type="text" data-profile-name maxlength="60" value="'+name+'"></label>'+
      '<label class="mc-studio-field">Avatar du profil (facultatif)<input type="url" data-avatar value="'+avatar+'" placeholder="URL HTTPS de l’avatar"></label>'+
      '<label class="mc-studio-check"><input type="checkbox" data-sync-quick '+(draft.syncQuickEditor?'checked':'')+'> Reporter le nom et l’avatar dans les réglages de l’éditeur rapide lors de l’application</label>'+
      (avatar?'<img class="mc-studio-avatar" src="'+avatar+'" alt="Avatar du profil">':'')+
      '<div class="mc-studio-actions-grid">'+button('Nouveau profil','new')+button('Dupliquer','duplicate')+button('Enregistrer','save')+
      button('Supprimer le profil','delete')+button('Annuler le brouillon','reset')+'</div>'+
      '<p class="mc-studio-hint">Maximum '+STUDIO_LIMIT+' profils dans ce navigateur. Aucun identifiant Nuvio, secret ou clé API n’est conservé dans ces préréglages.</p></div>'+
      '<div class="mc-studio-column"><div class="mc-studio-heading"><strong>Importer ou exporter un profil</strong>'+badge(profiles.length+'/'+STUDIO_LIMIT)+'</div>'+
      '<div class="mc-studio-actions-grid">'+button('Exporter ce profil (.json)','export')+
      button('Importer un profil (.json)','import')+
      button('Tout sauvegarder (.json)','export-all')+
      button('Restaurer une archive (.json)','restore-all')+'</div>'+
      '<input data-file type="file" accept="application/json,.json" hidden>'+
      '<input data-recovery-file type="file" accept="application/json,.json" hidden>'+
      '<p class="mc-studio-hint">L’export et l’import transportent tes préférences vers un autre appareil. Ils ne modifient pas les comptes des applications.</p></div></div>'+backupsHtml;
  }
  function draw(){
    if(!root||!draft)return;
    const body=html();if(!body)return;
    const didNavigate=tab!==previousTab;
    const restore=didNavigate?null:captureView(body);
    previousTab=tab;
    root.querySelector('.mc-studio-title').textContent=draft.name;
    const heading=root.querySelector('[data-studio-context-title]');
    if(heading)heading.textContent=STUDIO_WORKSPACE_TITLES[tab]||'Mon Studio';
    const context=root.querySelector('[data-studio-context-subtitle]');
    if(context)context.textContent=tab==='accueil'
      ?'Tous tes outils de personnalisation, dans un seul espace.'
      : 'Brouillon local · rien n’est envoyé avant confirmation.';
    root.querySelectorAll('[data-tab]').forEach(x=>{x.classList.toggle('active',x.dataset.tab===tab);x.setAttribute('aria-selected',String(x.dataset.tab===tab));x.tabIndex=x.dataset.tab===tab?0:-1;});
    root.classList.toggle('hub-open',tab==='accueil');
    root.querySelector('.mc-studio-context')?.classList.toggle('mc-studio-at-home',tab==='accueil');
    const back=root.querySelector('[data-action="studio-home"].mc-studio-back');
    if(back)back.hidden=tab==='accueil';
    const markup=(tab==='accueil'?renderHub():tab==='mes-creations'?renderCurations():tab==='organisation'?(cinemaMode?renderStudioCanvas(draft,{activeOnly:cinemaActiveOnly,expanded:cinemaExpanded,resolveImage:url=>localGenreCovers.get(url)||url}):renderSections()):tab==='affiches'?renderArtwork():tab==='apercu'?renderPreview():tab==='recherche'?renderGlobalSearch():tab==='modifications'?renderChanges():tab==='outils'?renderWorkshop():tab==='bibliotheque'?renderArtLibrary():tab==='logos-ma-art'?renderMaArtLogos():tab==='affiches-fr'?renderFrenchArt():tab==='import-collection'?renderCollectionImport():tab==='extensions'?renderAddonExport():tab==='parametres'?renderPreferences():tab==='partage'?renderSharing():renderProfiles());
    if(didNavigate)body.innerHTML=markup;else renderView(body,markup);
    bindArchivedPreviews(body);
    for(const img of body.querySelectorAll('[data-carousel-art]')){
      const path=img.dataset.carouselArt;
      const ready=()=>{
        if(!img.isConnected)return;
        archiveResolved.set(path,img.currentSrc||img.src);rememberArt(path,img.currentSrc||img.src);
        if(img.closest('.mc-look.current')){
          const apply=body.querySelector('[data-action="art-use"]');
          if(apply&&!isArchivedSelection(folder()?.artwork?.coverImageUrl,path))apply.disabled=false;
        }
      };
      let retried=false;
      img.addEventListener('load',ready);
      img.addEventListener('error',()=>{
        if(!img.isConnected)return;
        if(!retried){retried=true;const other=isArchivedSelection(img.src,path)&&img.src===archivedUrl(path,1)?0:1;img.src=archivedUrl(path,other);return;}
        archiveFailed.add(path);
        img.closest('.mc-look')?.classList.add('is-unavailable');
      });
      if(img.complete&&img.naturalWidth>0)ready();
    }
    if(restore)restore();else{body.scrollTop=0;animateScreen(body);}
    const undo=root.querySelector('[data-action="undo-apply"]');if(undo)undo.hidden=!undoLast;
    const status=root.querySelector('.mc-studio-status');if(status)status.textContent=message;
  }
  function redrawSearchField(el,selector,assign){
    assign(el.value);
    scheduleSearch(el,()=>{if(root&&!root.hidden)draw();});
  }
  function change(e){
    if(!draft)return;
    const el=e.target;
    try{
      if(el.matches('[data-canvas-folder-toggle]')){
        const sec=draft.sections.find(s=>s.id===el.dataset.section);
        const target=sec?.folders.find(f=>f.id===el.dataset.canvasFolderToggle);
        if(!target)return;
        target.enabled=el.checked;
        if(el.checked&&!target.selectedKeys.length)target.selectedKeys=(findFolder(sec.id,target.id)?.sources||[]).map(sourceKey);
        message='Dossier '+(el.checked?'activé':'désactivé')+' dans le brouillon.';
        draw();return;
      }
      if(el.matches('[data-addon-manifest]')){
        addonManifestUrls[el.dataset.addonManifest]=el.value.trim();
        message='Adresse conservée uniquement pour cette session. Aucun addon installé ou envoyé.';
        const status=root.querySelector('.mc-studio-status');if(status)status.textContent=message;
        return;
      }
      if(el.matches('[data-search]')){redrawSearchField(el,'[data-search]',v=>query=v);return;}
      if(el.matches('[data-global-search]')){redrawSearchField(el,'[data-global-search]',v=>globalQuery=v);return;}
      if(el.matches('[data-global-active]')){globalActiveOnly=el.checked;draw();return;}
      if(el.matches('[data-global-no-cover]')){globalNoCover=el.checked;draw();return;}
      if(el.matches('[data-fr-style]')){frStyle=el.value;draw();return;}
      if(el.matches('[data-fr-section]')){frSection=el.value;draw();return;}
      if(el.matches('[data-fr-active]')){frActiveOnly=el.checked;draw();return;}
      if(el.matches('[data-generated-style]')){generatedStyle=el.value;return;}
      if(el.matches('[data-collection-file]')){inspectBackup(el.files[0]);el.value='';return;}
      if(el.matches('[data-fr-file]')){importFrenchArt(el.files[0]);el.value='';return;}
      if(el.matches('[data-library-search]')){redrawSearchField(el,'[data-library-search]',v=>{libraryQuery=v;libraryPage=0;});return;}
      if(el.matches('[data-archive-query]')){redrawSearchField(el,'[data-archive-query]',v=>{archiveQuery=v;archivePage=0;});return;}
      if(el.matches('[data-archive-language],[data-art-language]')){archiveLanguage=['all','fr','original'].includes(el.value)?el.value:'all';archiveStyle='all';archiveGroup='all';archivePage=0;artLookIndex=0;draw();if(archiveLanguage==='fr'&&!artIndexState().frenchCount)void loadPublishedStudioArt(true);return;}
      if(el.matches('[data-archive-group]')){archiveGroup=el.value;archivePage=0;draw();return;}
      if(el.matches('[data-logo-search]')){redrawSearchField(el,'[data-logo-search]',v=>{logoQuery=v;logoPage=0;});return;}
      if(el.matches('[data-logo-group]')){logoGroup=el.value;logoPage=0;draw();return;}
      if(el.matches('[data-library-filter]')){libraryFilter=el.value;libraryPage=0;draw();return;}
      if(el.matches('[data-library-kind]')){libraryKind=el.value;libraryPage=0;draw();return;}
      if(el.matches('[data-workshop-search]')){redrawSearchField(el,'[data-workshop-search]',v=>workshopSearch=v);return;}
      if(el.matches('[data-workshop-section]')){workshopSection=el.value;draw();return;}
      if(el.matches('[data-workshop-target]')){const k=el.dataset.workshopTarget;if(el.checked)workshopSelected.add(k);else workshopSelected.delete(k);draw();return;}
      if(el.matches('[data-workshop-mode]')){workshopMode=el.value;draw();return;}
      if(el.matches('[data-workshop-sortsections]')){workshopSortSections=el.checked;draw();return;}
      if(el.matches('[data-workshop-sortfolders]')){workshopSortFolders=el.checked;draw();return;}
      if(el.matches('[data-art-section]')){
        pickSection(el.value);artLookIndex=0;artSearch='';showBatch=false;draw();return;
      }
      if(el.matches('[data-art-search]')){
        redrawSearchField(el,'[data-art-search]',v=>artSearch=v);return;
      }
      if(el.matches('[data-art-other]')){artMoreOnly=el.checked;draw();return;}
      if(el.matches('[data-art-needs]')){artNeedsAttention=el.checked;draw();return;}
      if(el.matches('[data-section-toggle]')){const item=draft.sections.find(x=>x.id===el.dataset.sectionToggle);if(item)setCategoryEnabled(item,el.checked);return;}
      if(el.matches('[data-folder-toggle]')){const f=section()?.folders.find(x=>x.id===el.dataset.folderToggle);if(f){f.enabled=el.checked;if(f.enabled&&!f.selectedKeys.length)f.selectedKeys=(findFolder(section().id,f.id)?.sources||[]).map(sourceKey);}draw();return;}
      if(el.matches('[data-section-label]')){section().label=cleanLabel(el.value);draw();return;}
      if(el.matches('[data-folder-label]')){folder().label=cleanLabel(el.value);draw();return;}
      if(el.matches('[data-profile-name]')){draft.name=cleanLabel(el.value,60);draw();return;}
      if(el.matches('[data-avatar]')){draft.avatarUrl=assetUrl(el.value);draw();return;}
      if(el.matches('[data-sync-quick]')){draft.syncQuickEditor=el.checked;draw();return;}
      if(el.matches('[data-art]')){folder().artwork[el.dataset.art]=assetUrl(el.value);draw();return;}
      if(el.matches('[data-shape]')){if(STUDIO_SHAPES.includes(el.value))folder().shape=el.value;draw();return;}
      if(el.matches('[data-flag]')){folder()[el.dataset.flag]=el.checked;draw();return;}
      if(el.matches('[data-source]')){
        const f=folder(),key=el.dataset.source,set=new Set(f.selectedKeys);
        if(el.checked)set.add(key);else set.delete(key);
        f.selectedKeys=[...set];f.enabled=set.size>0;draw();return;
      }
      if(el.matches('[data-recovery-file]')){importAllRecovery(el.files[0]);el.value='';return;}
      if(el.matches('[data-file]')){importProfile(el.files[0]);el.value='';}
    }catch(error){message=error.message;draw();}
  }
  async function click(e){
    const btn=e.target.closest('[data-action]');if(!btn)return;
    const a=btn.dataset.action,id=btn.dataset.id;
    if(artApplying&&['archive-use','art-use','art-row-style','apply'].includes(a))return;
    if(a==='canvas-open'){tab='organisation';cinemaMode=true;message='';draw();}
    else if(a==='canvas-open-list'){cinemaMode=false;draw();}
    else if(a==='canvas-open-preview'){tab='apercu';message='';draw();}
    else if(a==='canvas-toggle-active'){cinemaActiveOnly=!cinemaActiveOnly;draw();}
    else if(a==='canvas-expand'){
      const sectionId=btn.dataset.section;
      if(cinemaExpanded.has(sectionId))cinemaExpanded.delete(sectionId);else cinemaExpanded.add(sectionId);
      draw();
    }
    else if(a==='canvas-edit-row'){
      const sectionId=btn.dataset.section;
      if(draft.sections.some(s=>s.id===sectionId)){
        pickSection(sectionId);cinemaMode=false;query='';draw();
      }
    }
    else if(a==='canvas-art'){
      const sectionId=btn.dataset.section;
      if(draft.sections.some(s=>s.id===sectionId&&s.folders.some(f=>f.id===id))){
        pickSection(sectionId);selectedFolder=id;artLookIndex=0;tab='affiches';message='';draw();
      }
    }
    else if(a==='canvas-section-up'||a==='canvas-section-down'){
      move(draft.sections,btn.dataset.section,a==='canvas-section-up'?-1:1);
    }
    else if(a==='canvas-folder-up'||a==='canvas-folder-down'){
      const sectionId=btn.dataset.section,sec=draft.sections.find(s=>s.id===sectionId);
      if(sec&&sec.folders.some(f=>f.id===id)){
        pickSection(sectionId);selectedFolder=id;
        move(sec.folders,id,a==='canvas-folder-up'?-1:1);
      }
    }
    else if(a==='section'){pickSection(id);query='';draw();}
    else if(a==='folder'){selectedFolder=id;tab='affiches';draw();}
    else if(a==='goto-art'){tab='affiches';draw();}
    else if(a==='archive-kind'){if(ARTWORK_KINDS[id]){archiveKind=id;archivePage=0;draw();}}
    else if(a==='archive-style'){if(VAULT_STYLES.some(([k])=>k===id)){archiveStyle=id;archivePage=0;draw();}}
    else if(a==='archive-shape'){if(['all','landscape','poster'].includes(id)){archiveShape=id;archivePage=0;draw();}}
    else if(a==='archive-motion'){archiveMotion=!archiveMotion;draw();}
    else if(a==='archive-retry'){loadPublishedStudioArt(true);draw();}
    else if(a==='archive-zoom'){const url=btn.dataset.url;if(url&&archiveInventory().some(x=>isArchivedSelection(url,x.path)))showArchiveZoom(url,btn.closest('[data-archive-card]')?.querySelector('strong')?.textContent||'Illustration');}
    else if(a==='archive-zoom-close'){root.querySelector('.mc-vault-lightbox')?.remove();}
    else if(a==='archive-motion-preview'){
      const path=btn.dataset.path,url=archiveResolved.get(path)||archivedUrl(path);
      if(archiveMotion&&url&&archiveInventory().some(x=>x.kind==='animation'&&x.path===path))showArchiveZoom(url,'Animation du visuel');
    }
    else if(a==='archive-toggle'){archiveAll=!archiveAll;archiveGroup='all';archiveFavoritesOnly=false;archivePage=0;draw();}
    else if(a==='archive-favorites'){
      archiveFavoritesOnly=!archiveFavoritesOnly;
      if(archiveFavoritesOnly){archiveAll=true;archiveGroup='all';archiveQuery='';archiveStyle='all';archiveShape='all';}
      archivePage=0;draw();
    }
    else if(a==='archive-favorite'){
      const path=btn.dataset.path;
      if(!archiveInventory().some(x=>x.path===path))return;
      if(archiveFavorites.has(path))archiveFavorites.delete(path);else if(archiveFavorites.size<10000)archiveFavorites.add(path);
      let stored=false;try{stored=writeArtFavorites(window.localStorage,archiveFavorites);}catch{}
      if(!stored)message='Favoris conservés pour cette session seulement : stockage local indisponible.';
      draw();
    }
    else if(a==='archive-prev'){archivePage=Math.max(0,archivePage-1);draw();}
    else if(a==='archive-next'){archivePage++;draw();}
    else if(a==='archive-use'){
      try{
        const f=folder(),item=archiveItems(f,findFolder(selectedSection,selectedFolder)).find(x=>x.path===btn.dataset.path&&x.kind===btn.dataset.kind);
        const url=btn.dataset.url||'';
        if(!f||!item||btn.disabled||!isArchivedSelection(url,item.path))throw Error('Image non chargée.');
        const safe=assetUrl(url);
        if(!safe)throw Error('Image invalide.');
        if(item.kind==='cover'){await applySelectedArt(f,item);return;}
        f.artwork[ARTWORK_KINDS[item.kind].field]=safe;
        if(item.kind==='animation')f.focusGifEnabled=true;
        artLookIndex=0;message='Visuel sélectionné. Applique le profil pour le conserver.';draw();
      }catch(e){message=e.message;draw();}
    }
    else if(a==='art-open-library'){
      archiveAll=true;archiveKind='cover';archiveStyle='all';archiveShape='all';archiveQuery='';archiveGroup='all';archiveFavoritesOnly=false;archivePage=0;
      tab='bibliotheque';draw();
    }
    else if(a==='art-folder'){
      if(section()?.folders.some(f=>f.id===id)){selectedFolder=id;artLookIndex=0;draw();}
    }
    else if(a==='art-prev'||a==='art-next'){
      const looks=availableLooks(folder(),findFolder(selectedSection,selectedFolder));
      if(looks.length>1)artLookIndex=(artLookIndex+(a==='art-next'?1:-1)+looks.length)%looks.length;
      draw();
    }
    else if(a==='art-select'){
      const i=Number(id),looks=availableLooks(folder(),findFolder(selectedSection,selectedFolder));
      if(Number.isInteger(i)&&i>=0&&i<looks.length){artLookIndex=i;draw();}
    }
    else if(a==='art-add'){
      const f=folder();if(!f)return;
      const input=window.prompt('Adresse HTTPS de ta nouvelle affiche (Ma-Art recommandé) :','https://ma-art-images-static.mailpromahe.workers.dev/media/');
      if(input===null)return;
      try{
        const url=assetUrl(input);
        if(!url)throw Error('Adresse vide.');
        f.looks ||= [];
        if(!f.looks.some(x=>x.url===url))f.looks.push({label:'Image personnelle '+(f.looks.length+1),url});
        archiveLanguage='all';
        const look=availableLooks(f,findFolder(selectedSection,selectedFolder));
        artLookIndex=look.findIndex(x=>x.url===url);
        message='Image ajoutée au brouillon. Utilise « Utiliser cette affiche » pour la sélectionner.';
      }catch(e){message='Lien refusé : '+e.message;}
      draw();
    }
    else if(a==='art-row-style'){
      const f=folder(),sec=section(),item=availableLooks(f,findFolder(selectedSection,selectedFolder))[artLookIndex];
      if(!sec||!item?.archive||!vaultStyle(item.archive))return;
      if(!window.confirm('Appliquer les véritables variantes de ce style à la rangée ? Les dossiers sans correspondance ne seront pas modifiés.'))return;
      const inventory=archiveInventory(),targetDraft=draft;
      const planned=sec.folders.map(folder=>({folder,entry:matchingStyle(inventory,folder,findFolder(sec.id,folder.id)||{},item.archive)})).filter(x=>x.entry);
      if(!planned.length){message='Aucune variante correspondante.';draw();return;}
      artApplying=true;message='Vérification de '+planned.length+' variantes de la rangée…';draw();
      let done=0;
      try{
        // Petits lots pour ne pas saturer le réseau mobile.
        for(let k=0;k<planned.length;k+=3){
          const batch=planned.slice(k,k+3);
          const packs=await Promise.all(batch.map(x=>prepareArtPack(x.entry,inventory,{motion:archiveMotion})));
          if(draft!==targetDraft||root?.hidden)return;
          for(let n=0;n<batch.length;n++)if(packs[n]&&applyArtPack(batch[n].folder,packs[n]))done++;
        }
        message=done+' dossiers mis à jour avec leurs vrais visuels. '+(sec.folders.length-done)+' conservés.';
      }catch(e){message=done+' dossiers mis à jour. '+e.message;}
      finally{artApplying=false;if(draft===targetDraft&&!root?.hidden){artLookIndex=0;draw();}}
    }
    else if(a==='art-use'){
      const f=folder(),items=availableLooks(f,findFolder(selectedSection,selectedFolder));
      if(!f||!items[artLookIndex])return;
      const item=items[artLookIndex];
      if(item.archive){await applySelectedArt(f,item.archive);return;}
      f.artwork.coverImageUrl=assetUrl(item.url);artLookIndex=0;
      message='Affiche choisie. Applique ensuite le profil pour l’utiliser dans l’export.';draw();
    }
    else if(a==='art-remove'){
      const f=folder(),items=availableLooks(f,findFolder(selectedSection,selectedFolder));
      if(!f||!items[artLookIndex])return;
      f.looks=(f.looks||[]).filter(x=>x.url!==items[artLookIndex].url);
      artLookIndex=0;message='Variante retirée de ce profil, sans supprimer le fichier original.';draw();
    }
    else if(a==='global-edit'){
      if(btn.dataset.section)pickSection(btn.dataset.section);
      if(id && section()?.folders.some(f=>f.id===id)){selectedFolder=id;tab='affiches';}
      else tab='organisation';
      draw();
    }
    else if(a==='undo-apply')undoApplication();
    else if(a==='preview-device'){if(id==='tv'||id==='mobile'){previewDevice=id;draw();}}
    else if(a==='preview-edit'){
      if(btn.dataset.section)pickSection(btn.dataset.section);
      if(id&&section()?.folders.some(f=>f.id===id)){selectedFolder=id;tab='affiches';}
      else tab='organisation';
      draw();
    }
    else if(a==='fr-template')exportFrenchTemplate();
    else if(a==='fr-import')root.querySelector('[data-fr-file]')?.click();
    else if(a==='fr-remove')removeFrenchArt();
    else if(a==='fr-undo'){
      if(frUndo){draft=frUndo;frUndo=null;message='Changement de pack français annulé dans le brouillon.';draw();}
    }
    else if(a==='fr-apply'){
      try{
        if(!frPack)throw Error('Aucun pack français sélectionné.');
        const opts={style:frStyle,sectionId:frSection,activeOnly:frActiveOnly};
        const forecast=planFrenchPack(draft,frPack,opts);
        if(!forecast.changes.length)return;
        const old=copy(draft),result=applyFrenchPack(draft,frPack,opts);
        frUndo=old;
        message=result.changed+' affiche(s) françaises choisie(s) dans le brouillon. '+result.missing+' dossiers sans traduction conservés.';
        draw();
      }catch(error){message='Impossible d’appliquer le pack français : '+error.message;draw();}
    }
    else if(a==='maart-logo-target'){tab='affiches';draw();}
    else if(a==='maart-logo-undo'){
      if(logoUndo){draft=logoUndo;logoUndo=null;message='Logo précédent restauré dans le brouillon.';draw();}
    }
    else if(a==='maart-logo-next'){if(logoResults().hasNext)logoPage++;draw();}
    else if(a==='maart-logo-prev'){logoPage=Math.max(0,logoPage-1);draw();}
    else if(a==='maart-logo-use'){
      try{
        const item=logoRows().find(x=>x.path===btn.dataset.path);
        if(!item)throw Error('Ce logo est introuvable dans l’archive.');
        const previous=copy(draft);
        const result=applyMaArtLogo(draft,selectedSection,selectedFolder,item);
        if(result.changed)logoUndo=previous;
        message=result.changed?'Logo « '+item.label+' » choisi pour le dossier. Affiches, GIF et sources conservés.':'Ce logo est déjà utilisé.';
        draw();
      }catch(error){message='Logo non appliqué : '+error.message;draw();}
    }
    else if(a==='library-target'){tab='affiches';draw();}
    else if(a==='library-logos'){tab='logos-ma-art';draw();}
    else if(a==='library-next'){libraryPage++;draw();}
    else if(a==='library-prev'){libraryPage=Math.max(0,libraryPage-1);draw();}
    else if(a==='library-undo'){
      if(libraryUndo){draft=libraryUndo;libraryUndo=null;message='Choix de visuel annulé dans le brouillon.';draw();}
    }
    else if(a==='library-use'){
      try{
        const candidates=searchStudioArtworks(listStudioArtworks(draft,originals||{}),libraryQuery,{sectionId:libraryFilter,kind:libraryKind,limit:72,offset:libraryPage*72}).results;
        const item=candidates[Number(btn.dataset.index)];
        if(!item)throw Error('Visuel non disponible : recharge la recherche.');
        if(!section()?.folders.some(f=>f.id===selectedFolder))throw Error('Choisis d’abord le dossier cible dans « Affiches & sources ».');
        const snapshot=copy(draft);
        const result=useStudioArtwork(draft,selectedSection,selectedFolder,item);
        if(result.changed)libraryUndo=snapshot;
        message=result.changed?'Visuel '+item.kindLabel.toLocaleLowerCase('fr')+' sélectionné pour '+folder().label+'. Les autres images et les sources sont conservées.':'Ce visuel est déjà sélectionné.';
        draw();
      }catch(error){message='Affiche refusée : '+error.message;draw();}
    }
    else if(a==='workshop-select-visible'){
      for(const x of workshopFolders().slice(0,100))workshopSelected.add(x.key);
      message='Dossiers affichés ajoutés à la sélection.';draw();
    }
    else if(a==='workshop-clear'){workshopSelected.clear();message='Sélection effacée.';draw();}
    else if(a==='workshop-undo'){
      if(workshopUndo){draft=workshopUndo;workshopUndo=null;message='Dernière opération de l’atelier annulée dans le brouillon.';draw();}
    }
    else if(a==='workshop-tidy'){
      try{
        const opts={mode:workshopMode,sections:workshopSortSections,folders:workshopSortFolders};
        const plan=studioTidy(draft,opts,true);
        if(!plan.changed)return;
        workshopUndo=copy(draft);
        const result=studioTidy(draft,opts,false);
        message='Rangement appliqué uniquement au brouillon : '+result.sectionsMoved+' sections et '+result.foldersMoved+' dossiers déplacés.';
        draw();
      }catch(error){message='Rangement refusé : '+error.message;draw();}
    }
    else if(a==='workshop-apply'||a==='workshop-copy'){
      try{
        const keys=[...workshopSelected],opts={};
        if(a==='workshop-copy'){
          if(!section()?.folders.some(f=>f.id===selectedFolder))throw Error('Sélectionne d’abord le dossier source dans « Affiches & sources ».');
          opts.copyFrom=studioFolderKey(selectedSection,selectedFolder);
          opts.copyArtwork=!!root.querySelector('[data-workshop-copy-art]')?.checked;
          if(opts.copyArtwork&&!window.confirm('Remplacer volontairement les affiches, fonds, logos et GIF de tous les dossiers sélectionnés par ceux du dossier source ?'))return;
        }else{
          const shape=root.querySelector('[data-workshop-shape]')?.value||'';
          if(shape)opts.shape=shape;
          for(const [field,prop] of [['hideTitle','hide'],['focusGlowEnabled','glow'],['focusGifEnabled','gif']]){
            const value=root.querySelector('[data-workshop-'+prop+']')?.value;
            if(value==='true'||value==='false')opts[field]=value==='true';
          }
        }
        const before=copy(draft),result=studioApplyBatch(draft,keys,opts);
        workshopUndo=before;
        message=result.changed+' dossier(s) modifié(s) sur '+result.selected+' sélectionnés. Aucune source supprimée. Clique sur Appliquer le profil pour exporter.';
        draw();
      }catch(error){message='Modification en lot refusée : '+error.message;draw();}
    }
    else if(a==='batch-open'){showBatch=true;draw();}
    else if(a==='batch-close'){showBatch=false;draw();}
    else if(a==='batch-apply'){
      const sec=section();if(!sec)return;
      const shape=root.querySelector('[data-batch-shape]')?.value;
      if(!STUDIO_SHAPES.includes(shape))return;
      const hide=!!root.querySelector('[data-batch-title]')?.checked;
      const glow=!!root.querySelector('[data-batch-glow]')?.checked;
      const motion=!!root.querySelector('[data-batch-motion]')?.checked;
      for(const folder of sec.folders){
        folder.shape=shape;
        folder.hideTitle=hide;
        folder.focusGlowEnabled=glow;
        folder.focusGifEnabled=motion && !!folder.artwork.focusGifUrl;
      }
      showBatch=false;
      message='Réglages appliqués aux '+sec.folders.length+' dossiers du brouillon. Chaque affiche est préservée.';
      draw();
    }
    else if(a==='section-up'||a==='section-down')move(draft.sections,id,a==='section-up'?-1:1);
    else if(a==='folder-up'||a==='folder-down')move(section().folders,id,a==='folder-up'?-1:1);
    else if(a==='original-art'){
      const f=folder(),real=findFolder(selectedSection,selectedFolder);
      for(const k of STUDIO_FIELDS)f.artwork[k]=String(originals?.[f.id]?.[k]||real?.[k]||'');
      f.shape=originals?.[f.id]?.tileShape||real?.tileShape||'LANDSCAPE';draw();
    }
    else if(a==='diff-organisation'){tab='organisation';draw();}
    else if(a==='diff-artworks'){tab='affiches';draw();}
    else if(a==='backup-now')saveManualBackup();
    else if(a==='backup-load')loadBackup(id);
    else if(a==='backup-export')exportBackup(id);
    else if(a==='backup-delete')deleteBackup(id);
    else if(a==='new')create();
    else if(a==='duplicate')duplicate();
    else if(a==='save'){saveCurrent();draw();}
    else if(a==='delete')remove();
    else if(a==='reset')reset();
    else if(a==='cloud-picker'){window.MaCollectionProfileEditor?.open({account:true});}
    else if(a==='tmdb-lock'||a==='catalogue-sync'){
      close();
      await window.MaCollectionCloudPush.open({tmdbOnly:a==='tmdb-lock'});
    }
    else if(a==='profile-history'){close();window.MaCollectionProfileHistory?.open();}
    else if(a==='studio-menu'||a==='studio-hub-menu'){setNavigation(!navigationOpen);if(navigationOpen)root.querySelector('.mc-studio-tabs [data-tab].active')?.focus();}
    else if(a==='studio-go-collection'){close();window.hideTitleScreen?.();}
    else if(a==='studio-home'){setNavigation(false);tab='accueil';message='';draw();}
    else if(a==='studio-go-profiles'){tab='profils';draw();}
    else if(a==='studio-go-extensions'){tab='extensions';draw();}
    else if(a==='studio-go-diff'){tab='modifications';draw();}
    else if(a==='studio-preview-open'){tab='apercu';draw();}
    else if(a==='studio-theme'){
      const value=btn.dataset.themeValue;
      if(!['dark','light','high-contrast'].includes(value))return;
      window.MaCollectionTheme?.set?.(value);
      message='Thème '+(value==='dark'?'sombre':value==='light'?'clair':'contraste élevé')+' activé localement.';
      draw();
    }
    else if(a==='studio-preview-device'){
      const value=btn.dataset.deviceValue;
      if(value!=='tv'&&value!=='mobile')return;
      previewDevice=value;message='Aperçu '+(value==='tv'?'téléviseur':'téléphone')+' sélectionné.';draw();
    }
    else if(a==='studio-open-customize'){
      if(!window.startCustomize){message='Assistant introuvable. Recharge Ma-Collection.';draw();return;}
      const baseline=getBase();
      if(JSON.stringify(draft)!==JSON.stringify(baseline)&&
        !window.confirm('Ton brouillon Studio n’a pas été appliqué. Ouvrir l’assistant sans publier ces modifications ?'))return;
      close();
      window.startCustomize();
    }
    else if(a==='addon-export'){
      try{
        const inventory=addonInventoryFromDraft(draft,data(),sourceKey,folderId);
        const file=buildAddonManifestFile(inventory,addonManifestUrls);
        download('Kovelyx-Extensions-Ma-Collection.json',JSON.stringify(file,null,2));
        message=file.addons.length+' URL de manifests exportée(s) sans connexion à Kaptain.';
      }catch(error){message=error.message||'Export d’extensions impossible.';}
      draw();
    }
    else if(a==='load-profile')choose(id);
    else if(a==='export')exportProfile();
    else if(a==='export-all')exportAllRecovery();
    else if(a==='restore-all')root.querySelector('[data-recovery-file]')?.click();
    else if(a==='import')root.querySelector('[data-file]')?.click();
    else if(a==='create-folder'){
      if(window.MaCollectionCustomFolders?.open){
        // Comparer au vrai brouillon d'ouverture : getBase() réattribue des
        // métadonnées dynamiques et peut signaler une modification fictive.
        if(JSON.stringify(draft)!==baseDraftSignature &&
          !window.confirm('Tu as des modifications non publiées dans le Studio. Ouvrir le gestionnaire sans les appliquer ?'))return;
        close();
        window.MaCollectionCustomFolders.open();
      }else{
        message='La création de dossiers est indisponible. Recharge la page.';
        draw();
      }
    }
    else if(a==='generate-cover'||a==='generate-section'){
      const targets=a==='generate-section'?section()?.folders:[folder()];
      if(!targets?.length||!targets[0])return;
      if(a==='generate-section'&&!window.confirm('Créer des affiches originales pour les '+targets.length+' dossiers de cette section dans le brouillon ?'))return;
      frUndo=copy(draft);
      for(const f of targets){f.artwork.coverImageUrl=makeFolderArt(f.label,generatedStyle,f.shape);f.hideTitle=true;}
      message=targets.length+' affiche(s) créée(s) localement. Applique le profil pour les exporter.';draw();
    }
    else if(a==='collection-download'&&collectionImportPlan){download('Ma-Collection-Kovelyx-migree.json',JSON.stringify(collectionImportPlan.collection,null,2));}
    else if(a==='collection-file')root.querySelector('[data-collection-file]')?.click();
    else if(a==='collection-load'&&collectionImportPlan){
      if(!window.confirm('Charger la migration dans le brouillon ? Les sources seront celles du catalogue actuel de Ma-Collection. Les éléments sans correspondance ne seront pas sélectionnés.'))return;
      draft=copy(collectionImportPlan.draft);pickSection();tab='organisation';
      message='Collection chargée dans le brouillon. Vérifie les sources et les visuels, puis applique le profil avant de l’envoyer à Kovelyx.';draw();
    }
    else if(a==='apply')apply();
    else if(a==='close')close();
  }
  function mount(){
    root=document.createElement('div');
    root.id='mc-studio-root';root.className='mc-studio-overlay';root.hidden=true;
    root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
    root.setAttribute('aria-labelledby','mc-studio-heading');
    root.innerHTML='<div class="mc-studio-panel mc-studio-workspace">'+
      '<header class="mc-studio-header mc-studio-cockpit" aria-label="Navigation principale du Studio">'+
      '<div class="mc-studio-header-left"><button type="button" class="mc-studio-menu-button" data-action="studio-menu" aria-label="Ouvrir les rubriques du Studio" aria-expanded="false" aria-controls="mc-studio-navigation"><span aria-hidden="true">☰</span></button></div>'+
      '<nav class="mc-studio-top-links" aria-label="Outils principaux">'+
      '<div class="mc-studio-top-branch"><button type="button" data-action="studio-go-collection">Collection</button>'+
      '<button type="button" data-action="studio-home" aria-current="page">Studio</button></div>'+
      '<button type="button" class="mc-studio-tools-hub" data-action="studio-hub-menu" aria-label="Ouvrir les outils de Ma-Collection" aria-expanded="false" aria-controls="mc-studio-navigation">'+
      '<span class="mc-studio-logo-wrap"><img src="assets/kovelyx-logo.svg" width="22" height="22" alt=""></span>'+
      '<span id="mc-studio-heading">Mes outils</span><span aria-hidden="true">⌄</span></button>'+
      '<div class="mc-studio-top-branch"><button type="button" data-action="studio-go-profiles">Profils</button>'+
      '<button type="button" data-action="studio-go-diff">Vérifier</button></div></nav>'+
      '<div class="mc-studio-header-actions"><button type="button" class="mc-studio-account-button" data-action="cloud-picker" title="Mon compte Kovelyx">Mon compte</button></div></header>'+
      '<div class="mc-studio-nav-scrim" aria-hidden="true"></div>'+
      '<div class="mc-studio-layout">'+studioNavigationHtml()+
      '<div class="mc-studio-main">'+
      '<header class="mc-studio-context">'+
      '<div class="mc-studio-context-left"><button type="button" class="mc-studio-back" data-action="studio-home" aria-label="Retour au tableau de bord">← <span>Retour</span></button>'+
      '<div class="mc-studio-profile-badge"><span>Profil :</span><strong class="mc-studio-title"></strong></div></div>'+
      '<div class="mc-studio-context-center"><strong data-studio-context-title>Tableau de bord</strong><small data-studio-context-subtitle></small></div>'+
      '<div class="mc-studio-context-actions"><button type="button" data-action="studio-go-profiles">Changer de profil</button>'+
      '<button type="button" data-action="studio-go-diff">Vérifier</button>'+
      '<button type="button" class="mc-studio-close" data-action="close" aria-label="Fermer le Studio">×</button></div></header>'+
      '<main id="mc-studio-content" class="mc-studio-content" role="tabpanel" tabindex="0"></main>'+
      '<div class="mc-studio-status" role="status" aria-live="polite"></div>'+
      '<footer class="mc-studio-footer"><span>Brouillon local · Tes choix ne sont pas publiés automatiquement</span>'+
      '<button type="button" class="mc-studio-undo" data-action="undo-apply" hidden>↶ Annuler</button>'+
      '<button type="button" class="mc-studio-apply" data-action="apply">Appliquer à ma collection</button></footer>'+
      '</div></div></div>';
    document.body.appendChild(root);
    root.querySelector('.mc-studio-nav-scrim')?.addEventListener('click',()=>setNavigation(false));
    root.addEventListener('click',e=>{
      const tile=e.target.closest('[data-hub-tab]');
      if(tile){
        const next=root.querySelector('[data-tab="'+tile.dataset.hubTab+'"]');
        if(!next)return;
        tab=next.dataset.tab;
        if(tab==='affiches'&&!selectedFolder)selectedFolder=section()?.folders[0]?.id;
        message='';setNavigation(false);draw();
        root.querySelector('[data-studio-context-title]')?.focus({preventScroll:true});
      }else if(e.target===root)close();
      else click(e);
    });
    root.addEventListener('dragstart',e=>{
      const el=e.target.closest('[data-drag-kind]');
      if(!el)return;
      dragging={kind:el.dataset.dragKind,id:el.dataset.dragId};
      if(e.dataTransfer){
        e.dataTransfer.effectAllowed='move';
        e.dataTransfer.setData('text/plain',el.dataset.dragId);
      }
    });
    root.addEventListener('dragover',e=>{
      const el=e.target.closest('[data-drag-kind]');
      if(el&&dragging?.kind===el.dataset.dragKind)e.preventDefault();
    });
    root.addEventListener('drop',e=>{
      const el=e.target.closest('[data-drag-kind]');
      if(!el||!dragging||el.dataset.dragKind!==dragging.kind)return;
      e.preventDefault();
      const arr=dragging.kind==='section'?draft?.sections:section()?.folders;
      if(!arr)return;
      const i=arr.findIndex(x=>x.id===dragging.id);
      const j=arr.findIndex(x=>x.id===el.dataset.dragId);
      if(i>=0&&j>=0&&i!==j){
        const [item]=arr.splice(i,1);
        arr.splice(j,0,item);
        message='Ordre modifié dans le brouillon (glisser-déposer).';
        draw();
      }
      dragging=null;
    });
    root.addEventListener('dragend',()=>{dragging=null;});
    root.addEventListener('input',event=>{
      if(event.target.id!=='mc-settings-query')return;
      const query=event.target.value.trim();
      const results=root.querySelector('[data-settings-results]');
      results.replaceChildren();
      if(!query)return;
      for(const [key,,title,,action] of searchSettings(query,studioDestinations())){
        const item=document.createElement('button');
        item.type='button';
        item.textContent=title;
        if(action)item.dataset.action=action;
        else item.dataset.hubTab=key;
        results.appendChild(item);
      }
      if(!results.childElementCount)results.textContent='Aucun réglage trouvé. Essayez un autre mot.';
    });
    const searchSelector='[data-search],[data-global-search],[data-workshop-search],[data-library-search],[data-logo-search],[data-art-search],[data-archive-query]';
    root.addEventListener('change',e=>{if(!e.target.matches(searchSelector))change(e);});
    root.addEventListener('input',e=>{if(!e.isComposing&&e.target.matches(searchSelector))change(e);});
    root.addEventListener('compositionend',e=>{if(e.target.matches(searchSelector))change(e);});
    root.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{
      tab=b.dataset.tab;
      if(tab==='affiches'&&!selectedFolder)selectedFolder=section()?.folders[0]?.id;
      setNavigation(false);message='';draw();
      root.querySelector('[data-studio-context-title]')?.focus?.({preventScroll:true});
    }));
    root.querySelector('[data-studio-context-title]')?.setAttribute('tabindex','-1');
  }
  function bootstrap(){
    document.getElementById('title-screen-studio')?.addEventListener('click',()=>{
      if(window.MaCollectionProfileSuite?.open)window.MaCollectionProfileSuite.open('profiles');
      else open('accueil');
    });
    document.getElementById('title-screen-restore')?.addEventListener('click',()=>open('import-collection'));
    document.getElementById('se-studio')?.addEventListener('click',()=>open());
    // Le bandeau cinématique est reconstruit à chaque navigation : délégation stable.
    document.addEventListener('click',e=>{
      if(e.target.closest('#preview-studio'))open();
    });
    window.MaCollectionStudio={
      open, reviewExternalLayout,
      openArtwork(sectionId,folderId){open('affiches',{sectionId,folderId});},
      decorateExport(collections){return applied?decorateExport(collections,applied):collections}
    };
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bootstrap,{once:true});else bootstrap();
})();

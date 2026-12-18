import {createSearchRender,captureView,animateScreen,renderView} from './site-ui-motion.mjs?v=3';
import {
  SUITE_STORAGE,SUITE_SETTINGS,SUITE_SCHEMA,captureSuiteProfile,validateSuiteProfile,
  sanitizeSuiteState,suiteLocalState,migrateLegacyStudioProfiles,suiteSharePayload,suiteRestoreShared,
  moveSuiteItem,profileSuiteStats,applySuitePreset,suiteProfileChanges,cleanSuiteArtwork,suiteCloudHead,suiteSameHead
} from './profile-suite-model.mjs?v=2';
import {renderSuiteScreen} from './profile-suite-view.mjs?v=12';
import {captureDraft} from './studio-avance-core.mjs?v=3';
import {isGeneratedFolderArt} from './studio-art-generator.mjs';
import {artInventory,loadArtIndex,artIndexState,artPreviewUrl,rememberArt,alternateArtUrl,folderArtChoices,matchingStyle,prepareArtPack,resolveArt} from './studio-art-provider.mjs?v=10';
import {vaultStyle,vaultMotion,isMotionVideo,archivedChoices,filterVault,VAULT_STYLES,vaultShape,vaultGroupLabel,readArtFavorites,writeArtFavorites,vaultArtLanguage} from './studio-archived-art.mjs?v=11';
import {mergeMaArtLogoInventory,enrichMaArtLogos} from './studio-ma-art-logos.mjs?v=5';
import {normalizeKovelyxProfiles,makeKovelyxLocalCopy,accountDisplayName} from './profile-picker-core.mjs?v=3';

/* Espace de travail indépendant. Les paramètres du lecteur non pris en charge
   sont enregistrés localement et exportables, jamais faussement synchronisés. */
(()=>{
  'use strict';
  const copy=v=>JSON.parse(JSON.stringify(v));
  const keySet=new Set(Object.keys(SUITE_SETTINGS));
  let root=null,store=null,draft=null,saved=null,dirty=false,opener=null;
  let screen='profiles',stack=[],notice='',search='',preset='',artSearch='',artRowId='',artFolderId='',artIndex=0;
  let copyName='',copyTarget='new',wizardStep=0,streamSamples='Film 1080p 4 Go\nFilm 2160p HDR 18 Go',streamTestResult='';
  let cloudProfiles=[],cloudLoading=false,cloudError='',cloudRequest=0,showLocalProfiles=false;
  let profileLoadRequest=0,avatarFailures=0;
  let artBusy=false,artAnimate=false;const suiteArtReady=new Map();
  let vaultKind='cover',vaultStyleFilter='all',vaultShapeFilter='all',vaultGroup='all',vaultScope='all',vaultQuery='',vaultPage=0,vaultMotionEnabled=true,vaultFavoritesOnly=false;
  let vaultLanguage='all',artLanguageFilter='all',renderedScreen='';
  const scheduleSearch=createSearchRender();
  let vaultBatchScope='row',vaultJob=0,vaultFavoriteSet=new Set(),vaultCache=null;
  try{vaultFavoriteSet=readArtFavorites(window.localStorage);}catch{}
  let vaultPreview=null,reviewRequest=0,reviewBusy=false;
  const rows=()=>draft?.rows||[];
  const currentRow=()=>rows().find(r=>r.id===artRowId)||rows()[0]||null;
  const currentFolder=()=>currentRow()?.folders.find(f=>f.id===artFolderId)||currentRow()?.folders[0]||null;
  const live=()=>Array.isArray(window.collectionData)?window.collectionData:[];
  function seed(){
    let base;
    try{base=captureDraft(live(),window.selectedMap||{},'Ma collection');}
    catch{base={sections:live().map(c=>({id:c.id,label:c.title,enabled:true,
      folders:(c.folders||[]).map(f=>({id:String(f.id),label:f.title,enabled:true,
        selectedKeys:(f.sources||[]).map((x,i)=>String(x.id||i)),artwork:{coverImageUrl:f.coverImageUrl||''}}))}))};}
    return captureSuiteProfile(base,'Ma collection');
  }
  function load(){
    const start=seed();
    let raw=null;
    try{raw=localStorage.getItem(SUITE_STORAGE);
      store=sanitizeSuiteState(raw?JSON.parse(raw):null,start);}
    catch{store=suiteLocalState(start);}
    if(!raw){
      // Les profils de l'ancien Studio sont conservés et convertis UNE fois,
      // uniquement lorsqu'aucune suite locale n'a encore été sauvegardée.
      try{
        const previous=JSON.parse(localStorage.getItem('ma_collection_studio_profiles_v1')||'[]');
        const legacy=migrateLegacyStudioProfiles(previous);
        for(const p of legacy.slice(0,11))store.profiles.push(p);
        if(legacy.length)store.activeId=legacy[0].id;
      }catch{/* Le profil par défaut reste utilisable sans ancien stockage. */}
    }
    saved=copy(store.profiles.find(p=>p.id===store.activeId)||store.profiles[0]);
    draft=copy(saved);copyName=draft.name+' (copie)';
  }
  function persist(){
    try{localStorage.setItem(SUITE_STORAGE,JSON.stringify(store));return true;}
    catch(e){notice='Stockage local indisponible ou plein. Exporte le profil JSON. ('+(e.name||'Erreur')+')';return false;}
  }
  function save(){
    try{
      const next=validateSuiteProfile(draft);
      const i=store.profiles.findIndex(p=>p.id===next.id);
      if(i<0&&store.profiles.length>=12)throw Error('Limite de douze profils atteinte.');
      if(i>=0&&suiteProfileChanges(store.profiles[i],next).count){
        store.backups.unshift(copy(store.profiles[i]));store.backups=store.backups.slice(0,8);
      }
      next.updatedAt=new Date().toISOString();
      if(i>=0)store.profiles[i]=next;else store.profiles.push(next);
      store.activeId=next.id;
      if(!persist())return false;
      saved=copy(next);draft=copy(next);dirty=false;
      notice='Profil sauvegardé localement. Aucun envoi distant effectué.';return true;
    }catch(e){notice=e.message;return false;}
  }
  function coverFor(value){return cleanSuiteArtwork(value);}
  function looks(){
    const f=currentFolder();if(!f)return [];
    const choices=[];
    const all=folderArtChoices(artInventory(),f,{coverImageUrl:f.cover});
    const selected=all.filter(x=>artLanguageFilter==='all'||vaultArtLanguage(x)===artLanguageFilter);
    const current=selected.find(x=>f.cover===artPreviewUrl(x.path)||String(f.cover||'').endsWith('/'+x.path));
    if(coverFor(f.cover)&&(artLanguageFilter==='all'||current))choices.push({url:f.cover,label:'Affiche actuelle',style:'',archive:current});
    // French variants are shown first where the profile prefers French, without
    // changing any existing folder until the user applies a choice.
    if(draft?.settings?.artLanguage==='fr')selected.sort((x,y)=>Number(vaultArtLanguage(y)==='fr')-Number(vaultArtLanguage(x)==='fr'));
    for(const entry of selected){
      const url=artPreviewUrl(entry.path);
      const old=choices.find(x=>x.url===url||x.url.endsWith('/'+entry.path));
      const label=entry.label+(vaultArtLanguage(entry)==='fr'?' · FR':'');
      if(old){old.label=label;old.archive=entry;}
      else if(url)choices.push({url,label,archive:entry});
    }
    return choices;
  }
  function galleryInventory(){
    const inventory=artInventory(),collection=live(),legacy=window.MA_ART_LOGOS||[];
    if(vaultCache?.inventory===inventory&&vaultCache.collection===collection&&vaultCache.legacy===legacy)return vaultCache.rows;
    const indexed=new Set(inventory.map(x=>x.path));
    const extra=enrichMaArtLogos(mergeMaArtLogoInventory(legacy,inventory),collection)
      .filter(x=>!indexed.has(x.path)).map(x=>({path:x.path,kind:'logo',key:x.label,label:x.label,group:x.category||x.group,aliases:x.aliases||[]}));
    vaultCache={inventory,collection,legacy,rows:inventory.concat(extra)};return vaultCache.rows;
  }
  function galleryData(){
    const inventory=galleryInventory(),f=currentFolder();
    const matching=folder=>archivedChoices(inventory,folder,{coverImageUrl:folder.cover},vaultKind);
    let base=inventory.filter(x=>x.kind===vaultKind);
    if(vaultScope==='folder')base=f?matching(f):[];
    if(vaultScope==='collection'){
      const matched=new Set();
      for(const row of rows())if(row.enabled)for(const folder of row.folders)if(folder.enabled)for(const x of matching(folder))matched.add(x.path);
      base=base.filter(x=>matched.has(x.path));
    }
    const groupOptions=[...new Set(base.map(x=>x.group).filter(Boolean))].sort((a,b)=>vaultGroupLabel(a).localeCompare(vaultGroupLabel(b),'fr'));
    if(vaultGroup!=='all'&&!groupOptions.includes(vaultGroup))vaultGroup='all';
    const options={query:vaultQuery,shape:vaultShapeFilter,group:vaultGroup,language:vaultLanguage,favorites:vaultFavoritesOnly?vaultFavoriteSet:null};
    const filtered=filterVault(base,options);
    const counts=new Map();
    for(const entry of filtered){const style=vaultStyle(entry);counts.set(style,(counts.get(style)||0)+1);}
    const items=vaultStyleFilter==='all'?filtered:filtered.filter(x=>vaultStyle(x)===vaultStyleFilter);
    const pageSize=48;
    vaultPage=Math.min(Math.max(0,vaultPage),Math.max(0,Math.ceil(items.length/pageSize)-1));
    return {kind:vaultKind,style:vaultStyleFilter,shape:vaultShapeFilter,group:vaultGroup,scope:vaultScope,query:vaultQuery,language:vaultLanguage,frenchCount:artIndexState().frenchCount,
      favoritesOnly:vaultFavoritesOnly,favorites:vaultFavoriteSet,motion:vaultMotionEnabled,batchScope:vaultBatchScope,
      styles:VAULT_STYLES.map(([id,label])=>[id,label,id==='all'?filtered.length:counts.get(id)||0]),
      groups:groupOptions.map(id=>[id,vaultGroupLabel(id)]),total:items.length,page:vaultPage,pageSize,
      entries:items.slice(vaultPage*pageSize,(vaultPage+1)*pageSize),inventory};
  }
  async function refreshArt(refresh=false){
    await loadArtIndex({refresh});
    if(root&&!root.hidden&&['artwork','vault'].includes(screen)){const n=looks().length;artIndex=Math.min(artIndex,Math.max(0,n-1));render();}
  }
  function storePack(folder,pack){
    if(!folder||!pack?.coverImageUrl)return false;
    if(pack.keepExistingAnimation){
      const animation=folder.artPatch?.focusGifUrl || folder.artPack?.focusGifUrl;
      if(animation)pack={...pack,keepExistingAnimation:false,focusGifUrl:animation,
        focusGifEnabled:folder.artPatch?.focusGifUrl?true:folder.artPack.focusGifEnabled};
    }
    folder.cover=pack.coverImageUrl;folder.artPack=pack;delete folder.artPatch;dirty=true;return true;
  }
  function context(){
    const row=currentRow(),folder=currentFolder();
    const account=window.MaCollectionAccount;
    const status=account?.status?.()||{};
    return {draft,saved,profiles:store.profiles,backups:store.backups,dirty,search,preset,
      activeAvatar:sessionOwner(status)===avatarOwner?avatars.get(draft.id.replace(/^mcps-cloud-/,''))?.url:undefined,
      cloudProfiles:sessionOwner(status)===avatarOwner?cloudProfiles.map(p=>avatars.has(p.id)?{...p,avatar:avatars.get(p.id).url}:p):[],
      showLocalProfiles,account:{signedIn:!!status.cloudSignedIn,loading:cloudLoading,
      error:cloudError,avatarFailures,email:accountDisplayName(status.cloudEmail)},
      artSearch,artIndex,artLanguageFilter,artRowId:row?.id||'',artRow:row,artFolder:folder,
      artVariants:screen==='artwork'?looks():[],artIndexState:artIndexState(),artBusy:artBusy||reviewBusy,artAnimate,artReady:suiteArtReady,artInventory:screen==='artwork'?artInventory():[],artPreviewUrl,vaultMotion,vaultStyle,vaultShape,vaultArtLanguage,isMotionVideo,coverFor,copyName,copyTarget,wizardStep,streamSamples,streamTestResult,vault:screen==='vault'?galleryData():null};
  }
  // Ces URL temporaires ne doivent jamais être sauvegardées dans un profil.
  const avatars=new Map();
  let avatarOwner='';
  const sessionOwner=status=>status?.cloudSignedIn
    ? JSON.stringify([status.cloudServer||'',status.cloudUserId||status.cloudEmail||'',status.cloudSessionEpoch??0]) : '';
  function clearAvatars(){
    cloudRequest++;profileLoadRequest++;
    for(const entry of avatars.values())URL.revokeObjectURL(entry.url);
    avatars.clear();avatarOwner='';
    cloudProfiles=[];cloudLoading=false;cloudError='';avatarFailures=0;
  }
  async function readAvatar(profile,request,account){
    if(!profile.avatarVersion)return;
    const owner=avatarOwner;
    const current=()=>request===cloudRequest&&owner===sessionOwner(account.status());
    try{
      const path='/v1/profile-media?kind=avatar&profileId='+encodeURIComponent(profile.id)+'&version='+encodeURIComponent(profile.avatarVersion);
      const response=await account.cloudFetch(path);
      if(!response.ok||!/^image\/(png|jpeg|webp|gif)(?:\s*;|$)/i.test(response.headers.get('content-type')||''))
        throw Error('Image de profil indisponible');
      const blob=await response.blob();
      if(!current())return;
      if(!blob.size||blob.size>18_000_000)throw Error('Image de profil invalide');
      const old=avatars.get(profile.id);
      if(old)URL.revokeObjectURL(old.url);
      avatars.set(profile.id,{version:profile.avatarVersion,url:URL.createObjectURL(blob)});
    }catch{if(current())avatarFailures++;}
  }
  async function refreshCloudProfiles(){
    const account=window.MaCollectionAccount;
    const session=account?.status?.();
    const owner=sessionOwner(session);
    if(!owner||owner!==avatarOwner)clearAvatars();
    if(!owner){
      if(root&&!root.hidden&&screen==='profiles')render();
      return;
    }
    avatarOwner=owner;
    const request=++cloudRequest;
    const current=()=>request===cloudRequest&&sessionOwner(account.status())===owner;
    cloudLoading=true;cloudError='';avatarFailures=0;
    if(root&&!root.hidden&&screen==='profiles')render();
    let pending=[];
    try{
      if(typeof account.cloudFetch!=='function')throw Error('Connexion Kovelyx indisponible.');
      const response=await account.cloudFetch('/v1/profiles');
      if(!response?.ok)throw Error('Impossible de charger les profils Kovelyx (HTTP '+(response?.status||'?')+').');
      const result=normalizeKovelyxProfiles(await response.json());
      if(!current())return;
      cloudProfiles=result;
      for(const [id,entry] of avatars){
        if(!result.some(p=>p.id===id && p.avatarVersion===entry.version)){
          URL.revokeObjectURL(entry.url);avatars.delete(id);
        }
      }
      pending=result.filter(p=>p.avatarVersion&&!avatars.has(p.id));
    }catch(e){
      if(request!==cloudRequest)return;
      if(sessionOwner(account.status())!==owner)clearAvatars();
      cloudProfiles=[];
      cloudError=e?.message||'Chargement des profils impossible.';
    }finally{
      if(request===cloudRequest||!sessionOwner(account.status())){
        cloudLoading=false;
        if(root&&!root.hidden&&screen==='profiles')render();
      }
    }
    if(!current()||!pending.length)return;
    // Charger au maximum trois avatars en parallèle ; pas de catalogue complet
    // avant sélection. Les versions identiques déjà chargées restent en mémoire.
    const loadNext=async()=>{
      while(current()&&pending.length)await readAvatar(pending.shift(),request,account);
    };
    await Promise.all(Array.from({length:Math.min(3,pending.length)},loadNext));
    if(current()&&root&&!root.hidden&&(screen==='profiles'||screen==='dashboard'))render();
  }
  async function selectCloudProfile(id){
    if(cloudLoading)return;
    const meta=cloudProfiles.find(p=>p.id===id);
    if(!meta)return flash('Profil distant introuvable. Actualise la liste.');
    if(dirty&&!confirm('Ignorer les modifications locales non enregistrées ?'))return;
    if(typeof window.MaCollectionCloudPush?.readProfile!=='function')
      return flash('Lecteur de profils Kovelyx indisponible. Utilise l’éditeur de profil complet.');
    const request=++profileLoadRequest,owner=avatarOwner;
    const current=()=>request===profileLoadRequest&&!root.hidden&&sessionOwner(window.MaCollectionAccount?.status?.())===owner;
    cloudLoading=true;cloudError='';render();
    try{
      const snapshot=await window.MaCollectionCloudPush.readProfile(id);
      if(!current())return;
      if(snapshot.profileId!==id)throw Error('Profil reçu différent du profil sélectionné.');
      const head=suiteCloudHead(snapshot.head);if(!head)throw Error('Révision Kovelyx non vérifiable.');
      let next=makeKovelyxLocalCopy(meta,snapshot);
      const i=store.profiles.findIndex(p=>p.id===next.id);
      const prior=store.profiles[i];
      const sameRevision=prior&&suiteSameHead(store.cloudHeads?.[next.id],head);
      if(sameRevision){
        // Réouverture : conserver exactement le travail non encore publié.
        next=copy(prior);
        next.name=meta.name;next.avatar=meta.avatar||'';
      }else if(prior){
        if(!confirm('La version distante a changé ou n’a pas encore de révision locale. Recharger ce profil ? Une copie de ton brouillon local sera conservée dans les sauvegardes.'))return;
        next.settings=copy(prior.settings);
      }
      if(i<0&&store.profiles.length>=12)
        throw Error('Douze profils locaux maximum. Exporte un ancien profil avant d’en ajouter.');
      const original=copy(store),beforeSaved=copy(saved),beforeDraft=copy(draft);
      if(i<0)store.profiles.push(next);else {if(!sameRevision){store.backups.unshift(copy(prior));store.backups=store.backups.slice(0,8);}store.profiles[i]=next;}
      store.cloudHeads=store.cloudHeads||{};store.cloudHeads[next.id]=head;
      store.activeId=next.id;
      if(!persist()){
        store=original;saved=beforeSaved;draft=beforeDraft;
        throw Error('Copie de travail trop volumineuse pour le navigateur. Aucune donnée distante modifiée.');
      }
      saved=copy(next);draft=copy(next);dirty=false;copyName=next.name+' (copie)';
      navigate('dashboard',true);
      const stats=profileSuiteStats(next);
      meta.rows=next.rows.length;meta.folders=stats.available;
      notice='Profil Cloud chargé depuis Kovelyx. Vérifie et publie les collections pour les retrouver sur tes appareils.';
    }catch(e){if(current()){cloudError=e?.message||'Chargement du profil impossible.';notice=cloudError;}}
    finally{if(request===profileLoadRequest){cloudLoading=false;if(root&&!root.hidden)render();}}
  }
  function mount(){
    root=document.createElement('div');root.id='mc-profile-suite';
    root.className='mcps-overlay';root.hidden=true;
    root.innerHTML='<div class="mcps-shell" role="dialog" aria-modal="true" aria-label="Studio Ma-Collection">'+
      '<header class="mcps-top"><div class="mcps-top-start"><button type="button" data-suite-back>← Retour</button>'+
      '<span data-suite-active-profile></span></div><strong data-suite-title>Studio</strong>'+
      '<div class="mcps-top-actions"><button type="button" data-suite-action="save" data-suite-save-top class="mcps-primary">Enregistrer</button>'+
      '<button type="button" data-suite-close class="mcps-close" aria-label="Fermer">×</button></div></header>'+
      '<div class="mcps-notice" data-suite-status role="status" hidden></div>'+
      '<main class="mcps-main" data-suite-body></main>'+
      '<input data-suite-upload type="file" accept=".json,application/json" hidden></div>';
    document.body.append(root);
    root.addEventListener('click',click);
    root.addEventListener('change',change);
    root.addEventListener('input',e=>{if(!e.isComposing)onInput(e);});
    root.addEventListener('compositionend',onInput);
  }
  function render(){
    if(!root||!draft)return;
    root.querySelector('[data-suite-active-profile]').textContent=draft.name;
    root.querySelector('[data-suite-title]').textContent=screen==='dashboard'?'Outils et personnalisation':
      screen==='profiles'?'Choisir un profil à organiser':screen==='onboarding'?'Assistant guidé':draft.name;
    root.querySelector('[data-suite-back]').hidden=screen==='profiles';
    root.querySelector('[data-suite-back]').textContent=screen==='dashboard'?'← Profils':'← Retour';
    const saveTop=root.querySelector('[data-suite-save-top]');
    saveTop.hidden=['profiles','dashboard'].includes(screen);saveTop.disabled=!dirty;
    saveTop.textContent=draft.id.startsWith('mcps-cloud-')?'Enregistrer le brouillon':'Enregistrer';
    const body=root.querySelector('[data-suite-body]'),navigated=renderedScreen!==screen;
    const restore=navigated?null:captureView(body);
    renderedScreen=screen;
    const markup=renderSuiteScreen(screen,context());
    if(navigated)body.innerHTML=markup;else renderView(body,markup);
    if(['artwork','vault'].includes(screen))for(const media of root.querySelectorAll('[data-suite-art-path]')){
      const path=media.dataset.suiteArtPath;
      let retried=false;
      const ready=()=>{
        if(!media.isConnected)return;
        const url=media.currentSrc||media.src;rememberArt(path,url);suiteArtReady.set(path,url);
        const use=root.querySelector('[data-suite-action="art-use"]');
        if(use&&media.closest('.mcps-art-main')&&media.tagName==='IMG'&&!artBusy)use.disabled=false;
      };
      media.addEventListener(media.tagName==='VIDEO'?'loadedmetadata':'load',ready);
      media.addEventListener('error',()=>{
        if(!media.isConnected)return;
        const next=alternateArtUrl(path,media.src);
        if(!retried&&next){retried=true;media.src=next;return;}
        suiteArtReady.delete(path);
        media.closest('.mcps-art-main,.mcps-art-peek,.mcps-vault-preview')?.classList.add('mcps-art-unavailable');
      });
      if(media.tagName==='IMG'&&media.complete&&media.naturalWidth)ready();
    }
    root.querySelector('[data-suite-status]').hidden=!notice;
    root.querySelector('[data-suite-status]').textContent=notice;
    root.classList.toggle('mcps-wide',['dashboard','layout','quick','artwork','vault'].includes(screen));
    root.classList.toggle('mcps-screen-profiles',screen==='profiles');
    root.classList.toggle('mcps-artwork-active',['artwork','vault'].includes(screen));
    if(restore)restore();else{body.scrollTop=0;animateScreen(body);}
  }
  function navigate(next,clear=false,back=false){
    closeVaultPreview();reviewRequest++;reviewBusy=false;
    if(screen==='vault'&&next!==screen){vaultJob++;artBusy=false;}
    if(clear)stack=[];else if(!back&&screen!==next)stack.push(screen);
    screen=next;notice='';search='';artSearch='';
    if(renderedScreen!==next)root.querySelector('[data-suite-body]').scrollTop=0;
    render();
    if(['artwork','vault'].includes(next)&&['idle','unavailable'].includes(artIndexState().state))void refreshArt();
  }
  function goBack(){
    if(screen==='profiles')return close();
    if(screen==='dashboard'){navigate('profiles',true);void refreshCloudProfiles();return;}
    if(screen==='onboarding'&&wizardStep>0){wizardStep--;render();return;}
    navigate(stack.pop()||'dashboard',false,true);
  }
  function selectProfile(id){
    const p=store.profiles.find(x=>x.id===id);if(!p)return;
    if(dirty&&!confirm('Ignorer les changements non enregistrés ?'))return;
    store.activeId=id;persist();saved=copy(p);draft=copy(p);
    dirty=false;copyName=p.name+' (copie)';navigate('dashboard',true);
  }
  function open(page='profiles'){
    vaultJob++;reviewRequest++;reviewBusy=false;artBusy=false;
    if(!store)load();if(!root)mount();
    opener=document.activeElement;root.hidden=false;renderedScreen='';screen='profiles';stack=[];notice='';showLocalProfiles=false;
    navigate(page,true);
    if(page==='profiles')void refreshCloudProfiles();
    document.addEventListener('keydown',keydown,true);
    root.querySelector('[data-suite-close]').focus();
    if(location.hash.startsWith('#suite=')){
      try{
        draft=suiteRestoreShared(JSON.parse(decodeURIComponent(location.hash.slice(7))),draft);
        dirty=true;navigate('all-settings',true);
        notice='Préférences partagées chargées. Vérifie et enregistre pour confirmer.';render();
      }catch{notice='Lien partagé incompatible.';render();}
    }
  }
  function close(){
    if(!root||root.hidden)return;
    if(vaultPreview?.open){closeVaultPreview();return;}
    if(dirty&&!confirm('Quitter sans enregistrer les changements ?'))return;
    vaultJob++;reviewRequest++;reviewBusy=false;artBusy=false;root.hidden=true;document.removeEventListener('keydown',keydown,true);
    clearAvatars();
    opener?.focus?.();opener=null;
  }
  function keydown(e){
    if(root?.hidden||vaultPreview?.open)return;
    if(e.key==='Escape'&&!e.defaultPrevented){e.preventDefault();e.stopPropagation();close();return;}
    if(e.key!=='Tab')return;
    const all=[...root.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled])')]
      .filter(x=>x.getClientRects().length&&!x.closest('[hidden]'));
    if(!all.length)return;
    const index=all.indexOf(document.activeElement);
    const next=index<0?(e.shiftKey?all.length-1:0):
      (index+(e.shiftKey?-1:1)+all.length)%all.length;
    e.preventDefault();all[next].focus();
  }
  function closeVaultPreview(){
    if(!vaultPreview)return;
    const dialog=vaultPreview;vaultPreview=null;
    if(dialog.open)dialog.close();
    dialog.remove();
  }
  function showVaultPreview(path){
    const gallery=galleryData(),entries=gallery.entries;
    let index=entries.findIndex(x=>x.path===path);if(index<0)return;
    closeVaultPreview();
    const dialog=document.createElement('dialog');dialog.className='mcps-vault-dialog';
    dialog.setAttribute('aria-label','Aperçu plein écran du visuel');
    vaultPreview=dialog;
    let animated=false;
    const make=(tag,cls,label)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(label)el.textContent=label;return el;};
    const button=(label,fn)=>{const b=make('button','mcps-small',label);b.type='button';b.addEventListener('click',fn);return b;};
    const drawPreview=()=>{
      if(vaultPreview!==dialog)return;
      const item=entries[index],motion=vaultMotion(item,gallery.inventory);
      const content=animated&&motion?motion:item;
      const head=make('header','mcps-vault-dialog-head'),name=make('h2','',item.key+' · '+item.label);
      const close=button('Fermer ×',closeVaultPreview);head.append(name,close);
      const stage=make('div','mcps-vault-dialog-stage');
      const addMedia=(url,label,entry)=>{
        const panel=make('figure','mcps-vault-dialog-panel'),caption=make('figcaption','',label);
        const media=make(isMotionVideo(url)?'video':'img','');
        if(media.tagName==='VIDEO'){media.controls=true;media.muted=true;media.autoplay=true;media.loop=true;media.playsInline=true;}
        else media.alt=label;
        let tried=false;
        media.addEventListener('error',()=>{
          const next=entry&&alternateArtUrl(entry.path,media.src);
          if(next&&!tried){tried=true;media.src=next;return;}
          if(media.isConnected)media.replaceWith(make('p','mcps-vault-dialog-error','Fichier indisponible sur cet hébergement.'));
        });
        media.src=url;panel.append(caption,media);stage.append(panel);
      };
      const current=currentFolder();
      const before=item.kind==='cover'?current?.cover:item.kind==='logo'?current?.artPatch?.titleLogoUrl||current?.artPack?.titleLogoUrl:item.kind==='backdrop'?current?.artPatch?.heroBackdropUrl||current?.artPack?.heroBackdropUrl:current?.artPatch?.focusGifUrl||current?.artPack?.focusGifUrl;
      if(coverFor(before)&&before!==artPreviewUrl(item.path))addMedia(before,'Visuel actuel');
      addMedia(artPreviewUrl(content.path),animated?'Nouvelle animation':'Nouveau visuel',content);
      const bar=make('footer','mcps-vault-dialog-actions');
      const prev=button('← Précédent',()=>{index--;animated=false;drawPreview();});prev.disabled=index===0;
      const next=button('Suivant →',()=>{index++;animated=false;drawPreview();});next.disabled=index>=entries.length-1;
      bar.append(prev,make('span','',(index+1)+' / '+entries.length),next);
      if(motion)bar.append(button(animated?'Affiche fixe':'Aperçu animé',()=>{animated=!animated;drawPreview();}));
      const use=button('Utiliser ce visuel',()=>{
        const card=[...root.querySelectorAll('[data-suite-action="vault-pick"]')].find(x=>x.dataset.id===item.path);
        closeVaultPreview();if(card&&!card.disabled)card.click();
      });use.disabled=artBusy||!currentFolder();bar.append(use);
      dialog.replaceChildren(head,stage,bar);close.focus({preventScroll:true});
    };
    dialog.addEventListener('cancel',e=>{e.preventDefault();closeVaultPreview();});
    dialog.addEventListener('click',e=>{if(e.target===dialog)closeVaultPreview();});
    root.append(dialog);drawPreview();dialog.showModal();
  }
  function flash(text){notice=text;render();}
  function setting(key,value){
    if(!keySet.has(key))return;
    const kind=typeof SUITE_SETTINGS[key];
    const v=kind==='boolean'?!!value:kind==='number'?Number(value):String(value).slice(0,key==='posterUrl'?350:80);
    if(kind==='number'&&!Number.isFinite(v))return;
    if(key==='posterUrl'&&v&&!(/^https:\/\/[^<>"'\s]+$/i.test(v)&&!/kaptain\.stream/i.test(v))){
      flash('Utilise une adresse HTTPS autorisée et indépendante de Kaptain.');return;
    }
    if(key==='subtitleColor'&&!/^#[0-9a-f]{6}$/i.test(v))return;
    draft.settings[key]=v;dirty=true;
    if(key==='playerStyle'){
      draft.settings.loadingDetails=v!=='minimal';draft.settings.pauseScreen=v!=='minimal';
      draft.settings.playerClock=v!=='minimal';
    }
    if(key==='subtitlePreset'){
      draft.settings.subtitleFontSize={standard:24,readable:30,contrast:30,cinema:21,minimal:19}[v]||24;
      draft.settings.subtitleOutline=v!=='minimal';
      draft.settings.subtitleBackOpacity=v==='contrast'?75:0;
    }
    if(key==='streamPreset')draft.settings.streamSelection=v==='fast'?'first':v==='best'?'quality':'ask';
  }
  function download(name,profile){
    const blob=new Blob([JSON.stringify(profile,null,2)],{type:'application/json;charset=utf-8'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=name.replace(/[^a-z0-9_.-]/gi,'-');document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
  }
  function loadFile(file){
    if(!file)return;
    if(file.size>2*1024*1024)return flash('Import refusé : 2 Mo maximum.');
    file.text().then(data=>{
      const p=validateSuiteProfile(JSON.parse(data));p.id='mcps-import-'+Date.now().toString(36);
      if(store.profiles.length>=12)throw Error('Douze profils maximum.');
      store.profiles.push(p);store.activeId=p.id;
      if(!persist()){store.profiles.pop();return;}
      saved=copy(p);draft=copy(p);dirty=false;navigate('dashboard',true);
      notice='Profil importé et conservé localement.';render();
    }).catch(e=>flash('Import refusé : '+e.message));
  }
  function openAccount(){
    const ui=window.MaCollectionAccountUi;
    if(typeof ui?.openModal!=='function')return flash('Connexion Kovelyx indisponible.');
    const previous=screen;
    root.hidden=true;document.removeEventListener('keydown',keydown,true);
    const resume=()=>{
      root.hidden=false;screen=previous;renderedScreen='';
      document.addEventListener('keydown',keydown,true);
      // Le retour de connexion (ou son annulation) ne perd jamais le brouillon.
      render();
      if(previous==='profiles')void refreshCloudProfiles();
      root.querySelector('[data-suite-close]')?.focus({preventScroll:true});
    };
    if(ui.openModal('cloud',{onClose:resume})===false)resume();
  }
  function openExternal(mode){
    if(mode==='account')return openAccount();
    root.hidden=true;document.removeEventListener('keydown',keydown,true);
    if(mode==='studio')window.MaCollectionStudio?.open('organisation');
    else if(mode==='art-fr')window.MaCollectionStudio?.open('affiches-fr');
    else if(mode==='addons')window.MaCollectionStudio?.open('extensions');
    else if(mode==='history')window.MaCollectionProfileHistory?.open();
    else if(mode==='profile'){
      const cloudId=draft?.id?.startsWith('mcps-cloud-')?draft.id.slice('mcps-cloud-'.length):undefined;
      window.MaCollectionProfileEditor?.open({account:true,profileId:cloudId});
    }
    else if(mode==='update')window.MaCollectionProfileEditor?.open({update:true});
    else if(mode==='folder')window.MaCollectionCustomFolders?.open();
    else if(mode==='wizard')window.startCustomize?.();
    else if(mode==='posters')window.MaCollectionImportStudio?.open('kovelyx');
  }
  async function review(){
    if(reviewBusy)return;
    if(dirty&&!save())return;
    if(draft.id.startsWith('mcps-cloud-')){
      const profileId=draft.id.slice('mcps-cloud-'.length),head=store.cloudHeads?.[draft.id];
      if(!head)return flash('Ouvre d’abord ce profil depuis ton compte Kovelyx pour vérifier sa révision. Ton brouillon reste sauvegardé.');
      if(!window.MaCollectionAccount?.status?.().cloudSignedIn)return flash('Reconnecte ton compte Kovelyx avant de vérifier ce profil.');
      if(typeof window.MaCollectionCloudPush?.readProfile!=='function'||typeof window.MaCollectionProfileEditor?.openSuiteReview!=='function')
        return flash('Le transfert sécurisé vers le profil Kovelyx est indisponible. Ton brouillon est conservé.');
      const request=++reviewRequest,target=draft;
      reviewBusy=true;notice='Vérification de la révision du profil '+draft.name+'…';render();
      try{
        const remote=await window.MaCollectionCloudPush.readProfile(profileId);
        if(request!==reviewRequest||root.hidden||target!==draft)return;
        if(remote.profileId!==profileId||!suiteSameHead(head,suiteCloudHead(remote.head)))
          throw Error('Ce profil a changé depuis son chargement. Ton brouillon est sauvegardé : retourne dans Profils pour actualiser la copie avec sauvegarde.');
        const opened=window.MaCollectionProfileEditor.openSuiteReview({origin:remote,profile:copy(draft),availableProfiles:copy(cloudProfiles)});
        if(opened){root.hidden=true;document.removeEventListener('keydown',keydown,true);}
      }catch(e){if(request===reviewRequest)notice=e.message;}
      finally{if(request===reviewRequest){reviewBusy=false;if(!root.hidden)render();}}
      return;
    }
    if(typeof window.MaCollectionStudio?.reviewExternalLayout!=='function')
      return flash('Le pont vers les rangées réelles est indisponible. Exporte un JSON.');
    const changes=copy(rows());
    root.hidden=true;document.removeEventListener('keydown',keydown,true);
    window.MaCollectionStudio.reviewExternalLayout({rows:changes});
  }
  function pickFolder(key){
    const split=key.indexOf('|');
    if(split<0)return;
    const rowId=key.slice(0,split),folderId=key.slice(split+1);
    if(!rows().some(r=>r.id===rowId&&r.folders.some(f=>f.id===folderId)))return;
    artRowId=rowId;artFolderId=folderId;artIndex=0;navigate('artwork');
  }
  async function click(e){
    const button=e.target.closest('button');
    if(!button||!root.contains(button))return;
    if(button.hasAttribute('data-suite-close'))return close();
    if(button.hasAttribute('data-suite-back'))return goBack();
    if(button.dataset.suiteGo)return navigate(button.dataset.suiteGo);
    if(button.dataset.suiteSelect)return selectProfile(button.dataset.suiteSelect);
    if(button.hasAttribute('data-suite-cloud-select')){
      void selectCloudProfile(button.dataset.suiteCloudSelect);return;
    }
    if(button.dataset.suiteFolder)return pickFolder(button.dataset.suiteFolder);
    if(button.dataset.suiteFolderUp||button.dataset.suiteFolderDown){
      const raw=button.dataset.suiteFolderUp||button.dataset.suiteFolderDown;
      const pos=raw.indexOf('|'),row=rows().find(r=>r.id===raw.slice(0,pos));
      if(row&&moveSuiteItem(row.folders,raw.slice(pos+1),button.dataset.suiteFolderUp?-1:1)){dirty=true;render();}
      return;
    }
    if(button.dataset.suiteChoice){
      setting(button.dataset.suiteChoice,button.dataset.value);render();return;
    }
    if(button.dataset.suitePreset){preset=button.dataset.suitePreset;render();return;}
    if(button.dataset.suiteArtIndex){artIndex=Number(button.dataset.suiteArtIndex)||0;render();return;}
    if(button.dataset.suiteCopyTarget){
      copyTarget=button.dataset.suiteCopyTarget;
      root.querySelectorAll('[data-suite-copy-target]').forEach(b=>b.classList.toggle('chosen',b===button));
      return;
    }
    const action=button.dataset.suiteAction,id=button.dataset.id||'';
    if(!action||(artBusy||reviewBusy)&&['art-use','art-apply-row','review-layout','save','vault-pick','vault-batch','vault-zip','vault-host'].includes(action))return;
    switch(action){
      case 'save':save();break;
      case 'new-profile':{
        if(dirty&&!confirm('Abandonner les modifications ?'))return;
        if(store.profiles.length>=12)return flash('Douze profils maximum.');
        const p=seed();p.name='Nouveau profil';store.profiles.push(p);store.activeId=p.id;
        if(!persist()){store.profiles.pop();return;}
        saved=copy(p);draft=copy(p);dirty=false;navigate('dashboard',true);return;
      }
      case 'backup':
        store.backups.unshift(copy(draft));store.backups=store.backups.slice(0,8);
        if(!persist())return;notice='Sauvegarde locale créée.';break;
      case 'export':download('ma-collection-profil-'+Date.now()+'.json',validateSuiteProfile(draft));break;
      case 'export-backup':
        if(store.backups[Number(id)])download('ma-collection-sauvegarde-'+id+'.json',store.backups[Number(id)]);break;
      case 'restore-backup':{
        const b=store.backups[Number(id)];
        if(!b||!confirm('Charger cette sauvegarde dans le brouillon ?'))return;
        draft=copy(b);draft.id=saved.id;dirty=true;notice='Sauvegarde chargée. Enregistre pour confirmer.';break;
      }
      case 'import':root.querySelector('[data-suite-upload]').click();break;
      case 'refresh-cloud':void refreshCloudProfiles();return;
      case 'show-local':showLocalProfiles=!showLocalProfiles;render();return;
      case 'sign-out':{
        if(!confirm('Déconnecter ce navigateur de ton compte Kovelyx ? Les profils locaux seront conservés.'))return;
        const account=window.MaCollectionAccount;
        if(!account?.cloudLogout)return flash('Déconnexion indisponible.');
        cloudLoading=true;render();
        try{await account.cloudLogout();}catch(e){notice='Déconnexion locale effectuée, révocation distante non confirmée.';}
        void refreshCloudProfiles();
        return;
      }
      case 'edit-remote-profile':return openExternal('profile');
      case 'row-enable':{
        const r=rows().find(x=>x.id===id);if(r){r.enabled=!r.enabled;dirty=true;}break;
      }
      case 'row-up':case 'row-down':if(moveSuiteItem(rows(),id,action==='row-up'?-1:1))dirty=true;break;
      case 'row-rename':{
        const r=rows().find(x=>x.id===id);if(!r)return;
        const name=prompt('Nom de la rangée',r.name);
        if(name?.trim()){r.name=name.trim().slice(0,85);dirty=true;}break;
      }
      case 'row-open':
        artRowId=id;artFolderId=rows().find(r=>r.id===id)?.folders[0]?.id||'';artIndex=0;
        return navigate('artwork');
      case 'tidy-layout':rows().sort((a,b)=>Number(b.enabled)-Number(a.enabled));dirty=true;break;
      case 'all-on':case 'all-off':
        for(const r of rows()){r.enabled=action==='all-on';for(const f of r.folders)f.enabled=r.enabled;}
        dirty=true;break;
      case 'art-prev-folder':case 'art-next-folder':{
        const r=currentRow(),i=r?.folders.findIndex(f=>f.id===currentFolder()?.id)??-1;
        if(!r?.folders.length)return;
        artFolderId=r.folders[(i+(action==='art-prev-folder'?-1:1)+r.folders.length)%r.folders.length].id;
        artIndex=0;break;
      }
      case 'art-prev':case 'art-next':{
        const len=looks().length;if(len)artIndex=(artIndex+(action==='art-prev'?-1:1)+len)%len;break;
      }
      case 'art-use':{
        const f=currentFolder(),v=looks()[artIndex],target=draft;
        if(!f||!v?.url)return;
        if(!v.archive){f.cover=v.url;delete f.artPack;dirty=true;notice='Affiche ajoutée au brouillon.';break;}
        artBusy=true;notice='Vérification de l’illustration et de son animation…';render();
        try{
          const pack=await prepareArtPack(v.archive,artInventory());
          if(draft!==target||root.hidden)return;
          if(!pack)throw Error('Illustration indisponible sur Ma-Art.');
          storePack(f,pack);notice=pack.focusGifEnabled?'Affiche et animation ajoutées au brouillon.':'Affiche ajoutée ; animation non disponible.';
          artIndex=0;
        }catch(e){notice=e.message;}
        finally{artBusy=false;if(!root.hidden)render();}
        return;
      }
      case 'art-animate':artAnimate=!artAnimate;break;
      case 'art-refresh':void refreshArt(true);render();return;
      case 'art-browse':{
        vaultKind='cover';vaultStyleFilter='all';vaultShapeFilter='all';vaultGroup='all';vaultScope='all';vaultQuery='';vaultPage=0;vaultFavoritesOnly=false;
        return navigate('vault');
      }
      case 'vault-preview':showVaultPreview(id);return;
      case 'vault-kind':if(['cover','backdrop','logo','animation'].includes(id)){vaultKind=id;vaultStyleFilter='all';vaultGroup='all';vaultShapeFilter='all';vaultPage=0;}break;
      case 'vault-style':if(VAULT_STYLES.some(([key])=>key===id)){vaultStyleFilter=id;vaultPage=0;}break;
      case 'vault-shape':if(['all','landscape','poster'].includes(id)){vaultShapeFilter=id;vaultPage=0;}break;
      case 'vault-favorites':vaultFavoritesOnly=!vaultFavoritesOnly;vaultPage=0;break;
      case 'vault-motion':vaultMotionEnabled=!vaultMotionEnabled;break;
      case 'vault-favorite':{
        if(!galleryInventory().some(x=>x.path===id))return;
        if(vaultFavoriteSet.has(id))vaultFavoriteSet.delete(id);else vaultFavoriteSet.add(id);
        if(!writeArtFavorites(window.localStorage,vaultFavoriteSet))notice='Favori disponible pour cette session seulement.';
        break;
      }
      case 'vault-prev':vaultPage=Math.max(0,vaultPage-1);break;
      case 'vault-next':vaultPage++;break;
      case 'vault-cancel':vaultJob++;artBusy=false;notice='Opération annulée. Aucune modification du lot non terminé.';break;
      case 'vault-pick':{
        const f=currentFolder(),entry=galleryInventory().find(x=>x.path===id),target=draft,job=++vaultJob;
        if(!f||!entry)return;
        artBusy=true;notice='Vérification du fichier sur Ma-Art…';render();
        try{
          if(entry.kind==='cover'){
            const pack=await prepareArtPack(entry,galleryInventory(),{motion:vaultMotionEnabled});
            if(job!==vaultJob||draft!==target||root.hidden||screen!=='vault')return;
            if(!pack)throw Error('Affiche indisponible sur Ma-Art.');
            storePack(f,pack);
          }else{
            const url=await resolveArt(entry);
            if(job!==vaultJob||draft!==target||root.hidden||screen!=='vault')return;
            if(!url)throw Error('Fichier indisponible sur Ma-Art.');
            const field={logo:'titleLogoUrl',backdrop:'heroBackdropUrl',animation:'focusGifUrl'}[entry.kind];
            if(!field)return;
            f.artPatch={...(f.artPatch||{}),[field]:url};dirty=true;
          }
          notice='Visuel ajouté à « '+f.name+' ». Les autres dossiers et les sources sont conservés.';
        }catch(e){if(job===vaultJob)notice=e.message;}
        finally{if(job===vaultJob){artBusy=false;if(!root.hidden)render();}}
        return;
      }
      case 'vault-zip':{
        const entries=galleryData().entries,job=++vaultJob;
        if(!entries.length)return flash('Aucun visuel à télécharger.');
        artBusy=true;notice='Préparation du ZIP des '+entries.length+' visuels de cette page…';render();
        try{
          const {exportMediaPage}=await import('./studio-media-portable.mjs?v=2');
          const result=await exportMediaPage(entries,{cancelled:()=>job!==vaultJob||root.hidden,progress:(done,total)=>{
            if(job===vaultJob)root.querySelector('[data-suite-status]').textContent='Téléchargement des fichiers : '+done+' / '+total;
          }});
          if(job!==vaultJob||root.hidden)return;
          if(!result.count)throw Error('Aucun fichier n’a pu être récupéré depuis Ma-Art.');
          const url=URL.createObjectURL(result.blob),link=document.createElement('a');
          link.href=url;link.download='Ma-Art-visuels-'+Date.now()+'.zip';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
          notice=result.count+' fichiers sauvegardés ; '+result.failed.length+' non récupérés (voir manifest.json).';
        }catch(e){if(job===vaultJob)notice=e.message;}
        finally{if(job===vaultJob){artBusy=false;if(!root.hidden)render();}}
        return;
      }
      case 'vault-host':{
        const f=currentFolder(),entry=galleryInventory().find(x=>x.path===id),target=draft;
        if(!f||!entry)return;
        const host=prompt('Adresse HTTPS de ton hébergement, avec le dossier media/ du ZIP :','https://');
        if(!host)return;
        const job=++vaultJob;artBusy=true;notice='Vérification de ton hébergement…';render();
        try{
          const {mirrorMediaUrl}=await import('./studio-media-portable.mjs?v=2');
          const url=mirrorMediaUrl(host,entry.path);
          if(!url||!coverFor(url))throw Error('Adresse HTTPS indépendante invalide.');
          const {probeMedia}=await import('./studio-art-provider.mjs?v=10');
          if(!await probeMedia(url))throw Error('Le fichier n’est pas accessible à cette adresse.');
          if(job!==vaultJob||draft!==target||root.hidden||screen!=='vault')return;
          if(entry.kind==='cover'){f.cover=url;delete f.artPack;}
          else{const field={logo:'titleLogoUrl',backdrop:'heroBackdropUrl',animation:'focusGifUrl'}[entry.kind];if(!field)return;f.artPatch={...(f.artPatch||{}),[field]:url};}
          dirty=true;notice='Hébergement vérifié et appliqué au visuel de ce dossier.';
        }catch(e){if(job===vaultJob)notice=e.message;}
        finally{if(job===vaultJob){artBusy=false;if(!root.hidden)render();}}
        return;
      }
      case 'vault-batch':{
        const entry=galleryInventory().find(x=>x.path===id&&x.kind==='cover'),r=currentRow(),target=draft,inventory=galleryInventory();
        if(!entry||!vaultStyle(entry)||!r)return flash('Choisis une affiche avec un style reconnu.');
        const folders=vaultBatchScope==='collection'?rows().filter(x=>x.enabled).flatMap(x=>x.folders.filter(f=>f.enabled)):r.folders;
        const planned=folders.map(f=>({f,entry:matchingStyle(inventory,f,{coverImageUrl:f.cover},entry)})).filter(x=>x.entry);
        if(!planned.length)return flash('Aucune variante correspondante.');
        if(!confirm(planned.length+' variantes à vérifier pour '+folders.length+' dossiers. Les fichiers indisponibles seront conservés. Continuer ?'))return;
        const job=++vaultJob,valid=[];artBusy=true;notice='Vérification de 0 / '+planned.length+' variantes…';render();
        try{
          for(let k=0;k<planned.length;k+=4){
            const batch=planned.slice(k,k+4);
            const packs=await Promise.all(batch.map(x=>prepareArtPack(x.entry,inventory,{motion:vaultMotionEnabled})));
            if(job!==vaultJob||draft!==target||root.hidden||screen!=='vault')return;
            for(let n=0;n<batch.length;n++)if(packs[n])valid.push({f:batch[n].f,pack:packs[n]});
            notice='Vérification de '+Math.min(k+4,planned.length)+' / '+planned.length+' variantes…';
            root.querySelector('[data-suite-status]').textContent=notice;
          }
          for(const x of valid)storePack(x.f,x.pack);
          notice=valid.length+' dossiers mis à jour dans le brouillon. '+(folders.length-valid.length)+' conservés.';
        }catch(e){if(job===vaultJob)notice=e.message;}
        finally{if(job===vaultJob){artBusy=false;if(!root.hidden)render();}}
        return;
      }
      case 'art-own':{
        const url=prompt('Adresse HTTPS personnelle de l’affiche :','https://');
        if(url===null)return;
        const candidate=coverFor(url);if(!candidate)return flash('Adresse non autorisée ou invalide.');
        const f=currentFolder();if(f){f.cover=candidate;delete f.artPack;artIndex=0;dirty=true;}break;
      }
      case 'art-apply-row':{
        const v=looks()[artIndex],r=currentRow(),target=draft;
        if(!v?.archive||!vaultStyle(v.archive)||!r)return flash('Choisis un véritable style Ma-Art.');
        if(!confirm('Appliquer les variantes correspondantes à cette rangée ?'))return;
        const inventory=artInventory(),planned=r.folders.map(f=>({f,entry:matchingStyle(inventory,f,{coverImageUrl:f.cover},v.archive)})).filter(x=>x.entry);
        artBusy=true;notice='Vérification de '+planned.length+' variantes…';render();
        let done=0;
        try{
          for(let k=0;k<planned.length;k+=3){
            const batch=planned.slice(k,k+3);
            const packs=await Promise.all(batch.map(x=>prepareArtPack(x.entry,inventory)));
            if(draft!==target||root.hidden)return;
            for(let n=0;n<batch.length;n++)if(storePack(batch[n].f,packs[n]))done++;
          }
          notice=done+' dossiers mis à jour. '+(r.folders.length-done)+' conservés.';
        }catch(e){notice=e.message;}
        finally{artBusy=false;if(!root.hidden){artIndex=0;render();}}
        return;
      }
      case 'review-layout':return review();
      case 'apply-preset':
        try{draft.settings=applySuitePreset(draft.settings,preset);dirty=true;
          notice='Réglages du préréglage appliqués au brouillon.';}
        catch(e){notice=e.message;}break;
      case 'copy-profile':{
        const name=copyName.trim().slice(0,60);if(!name)return flash('Nom de copie requis.');
        if(copyTarget==='new'&&store.profiles.length>=12)return flash('Douze profils maximum.');
        if(copyTarget!=='new'&&!confirm('Remplacer ce profil ? Une sauvegarde sera créée.'))return;
        const next=copy(draft);next.id=copyTarget==='new'?'mcps-copy-'+Date.now().toString(36):copyTarget;
        next.name=name;next.updatedAt=new Date().toISOString();
        const i=store.profiles.findIndex(x=>x.id===next.id);
        if(i<0)store.profiles.push(next);
        else {store.backups.unshift(copy(store.profiles[i]));store.profiles[i]=next;}
        store.backups=store.backups.slice(0,8);store.activeId=next.id;
        if(!persist())return;
        saved=copy(next);draft=copy(next);dirty=false;copyName=name+' (copie)';
        navigate('dashboard',true);notice='Copie créée sur cet appareil.';break;
      }
      case 'share-link':{
        const payload=encodeURIComponent(JSON.stringify(suiteSharePayload(draft)));
        const link=location.origin+location.pathname+'#suite='+payload;
        if(link.length>6000)return flash('Lien trop long : utilise le fichier JSON.');
        if(navigator.clipboard?.writeText)navigator.clipboard.writeText(link)
          .then(()=>flash('Lien copié, sans secrets.')).catch(()=>prompt('Copie ce lien',link));
        else prompt('Copie ce lien',link);
        return;
      }
      case 'optimize-device':{
        const s=draft.settings;
        if(['tv-basic','stick'].includes(s.device)){
          s.playerStyle='minimal';s.loadingDetails=false;s.qualityBadges=false;
          s.preferHdr=false;s.streamMaxGb=s.networkMbps<25?5:15;
        }else if(['tv-high','desktop'].includes(s.device)){
          s.playerStyle='informative';s.streamMaxGb=s.networkMbps>=50?60:25;s.preferHdr=true;
        }else{s.playerStyle='minimal';s.streamMaxGb=15;}
        dirty=true;notice='Réglages préparés localement pour cet appareil.';break;
      }
      case 'test-streams':{
        const all=streamSamples.split('\n').map(x=>x.trim()).filter(Boolean);
        if(!all.length)return flash('Entre au moins un exemple de flux.');
        const settings=draft.settings;
        const eligible=all.map(name=>{
          const quality=/\b(2160p|4k|1080p|720p|480p)\b/i.exec(name)?.[1]?.toLowerCase();
          const size=/([\d]+(?:[.,]\d+)?)\s*(go|gb|mo|mb)\b/i.exec(name);
          const height=quality==='4k'?2160:parseInt(quality,10);
          const gb=size?Number(size[1].replace(',','.'))/(/^m/i.test(size[2])?1000:1):null;
          return {name,height,gb,hdr:/\bHDR(?:10)?\b/i.test(name)};
        }).filter(x=>(!Number.isFinite(x.height)||x.height>=parseInt(settings.streamMinQuality,10)) &&
          (x.gb===null||x.gb<=settings.streamMaxGb));
        if(settings.streamSelection==='quality')eligible.sort((a,b)=>
          (b.height||0)-(a.height||0) || (settings.preferHdr?Number(b.hdr)-Number(a.hdr):0));
        streamTestResult=!eligible.length?'Aucun exemple compatible avec ces critères.':
          settings.streamSelection==='ask'?'Sélection manuelle : '+eligible.length+' exemples disponibles.':
          'Exemple retenu : '+eligible[0].name;
        break;
      }
      case 'open-original-studio':return openExternal('studio');
      case 'open-french-art':return openExternal('art-fr');
      case 'open-guided':return openExternal('wizard');
      case 'open-addon-manifests':return openExternal('addons');
      case 'open-poster-import':return openExternal('posters');
      case 'open-create-folder':return openExternal('folder');
      case 'open-account':return openExternal('account');
      case 'open-profile-editor':return openExternal('profile');
      case 'open-history':return openExternal('history');
      case 'open-update':return openExternal('update');
      case 'wizard-current':wizardStep=1;break;
      case 'wizard-customize':return openExternal('wizard');
      case 'wizard-back':wizardStep=Math.max(0,wizardStep-1);break;
      case 'wizard-next':wizardStep=Math.min(4,wizardStep+1);break;
      case 'wizard-finish':
        if(dirty&&!save())return;
        navigate('dashboard',true);notice='Configuration locale sauvegardée.';break;
      default:return;
    }
    render();
  }
  function change(e){
    const el=e.target;
    if(el.matches('[data-suite-upload]')){loadFile(el.files?.[0]);el.value='';return;}
    if(el.matches('[data-suite-vault-row]')){artRowId=el.value;artFolderId=currentRow()?.folders[0]?.id||'';vaultPage=0;render();return;}
    if(el.matches('[data-suite-vault-folder]')){artFolderId=el.value;vaultPage=0;render();return;}
    if(el.matches('[data-suite-art-language]')){
      artLanguageFilter=['all','fr','original'].includes(el.value)?el.value:'all';vaultLanguage=artLanguageFilter;artIndex=0;render();
      if(artLanguageFilter==='fr'&&!artIndexState().frenchCount)void refreshArt(true);return;
    }
    if(el.matches('[data-suite-vault-language]')){
      vaultLanguage=['all','fr','original'].includes(el.value)?el.value:'all';artLanguageFilter=vaultLanguage;artIndex=0;vaultStyleFilter='all';vaultGroup='all';vaultPage=0;render();
      if(vaultLanguage==='fr'&&!artIndexState().frenchCount)void refreshArt(true);return;
    }
    if(el.matches('[data-suite-vault-group]')){vaultGroup=el.value;vaultPage=0;render();return;}
    if(el.matches('[data-suite-vault-scope]')){vaultScope=el.value;vaultGroup='all';vaultPage=0;render();return;}
    if(el.matches('[data-suite-vault-batch]')){vaultBatchScope=el.value;render();return;}
    if(el.matches('[data-suite-field="artFilter"]')){
      artRowId=el.value;artFolderId=currentRow()?.folders[0]?.id||'';artIndex=0;render();return;
    }
    if(el.matches('[data-suite-field]')){
      setting(el.dataset.suiteField,el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value);
      render();return;
    }
    if(el.matches('[data-suite-folder-check]')){
      const [rid,fid]=el.dataset.suiteFolderCheck.split('|');
      const f=rows().find(r=>r.id===rid)?.folders.find(x=>x.id===fid);
      if(f){f.enabled=el.checked;dirty=true;render();}
    }
  }
  function updateInput(el){scheduleSearch(el,()=>{if(root&&!root.hidden)render();});}
  function onInput(e){
    const el=e.target;
    if(el.matches('[data-suite-vault-query]')){vaultQuery=el.value;vaultPage=0;updateInput(el);return;}
    if(el.matches('[data-suite-search]')){search=el.value;updateInput(el);return;}
    if(el.matches('[data-suite-art-search]')){
      artSearch=el.value;
      const f=currentRow()?.folders.find(x=>x.name.toLowerCase().includes(artSearch.toLowerCase()));
      if(f&&f.id!==artFolderId){artFolderId=f.id;artIndex=0;}
      updateInput(el);return;
    }
    if(el.matches('[data-suite-copy-name]')){copyName=el.value;return;}
    if(el.matches('[data-suite-profile-name]')){draft.name=el.value.slice(0,60);dirty=true;return;}
    if(el.matches('[data-suite-stream-samples]')){streamSamples=el.value.slice(0,1200);return;}
    if(el.matches('[data-suite-field]')&&el.type==='range'){
      setting(el.dataset.suiteField,Number(el.value));
      const label=root.querySelector('[data-suite-range-label="'+el.dataset.suiteField+'"]');
      if(label)label.textContent=el.value+(label.dataset.unit||'');
      const sub=root.querySelector('.mcps-subtitle-scene span');
      if(sub){sub.style.fontSize=draft.settings.subtitleFontSize+'px';sub.style.bottom=draft.settings.subtitleVertical*2+'px';
        sub.style.backgroundColor='rgba(0,0,0,'+draft.settings.subtitleBackOpacity/100+')';}
      root.querySelector('[data-suite-save-top]').disabled=false;
    }
  }
  window.MaCollectionProfileSuite=Object.freeze({
    open,close,isOpen:()=>!!root&&!root.hidden,
    stats:()=>draft?profileSuiteStats(draft):null,
    activeCloudId:()=>draft?.id?.startsWith('mcps-cloud-') && sessionOwner(window.MaCollectionAccount?.status?.())===avatarOwner &&
      cloudProfiles.some(p=>'mcps-cloud-'+p.id===draft.id) ? draft.id.slice('mcps-cloud-'.length) : null,
    saved:()=>saved?copy(saved):null
  });
})();

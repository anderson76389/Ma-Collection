// Index-only library; no original upstream URLs or private file bytes.
export const ART_HOSTS=Object.freeze([
  'https://ma-art-images-static.mailpromahe.workers.dev/',
  'https://ma-art.mailpromahe.workers.dev/'
]);
export const ORBITE_BASE='https://anderson76389.github.io/Ma-Collection/';
export const SECOND_STATIC='https://ma-art-images-static-2.mailpromahe.workers.dev/';
const kinds=new Set(['cover','backdrop','logo','animation']);
const pathPattern=/^media\/[a-z0-9.-]+\/[a-f0-9]{24}\.(?:png|jpe?g|webp|avif|gif|gifv|mp4|webm|svg)$/i;
export const artKey=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const aliases={
 aventure:'adventure',comedie:'comedy',crime:'crime',documentaire:'documentary',
 drame:'drama',famille:'family',fantastique:'fantasy',horreur:'horror',
 histoire:'history',mystere:'mystery',romance:'romance','science fiction':'science fiction',
 western:'western',guerre:'war',musique:'music','cinema francais':'french cinema',
 'cinema japonais':'japanese cinema','cinema coreen':'korean cinema',
 'cinema chinois':'chinese cinema','cinema italien':'italian cinema',
 'nouveaux films':'new movies','nouvelles series':'new series','films tendance':'trending movies',
 'series tendance':'trending tv','pour vous':'for you','meilleurs films':'top movies',
 'meilleures series':'top series',animation:'animation',animes:'anime'
};
// Anciennes archives : certains attributs HTML donnaient le nom du style
// au lieu de celui du dossier. Le chemin de la paire est déjà local.
export function canonicalArtKey(entry){
  if(artKey(entry?.key)!=='kaptain classic v1')return String(entry?.key||'');
  const match=String(entry?.pair||'').match(/^(?:actors|directors|awards|misc|streaming-services)\/([a-z0-9-]+)\/classic$/i);
  return match?artKey(match[1]):String(entry.key);
}
export const VAULT_GROUP_LABELS=Object.freeze({
  spotlight:'Pleins feux','for-you':'Pour vous',trending:'Tendances et nouveautés',
  actors:'Acteurs',directors:'Réalisateurs',networks:'Chaînes',archive:'Archives',genres:'Genres',
  anime:'Anime','kids-and-family':'Enfants et famille',assets:'Ressources','film-collections':'Sagas et collections',
  documentaries:'Documentaires',international:'Cinéma international',discover:'Découverte',misc:'Autres',
  'moods-and-vibes':'Ambiances', 'reality-tv':'Télé-réalité',awards:'Récompenses','based-on':'Adaptations',
  'by-decade':'Par décennie','streaming-services':'Plateformes de streaming',studios:'Studios'
});
export const vaultGroupLabel=group=>VAULT_GROUP_LABELS[group]||String(group||'Autres');
// Only a manifest declaring a verified French pack can mark its media French.
export const vaultArtLanguage=entry=>entry?.language==='fr'?'fr':'original';
const FAVORITE_LIMIT=10000;
export function readArtFavorites(storage){
 try{
   const raw=JSON.parse(storage.getItem('ma_collection_art_favorites_v1')||'[]');
   return new Set((Array.isArray(raw)?raw:[]).slice(0,FAVORITE_LIMIT).filter(p=>typeof p==='string'&&archivedUrl(p)));
 }catch{return new Set();}
}
export function writeArtFavorites(storage,favorites){
 try{
   storage.setItem('ma_collection_art_favorites_v1',JSON.stringify([...favorites].filter(p=>typeof p==='string'&&archivedUrl(p)).slice(0,FAVORITE_LIMIT)));
   return true;
 }catch{return false;}
}
const artIndexCache=new WeakMap();
function lookupArt(inventory){
 if(!Array.isArray(inventory))return {byPath:new Map(),byKey:new Map(),byPair:new Map()};
 if(artIndexCache.has(inventory))return artIndexCache.get(inventory);
 const byPath=new Map(),byKey=new Map(),byPair=new Map();
 for(const x of inventory){
   if(!x||!pathPattern.test(x.path)||!kinds.has(x.kind))continue;
   byPath.set(x.path,x);
   for(const key of new Set([x.key,...(Array.isArray(x.aliases)?x.aliases:[])].map(artKey).filter(Boolean))){
     if(!byKey.has(key))byKey.set(key,[]);
     byKey.get(key).push(x);
   }
   if(x.pair){
     const key=JSON.stringify([x.kind,x.group,x.key,x.pair,vaultArtLanguage(x)]);
     if(!byPair.has(key))byPair.set(key,x);
   }
 }
 const result={byPath,byKey,byPair};
 artIndexCache.set(inventory,result);return result;
}
export function archivedChoices(inventory,folder,baseline={},kind='cover'){
  const lookup=lookupArt(inventory);
  const keys=new Set();
  for(const title of [folder?.label,folder?.title,folder?.name,folder?.slug,folder?.id,baseline?.title,baseline?.label,baseline?.name,baseline?.slug]){
    const key=artKey(title);
    if(key){keys.add(key);if(aliases[key])keys.add(aliases[key]);}
  }
  // Match the source's archived path as well as its translated name.
  const paths=new Set();
  for(const val of [...Object.values(folder?.artwork||{}),...Object.values(baseline?.artwork||{}),...Object.values(baseline||{}),folder?.cover,folder?.coverImageUrl]){
    if(typeof val!=='string')continue;
    try{const u=new URL(val);if(u.href.startsWith(ORBITE_BASE+'media/orbite-fr/')){const own=u.href.slice(ORBITE_BASE.length);if(archivedUrl(own)===u.href)paths.add(own);continue;}const p=u.pathname.replace(/^\/+/,'');if([...ART_HOSTS,SECOND_STATIC].some(h=>u.origin===new URL(h).origin)&&pathPattern.test(p))paths.add(p);}catch{}
  }
  for(const path of paths){
    const item=lookup.byPath.get(path);
    if(item?.key){keys.add(artKey(item.key));for(const alias of Array.isArray(item.aliases)?item.aliases:[])keys.add(artKey(alias));}
  }
  const matches=new Map();
  for(const key of keys)for(const x of lookup.byKey.get(key)||[])if(x.kind===kind)matches.set(x.path,x);
  return [...matches.values()].sort((a,b)=>a.label.localeCompare(b.label,'fr')||a.path.localeCompare(b.path));
}
export function archivedUrl(path,host=0){
  if(!pathPattern.test(path)||!ART_HOSTS[host])return '';
  if(path.startsWith('media/orbite-fr/'))return ORBITE_BASE+path;
  return (path.startsWith('media/ma-art-02/')?SECOND_STATIC:ART_HOSTS[host])+path;
}
export function isArchivedSelection(url,path){
  return ART_HOSTS.some((_,i)=>archivedUrl(path,i)===url);
}
export function isMotionVideo(path){
  if(/(?:^|\/)media\/64\.media\.tumblr\.com\/[a-f0-9]{24}\.gifv(?:[?#]|$)/i.test(path))return false;
  return /\.(?:mp4|webm|gifv)(?:[?#]|$)/i.test(path);
}


// Les noms et l'ordre correspondent à la bibliothèque de référence.
// Aucun nombre fictif : seules les entrées du manifeste courant sont comptées.
export const VAULT_STYLES=Object.freeze([
 ['all','Tous les styles'],['orbite','Orbite · FR'],['kaptain','Lueur V2'],['kaptain_v1','Classique V1'],
 ['ghost-v2','Ghost'],['echo','Echo'],['cinema','Cinema'],['aurora','Aurora'],
 ['nocturne','Nocturne'],['obsidian-v2','Obsidian'],['concrete','Concrete'],
 ['tonal','Tonal'],['ivory','Ivory'],['silver','Silver'],['titanium','Titanium'],['alabaster','Alabaster'],['v1','V1 moderne'],['glass','Glass'],['prism','Prism'],['legacy','Archives'],['live','Visuels dynamiques'],['poster-hd','Poster HD'],['studio','Thèmes Studio']
]);
export function vaultStyle(entry){
 const s=artKey(entry?.style||entry?.styleId||entry?.label);
 if(s==='orbite')return 'orbite';
 if(s==='v1'&&vaultArtLanguage(entry)==='fr')return 'v1';
 if(/(?:^| )ghost(?: |$)/.test(s))return 'ghost-v2';
 if(/(?:^| )obsidian(?: |$)/.test(s))return 'obsidian-v2';
 for(const k of ['echo','cinema','aurora','nocturne','concrete','tonal','ivory','silver','titanium','alabaster','glass','prism','legacy','live'])
   if(s===k||s===k+' v2'||s===k+' v1')return k;
 if(/poster hd/.test(s))return 'poster-hd';
 if(/^(?:studio|themes studio)$/.test(s))return 'studio';
 if(/classic|classique|(?:^| )v1(?: |$)/.test(s))return 'kaptain_v1';
 if(/modern glow|lueur dynamique|^kaptain(?: v2)?$|^v2$|^glow$|(?:^| )base dynamic$/.test(s))return 'kaptain';
 return '';
}
export function vaultShape(entry){
 const s=artKey(entry?.shape||entry?.aspectRatio);
 if(/^(?:poster|portrait|2 3|vertical)$/.test(s))return 'poster';
 if(/^(?:landscape|16 9|horizontal|wide)$/.test(s))return 'landscape';
 if(Number(entry?.width)>0&&Number(entry?.height)>0)
   return Number(entry.width)>=Number(entry.height)?'landscape':'poster';
 return '';
}
// L'inventaire normalisé est stable : ne pas recalculer tous les mots
// pour chaque frappe ni pour chaque mot d'une même recherche.
const searchTextCache=new WeakMap();
function searchableArt(x){
 let text=searchTextCache.get(x);
 if(text===undefined){
   text=artKey([x.key,x.label,x.group,vaultGroupLabel(x.group),...(Array.isArray(x.aliases)?x.aliases:[]),VAULT_STYLES.find(([k])=>k===vaultStyle(x))?.[1]].join(' '));
   searchTextCache.set(x,text);
 }
 return text;
}
export function filterVault(entries,{query='',style='all',shape='all',group='all',language='all',favorites=null}={}){
 const words=artKey(query).split(' ').filter(Boolean);
 return entries.filter(x=>(language==='all'||vaultArtLanguage(x)===language)&&(style==='all'||vaultStyle(x)===style)&&
  (shape==='all'||vaultShape(x)===shape)&&
  (group==='all'||x.group===group)&&(!favorites||favorites.has(x.path))&&
  (!words.length||words.every(w=>searchableArt(x).includes(w))));
}
export function vaultRelated(entry,inventory,kind){
 if(!entry?.pair)return null;
 return lookupArt(inventory).byPair.get(JSON.stringify([kind,entry.group,entry.key,entry.pair,vaultArtLanguage(entry)]))||null;
}
export function vaultMotion(entry,inventory){
 if(entry?.kind!=='cover')return null;
 // Pour les plateformes, les fichiers de survol des thèmes sont parfois
 // des JPEG avec un suffixe .gif. La variante classique est animée.
 if(entry.group==='streaming-services'){
   const rows=lookupArt(inventory).byKey.get(artKey(entry.key))||[];
   const animated=rows.find(x=>x.kind==='animation' && x.group===entry.group &&
     x.key===entry.key && x.style==='classic' && /\.gif$/i.test(x.path));
   if(animated)return animated;
 }
 return vaultRelated(entry,inventory,'animation');
}

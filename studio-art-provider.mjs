import {ORBITE} from './collections/orbite-fr.mjs';
// Catalogue partagé par les deux éditeurs. Aucun appel vers le site source.
import {ART_HOSTS,archivedUrl,isArchivedSelection,isMotionVideo,archivedChoices,vaultStyle,vaultShape,vaultMotion,vaultRelated,canonicalArtKey,vaultArtLanguage} from './studio-archived-art.mjs?v=11';
const KINDS=new Set(['cover','animation','logo','backdrop']);
const MAX_ITEMS=40000;
const clean=(value,max=160)=>typeof value==='string'?value.trim().slice(0,max):'';
export function normalizeArtIndex(items){
  const out=[],seen=new Set();
  for(const x of Array.isArray(items)?items.slice(0,MAX_ITEMS):[]){
    if(!x||!archivedUrl(x.path)||!KINDS.has(x.kind)||!clean(x.key)||seen.has(x.path))continue;
    seen.add(x.path);
    out.push({path:x.path,kind:x.kind,key:clean(canonicalArtKey(x)),label:clean(x.label)||clean(canonicalArtKey(x)),
      group:clean(x.group),pair:clean(x.pair,300),style:clean(x.style),shape:clean(x.shape),
      language:x.language==='fr'&&/^fr\/[a-z0-9-]+\/[a-z0-9-]+\/[a-z0-9-]+$/.test(String(x.pair||''))?'fr':'original',
      width:Number(x.width)||0,height:Number(x.height)||0,
      aliases:Array.isArray(x.aliases)?x.aliases.slice(0,30).map(a=>clean(a)).filter(Boolean):[]});
  }
  return out;
}
let published=[],loaded=false,pending=null,state='idle',hostIndex=0,source='none';
const resolved=new Map(),checking=new Map();
let countedInventory=null,frenchCount=0;
export function artIndexState(){const items=artInventory();if(items!==countedInventory){countedInventory=items;frenchCount=items.filter(x=>vaultArtLanguage(x)==='fr').length;}return {state,loaded,count:items.length,source,frenchCount};}
const emptyLocal=[];
let cache=null,cachePublished=null,cacheLocal=null;
export function artInventory(){
  const local=typeof window!=='undefined'?window.MA_ART_VARIANTS||emptyLocal:emptyLocal;
  if(cache&&cachePublished===published&&cacheLocal===local)return cache;
  const originals=normalizeArtIndex(ORBITE);
  const seen=new Set(originals.map(x=>x.path));
  const source=published.filter(x=>!seen.has(x.path));
  for(const entry of source)seen.add(entry.path);
  cache=originals.concat(source,normalizeArtIndex(local).filter(x=>!seen.has(x.path)));
  cachePublished=published;cacheLocal=local;
  return cache;
}
function timeoutSignal(ms){
  return typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout==='function'?AbortSignal.timeout(ms):undefined;
}
export async function loadBundledArtIndex(fetcher=globalThis.fetch,base=new URL('./collections/art-index/',import.meta.url)){
  const read=async file=>{
    const response=await fetcher(new URL(file,base).href,{cache:'no-cache',signal:timeoutSignal(12000)});
    if(!response.ok)throw Error('Inventaire local indisponible');
    return response.json();
  };
  const manifest=await read('index.json');
  if(manifest.schema!==1||!Number.isInteger(manifest.count)||manifest.count<1||manifest.count>MAX_ITEMS||
    !Array.isArray(manifest.parts)||!manifest.parts.length||manifest.parts.length>32||
    new Set(manifest.parts.map(x=>x.file)).size!==manifest.parts.length||
    manifest.parts.some(x=>!/^part-[0-9]{2}\.json$/.test(x.file)||!Number.isInteger(x.count)||x.count<1||x.count>3000)||
    manifest.parts.reduce((n,x)=>n+x.count,0)!==manifest.count)throw Error('Index local invalide');
  const chunks=await Promise.all(manifest.parts.map(async part=>{
    const doc=await read(part.file);
    if(doc.schema!==1||!Array.isArray(doc.items)||doc.items.length!==part.count)throw Error('Fragment incomplet');
    return doc.items;
  }));
  const items=normalizeArtIndex(chunks.flat());
  if(items.length!==manifest.count)throw Error('Inventaire local incomplet ou invalide');
  return items;
}
export async function loadArtIndex({refresh=false,fetcher=globalThis.fetch}={}){
  if(pending)return pending;
  if(loaded&&!refresh)return artIndexState();
  state='loading';
  pending=(async()=>{
    try{
      const bundled=await loadBundledArtIndex(fetcher);
      const known=new Set(bundled.map(x=>x.path));
      published=bundled.concat(published.filter(x=>!known.has(x.path)));
      loaded=true;source='local';state='ready';
      if(!refresh)return artIndexState();
    }catch{}
    // Ne jamais réactiver automatiquement l'ancien Worker/R2.
    for(let i=0;i<1;i++){
      try{
        const response=await fetcher(ART_HOSTS[i]+'studio-variants.json',{cache:'no-cache',signal:timeoutSignal(12000)});
        if(!response.ok)continue;
        const json=await response.json();
        if(json.schema!==1||!Array.isArray(json.items))continue;
        const valid=normalizeArtIndex(json.items);
        if(!valid.length)continue;
        const seen=new Set(valid.map(x=>x.path));
        published=valid.concat(published.filter(x=>!seen.has(x.path)));hostIndex=i;loaded=true;state='ready';source='server';
        return artIndexState();
      }catch{}
    }
    state=loaded?'ready':'unavailable';
    return artIndexState();
  })();
  try{return await pending;}finally{pending=null;}
}
export function artPreviewUrl(path){return resolved.get(path)||archivedUrl(path,hostIndex);}
export function rememberArt(path,url){if(url===archivedUrl(path))resolved.set(path,url);}
export function alternateArtUrl(path,url){const primary=archivedUrl(path);return primary&&primary!==url&&isArchivedSelection(url,path)?primary:'';}
export function probeMedia(url){
  if(!url)return Promise.resolve(false);
  return new Promise(resolve=>{
    const video=isMotionVideo(url);
    const media=video?document.createElement('video'):new Image();
    let done=false;
    const finish=ok=>{
      if(done)return;done=true;clearTimeout(timer);
      media.onload=null;media.onerror=null;media.onloadedmetadata=null;
      if(video){media.removeAttribute('src');media.load();}
      resolve(ok);
    };
    const timer=setTimeout(()=>finish(false),12000);
    media.onerror=()=>finish(false);
    if(video){media.preload='metadata';media.onloadedmetadata=()=>finish(true);}
    else media.onload=()=>finish(media.naturalWidth>0);
    media.src=url;
  });
}
export async function resolveArt(entry,probe=probeMedia){
  const path=entry?.path;
  if(!archivedUrl(path))return '';
  if(resolved.has(path))return resolved.get(path);
  if(checking.has(path))return checking.get(path);
  const promise=(async()=>{
    const first=artPreviewUrl(path),urls=[first,alternateArtUrl(path,first)].filter(Boolean);
    for(const url of urls){
      try{if(await probe(url)){rememberArt(path,url);return url;}}catch{}
    }
    return '';
  })();
  checking.set(path,promise);
  try{return await promise;}finally{checking.delete(path);}
}
export function relatedArt(cover,inventory,kind){
  return vaultRelated(cover,inventory,kind);
}
export function folderArtChoices(inventory,folder,baseline={},group=''){
  const choices=archivedChoices(inventory,{...folder,label:folder?.label||folder?.name||folder?.title},baseline,'cover');
  // Quand un nom est partagé (acteur/réalisateur, chaîne/studio), préférer la catégorie exacte.
  const scoped=group?choices.filter(x=>x.group===group):[];
  return scoped.length?scoped:choices;
}
export function matchingStyle(inventory,folder,baseline,reference,group=''){
  const style=vaultStyle(reference);
  if(!style)return null;
  const choices=folderArtChoices(inventory,folder,baseline,group).filter(x=>vaultStyle(x)===style&&vaultArtLanguage(x)===vaultArtLanguage(reference));
  const shape=vaultShape(reference);
  return choices.find(x=>shape&&vaultShape(x)===shape)||choices[0]||null;
}
// A JPEG hover state can be previewed in the gallery, but it is never
// an animation. Keep the existing GIF when applying a French cover.
export function pairedAnimation(cover,inventory){
  const media=vaultMotion(cover,inventory);
  return media && !/\.jpe?g$/i.test(media.path) ? media : null;
}
// Some historical GIF paths actually contain JPEGs. Never replace an existing
// animation automatically until the paired file has a verified motion format.
export function animatedBytes(b){
  const at=(i,text)=>[...text].every((letter,n)=>b[i+n]===letter.charCodeAt(0));
  const size=(i,le=false)=>new DataView(b.buffer,b.byteOffset,b.byteLength).getUint32(i,le);
  if(at(0,'RIFF')&&at(8,'WEBP')&&at(12,'VP8X'))return !!(b[20]&2);
  if(b[0]===137&&at(1,'PNG')){
    for(let i=8;i+12<=b.length;i+=12+size(i)){
      if(at(i+4,'IDAT'))break;
      if(at(i+4,'acTL'))return size(i)===8&&size(i+8)>1;
    }
  }
  if(!at(0,'GIF89a')&&!at(0,'GIF87a'))return false;
  const table=flags=>(flags&128)?3*(2<<(flags&7)):0;
  let i=13+table(b[10]),frames=0;
  while(i<b.length){
    const tag=b[i++];
    if(tag===0x2c){
      if(i+10>b.length)return false;
      i+=10+table(b[i+8]); // descriptor, optional palette, LZW code size
      if(++frames===2)return true;
    }else if(tag===0x21)i++;
    else return false;
    while(i<b.length&&b[i])i+=1+b[i];
    i++;
  }
  return false;
}

const motionCache=new Map();
async function verifiedMotion(url){
  if(!url||isMotionVideo(url))return url;
  if(motionCache.has(url))return motionCache.get(url);
  try{
    const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',
      signal:AbortSignal.timeout(8000),headers:{Range:'bytes=0-524287'}});
    if(!response.ok||!response.body)return '';
    const reader=response.body.getReader(),buffer=new Uint8Array(524288);
    let used=0;
    try{
      while(used<buffer.length){
        const {done,value}=await reader.read();
        if(done)break;
        const chunk=value.subarray(0,buffer.length-used);
        buffer.set(chunk,used);used+=chunk.length;
        if(used>=3&&buffer[0]===255&&buffer[1]===216)break;
      }
    }finally{await reader.cancel();}
    const result=animatedBytes(buffer.subarray(0,used))?url:'';
    if(motionCache.size>=256)motionCache.delete(motionCache.keys().next().value);
    motionCache.set(url,result);
    return result;
  }catch{return '';}
}
export async function prepareArtPack(cover,inventory,{probe=probeMedia,motion=true,verify=verifiedMotion}={}){
  if(cover?.kind!=='cover')return null;
  const url=await resolveArt(cover,probe);
  if(!url)return null;
  const [animation,backdrop,logo]=await Promise.all([
    motion?resolveArt(pairedAnimation(cover,inventory),probe).then(verify):Promise.resolve(''),
    resolveArt(relatedArt(cover,inventory,'backdrop'),probe),
    resolveArt(relatedArt(cover,inventory,'logo'),probe)
  ]);
  return {coverImageUrl:url,focusGifUrl:animation,heroBackdropUrl:backdrop,titleLogoUrl:logo,
    shape:vaultShape(cover)==='poster'?'POSTER':vaultShape(cover)==='landscape'?'LANDSCAPE':'',
    ...(motion && !animation ? {keepExistingAnimation:true} : {}),
    hideTitle:!logo,focusGifEnabled:!!animation};
}
export function applyArtPack(folder,pack){
  if(!folder||!pack?.coverImageUrl)return false;
  folder.artwork={...(folder.artwork||{}),coverImageUrl:pack.coverImageUrl};
  // Ne pas effacer un fond indépendant si le style n'en fournit pas.
  if(pack.heroBackdropUrl)folder.artwork.heroBackdropUrl=pack.heroBackdropUrl;
  // Une ancienne superposition de logo ne doit pas recouvrir une illustration déjà titrée.
  folder.artwork.titleLogoUrl=pack.titleLogoUrl||'';
  if(pack.shape)folder.shape=pack.shape;
  folder.hideTitle=pack.hideTitle;
  if(!pack.keepExistingAnimation){
    folder.artwork.focusGifUrl=pack.focusGifUrl||'';
    folder.focusGifEnabled=pack.focusGifEnabled;
  }
  return true;
}

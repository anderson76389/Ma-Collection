import test from 'node:test';
import assert from 'node:assert/strict';
import {archivedChoices,archivedUrl,filterVault,vaultStyle,vaultMotion,readArtFavorites,writeArtFavorites,vaultGroupLabel} from '../studio-archived-art.mjs';
const pathFor=(n,ext='png')=>'media/archive.example/'+String(n).padStart(24,'0')+'.'+ext;
const a={path:pathFor(1),kind:'cover',key:'science-fiction',label:'Classic V1',group:'genres',aliases:['Science-fiction','SF'],pair:'sf/classic'};
const b={...a,path:pathFor(2),label:'Ghost',style:'ghost-v2',pair:'sf/ghost'};
const c={...b,path:pathFor(3,'gif'),kind:'animation'};
const d={...a,path:pathFor(4),key:'comedy',label:'Comedy',aliases:[],pair:'comedy/classic'};
const inventory=[a,b,c,d];
test('retrouve les variantes depuis le nom, le slug et la couverture archivée',()=>{
 for(const folder of [{name:'Science-fiction'},{slug:'science-fiction'},{label:'Mon dossier',cover:archivedUrl(a.path)}]){
  assert.deepEqual(new Set(archivedChoices(inventory,folder).map(x=>x.path)),new Set([a.path,b.path]));
 }
 assert.equal(archivedChoices(inventory,{cover:'https://example.com/'+a.path}).length,0);
});
test('recherche des alias français et des styles',()=>{
 assert.equal(filterVault(inventory,{query:'SF',style:'ghost-v2'}).length,2);
 assert.equal(vaultStyle({style:'kaptain-v2'}),'kaptain');
 assert.equal(vaultStyle({label:'Action Base Dynamic'}),'kaptain');
 assert.equal(vaultMotion(b,inventory),c);
 assert.equal(vaultMotion(a,inventory),null);
});

test('favoris locaux et filtrage par catégorie en français, sans URL tierce',()=>{
 const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 const favorites=new Set([a.path,d.path,'https://example.test/no.png','../secret']);
 assert(writeArtFavorites(storage,favorites));
 const restored=readArtFavorites(storage);
 assert.deepEqual(restored,new Set([a.path,d.path]));
 assert.equal(vaultGroupLabel('streaming-services'),'Plateformes de streaming');
 assert.deepEqual(filterVault(inventory,{favorites:restored,group:'genres',query:'genres'}),[a,d]);
 assert.equal(filterVault(inventory,{group:'networks'}).length,0);
 assert.equal(readArtFavorites({getItem:()=>'{'}).size,0);
 assert.equal(writeArtFavorites({setItem(){throw Error('quota')}},favorites),false);
});

test('la langue française est explicite et ne mélange jamais les animations',async()=>{
 const {vaultArtLanguage}=await import('../studio-archived-art.mjs');
 const fr={...b,path:pathFor(5),language:'fr',pair:'fr/genres/science-fiction/ghost-v2'};
 const frGif={...fr,path:pathFor(6,'gif'),kind:'animation'};
 const mixed=[...inventory,fr,frGif];
 assert.equal(vaultArtLanguage(fr),'fr');assert.equal(vaultArtLanguage(b),'original');
 assert.deepEqual(filterVault(mixed,{language:'fr'}),[fr,frGif]);
 assert.equal(vaultMotion(fr,mixed),frGif);assert.equal(vaultMotion(b,mixed),c);
 for(const style of ['silver','titanium','alabaster','v1'])assert.equal(vaultStyle({style,language:'fr'}),style);
});

test('recherche multi-mots accentuée : filtre français, style et format restent cohérents',()=>{
 const fr={...b,path:pathFor(7,'jpg'),language:'fr',pair:'fr/genres/science-fiction/ghost-v2',shape:'LANDSCAPE'};
 const list=[...inventory,fr];
 assert.deepEqual(filterVault(list,{query:'science fiction ghost',language:'fr',shape:'landscape'}),[fr]);
 assert.deepEqual(filterVault(list,{query:'science fiction ghost',language:'fr',shape:'landscape'}),[fr]);
 assert.deepEqual(filterVault(list,{query:'science fiction ghost',language:'original'}),[b,c]);
});
test('la recherche coalesce les frappes et ne redessine pas une page quittée',async()=>{
 const {createSearchRender}=await import('../site-ui-motion.mjs');
 let id=0,queue=new Map(),renders=0;
 const schedule=createSearchRender({setTimer:fn=>{queue.set(++id,fn);return id;},clearTimer:key=>queue.delete(key)});
 const field={isConnected:true};
 schedule(field,()=>renders++);schedule(field,()=>renders++);schedule(field,()=>renders++);
 assert.equal(queue.size,1);
 for(const fn of queue.values())fn();
 assert.equal(renders,1);queue.clear();
 schedule(field,()=>renders++);field.isConnected=false;
 for(const fn of queue.values())fn();
 assert.equal(renders,1);
});

test('une affiche française garde le GIF existant si son animation est indisponible',async()=>{
 const {prepareArtPack,applyArtPack}=await import('../studio-art-provider.mjs');
 const cover={...a,path:pathFor(700),language:'fr'};
 const pack=await prepareArtPack(cover,[cover],{probe:async()=>true});
 const folder={artwork:{focusGifUrl:archivedUrl(c.path)},focusGifEnabled:true};
 applyArtPack(folder,pack);
 assert.equal(folder.artwork.focusGifUrl,archivedUrl(c.path));
 assert.equal(folder.focusGifEnabled,true);
 const fixed=await prepareArtPack(cover,[cover],{motion:false,probe:async()=>true});
 applyArtPack(folder,fixed);
 assert.equal(folder.focusGifEnabled,false);
});

test("le format GIFV historique Ma-Art est un GIF et non une vidéo",async()=>{
 const {isMotionVideo}=await import('../studio-archived-art.mjs');
 assert.equal(isMotionVideo('media/64.media.tumblr.com/d599011a75789ff2cdf903ff.gifv'),false);
 assert.equal(isMotionVideo('media/archive.example/0123456789abcdef01234567.mp4'),true);
});

test('une image statique déguisée en GIF ne remplace jamais une animation personnelle',async()=>{
 const {prepareArtPack,applyArtPack,animatedBytes}=await import('../studio-art-provider.mjs');
 const jpeg=Uint8Array.of(255,216,255,219,0,0);
 assert.equal(animatedBytes(jpeg),false);
 const single=Buffer.from('R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==','base64');
 assert.equal(animatedBytes(single),false);
 const multi=Buffer.concat([single.subarray(0,-1),single.subarray(19)]);
 assert.equal(animatedBytes(multi),true);
 const folder={artwork:{focusGifUrl:'previous.gif'},focusGifEnabled:true};
 const verify=async url=>animatedBytes(jpeg)?url:'';
 const result=await prepareArtPack(b,inventory,{probe:async()=>true,verify});
 applyArtPack(folder,result);
 assert.equal(folder.artwork.focusGifUrl,'previous.gif');
 const animated=await prepareArtPack(b,inventory,{probe:async()=>true,verify:async url=>animatedBytes(multi)?url:''});
 applyArtPack(folder,animated);
 assert.equal(folder.artwork.focusGifUrl,archivedUrl(c.path));
});

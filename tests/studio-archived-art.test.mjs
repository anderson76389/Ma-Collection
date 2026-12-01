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

test('Histoires vraies : variantes FR retrouvées, originaux exclus',async()=>{
 const {matchesArtLanguage,readArtLanguage,writeArtLanguage}=await import('../studio-archived-art.mjs');
 const fr={...a,path:pathFor(21),key:'true-story',group:'based-on',style:'aurora',language:'fr',pair:'fr/based-on/true-story/aurora'};
 const en={...fr,path:pathFor(22),language:'original',pair:'based-on/true-story/aurora'};
 const rows=archivedChoices([fr,en],{name:'Histoires vraies'});
 assert.equal(rows.length,2);assert.deepEqual(rows.filter(x=>matchesArtLanguage(x,'fr')),[fr]);assert.equal(matchesArtLanguage(undefined,'fr'),false);
 const storage=new Map(),api={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
 assert.equal(readArtLanguage(api),'all');writeArtLanguage(api,'fr');assert.equal(readArtLanguage(api),'fr');assert.equal(writeArtLanguage(api,'fake'),'all');
});

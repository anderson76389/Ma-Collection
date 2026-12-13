import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadBundledArtIndex,folderArtChoices} from '../studio-art-provider.mjs';
import {mergeMaArtLogoInventory} from '../studio-ma-art-logos.mjs';
import {runInNewContext} from 'node:vm';
import {vaultStyle,vaultMotion,filterVault,vaultArtLanguage} from '../studio-archived-art.mjs';
const root=new URL('../collections/art-index/',import.meta.url);
const fetcher=async url=>{
 assert(url.startsWith(root.href));
 return {ok:true,json:async()=>JSON.parse(await readFile(new URL(url),'utf8'))};
};
test('charge les 14681 entrées Ma-Art archivées sans aucun serveur tiers',async()=>{
 const items=await loadBundledArtIndex(fetcher,root);
 assert.equal(items.length,14681);assert.equal(new Set(items.map(x=>x.path)).size,14681);
 const counts=Object.fromEntries(['cover','animation','backdrop','logo'].map(k=>[k,items.filter(x=>x.kind===k).length]));
 assert.deepEqual(counts,{cover:6716,animation:6497,backdrop:982,logo:486});
 const scope={window:{}};
 runInNewContext(await readFile(new URL('../collections/ma-art-logos.js',import.meta.url),'utf8'),scope);
 const logos=mergeMaArtLogoInventory(scope.window.MA_ART_LOGOS,items);
 assert.equal(logos.length,1462);
 assert.equal(new Set(logos.map(x=>x.path)).size,1462);
 assert(items.every(x=>!JSON.stringify(x).includes('https://')));
 const netflix=folderArtChoices(items,{label:'Netflix'}, {},'streaming-services');
 assert(netflix.length>=10);
 assert(netflix.some(x=>vaultStyle(x)==='ghost-v2'&&vaultMotion(x,items)));
 assert(items.some(x=>vaultStyle(x)==='glass'));
 assert(items.some(x=>vaultStyle(x)==='prism'));
 assert.equal(items.filter(x=>x.key==='kaptain classic v1').length,0);
 for(const [label,group] of [['Adam Sandler','actors'],['Clint Eastwood','directors'],['Mubi','streaming-services']]){
   const choices=folderArtChoices(items,{label},{},group);
   assert(choices.some(x=>x.group===group&&vaultStyle(x)==='kaptain_v1'),label+' : variante classique manquante');
   assert(choices.some(x=>x.key===label.toLowerCase()),label+' : association incorrecte');
 }
 const classic=folderArtChoices(items,{label:'Adam Sandler'},{},'actors').find(x=>vaultStyle(x)==='kaptain_v1');
 assert(vaultMotion(classic,items),'Animation Adam Sandler non associée');
});
test('refuse un fragment manquant ou un chemin externe',async()=>{
 const bad=async url=>({ok:true,json:async()=>url.endsWith('index.json')?{schema:1,count:1,parts:[{file:'../secret.json',count:1}]}:{schema:1,items:[]}});
 await assert.rejects(loadBundledArtIndex(bad,root),/invalide/);
 const missing=async url=>url.endsWith('part-01.json')?{ok:false}:fetcher(url);
 await assert.rejects(loadBundledArtIndex(missing,root),/indisponible/);
});

test('l’index Ma-Art conserve la langue et le changement de style n’invente aucun visuel FR',async()=>{
 const {normalizeArtIndex,matchingStyle}=await import('../studio-art-provider.mjs');
 const p=n=>'media/raw.githubusercontent.com/'+String(n).padStart(24,'0')+'.png';
 const original={path:p(1),kind:'cover',key:'action',label:'Aurora',style:'aurora',group:'genres',pair:'genres/action/aurora'};
 const french={...original,path:p(2),pair:'fr/genres/action/aurora',language:'fr'};
 const bad={...original,path:p(3),key:'comedy',language:'fr'};
 const items=normalizeArtIndex([original,french,bad]);
 assert.equal(items[0].language,'original');assert.equal(items[1].language,'fr');assert.equal(items[2].language,'original');
 assert.equal(matchingStyle(items,{name:'Action'},{},items[1]).path,p(2));
 assert.equal(matchingStyle(items,{name:'Comédie'},{},items[1]),null);
 assert.equal(matchingStyle(items,{name:'Action'},{},items[0]).path,p(1));
});

test('le sélecteur Français retrouve les 13 styles du pack réel et leurs variantes de survol',async()=>{
 const items=await loadBundledArtIndex(fetcher,root);
 const french=filterVault(items,{language:'fr'});
 assert.equal(french.length,4238);
 const covers=french.filter(x=>x.kind==='cover');
 assert.equal(covers.length,2119);
 assert.equal(french.filter(x=>x.kind==='animation').length,2119);
 assert.equal(new Set(covers.map(x=>vaultStyle(x))).size,13);
 assert(covers.every(x=>vaultArtLanguage(x)==='fr'&&vaultMotion(x,items)?.language==='fr'));
 assert.equal(filterVault(items,{language:'original'}).length,10443);
 assert(covers.every(x=>x.path.endsWith('.jpg')));
 assert.equal(new Set(covers.map(x=>x.pair)).size,2119);
 const action=folderArtChoices(items,{label:'Action'},{},'genres');
 assert.equal(action.filter(x=>vaultArtLanguage(x)==='fr').length,13);
 for(const label of ['Comédie','Horreur','Science-fiction']){
   const choices=folderArtChoices(items,{label},{},'genres');
   assert(choices.some(x=>vaultArtLanguage(x)==='fr'),label+' : affiche FR manquante');
 }
});

test('les styles de chaque plateforme réutilisent son propre GIF classique',async()=>{
 const inventory=await loadBundledArtIndex(fetcher);
 const animations=inventory.filter(x=>x.group==='streaming-services' && x.kind==='animation' && x.style==='classic');
 assert(animations.length>=19);
 for(const animation of animations){
   const covers=inventory.filter(x=>x.key===animation.key && x.group===animation.group && x.kind==='cover');
   assert(covers.length>0,animation.key);
   for(const cover of covers)assert.equal(vaultMotion(cover,inventory)?.path,animation.path);
 }
});

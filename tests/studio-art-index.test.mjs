import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadBundledArtIndex,folderArtChoices} from '../studio-art-provider.mjs';
import {mergeMaArtLogoInventory} from '../studio-ma-art-logos.mjs';
import {runInNewContext} from 'node:vm';
import {vaultStyle,vaultMotion} from '../studio-archived-art.mjs';
const root=new URL('../collections/art-index/',import.meta.url);
const fetcher=async url=>{
 assert(url.startsWith(root.href));
 return {ok:true,json:async()=>JSON.parse(await readFile(new URL(url),'utf8'))};
};
test('charge les 10443 entrées Ma-Art archivées sans aucun serveur tiers',async()=>{
 const items=await loadBundledArtIndex(fetcher,root);
 assert.equal(items.length,10443);assert.equal(new Set(items.map(x=>x.path)).size,10443);
 const counts=Object.fromEntries(['cover','animation','backdrop','logo'].map(k=>[k,items.filter(x=>x.kind===k).length]));
 assert.deepEqual(counts,{cover:4597,animation:4378,backdrop:982,logo:486});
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
});
test('refuse un fragment manquant ou un chemin externe',async()=>{
 const bad=async url=>({ok:true,json:async()=>url.endsWith('index.json')?{schema:1,count:1,parts:[{file:'../secret.json',count:1}]}:{schema:1,items:[]}});
 await assert.rejects(loadBundledArtIndex(bad,root),/invalide/);
 const missing=async url=>url.endsWith('part-01.json')?{ok:false}:fetcher(url);
 await assert.rejects(loadBundledArtIndex(missing,root),/indisponible/);
});

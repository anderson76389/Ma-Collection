import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {ORBITE} from '../collections/orbite-fr.mjs';
import {artInventory,animatedBytes,prepareArtPack,applyArtPack} from '../studio-art-provider.mjs';
import {filterVault,vaultMotion,archivedUrl,isArchivedSelection} from '../studio-archived-art.mjs';
import {assetUrl} from '../studio-avance-core.mjs';

test('Orbite · 20 catégories avec une affiche et un GIF animés exportables en français',async()=>{
  const all=artInventory();
  const pack=filterVault(all,{language:'fr',style:'orbite'});
  assert.equal(ORBITE.length,40);
  assert.equal(pack.length,40);
  assert.equal(new Set(pack.map(x=>x.group)).size,20);
  assert.equal(new Set(pack.map(x=>x.path)).size,40);
  for(const entry of ORBITE){
    const raw=await readFile(new URL('../'+entry.path,import.meta.url));
    assert.equal(createHash('sha256').update(raw).digest('hex'),entry.sha256);
    assert.ok(entry.path.includes(entry.sha256.slice(0,24)));
    const url=archivedUrl(entry.path);
    assert.ok(url.startsWith('https://anderson76389.github.io/Ma-Collection/media/orbite-fr/'));
    assert.equal(assetUrl(url),url);
    assert.ok(isArchivedSelection(url,entry.path));
    if(entry.kind==='animation'){
      assert.ok(animatedBytes(raw));
      assert.equal(raw.readUInt16LE(6),320);
      assert.equal(raw.readUInt16LE(8),480);
    }else{
      assert.equal(raw.toString('ascii',8,12),'WEBP');
      const gif=vaultMotion(entry,all);
      assert.equal(gif.pair,entry.pair);
      const result=await prepareArtPack(entry,all,{probe:async()=>true,verify:async url=>url});
      const folder={sources:[{id:'unchanged'}]};
      assert.ok(applyArtPack(folder,result));
      assert.equal(folder.artwork.focusGifUrl,archivedUrl(gif.path));
      assert.equal(folder.focusGifEnabled,true);
      assert.equal(folder.sources[0].id,'unchanged');
    }
  }
});

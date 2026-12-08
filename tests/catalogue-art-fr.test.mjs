import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const {localizeFolder,apply}=createRequire(import.meta.url)('../catalogue-art-fr.js');
const read=name=>JSON.parse(readFileSync(new URL('../collections/'+name+'.json',import.meta.url),'utf8'));
const dict=JSON.parse(readFileSync(new URL('../locales/fr.json',import.meta.url),'utf8'));
const f=read('genres').flatMap(c=>c.folders).find(f=>f.title==='Adventure');
const folder={...f,title:dict[f.title]};
test('known English stock art uses the archived backdrop and French native title',()=>{
  const result=localizeFolder(folder);
  assert.equal(result.coverImageUrl,f.heroBackdropUrl);
  assert.equal(result.title,'Aventure');
  assert.equal(result.titleLogoUrl,null);
  assert.equal(result.hideTitle,false);
  assert.equal(result.focusGifEnabled,false);
  assert.equal(result.focusGifUrl,f.focusGifUrl);
  assert.equal(result.localizedArtwork,true);
  assert.deepEqual(result.sources,f.sources);
  assert.equal(folder.coverImageUrl,f.coverImageUrl);
  assert.deepEqual(localizeFolder(result),result);
});
test('custom media, unrecognized titles and platform artwork are untouched',()=>{
  for(const key of ['coverImageUrl','heroBackdropUrl','focusGifUrl','titleLogoUrl']){
    const custom={...folder,[key]:'https://example.test/custom'};
    assert.equal(localizeFolder(custom),custom);
  }
  assert.equal(localizeFolder(f),f);
  for(const name of ['streaming_services','networks','studios']){
    for(const c of read(name))for(const f of c.folders||[]){
      const localized={...f,title:dict[f.title]||f.title};
      assert.equal(localizeFolder(localized),localized);
    }
  }
});
test('whole export preserves source filters, collection ordering and IDs',()=>{
  const input=[{id:'one',title:'Genres',folders:[folder]}];
  const result=apply(input);
  assert.equal(result[0].id,input[0].id);
  assert.equal(result[0].folders[0].id,folder.id);
  assert.deepEqual(result[0].folders[0].sources,folder.sources);
});

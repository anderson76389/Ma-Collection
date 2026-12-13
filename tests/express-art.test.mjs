import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {loadBundledArtIndex,prepareArtPack,applyArtPack} from '../studio-art-provider.mjs';
import {createPicker} from '../express-art.mjs';
const inventory=await loadBundledArtIndex(async url=>({ok:true,json:()=>JSON.parse(readFileSync(new URL(url)))}));
const {decorate,choices}=createPicker(inventory);
const scope={window:{}};
for(const name of ['database','complement-fr'])
  runInNewContext(readFileSync(new URL('../collections/'+name+'.js',import.meta.url),'utf8'),scope);
const rows=scope.window.NUVIO_DATABASE;
const genres=rows.find(c=>c.title==='Genres');
const action=genres.folders[0];

test('161 dossiers, 13 styles FR, survol français et GIF personnels conservés et sources intactes',()=>{
  const paths=new Map(inventory.map(x=>[x.path,x]));
  let count=0;

  for(const c of rows)for(const f of c.folders){
    const auto=decorate(c,f,'auto','fr');
    assert.equal(decorate(c,f,'auto','en'),f);
    assert.equal(decorate(c,f,'original','fr'),f);
    if(auto===f) continue;
    count++;
    assert.equal(choices(c,f).size,13,f.title);
    for(const [style,entry] of choices(c,f)){
      const out=decorate(c,f,style,'fr');
      assert.ok(out.coverImageUrl.endsWith(entry.path));
      assert.equal(out.sources,f.sources);
      assert.equal(out.id,f.id);
      if (f.focusGifEnabled!==false && /\.gif$/i.test(f.focusGifUrl||'')) assert.match(out.focusGifUrl,/\.gif$/i,f.title);
      else if (f.focusGifEnabled!==false)assert.equal(paths.get(new URL(out.focusGifUrl).pathname.slice(1))?.pair,entry.pair,f.title);
      const custom={...f,focusGifUrl:'https://example.org/animation.gif',focusGifEnabled:true};
      assert.equal(decorate(c,custom,style,'fr').focusGifUrl,custom.focusGifUrl);
    }
  }
  assert.equal(count,161);
});
test('les choix Studio, les GIF désactivés et les chaînes homonymes sont protégés',()=>{
  const custom={...action,coverImageUrl:'https://example.org/custom.jpg'};
  assert.equal(decorate(genres,custom,'aurora','fr'),custom);
  const noGif={...action,focusGifEnabled:false,focusGifUrl:null};
  const out=decorate(genres,noGif,'aurora','fr');
  assert.equal(out.focusGifEnabled,false);
  assert.equal(out.focusGifUrl,null);
  assert.notEqual(out.coverImageUrl,decorate(genres,action,'auto','fr').coverImageUrl);
  const networks=rows.find(c=>c.title==='Networks');
  const history=networks.folders.find(f=>f.id==='folder-I7A4OFK0');
  assert.ok(history);
  for(const x of choices(networks,history).values()) assert.equal(x.group,'networks');
});

test('le Studio conserve le GIF de la catégorie malgré une image de survol JPEG',async()=>{
  const entry=choices(genres,action).get('aurora');
  const media=await prepareArtPack(entry,inventory,{probe:async()=>true});
  assert.equal(media.keepExistingAnimation,true);
  const draft={artwork:{focusGifUrl:action.focusGifUrl},focusGifEnabled:true};
  applyArtPack(draft,media);
  assert.match(draft.artwork.focusGifUrl,/\.gif$/);
  assert.equal(draft.artwork.focusGifUrl,action.focusGifUrl);
  assert.equal(draft.focusGifEnabled,true);
});

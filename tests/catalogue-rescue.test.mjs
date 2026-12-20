import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {alternative,candidates,validAlternative,inspect,coverage} from '../catalogue-rescue.mjs';

const rows=[{folders:[{sources:[
  {id:'a',provider:'trakt',mediaType:'TV',traktListId:3,sortHow:'desc'},
  {id:'b',provider:'trakt',mediaType:'MOVIE',traktListId:3},
  {id:'c',provider:'addon',catalogId:'watchlist'},
  {id:'d',provider:'tmdb',tmdbSourceType:'LIST',tmdbId:17}
]}]}];
const match={tmdb_list_id:99,item_count:3};
const data={id:99,public:true,total_results:3,page:1,results:[1,2,3].map(id=>({id,media_type:'tv'}))};

test('une variante publique est contrôlée une fois, les autres types et extensions sont préservés',async()=>{
  const selected=structuredClone(rows);
  let reads=0;
  const {verified}=await inspect(candidates(selected,{3:match}),async()=>{reads++;return data;},()=>{},new AbortController().signal);
  const result=alternative(selected,verified);
  assert.deepEqual(selected,rows);
  assert.equal(reads,1);
  assert.deepEqual([result.replaced,result.remaining,result.extensions],[1,1,1]);
  const converted=result.copy[0].folders[0].sources;
  assert.equal(converted[0].tmdbId,99);
  assert.equal(converted[0].traktListId,undefined);
  assert.deepEqual(converted.slice(1),rows[0].folders[0].sources.slice(1));
});
test('refuse liste vide, privée, renommée par ID ou réponse incohérente',()=>{
  for(const patch of [{public:false},{id:10},{results:[]},{total_results:4},{page:2},{results:[{id:3,media_type:'person'}]}])
    assert.equal(validAlternative(match,{...data,...patch}),null);
});
test('interruption au changement de profil et en cas de quota',async()=>{
  const c=new AbortController(),many=new Map(Array.from({length:25},(_,i)=>[String(i),match]));
  let calls=0;
  const result=await inspect(many,async()=>{calls++;throw Error('429');},()=>{},c.signal);
  assert.ok(calls<=3&&result.stopped);
  c.abort();
  await assert.rejects(inspect(many,async()=>data,()=>{},c.signal));
});
test('détecte les listes sans copie et rejette un index tronqué',()=>{
  const r={schema:1,count:1,lists:[{list_id:42,media_count:5}]};
  assert.deepEqual(coverage(rows,r),{total:1,missing:[17]});
  assert.throws(()=>coverage(rows,{...r,count:3}));
});
test('inventaire réel du site, exclusion des variantes sans contenu',()=>{
  const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url)));
  const c=candidates(read('export/nuvio-collection-fr.json'),read('trakt_to_tmdb_map.json'));
  assert.ok(c.size>100);
  assert.ok([...c.values()].every(row=>row.item_count>0));
});
test('refuse une seconde page tronquée ou dupliquée',async()=>{
  for(const [last,accepted] of [[[],0],[[data.results[1]],0],[[data.results[2]],1]]){
    const read=async(id,page)=>({...data,total_pages:2,page,results:page===1?data.results.slice(0,2):last});
    const result=await inspect(new Map([['3',match]]),read,()=>{},new AbortController().signal);
    assert.equal(result.verified.size,accepted);
  }
});

test('la copie locale reste disponible sans réseau et disparaît au changement de profil', async t=>{
  const {mount}=await import('../catalogue-rescue.mjs');
  const check={},save={},status={},details={querySelector:()=>({replaceChildren(){},append(){}})};
  const area={querySelectorAll:()=>[check,save],querySelector:q=>q==='details'?details:status,append(){}};
  const dialog={querySelector:()=>({after(){}}),addEventListener(){}};
  let profile='a',checked,download;
  const globals={
    window:{MaCollectionCloudPush:{previewScope:()=>profile,validateContent:data=>{checked=data;}}},
    document:{baseURI:'https://local.example/',createElement:tag=>tag==='section'?area:
      {click(){download=this.href;},remove(){}}},
    fetch:async()=>{throw Error('offline');},
    assembleFilteredDatabase:()=>rows,
    applyLocaleToCollection:async()=>{throw Error('offline');}
  };
  for(const [name,value] of Object.entries(globals)){
    const old=Object.getOwnPropertyDescriptor(globalThis,name);
    t.after(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name];});
    globalThis[name]=value;
  }
  mount(dialog);
  await check.onclick();
  assert.equal(save.hidden,false);
  assert.deepEqual(checked,rows);
  assert.notEqual(checked,rows);
  save.onclick();
  const blob=await import('node:buffer').then(m=>m.resolveObjectURL(download));
  assert.deepEqual(JSON.parse(await blob.text()),rows);
  profile='b';
  download=null;
  save.onclick();
  assert.equal(save.hidden,true);
  assert.equal(download,null);
});

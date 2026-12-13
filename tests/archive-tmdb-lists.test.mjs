import test from 'node:test';
import assert from 'node:assert/strict';
import {snapshotPublicList} from '../scripts/archive-tmdb-lists.mjs';
test('préserve tous les identifiants et leur ordre sur plusieurs pages',async()=>{
 const calls=[];
 const result=await snapshotPublicList(42,async path=>{calls.push(path);const page=path.includes('page=1&')?1:2;return {public:true,page,total_pages:2,total_results:2,results:[{id:page===1?123:456,media_type:page===1?'movie':'tv'}]};});
 assert.deepEqual(result.items,[{media_type:'movie',media_id:123},{media_type:'tv',media_id:456}]);
 assert.equal(calls.length,2);assert.match(result.sha256,/^[a-f\d]{64}$/);
});
test('ne republie jamais le contenu d’une liste privée',async()=>{
 await assert.rejects(snapshotPublicList(42,async()=>({public:false,total_pages:1,total_results:1,results:[{id:1,media_type:'movie'}]})),/privée/);
});
test('refuse une page tronquée',async()=>{
 await assert.rejects(snapshotPublicList(42,async()=>({public:true,total_pages:1,total_results:2,results:[{id:1,media_type:'movie'}]})),/tronqué/);
});
test('refuse une liste changeant de taille pendant son téléchargement',async()=>{
 let page=0;await assert.rejects(snapshotPublicList(42,async()=>({public:true,page:++page,total_pages:2,total_results:page===1?2:3,results:[{id:page,media_type:'movie'}]})),/modifiée/);
});

import {archiveRetentionStatus} from '../scripts/archive-retention.mjs';
test('la suppression amont ne rend pas indisponible une ancienne copie valide',async()=>{
 const old=await snapshotPublicList(42,async()=>({public:true,page:1,total_pages:1,total_results:1,results:[{id:7,media_type:'movie'}]}));
 const status=archiveRetentionStatus([42,48],new Map([[42,old]]),[{list_id:42,reason:'TMDB HTTP 404'},{list_id:48,reason:'TMDB HTTP 404'}]);
 assert.equal(status.verified_current,0);assert.equal(status.verified_retained,1);
 assert.deepEqual(status.retained_after_failure,[42]);assert.deepEqual(status.missing.map(x=>x.list_id),[48]);
});

import {recoverPublicList} from '../scripts/archive-tmdb-lists.mjs';
test('une nouvelle lecture complète et publique peut récupérer une liste tronquée',async()=>{
  const data={public:true,total_pages:1,total_results:2,results:[{id:7,media_type:'movie'}]};
  const complete={...data,results:[{id:8,media_type:'movie'},...data.results]};
  const result=await recoverPublicList(42,async path=>path.includes('language=fr-FR')?complete:data);
  assert.deepEqual(result.items.map(x=>x.media_id),[8,7]);
  for(const retry of [data,{...complete,public:false},{...data,total_results:1}])
    await assert.rejects(recoverPublicList(42,async path=>path.includes('language=fr-FR')?retry:data));
  await assert.rejects(recoverPublicList(42,async()=>({...data,total_results:0,results:[]})),/vide/);
});

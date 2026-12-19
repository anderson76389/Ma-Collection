import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {emergencyRecovery} from '../scripts/build-emergency-catalogue.mjs';

const items=[{media_type:'movie',media_id:21},{media_type:'tv',media_id:99}];
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const collections=new Map([['actors',[
  {id:'section-a',folders:[{id:'folder-b',sources:[
    {id:'source-1',provider:'tmdb',tmdbSourceType:'LIST',tmdbId:42,mediaType:'MOVIE'},
    {id:'source-2',provider:'tmdb',tmdbSourceType:'LIST',tmdbId:42,mediaType:'TV'},
    {id:'source-3',provider:'tmdb',tmdbSourceType:'LIST',tmdbId:48},
    {id:'source-4',provider:'trakt',traktListId:25},
    {id:'source-5',provider:'addon',addonId:'aio-metadata',catalogId:'trakt.watchlist.movies'}
  ]}]}]]]);
const snapshot={schema:1,original_list_id:42,public:true,items,sha256:hash(items)};
const archives=new Map([[42,snapshot]]);
const status={expected:2,verified_current:1,failures:[{list_id:48,reason:'archive absente'}]};

test('export de secours en lecture seule préserve l’ordre, les sources et les IDs',()=>{
  const before=structuredClone([...collections]),archive=structuredClone([...archives]);
  const result=emergencyRecovery(collections,archives,status);
  assert.deepEqual(result.coverage,{categories:1,folders:1,sources:5,
    tmdb_unique:2,tmdb_references:3,tmdb_recoverable:1,
    tmdb_missing_or_invalid:1,trakt_references:1,addon_references:1});
  assert.deepEqual(result.tmdb_lists[0].items,items);
  assert.deepEqual(result.tmdb_lists[0].uses.map(x=>x.source_id),['source-1','source-2']);
  assert.deepEqual(result.tmdb_blockers,[{list_id:48,references:1,reason:'archive_absente'}]);
  assert.equal(result.trakt_unbacked_references[0].list_id,25);
  assert.equal(result.addon_external_references[0].catalog_id,'trakt.watchlist.movies');
  assert.deepEqual([...collections],before);
  assert.deepEqual([...archives],archive);
});

test('refuse toute archive TMDB avec hash cassé, duplicata ou ID invalide',()=>{
  for(const bad of [
    {...snapshot,sha256:'0'.repeat(64)},
    {...snapshot,items:[...items,items[0]]},
    {...snapshot,items:[{media_type:'movie',media_id:0}]},
  ]){
    const results=emergencyRecovery(collections,new Map([[42,bad]]),
      {expected:2,verified_current:0,failures:[{list_id:42},{list_id:48}]});
    assert.equal(results.tmdb_lists.length,0);
    assert.equal(results.tmdb_blockers.length,2);
  }
});

test('refuse un rapport mensonger annonçant toutes les archives disponibles',()=>{
  assert.throws(()=>emergencyRecovery(collections,archives,
    {expected:2,verified_current:2,failures:[]}),/correspond/);
});

import {archiveRetentionStatus} from '../scripts/archive-retention.mjs';
test('le Worker peut être reconstruit après disparition de la liste d’origine',()=>{
 const stale=archiveRetentionStatus([42,48],archives,[{list_id:42,reason:'TMDB HTTP 404'},{list_id:48,reason:'TMDB HTTP 404'}]);
 const result=emergencyRecovery(collections,archives,stale);
 assert.equal(stale.verified_current,0);assert.equal(stale.verified_retained,1);
 assert.deepEqual(result.tmdb_lists[0].items,items);
 assert.deepEqual(result.tmdb_blockers.map(x=>x.list_id),[48]);
});

import {loadEmergencyInputs} from '../scripts/build-emergency-catalogue.mjs';
import {kotlinSnapshot} from '../scripts/build-kovelyx-snapshot.mjs';

test('export Kotlin sans réseau, sans profil et sans perte de type ou d’ordre',()=>{
  const rows=new Map([...archives,[48,{...snapshot,original_list_id:48,local_fallback:true,upstream_count:3}]]);
  const report=emergencyRecovery(collections,rows,archiveRetentionStatus([42,48],rows,[]));
  const result=kotlinSnapshot(report);
  assert.match(result,/42 -> "[a-f0-9]{64}000160005j"/);
  assert.match(result,/48 -> .*Local selection 2\/3/);
  assert.doesNotMatch(result,/folder-b|addon|trakt|https?:/i);
  report.tmdb_lists.reverse();
  assert.equal(kotlinSnapshot(report),result);
  report.tmdb_lists[0].original_order_preserved=false;
  assert.throws(()=>kotlinSnapshot(report),/ordre/);
  report.tmdb_lists[0].items.reverse();
  assert.throws(()=>kotlinSnapshot(report),/invalide/);
  assert.throws(()=>kotlinSnapshot(emergencyRecovery(collections,archives,status)),/incomplètes/);
});

test('export Kotlin des archives du dépôt',async()=>{
  const input=await loadEmergencyInputs();
  const report=emergencyRecovery(input.collections,input.archives,input.status);
  const code=kotlinSnapshot(report);
  const rows=[...code.matchAll(/^    (\d+) -> "([0-9a-f]{64})((?:[0-9a-z]{5})*)"/gm)];
  assert.equal(rows.length,report.tmdb_lists.length);
  for(const [index,[,id,sha,data]] of rows.entries()){
    const list=report.tmdb_lists[index];
    assert.equal(Number(id),list.original_list_id);
    assert.equal(sha,list.source_sha256);
    const decoded=(data.match(/.{5}/g)||[]).map(chunk=>{
      const n=parseInt(chunk,36);
      return {media_type:n%2?'tv':'movie',media_id:Math.floor(n/2)};
    });
    assert.deepEqual(decoded,list.items);
  }
});

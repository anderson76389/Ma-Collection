import test from 'node:test';
import assert from 'node:assert/strict';
import {planActors,resolveActor} from '../scripts/plan-independent-actors.mjs';
const actor={id:'a',title:'Élodie Exemple',sources:[{id:'p',title:'Populaires',provider:'trakt',mediaType:'TV',traktListId:3,sortBy:'popularity',sortHow:'desc'},{id:'r',title:'Récentes',provider:'trakt',mediaType:'TV',traktListId:3,sortBy:'released',sortHow:'desc',filters:{voteCountGte:10}},{id:'m',provider:'tmdb',mediaType:'MOVIE',tmdbId:5}]};
const input=[{id:'c',folders:[actor]}];
const get=async path=>path==='/search/person'?{total_pages:1,results:[{id:7,name:'Elodie Exemple',known_for_department:'Acting'}]}:path==='/person/7'?{id:7,name:'Élodie Exemple'}:{cast:[{id:11,name:'Série'}]};
test('propose des sources PERSON sans copier ni modifier les listes Trakt',async()=>{
 const before=structuredClone(input),{report,alternative}=await planActors(input,get);
 assert.equal(report.resolvedReferences,2);assert.equal(report.unresolvedReferences,0);
 const sources=alternative[0].folders[0].sources;
 assert.equal(sources[0].tmdbSourceType,'PERSON');assert.equal(sources[0].tmdbId,7);
 assert.equal(sources[0].sortBy,'popularity.desc');assert(!('traktListId'in sources[0]));
 assert.equal(sources[1].sortBy,'first_air_date.desc');assert.equal(sources[1].filters.voteCountGte,10);
 assert.deepEqual(sources[2],actor.sources[2]);assert.deepEqual(input,before);
});
test('refuse une homonymie, une identité non confirmée et une réponse vide',async()=>{
 const ambiguous=await resolveActor('Élodie Exemple',async()=>({total_pages:1,results:[{id:1,name:'Élodie Exemple',known_for_department:'Acting'},{id:2,name:'Elodie Exemple',known_for_department:'Acting'}]}));
 assert.equal(ambiguous.ok,false);
 const {report,alternative}=await planActors(input,async()=>({results:[]}));
 assert.equal(report.resolvedReferences,0);assert.deepEqual(alternative,input);
});

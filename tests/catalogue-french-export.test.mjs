import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const {localizeSource,naturalizeTitle}=createRequire(import.meta.url)('../catalog-labels-fr.js');
const dict=JSON.parse(readFileSync(new URL('../locales/fr.json',import.meta.url),'utf8'));
const translate=(value,source)=>source?naturalizeTitle(dict[value]||value):dict[value]||value;
test('la source d’extension reçoit un titre français sans modifier son genre technique',()=>{
 const source={provider:'addon',addonId:'example',catalogId:'trakt.recommendations.shows',type:'series',genre:'Series',name:'Recommended Series',filters:{x:'en'}};
 const original=structuredClone(source);
 localizeSource(source,translate);
 assert.equal(source.title,'Séries recommandées');
 assert.equal(source.name,'Séries recommandées');
 for(const key of ['addonId','catalogId','type','genre','filters'])assert.deepEqual(source[key],original[key]);
 const twice=structuredClone(source);localizeSource(source,translate);assert.deepEqual(source,twice);
});
test('les titres explicites, filtres et médias ne sont pas remplacés',()=>{
 const source={provider:'tmdb',title:'New Movies',genre:'All',filters:{withOriginalLanguage:'en'},coverImageUrl:'https://example.test/x'};
 localizeSource(source,translate);
 assert.equal(source.title,'Nouveaux films');
 assert.deepEqual(source.filters,{withOriginalLanguage:'en'});
 assert.equal(source.coverImageUrl,'https://example.test/x');
 const addon={addonId:'x',catalogId:'y',genre:'None',name:'Up Next'};
 localizeSource(addon,translate);assert.equal(addon.title,'À suivre');assert.equal(addon.genre,'None');
});
test('les vingt collections de référence possèdent un dictionnaire de libellés',()=>{
 const names=['actors','anime','awards','based_on','by_decade','discover','documentaries','film_collections','for_you_trending_new','genres','international_cinema','kids_and_family','legendary_directors','moods_vibes','networks','reality_tv','spotlight','streaming_services','studios','trending_new'];
 for(const name of names){
  const rows=JSON.parse(readFileSync(new URL('../collections/'+name+'.json',import.meta.url),'utf8'));
  for(const category of rows){
   assert(dict[category.title],name+': '+category.title);
   for(const folder of category.folders||[]){
    assert(dict[folder.title],name+': '+folder.title);
    for(const source of folder.sources||[]){
     for(const key of ['title','name','genre']) if(source[key]) assert(dict[source[key]],name+': '+source[key]);
     const before=structuredClone(source),after=localizeSource(structuredClone(source),translate);
     for(const key of ['id','addonId','catalogId','tmdbId','traktListId','mediaType','filters','sortBy','type'])assert.deepEqual(after[key],before[key]);
     if(source.provider==='addon')assert.equal(after.genre,before.genre);
    }
   }
  }
 }
});

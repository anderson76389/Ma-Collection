import test from 'node:test';
import assert from 'node:assert/strict';
import {archivedChoices,archivedUrl,filterVault,vaultStyle,vaultMotion} from '../studio-archived-art.mjs';
const pathFor=(n,ext='png')=>'media/archive.example/'+String(n).padStart(24,'0')+'.'+ext;
const a={path:pathFor(1),kind:'cover',key:'science-fiction',label:'Classic V1',group:'genres',aliases:['Science-fiction','SF'],pair:'sf/classic'};
const b={...a,path:pathFor(2),label:'Ghost',style:'ghost-v2',pair:'sf/ghost'};
const c={...b,path:pathFor(3,'gif'),kind:'animation'};
const d={...a,path:pathFor(4),key:'comedy',label:'Comedy',aliases:[],pair:'comedy/classic'};
const inventory=[a,b,c,d];
test('retrouve les variantes depuis le nom, le slug et la couverture archivée',()=>{
 for(const folder of [{name:'Science-fiction'},{slug:'science-fiction'},{label:'Mon dossier',cover:archivedUrl(a.path)}]){
  assert.deepEqual(new Set(archivedChoices(inventory,folder).map(x=>x.path)),new Set([a.path,b.path]));
 }
 assert.equal(archivedChoices(inventory,{cover:'https://example.com/'+a.path}).length,0);
});
test('recherche des alias français et des styles',()=>{
 assert.equal(filterVault(inventory,{query:'SF',style:'ghost-v2'}).length,2);
 assert.equal(vaultStyle({style:'kaptain-v2'}),'kaptain');
 assert.equal(vaultStyle({label:'Action Base Dynamic'}),'kaptain');
 assert.equal(vaultMotion(b,inventory),c);
 assert.equal(vaultMotion(a,inventory),null);
});

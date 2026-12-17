import test from 'node:test';
import assert from 'node:assert/strict';
import {archivedUrl,isArchivedSelection} from '../studio-archived-art.mjs';
import {normalizeArtIndex} from '../studio-art-provider.mjs';
test('Deux volumes indépendants et index supérieur à 20 000',()=>{
 const path='media/ma-art-02/0123456789abcdef01234567.gif';
 const url='https://ma-art-images-static-2.mailpromahe.workers.dev/'+path;
 assert.equal(archivedUrl(path),url);
 assert(isArchivedSelection(url,path));
 assert.equal(archivedUrl(path+'?x'),'');
 assert.equal(archivedUrl(path.replace('ma-art-02','example.org')),'https://ma-art-images-static.mailpromahe.workers.dev/'+path.replace('ma-art-02','example.org'));
 const rows=Array.from({length:20001},(_,i)=>({kind:'cover',key:'film',path:'media/'+(i<18000?'example.org':'ma-art-02')+'/'+i.toString(16).padStart(24,'0')+'.png'}));
 assert.equal(normalizeArtIndex(rows).length,20001);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {normalizeMaArtUrl,MA_ART_LEGACY,MA_ART_STATIC} from '../scripts/ma-art-url.mjs';
import {assetUrl} from '../studio-avance-core.mjs';
import {cleanSuiteArtwork} from '../profile-suite-model.mjs';
import {archivedUrl} from '../studio-archived-art.mjs';
import {resolveArt,alternateArtUrl} from '../studio-art-provider.mjs';

const path='media/raw.githubusercontent.com/0123456789abcdef01234567.gifv';
const old=MA_ART_LEGACY+path, modern=MA_ART_STATIC+path;
test('anciennes sauvegardes : GIF, logos et affiches convertis sans toucher aux autres URL',()=>{
 for(const ext of ['png','jpg','webp','gif','gifv','svg','mp4']){
   const legacy=old.replace(/gifv$/,ext), current=modern.replace(/gifv$/,ext);
   assert.equal(normalizeMaArtUrl(legacy),current);
   assert.equal(assetUrl(legacy),current);
   assert.equal(cleanSuiteArtwork(legacy),current);
 }
 assert.equal(normalizeMaArtUrl(modern),modern);
 assert.equal(normalizeMaArtUrl('https://image.tmdb.org/t/p/w500/test.jpg'),'https://image.tmdb.org/t/p/w500/test.jpg');
 assert.equal(normalizeMaArtUrl(MA_ART_LEGACY+'media/../private.png'),MA_ART_LEGACY+'media/../private.png');
 assert.equal(normalizeMaArtUrl('https://ma-art.mailpromahe.workers.dev.example.com/'+path),'https://ma-art.mailpromahe.workers.dev.example.com/'+path);
});
test('les éditeurs ne retombent pas sur le Worker historique lors d’une panne',async()=>{
 const p='media/raw.githubusercontent.com/0123456789abcdef01234568.png';
 assert.equal(alternateArtUrl(p,archivedUrl(p,1)),archivedUrl(p));
 assert.equal(alternateArtUrl(p,archivedUrl(p)),'');
 const probes=[];
 assert.equal(await resolveArt({path:p},async url=>{probes.push(url);return false;}),'');
 assert.deepEqual(probes,[MA_ART_STATIC+p]);
});
test('base, compléments, collections et export FR n’utilisent plus le Worker historique',()=>{
 const root=new URL('../collections/',import.meta.url);
 const files=readdirSync(root).filter(x=>x.endsWith('.json')&&!x.startsWith('kaoxt-'));
 let count=0;
 for(const file of [...files,'database.js','complement-fr.js']){
   const content=readFileSync(new URL(file,root),'utf8');
   assert(!content.includes(MA_ART_LEGACY),file);
   count+=content.split(MA_ART_STATIC).length-1;
 }
 const out=readFileSync(new URL('../export/nuvio-collection-fr.json',import.meta.url),'utf8');
 assert(!out.includes(MA_ART_LEGACY));
 assert(JSON.parse(out));
 assert(count>7000,'inventaire de médias incomplet');
 const source=readFileSync(new URL('../app.js',import.meta.url),'utf8');
 const fn=source.slice(source.indexOf('function updateMaArtMedia('),source.indexOf('function initializeDatabase()'));
 const fields=['coverImageUrl','heroBackdropUrl','titleLogoUrl','focusGifUrl','backdropImageUrl'];
 const folder=Object.fromEntries(fields.map(k=>[k,old]));folder.sources=[{id:'unchanged'}];
 const scope={database:[{folders:[folder]}]};
 runInNewContext(fn+'\nupdateMaArtMedia(database);',scope);
 for(const field of fields)assert.equal(folder[field],modern);
 assert.equal(folder.sources[0].id,'unchanged');
});

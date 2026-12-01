import test from 'node:test';
import assert from 'node:assert/strict';
import {crc32,mirrorMediaUrl,makeStoredZip,exportMediaPage} from '../studio-media-portable.mjs';
const path='media/test.example/abcdefabcdefabcdefabcdef.png';
test('URL miroir HTTPS indépendante et chemins contrôlés',()=>{
  assert.equal(mirrorMediaUrl('https://images.example.org/backup',path),'https://images.example.org/backup/'+path);
  for(const url of ['http://example.org','https://kaptain.stream','https://user:pass@example.org','https://example.org?q=1','https://raw.githubusercontent.com/ImKaptain/repo'])assert.equal(mirrorMediaUrl(url,path),'');
  assert.equal(mirrorMediaUrl('https://example.org','../private'),'');
});
test('ZIP standard : signatures, CRC32 et contenu conservés',async()=>{
  const data=new TextEncoder().encode('123456789');
  assert.equal(crc32(data),0xcbf43926);
  const zip=new Uint8Array(await makeStoredZip([{path,bytes:data}]).arrayBuffer()),view=new DataView(zip.buffer);
  assert.equal(view.getUint32(0,true),0x04034b50);
  assert.equal(view.getUint32(14,true),0xcbf43926);
  assert.equal(view.getUint32(zip.length-22,true),0x06054b50);
  const nameLength=view.getUint16(26,true);
  assert.deepEqual(zip.slice(30+nameLength,30+nameLength+data.length),data);
  assert.throws(()=>makeStoredZip([{path:'../private',bytes:data}]));
});
test('export borné aux fichiers Ma-Art et erreurs explicites',async()=>{
  const bad='media/test.example/111111111111111111111111.jpg';
  const fetcher=async url=>{
    assert(url.startsWith('https://ma-art'));
    return url.endsWith(path)?new Response(new Uint8Array([1,2,3]),{headers:{'content-type':'image/png'}}):new Response('not found',{status:404});
  };
  const result=await exportMediaPage([{path},{path:bad},{path:'../no'}],{fetcher,maxBytes:10});
  assert.equal(result.count,1);assert.deepEqual(result.failed,[bad]);assert.equal(result.blob.type,'application/zip');
});

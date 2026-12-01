/** Export portable : les octets proviennent exclusivement du CDN Ma-Art.
 * ZIP standard sans compression, sans librairie distante, limité à une page.
 */
import {ART_HOSTS,archivedUrl} from './studio-archived-art.mjs?v=7';
import {isKaptainUrl} from './scripts/kaptain-url-policy.mjs';
const utf8=new TextEncoder();
const CRC=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
export function crc32(bytes){let c=0xffffffff;for(const x of bytes)c=CRC[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
export function mirrorMediaUrl(host,path){
  if(!archivedUrl(path))return '';
  try{
    const base=new URL(String(host).trim());
    if(base.protocol!=='https:'||base.username||base.password||base.search||base.hash||isKaptainUrl(base.href))return '';
    base.pathname=base.pathname.replace(/\/+$/,'')+'/';
    const result=new URL(path,base);
    return result.origin===base.origin&&!isKaptainUrl(result.href)?result.href:'';
  }catch{return '';}
}
export function makeStoredZip(files){
  const local=[],central=[],seen=new Set();let offset=0,centralSize=0;
  if(files.length>65535)throw Error('Trop de fichiers ZIP.');
  for(const file of files){
    const path=String(file.path);
    if(!(path==='manifest.json'||archivedUrl(path))||seen.has(path))throw Error('Chemin ZIP invalide.');
    seen.add(path);
    const name=utf8.encode(path),bytes=file.bytes instanceof Uint8Array?file.bytes:new Uint8Array(file.bytes);
    const crc=crc32(bytes),size=bytes.length;
    const lh=new Uint8Array(30+name.length),ld=new DataView(lh.buffer);
    ld.setUint32(0,0x04034b50,true);ld.setUint16(4,20,true);ld.setUint16(6,0x0800,true);ld.setUint16(12,33,true);
    ld.setUint32(14,crc,true);ld.setUint32(18,size,true);ld.setUint32(22,size,true);ld.setUint16(26,name.length,true);lh.set(name,30);
    const ch=new Uint8Array(46+name.length),cd=new DataView(ch.buffer);
    cd.setUint32(0,0x02014b50,true);cd.setUint16(4,20,true);cd.setUint16(6,20,true);cd.setUint16(8,0x0800,true);cd.setUint16(14,33,true);
    cd.setUint32(16,crc,true);cd.setUint32(20,size,true);cd.setUint32(24,size,true);cd.setUint16(28,name.length,true);cd.setUint32(42,offset,true);ch.set(name,46);
    local.push(lh,bytes);central.push(ch);offset+=lh.length+size;centralSize+=ch.length;
    if(offset>0xffffffff||centralSize>0xffffffff)throw Error('Archive ZIP trop volumineuse.');
  }
  const end=new Uint8Array(22),ed=new DataView(end.buffer);
  ed.setUint32(0,0x06054b50,true);ed.setUint16(8,files.length,true);ed.setUint16(10,files.length,true);ed.setUint32(12,centralSize,true);ed.setUint32(16,offset,true);
  return new Blob([...local,...central,end],{type:'application/zip'});
}
async function boundedBytes(response,limit,cancelled){
  const header=Number(response.headers?.get?.('content-length'));
  if(Number.isFinite(header)&&header>limit)throw Error('Fichier trop volumineux');
  if(!response.body?.getReader){
    const bytes=new Uint8Array(await response.arrayBuffer());
    if(bytes.length>limit||!bytes.length)throw Error('Taille de fichier non autorisée');
    return bytes;
  }
  const reader=response.body.getReader(),chunks=[];let total=0;
  try{
    while(true){
      if(cancelled())throw Error('Annulé');
      const {done,value}=await reader.read();if(done)break;
      total+=value.length;if(total>limit)throw Error('Fichier trop volumineux');chunks.push(value);
    }
  }catch(e){await reader.cancel().catch(()=>{});throw e;}
  if(!total)throw Error('Fichier vide');
  const bytes=new Uint8Array(total);let offset=0;for(const part of chunks){bytes.set(part,offset);offset+=part.length;}return bytes;
}
export async function exportMediaPage(entries,{fetcher=globalThis.fetch,maxBytes=96*1024*1024,cancelled=()=>false,progress=()=>{}}={}){
  const valid=[...new Map((Array.isArray(entries)?entries:[]).filter(x=>archivedUrl(x?.path)).map(x=>[x.path,x])).values()].slice(0,48);
  const files=[],failed=[];let total=0;
  for(let i=0;i<valid.length;i++){
    if(cancelled())throw Error('Export annulé.');
    const entry=valid[i];let bytes=null;
    for(let host=0;host<ART_HOSTS.length&&total<maxBytes;host++){
      try{
        const response=await fetcher(archivedUrl(entry.path,host),{credentials:'omit',redirect:'error',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(20000):undefined});
        if(!response.ok)continue;
        const type=(response.headers?.get?.('content-type')||'').toLowerCase();
        if(type.includes('text/html')||type.includes('application/json'))continue;
        bytes=await boundedBytes(response,Math.min(32*1024*1024,maxBytes-total),cancelled);break;
      }catch{if(cancelled())throw Error('Export annulé.');}
    }
    if(bytes){total+=bytes.length;files.push({path:entry.path,bytes});}
    else failed.push(entry.path);
    progress(i+1,valid.length);
  }
  const count=files.length;
  const manifest={schema:1,source:'Ma-Art',files:files.map(x=>({path:x.path,bytes:x.bytes.length})),failed,notes:'Décompresser les fichiers et publier le dossier media/ sur son propre hébergement HTTPS.'};
  files.push({path:'manifest.json',bytes:utf8.encode(JSON.stringify(manifest,null,2))});
  return {blob:makeStoredZip(files),count,failed};
}

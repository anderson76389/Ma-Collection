/** Inventaire de secours : une panne amont ne détruit pas une archive locale vérifiée. */
import {createHash} from 'node:crypto';
const positive=n=>Number.isSafeInteger(n)&&n>0;
export function validRetainedArchive(id,row){
  if(!positive(id)||row?.schema!==1||row.original_list_id!==id||row.public!==true||
     !Array.isArray(row.items)||!row.items.every(x=>x&&positive(x.media_id)&&['movie','tv'].includes(x.media_type))||
     new Set(row.items.map(x=>x.media_type+':'+x.media_id)).size!==row.items.length)return false;
  return row.sha256===createHash('sha256').update(JSON.stringify(row.items)).digest('hex');
}
export function archiveRetentionStatus(ids,archives,failures){
  const wanted=new Set(ids);
  if(wanted.size!==ids.length||ids.some(x=>!positive(x)))throw Error('Inventaire des listes invalide');
  const failureIds=new Set(failures.map(x=>x.list_id));
  if(failureIds.size!==failures.length||[...failureIds].some(x=>!wanted.has(x)))throw Error('Rapport amont invalide');
  const missing=ids.filter(id=>!validRetainedArchive(id,archives.get(id))).map(list_id=>({
    list_id,reason:failures.find(x=>x.list_id===list_id)?.reason||'Archive locale absente ou invalide'
  }));
  return {
    expected:ids.length,verified_current:ids.length-failureIds.size,
    verified_retained:ids.length-missing.length,
    failures,missing,
    retained_after_failure:ids.filter(id=>failureIds.has(id)&&validRetainedArchive(id,archives.get(id)))
  };
}
export function archiveStatusIssues(status,ids,verifiedIds,missingIds){
  if(!status)return [];
  const expected=new Set(ids),actualMissing=new Set(missingIds),issues=[];
  const fail=(message)=>issues.push(message);
  const reported=new Set((status.missing??status.failures??[]).map(x=>Number(x.list_id)));
  const count=status.verified_retained??status.verified_current;
  if(status.expected!==expected.size||count!==verifiedIds.length||
     verifiedIds.length+actualMissing.size!==expected.size)
    fail('Statut des archives TMDB incohérent avec les fichiers réels');
  if(reported.size!==actualMissing.size||[...reported].some(x=>!actualMissing.has(x)))
    fail('Exceptions TMDB non concordantes avec les archives');
  if(Object.hasOwn(status,'verified_retained')){
    const failures=Array.isArray(status.failures)?status.failures:[];
    const failureIds=new Set(failures.map(x=>Number(x.list_id)));
    const retained=Array.isArray(status.retained_after_failure)?status.retained_after_failure:[];
    const actualRetained=verifiedIds.filter(id=>failureIds.has(id));
    if(!Array.isArray(status.missing)||!Array.isArray(status.failures)||
       failureIds.size!==failures.length||[...failureIds].some(x=>!expected.has(x))||
       status.verified_current!==expected.size-failureIds.size||
       retained.length!==actualRetained.length||new Set(retained).size!==retained.length||
       retained.some(x=>!actualRetained.includes(x)))
      fail('Rapport de fraîcheur TMDB incohérent avec les archives conservées');
  }
  return issues;
}

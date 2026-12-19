import test from 'node:test';
import assert from 'node:assert/strict';
import {captureDraft} from '../studio-avance-core.mjs';
import {buildRecoveryPackage,validateRecoveryPackage,planRecoveryMerge} from '../studio-recovery-core.mjs';
const catalogue=[{id:'cat-1',title:'Section',folders:[
  {id:'folder-1',title:'Films',coverImageUrl:'https://ma-art.mailpromahe.workers.dev/media/poster.webp',
   sources:[{title:'Source A',provider:'tmdb'}]}
]}];
const selected={'folder-1':{'Source A':true}};
const draft=()=>captureDraft(catalogue,selected,'Salon');
test('Une archive Studio complète conserve les profils et les médias sans aucun secret',()=>{
  const d=draft(),other={...draft(),name:'Mobile'},backup={
    schema:1,id:'backup-mc-123456789',kind:'manual',createdAt:'2026-11-12T00:00:00.000Z',profile:d
  };
  const raw={draft:d,profiles:[other],backups:[backup],theme:'dark',
    apiKey:'PRIVATE_API_SHOULD_NEVER_EXPORT',authorization:'secret',
    frPack:null};
  const result=buildRecoveryPackage(raw,catalogue,new Date('2026-11-12'));
  const encoded=JSON.stringify(result);
  assert(!encoded.includes('PRIVATE_API_SHOULD_NEVER_EXPORT'));
  assert(!encoded.includes('authorization'));
  assert.equal(result.profiles.length,1);
  assert.equal(result.backups.length,1);
  assert.equal(result.draft.sections[0].folders[0].artwork.coverImageUrl,
    'https://ma-art.mailpromahe.workers.dev/media/poster.webp');
  assert.equal(validateRecoveryPackage(JSON.parse(encoded),catalogue).profiles.length,1);
});
test('Les fichiers corrompus ou falsifiés sont refusés',()=>{
  const data=buildRecoveryPackage({draft:draft(),profiles:[],backups:[]},catalogue);
  assert.throws(()=>validateRecoveryPackage({...data,schema:2},catalogue),/incompatible/);
  assert.throws(()=>validateRecoveryPackage({...data,theme:'evil'},catalogue),/Thème/);
  const forged=structuredClone(data);
  forged.draft.sections[0].folders[0].artwork.coverImageUrl='https://kaptain.stream/media/a.webp';
  assert.throws(()=>validateRecoveryPackage(forged,catalogue),/Kaptain|indépendante/);
});
test('Fusion sans perte : préserver les profils existants, rejeter le dépassement',()=>{
  const base=draft(),incoming={...draft(),name:'Salon Modifié',id:base.id};
  const plan=planRecoveryMerge([base],[incoming],10);
  assert.equal(plan.added,1);assert.equal(plan.profiles[0].id,base.id);
  assert.notEqual(plan.profiles[1].id,base.id);
  assert.equal(base.name,'Salon');
  assert.throws(()=>planRecoveryMerge([base],[incoming],1),/Capacité/);
});
test('les dossiers personnels sont inclus, validés et refusés s’ils sont falsifiés',()=>{
  const record={
    id:'folder-personal-abcdefghij',title:'Ma saga',categoryId:'cat-1',
    type:'COLLECTION',tmdbId:451,mediaType:'MOVIE',region:'FR',
    coverImageUrl:'',heroBackdropUrl:'',tileShape:'POSTER'
  };
  const check=r=>r?.id===record.id && r?.tmdbId===451 ? {...record} : null;
  const data=buildRecoveryPackage({draft:draft(),customFolders:[record]},catalogue,
    new Date('2026-11-12'),check);
  assert.equal(data.customFolders.length,1);
  assert.equal(validateRecoveryPackage(data,catalogue,check).customFolders[0].title,'Ma saga');
  const tampered=structuredClone(data);
  tampered.customFolders[0].tmdbId=999;
  assert.throws(()=>validateRecoveryPackage(tampered,catalogue,check),/Dossier personnel/);
  assert.throws(()=>validateRecoveryPackage(data,catalogue),/Validation/);
});
test('Historique en double et champs de récupération invalides refusés',()=>{
  const row={schema:1,id:'backup-mc-x',kind:'manual',createdAt:'2026-11-12',profile:draft()};
  assert.throws(()=>buildRecoveryPackage({draft:draft(),backups:[row,row]},catalogue),/double/);
  assert.throws(()=>buildRecoveryPackage({draft:draft(),backups:[{...row,createdAt:'never'}]},catalogue),/Date/);
});

test('réimporter un profil déjà validé ne crée pas de doublon après changement de date',()=>{
  const existing=draft();
  const incoming={...existing,updatedAt:'2026-01-01T10:00:00.000Z'};
  const plan=planRecoveryMerge([existing],[incoming],1);
  assert.equal(plan.added,0);
  assert.deepEqual(plan.profiles,[existing]);
  assert.throws(()=>planRecoveryMerge([existing],[{...incoming,name:'Autre'}],1),/Capacité/);
});

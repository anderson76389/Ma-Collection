import test from 'node:test';
import assert from 'node:assert/strict';
import {readProfiles, readProfileHistory, readHistoryFile, portableHistory} from '../profile-history.mjs';

const id = '11111111-1111-4111-8111-111111111111';
const row = (category,itemKey,payload,deleted=false) => ({category,itemKey,payload,deleted});

test('profiles are read from the Kovelyx account and limited to valid identifiers',async()=>{
  const profiles = await readProfiles(async path => {
    assert.equal(path,'/v1/profiles');
    return Response.json({profiles:[{id,displayName:'Salon'},{id:'invalid',displayName:'Ignoré'}]});
  });
  assert.deepEqual(profiles,[{id,name:'Salon'}]);
});

test('reads paginated history, sorts it, and drops settings, deleted items and private fields',async()=>{
  const first = [
    row('library','old',{id:'tt1',name:'Titre ancien',savedAtEpochMs:1}),
    row('library','gone',{id:'tt2',name:'Titre supprimé'},true),
    row('watch_progress','episode',{title:'Série',parentMetaId:'tt3',seasonNumber:1,episodeNumber:2,lastPositionMs:20,durationMs:100,addonBaseUrl:'https://example.invalid/private'}),
    row('addons','secret',{name:'Ne doit pas apparaître',apiKey:'SECRET'}),
    ...Array.from({length:21},(_,i)=>row('profile_settings',String(i),{}))
  ];
  const offsets = [];
  const result = await readProfileHistory(async path => {
    const url = new URL(path,'https://example.invalid');
    assert.equal(url.pathname,'/v1/sync');
    assert.equal(url.searchParams.get('profileId'),id);
    const offset = Number(url.searchParams.get('offset')); offsets.push(offset);
    return Response.json(offset === 0 ? {items:first,nextOffset:25} : {items:[
      row('library','new',{id:'tt4',name:'Titre récent',savedAtEpochMs:2}),
      row('library','old',{id:'tt1',name:'Titre ancien',savedAtEpochMs:1}),
      row('watched_items','movie',{id:'tt5',name:'Film vu',markedAtEpochMs:3})
    ],nextOffset:null});
  },id);
  assert.deepEqual(offsets,[0,25]);
  assert.deepEqual(result.library.map(x=>x.title),['Titre récent','Titre ancien']);
  assert.equal(result.watched[0].title,'Film vu');
  assert.deepEqual(result.progress[0],{title:'Série',id:'tt3',type:'',season:1,episode:2,updatedAt:null,positionMs:20,durationMs:100,completed:false});
  assert.doesNotMatch(JSON.stringify(result),/SECRET|private|supprimé/);
});

test('rejects a malformed cursor and a refused profile without returning partial results',async()=>{
  await assert.rejects(readProfileHistory(async()=>Response.json({items:[],nextOffset:1}),id),/invalide/);
  await assert.rejects(readProfileHistory(async()=>new Response(null,{status:404}),id),/pas pu lire/);
  await assert.rejects(readProfileHistory(async()=>assert.fail('unexpected request'),'wrong'),/profil Kovelyx valide/);
});

test('une nouvelle révision ou une suppression entre deux pages prime sur la première lecture',async()=>{
  for (const cursors of [true,false]) {
    const page = [row('library','a',{name:'À retirer'}),row('watch_progress','b',{title:'Ancien'}),
      ...Array.from({length:23},(_,i)=>row('profile_settings',String(i),{}))];
    const result = await readProfileHistory(async path=>{
      const query = new URL(path,'https://example.invalid').searchParams;
      const start = query.get('offset')==='0';
      assert.equal(query.get('mode'),start||cursors?'history':null);
      assert.equal(query.get('profileCursor'),start?'start':cursors?'6-62':null);
      return Response.json(start ? {items:page,nextOffset:25,...(cursors?{nextCursor:'6-62'}:{})} :
        {items:[{...row('library','a',{},true),revision:2},{...row('watch_progress','b',{title:'Reprise'}),revision:4},
          {...row('watch_progress','b',{},true),revision:3}],nextOffset:null,...(cursors?{nextCursor:null}:{})});
    },id);
    assert.deepEqual(result.library,[]);
    assert.deepEqual(result.progress.map(item=>item.title),['Reprise']);
  }
});

test('un curseur de profil bloqué ne produit pas un historique partiel',async()=>{
  let count=0;
  await assert.rejects(readProfileHistory(async()=>Response.json({items:Array(25).fill(null),
    nextOffset:25*++count,nextCursor:'6-61'}),id),/Curseur/);
  assert.equal(count,2);
});

test('4 000 entrées sur 160 pages, suppressions et relectures sans doublon',async()=>{
  let requests=0;
  const lists=await readProfileHistory(async path=>{
    const params=new URL(path,'https://example.invalid').searchParams;
    const offset=Number(params.get('offset'));
    assert.equal(params.get('mode'),'history');
    assert.equal(offset,25*requests++);
    const items=Array.from({length:25},(_,i)=>{
      const n=offset+i;
      return {...row('library','item-'+(n%2000),{name:'Titre '+n,savedAtEpochMs:n},n>=2000&&n%2===0),
        revision:n<2000?1:2};
    });
    const done=offset===3975;
    return Response.json({items,nextOffset:done?null:offset+25,
      nextCursor:done?null:'2-'+Buffer.from(String(offset+24).padStart(4,'0')).toString('hex')});
  },id);
  assert.equal(requests,160);
  assert.equal(lists.library.length,1000);
  assert.equal(lists.library[0].title,'Titre 3999');
  assert.equal(lists.library.at(-1).title,'Titre 2001');
});

test('lecture locale sans connexion, ordre et progression conservés sans champs privés',async()=>{
  const data = {schema:1,library:[{title:'Film',privateField:'secret'}],watched:[],progress:[
    {title:'Série',id:'tt1',type:'series',episode:2,season:1,updatedAt:123,positionMs:50,durationMs:100,completed:false}
  ]};
  const result = await readHistoryFile(new Blob([JSON.stringify(data)]));
  assert.deepEqual(result.progress,data.progress);
  assert.equal(result.library[0].title,'Film');
  assert.doesNotMatch(JSON.stringify(result),/secret|privateField/);
});

test('export illisible, tronqué, trop volumineux ou annulé ne fournit aucune donnée partielle',async()=>{
  for (const value of ['{', {schema:1,library:[]}, {schema:1,library:[{title:'A'},{title:'B',episode:-1}],progress:[],watched:[]}]) {
    await assert.rejects(readHistoryFile(new Blob([JSON.stringify(value)])),/export JSON/);
  }
  await assert.rejects(readHistoryFile({size:33554433,text:()=>assert.fail()}),/32 Mo/);
  const c=new AbortController();
  await assert.rejects(readHistoryFile({size:42,text:async()=>{c.abort();return '{}';}},c.signal),{name:'AbortError'});
});

test('un serveur à pagination classique ne peut pas commencer à fournir des curseurs à mi-parcours',async()=>{
  let n=0;
  await assert.rejects(readProfileHistory(async()=>Response.json({items:Array(25).fill(null),
    nextOffset:25*++n,...(n===1?{}:{nextCursor:'6-62'})}),id),/Curseur/);
  assert.equal(n,2);
});

test('la copie autonome conserve les titres comme texte et exclut les données de compte',()=>{
  const title='</ScRiPt><img src="https://invalid.test" onerror="alert(1)"> & É';
  const lists={library:[{title, id:'secretID',privateField:'secretTag'}],progress:[],watched:[],token:'secretToken'};
  const html=portableHistory(lists,'progress');
  assert.match(html,/default-src 'none'/);
  assert.doesNotMatch(html,/<img|secret|unsafe-inline/i);
  const json=html.match(/<script type="application\/json" id="data">([^<]+)<\/script>/)[1];
  assert.deepEqual(JSON.parse(json),{library:[{title}],progress:[],watched:[]});
  assert.match(html,/value="progress" selected/);
});

test('une copie HTML se rouvre comme données locales sans interpréter le document',async()=>{
  const title='Étoile </script><img src=x>';
  const html=portableHistory({library:[{title}],progress:[{title:'Série',completed:false,positionMs:5,durationMs:10}],watched:[]},'library');
  const copy=html.replace('</body>','<script>throw Error("Interdit")</script></body>');
  const lists=await readHistoryFile(new Blob([copy]));
  assert.equal(lists.library[0].title,title);
  assert.equal(lists.progress[0].positionMs,5);
  assert.equal(lists.progress[0].completed,false);
  const marker='<script type="application/json" id="data">';
  for (const broken of [html.slice(0,-12),html.replace(marker,marker+marker),html.replace(marker,marker+'<b>'),html.replace(marker,marker+'null</script>')])
    await assert.rejects(readHistoryFile(new Blob([broken])),/export JSON/);
});

test('refuse une fin de lecture contradictoire du profil',async()=>{
  for (const flags of [{offset:25},{partial:true},{partial:'false'}])
    await assert.rejects(readProfileHistory(async()=>Response.json({items:[],nextOffset:null,...flags}),id),/invalide/);
});

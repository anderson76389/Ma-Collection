/** Diagnostic volontaire, limité à la sélection. Aucune écriture dans le profil. */
const positive=n=>Number.isSafeInteger(n)&&n>0;
const archive='https://ma-collection.mailpromahe.workers.dev';
const scope=()=>window.MaCollectionCloudPush?.previewScope?.()||'';
const sources=rows=>rows.flatMap(row=>row.folders||[]).flatMap(folder=>folder.sources||[]);
const list=s=>s.provider==='tmdb'&&s.tmdbSourceType==='LIST';
const types={TV:'tv',TV_SHOW:'tv',MOVIE:'movie'};

export function candidates(rows,map){
  const found=new Map();
  for(const s of sources(rows)){
    if(s.provider!=='trakt'||!types[s.mediaType]||!positive(Number(s.traktListId)))continue;
    const match=map[s.traktListId];
    if(positive(match?.tmdb_list_id)&&positive(match?.item_count))found.set(String(s.traktListId),match);
  }
  return found;
}

export function validAlternative(match,data){
  if(!match||!data||data.id!==match.tmdb_list_id||![true,1].includes(data.public)||
    data.total_results!==match.item_count||data.page!==1||!Array.isArray(data.results)||
    data.results.length!==match.item_count||!data.results.every(x=>positive(x?.id)&&['movie','tv'].includes(x.media_type)))return null;
  if(new Set(data.results.map(x=>x.media_type+':'+x.id)).size!==data.results.length)return null;
  // Only propose media types actually observed. A matching count cannot guarantee equivalence.
  return {id:data.id,types:new Set(data.results.map(x=>x.media_type))};
}

export function alternative(rows,verified){
  const copy=structuredClone(rows);
  let replaced=0,remaining=0,extensions=0;
  for(const s of sources(copy)){
    if(s.provider==='addon')extensions++;
    if(s.provider!=='trakt')continue;
    const target=verified.get(String(s.traktListId));
    if(!target?.types.has(types[s.mediaType])){remaining++;continue;}
    delete s.traktListId;
    delete s.sortHow;
    Object.assign(s,{provider:'tmdb',tmdbId:target.id,tmdbSourceType:'LIST',sortBy:'original'});
    replaced++;
  }
  return {copy,replaced,remaining,extensions};
}

async function get(url,signal){
  const timeout=AbortSignal.timeout(8000);
  const response=await fetch(url,{signal:AbortSignal.any([signal,timeout]),cache:'no-store',
    credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
  if(!response.ok)throw Error(String(response.status));
  return response.json();
}

export function coverage(rows,response){
  if(response?.schema!==1||!Array.isArray(response.lists)||!response.lists.length||
    response.count!==response.lists.length||!response.lists.every(r=>positive(r.list_id)&&positive(r.media_count)))
    throw Error('Index de secours indisponible');
  const ids=new Set(response.lists.map(x=>x.list_id));
  const active=new Set(sources(rows).filter(list).map(s=>Number(s.tmdbId)));
  const missing=[...active].filter(id=>!ids.has(id));
  return {total:active.size,missing};
}

export async function inspect(matches,read,notify,signal){
  const tasks=[...matches], verified=new Map();
  let stopped=false,done=0;
  async function worker(){
    while(tasks.length&&!stopped){
      signal.throwIfAborted();
      const [id,match]=tasks.shift();
      try{
        const first=await read(match.tmdb_list_id,1);
        const pages=first?.total_pages??1;
        if(!positive(pages)||pages>10||first?.total_results!==match.item_count||
          ![true,1].includes(first.public)||first.id!==match.tmdb_list_id||first.page!==1||
          !Array.isArray(first.results)||!first.results.length)throw Error('Liste non vérifiable');
        const results=first.results.slice();
        for(let page=2;page<=pages;page++){
          if(stopped)throw Error('Arrêt');
          signal.throwIfAborted();
          const next=await read(match.tmdb_list_id,page);
          if(next?.page!==page||next.id!==first.id||next.total_pages!==pages||
            next.total_results!==first.total_results||![true,1].includes(next.public)||
            !Array.isArray(next.results)||!next.results.length)throw Error('Pagination incohérente');
          results.push(...next.results);
        }
        const candidate=validAlternative(match,{...first,results});
        if(candidate)verified.set(id,candidate);
      }catch(error){
        signal.throwIfAborted();
        if(['401','403','429'].includes(error.message))stopped=true;
      }
      notify(++done,matches.size);
    }
  }
  await Promise.all([worker(),worker(),worker()]);
  return {verified,stopped};
}

export function mount(dialog){
  const area=document.createElement('section');
  area.innerHTML='<h3>Catalogues de secours</h3><p>Vérifie les archives de ta sélection et les variantes TMDB des listes Trakt. Le classement et les titres peuvent différer. Les extensions personnelles restent liées à leur service.</p>'+
    '<button type="button">Vérifier ma sélection</button> <button type="button" hidden>Télécharger la copie JSON</button>'+
    '<p role="status" aria-live="polite"></p><details hidden><summary>Dossiers à vérifier</summary><div></div></details>';
  dialog.querySelector('.suite-numbers').after(area);
  const [check,save]=area.querySelectorAll('button'),status=area.querySelector('[role=status]'),details=area.querySelector('details');
  const controller=new AbortController(),signal=controller.signal;
  let output=null,owner;
  dialog.addEventListener('close',()=>{controller.abort();output=null;},{once:true});
  check.onclick=async()=>{
    output=null;save.hidden=true;details.hidden=true;check.disabled=true;
    status.textContent='Vérification en cours…';
    owner=scope();
    const guard=()=>{if(scope()!==owner)controller.abort();signal.throwIfAborted();};
    try{
      const selected=structuredClone(assembleFilteredDatabase());
      let rows=selected;
      try{rows=await applyLocaleToCollection(structuredClone(selected));}catch{guard();}
      guard();
      if(!sources(rows).length){status.textContent='Sélectionne d’abord des dossiers dans la collection.';return;}
      // Keep the original usable while network diagnostics run or fail.
      // No automatic download, no replacement of the user's profile.
      window.MaCollectionCloudPush.validateContent(rows);
      output=rows;
      save.textContent='Télécharger la sélection originale (JSON)';
      save.hidden=false;
      let message='Serveur de secours inaccessible. Les sources sont conservées.',missing=[];
      try{
        const report=coverage(rows,await get(archive+'/v1/tmdb/lists',signal));
        missing=report.missing;
        message=(report.total-missing.length)+' / '+report.total+' listes TMDB couvertes par les archives.';
      }catch{guard();}
      guard();
      let map={};
      if(sources(rows).some(s=>s.provider==='trakt')){
        try{map=await get(new URL('trakt_to_tmdb_map.json',document.baseURI),signal);}
        catch{guard();message+=' Variantes indisponibles. Sources Trakt conservées.';}
      }
      const matches=candidates(rows,map);
      guard();
      const key=matches.size ? await window.MaCollectionCloudPush?.previewAccessKey?.()||previewTmdbKey() : '';
      guard();
      let verified=new Map();
      if(matches.size&&/^[a-f0-9]{32}$/i.test(key)){
        const result=await inspect(matches,(id,page)=>{
          guard();
          return get('https://api.themoviedb.org/4/list/'+id+'?page='+page+'&api_key='+encodeURIComponent(key),signal);
        },(done,total)=>{status.textContent=message+' Variantes vérifiées · '+done+' / '+total;},signal);
        verified=result.verified;
        if(result.stopped)message+=' Vérification interrompue par TMDB.';
      }else if(matches.size)message+=' Connecte ton profil TMDB pour vérifier les variantes.';
      guard();
      const {copy,replaced,remaining,extensions}=alternative(rows,verified);
      const problems=new Set(copy.flatMap(row=>(row.folders||[]).filter(f=>(f.sources||[]).some(s=>
        s.provider==='addon'||s.provider==='trakt'||(list(s)&&missing.includes(Number(s.tmdbId)))))
        .map(f=>row.title+' · '+f.title)));
      const names=details.querySelector('div');
      names.replaceChildren();
      for(const name of problems){
        const p=document.createElement('p');p.textContent=name;names.append(p);
      }
      details.hidden=problems.size===0;
      status.textContent=message+(replaced?' Copie proposée · ':' Sélection · ')+replaced+' sources converties, '+remaining+' références Trakt et '+extensions+' sources d’extensions conservées. Ton profil reste inchangé.';
      if(replaced){
        window.MaCollectionCloudPush.validateContent(copy);
        output=copy;
        save.textContent='Télécharger la copie avec variantes (JSON)';
      }
    }catch{
      if(signal.aborted){output=null;save.hidden=true;}
      status.textContent=signal.aborted?'Profil modifié. Rouvre les statistiques.':'Contrôle impossible. Ta sélection reste intacte.';
    }finally{check.disabled=signal.aborted;}
  };
  save.onclick=()=>{
    if(signal.aborted||!output||scope()!==owner){
      save.hidden=true;output=null;status.textContent='Profil modifié. Relance le contrôle.';return;
    }
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(output)],{type:'application/json'}));
    a.download='ma-collection-secours.json';
    area.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
}

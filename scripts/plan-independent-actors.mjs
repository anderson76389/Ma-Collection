/** Reconstruire des catalogues de séries à partir des crédits TMDB.
 * Aucun appel Trakt, aucune lecture des listes de la communauté.
 * Le fichier produit est un plan et un export alternatif, jamais une migration
 * automatique. Les résultats peuvent différer de la sélection éditoriale.
 */
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url);
const fold=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const positive=n=>Number.isSafeInteger(n)&&n>0;
const sorts={'popularity:desc':'popularity.desc','rank:asc':'vote_average.desc','released:desc':'first_air_date.desc'};
export function actorCandidates(collections){
 const rows=[];
 for(const category of collections)for(const folder of category.folders||[]){
  const sources=(folder.sources||[]).filter(s=>s.provider==='trakt'&&s.mediaType==='TV'&&sorts[s.sortBy+':'+s.sortHow]);
  if(sources.length)rows.push({categoryId:category.id,folderId:folder.id,name:folder.title,sources});
 }
 return rows;
}
export async function resolveActor(name,get){
 const query=fold(name);
 const search=await get('/search/person',{query:name,include_adult:'false',language:'fr-FR'});
 const exact=(search.results||[]).filter(p=>positive(p.id)&&p.known_for_department==='Acting'&&[p.name,p.original_name].some(n=>fold(n)===query));
 if(exact.length!==1||Number(search.total_pages||1)>1)return {ok:false,reason:'Identité non univoque dans la recherche TMDB'};
 const id=exact[0].id;
 const details=await get('/person/'+id,{language:'fr-FR'});
 if(details.id!==id||![details.name,...(details.also_known_as||[])].some(n=>fold(n)===query))
  return {ok:false,reason:'Nom ou alias non confirmé par la fiche TMDB'};
 const response=await get('/person/'+id+'/tv_credits',{language:'fr-FR'});
 if(!Array.isArray(response.cast))return {ok:false,reason:'Crédits séries indisponibles'};
 const valid=response.cast.filter(x=>positive(x.id)&&typeof x.name==='string'&&x.name.trim());
 return {ok:true,id,verifiedName:details.name,seriesCount:new Set(valid.map(x=>x.id)).size};
}
export function independentActorSource(source,personId){
 const sort=sorts[source.sortBy+':'+source.sortHow];
 if(!positive(personId)||source.provider!=='trakt'||source.mediaType!=='TV'||!sort)throw Error('Source non migrable');
 const {traktListId,sortHow,...rest}=source;
 const filters={...(rest.filters||{})};
 if(sort==='vote_average.desc'){
  // Seuil explicite, catalogue classé par note TMDB et non par classement Trakt.
  filters.voteCountGte=10;filters['vote_count.gte']=10;
 }
 return {...rest,provider:'tmdb',tmdbId:personId,tmdbSourceType:'PERSON',sortBy:sort,filters};
}
export async function planActors(collections,get){
 const alternative=structuredClone(collections),candidates=actorCandidates(collections),resolved=[],unresolved=[];
 for(const c of candidates){
  let person;
  try{person=await resolveActor(c.name,get);}catch(_){person={ok:false,reason:'API TMDB indisponible ou réponse non valide'};}
  if(!person.ok||person.seriesCount===0){
   unresolved.push({name:c.name,folderId:c.folderId,references:c.sources.length,reason:person.reason||'Aucune série confirmée'});continue;
  }
  const folder=alternative.find(x=>x.id===c.categoryId)?.folders.find(x=>x.id===c.folderId);
  const replacements=c.sources.map(s=>independentActorSource(s,person.id));
  const map=new Map(replacements.map(s=>[s.id,s]));
  if(!folder||map.size!==replacements.length||replacements.some(s=>!s.id))throw Error('Identifiants de sources incohérents');
  folder.sources=folder.sources.map(s=>map.get(s.id)||s);
  resolved.push({name:c.name,folderId:c.folderId,tmdbId:person.id,verifiedName:person.verifiedName,seriesCount:person.seriesCount,references:replacements.length});
 }
 const total=candidates.reduce((n,x)=>n+x.sources.length,0);
 const replaced=resolved.reduce((n,x)=>n+x.references,0);
 return {report:{schema:1,mode:'alternative_preview_not_published',actors:candidates.length,references:total,resolvedReferences:replaced,unresolvedReferences:total-replaced,resolved,unresolved,
  limitations:['Crédits et notes TMDB, non-identiques aux listes Trakt.','Le tri et le filtrage PERSON doivent être validés sur les clients avant toute migration.','Les collections de production ne sont pas modifiées.']},alternative};
}
async function main(){
 const output=process.argv.find(x=>x.startsWith('--output='))?.slice(9);
 if(!output)throw Error('Un dossier de sortie hors du dépôt est obligatoire');
 const destination=resolve(output),repoRoot=fileURLToPath(root);
 if(destination===repoRoot||destination.startsWith(repoRoot))throw Error('La sortie doit rester hors du dépôt');
 const key=(process.env.TMDB_API_KEY||'').trim();
 if(!key)throw Error('Clé TMDB_API_KEY non configurée ; aucun résultat inventé');
 const get=async(path,params)=>{
  const url=new URL('https://api.themoviedb.org/3'+path);
  for(const [k,v]of Object.entries(params||{}))url.searchParams.set(k,v);
  const headers={Accept:'application/json'};
  if(key.length===32&&/^[a-f0-9]+$/i.test(key))url.searchParams.set('api_key',key);
  else headers.Authorization='Bearer '+key;
  await new Promise(r=>setTimeout(r,160));
  const res=await fetch(url,{headers,redirect:'error',signal:AbortSignal.timeout(20000)});
  if(!res.ok)throw Error('TMDB HTTP '+res.status);
  return res.json();
 };
 const collections=JSON.parse(await readFile(new URL('collections/actors.json',root),'utf8'));
 const {report,alternative}=await planActors(collections,get);
 await mkdir(destination,{recursive:true});
 await writeFile(resolve(destination,'rapport-acteurs.json'),JSON.stringify(report,null,2)+'\n');
 if(report.resolvedReferences>0)await writeFile(resolve(destination,'acteurs-alternatif.json'),JSON.stringify(alternative,null,2)+'\n');
 console.log('ACTEURS_INDEPENDANTS '+JSON.stringify({actors:report.actors,references:report.references,resolved:report.resolvedReferences,unresolved:report.unresolvedReferences,published:false}));
 if(report.resolvedReferences===0)throw Error('Aucun catalogue alternatif vérifié');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(e=>{console.error(e.message);process.exitCode=1;});

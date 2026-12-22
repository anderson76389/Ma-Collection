import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { webcrypto } from "node:crypto";

const source = readFileSync(new URL("../kovelyx-cloud-push.js", import.meta.url), "utf8");
const read = path => readFileSync(new URL("../"+path, import.meta.url), "utf8");

function harness({others=[],tmdbStatus=200,access=null,readyStatus=200,collectionLayoutSchema=false,metadataLanguageSchema=false,ready=true, cloudError=null, readbackCorrupt=false, readbackUnavailable=false, chunkErrorStatus=null, manifestErrorStatus=null, posterErrorStatus=null, confirmReplace=true}={}) {
  const elements = new Map();
  const downloads = [], blobs = new Map();
  class Element {
    constructor(tag="div") {
      this.tagName=tag; this.children=[]; this.value="";
      this.disabled=false; this.hidden=true; this.dataset={};
      this.listeners={}; this.textContent="";
    }
    setAttribute(){}
    addEventListener(event, handler){this.listeners[event]=handler;}
    focus(){}
    click(){downloads.push({href:this.href,name:this.download});}
    remove(){}
    replaceChildren(){this.children=[];this.value="";}
    appendChild(child){
      this.children.push(child);
      if(this.tagName==="select" && this.children.length===1) this.value=child.value;
      return child;
    }
  }
  const ids=["mc-tmdb-panel","mc-cloud-subtitle","mc-tmdb-lock","mc-extra-card","mc-extra-profiles","mc-tmdb-key","mc-tmdb-check","mc-tmdb-share","mc-tmdb-result",
    "mc-kovelyx-cloud-account","mc-kovelyx-cloud-login","mc-kovelyx-cloud-reload",
    "mc-kovelyx-cloud-profile","mc-kovelyx-cloud-mode","mc-kovelyx-cloud-status",
    "mc-kovelyx-cloud-cancel","mc-kovelyx-cloud-send",
    "mc-kovelyx-cloud-poster-provider","mc-kovelyx-cloud-bttr",
    "mc-kovelyx-cloud-bttr-source","mc-kovelyx-cloud-bttr-lang",
    "mc-kovelyx-cloud-bttr-genre","mc-kovelyx-cloud-bttr-rating",
    "mc-kovelyx-cloud-bttr-quality","mc-kovelyx-cloud-bttr-age",
    "mc-kovelyx-cloud-bttr-preview","mc-kovelyx-cloud-bttr-preview-status","mc-kovelyx-cloud-bttr-retry",
    "mc-kovelyx-cloud-backup", "mc-kovelyx-cloud-compare", "mc-kovelyx-cloud-comparison",
    "mc-kovelyx-cloud-sources", "mc-kovelyx-cloud-launch", "mc-kovelyx-cloud-language", "mc-kovelyx-cloud-progress"
  ];
  for(const id of ids) elements.set(id,new Element(id.includes("mode")||id.includes("profile")?"select":"div"));
  elements.get("mc-kovelyx-cloud-mode").value="merge";
  elements.get("mc-kovelyx-cloud-language").value="keep";
  elements.get("mc-kovelyx-cloud-poster-provider").value="keep";
  elements.get("mc-kovelyx-cloud-bttr-source").value="Average";
  elements.get("mc-kovelyx-cloud-bttr-lang").value="fr";
  elements.get("mc-kovelyx-cloud-bttr-genre").checked=true;
  elements.get("mc-kovelyx-cloud-bttr-rating").checked=true;
  const document={
    createElement: tag=>new Element(tag),
    getElementById: id=>elements.get(id),
    head:new Element(),body:new Element(),
    addEventListener(){}
  };
  const calls=[],published=[],chunks=new Map();
  let activeHead=null, layoutHead=null; const layoutChunks=new Map(), preferenceRows=new Map();
  const profile="11111111-1111-4111-8111-111111111111";
  const initial=[{id:"discover",title:"Découverte",folders:[{id:"trending",title:"Ancien",sources:[{provider:"tmdb",tmdbSourceType:"DISCOVER",mediaType:"movie"}]}]}];
  const exportText=JSON.stringify(initial);
  const account={
    status:()=>({cloudSignedIn:true,cloudEmail:"test@example.test"}),
    async cloudFetch(path,options={}){
      calls.push({path,options});
      if(path.startsWith("/v1/catalogue-access")) return access(path,options);
      if(cloudError && path==="/v1/catalogue-manifest") throw new Error(cloudError);
      if(path==="/v1/profiles")
        return new Response(JSON.stringify({profiles:[{id:profile,displayName:"Principal"},...others]}),{status:200});
      if(path==="/v1/sync" && options.method==="POST") {
        if(posterErrorStatus) return new Response(JSON.stringify({error:"Préférence refusée"}),{status:posterErrorStatus});
        preferenceRows.set(options.body.itemKey,{category:"profile_settings",itemKey:options.body.itemKey,deleted:false,revision:1,payload:options.body.payload});
        return new Response(JSON.stringify({revision:1}),{status:201});
      }
      if(path.includes("/v1/sync")) {
        if(readbackUnavailable && activeHead) throw new Error("D1 n'a pas répondu");
        if(path.includes("snapshotKind=collections")) {
          const hash=new URL("https://worker.example"+path).searchParams.get("snapshotHash");
          const rows=hash===activeHead?.sha256?[...chunks.values()].sort((a,b)=>a.index-b.index)
            .map(item=>({payload:readbackCorrupt?{...item,text:"corrompu"}:item})):[];
          return new Response(JSON.stringify({items:rows,nextOffset:null}),{status:200});
        }
        if(path.includes("snapshotKind=layout")) {
          const hash=new URL("https://worker.example"+path).searchParams.get("snapshotHash");
          const rows=hash===layoutHead?.sha256?[...layoutChunks.values()].sort((a,b)=>a.index-b.index).map(payload=>({payload})):[];
          return new Response(JSON.stringify({items:rows,nextOffset:null}),{status:200});
        }
        const items=activeHead?[{category:"preferences",itemKey:"catalogue_collections",
          deleted:false,revision:1,payload:{schema:1,sha256:activeHead.sha256,
            parts:activeHead.parts,utf8Bytes:activeHead.utf8Bytes}}]:[];
        if(layoutHead)items.push({category:"preferences",itemKey:"catalogue_layout",deleted:false,revision:layoutHead.revision+1,
          payload:{schema:1,sha256:layoutHead.sha256,parts:layoutHead.parts,utf8Bytes:layoutHead.utf8Bytes}});
        items.push(...preferenceRows.values());
        return new Response(JSON.stringify({items,nextOffset:null}),{status:200});
      }
      if(path==="/v1/catalogue-manifest") {
        if(manifestErrorStatus) return new Response(JSON.stringify({error:"refus distant"}),{status:manifestErrorStatus,headers:{"content-type":"application/json"}});
        published.push(options.body);
        if(options.body.kind==="layout")layoutHead=options.body;else activeHead=options.body;
        return new Response(JSON.stringify({revision:1}),{status:201});
      }
      if(path==="/v1/catalogue-chunk") {
        if(chunkErrorStatus) return new Response(JSON.stringify({error:"refus distant"}),{status:chunkErrorStatus,headers:{"content-type":"application/json"}});
        (options.body.itemKey.startsWith("snapshot:layout:")?layoutChunks:chunks).set(options.body.payload.index, options.body.payload);
        return new Response(JSON.stringify({revision:1}),{status:201});
      }
      throw new Error("Unexpected path: "+path);
    }
  };
  const window={
    MaCollectionAccount:account,
    MaCollectionBackendConfig:{current:()=>({url:"https://worker.example"})},
    MaCollectionKovelyx:{buildExport:async()=>exportText},
    confirm:()=>confirmReplace,
  };
  const context={
    window,document,crypto:webcrypto,Blob,AbortSignal,
    URL:{createObjectURL:blob=>{blobs.set("blob:test",blob);return "blob:test";},revokeObjectURL:()=>{}},
    TextEncoder,structuredClone,Response,
    fetch:async url=>{
      if(url.startsWith("https://api.themoviedb.org/3/movie/550?api_key="))
        return Response.json({id:550},{status:tmdbStatus});
      assert.equal(url,"https://worker.example/ready");
      if(readyStatus!==200)return new Response("{}",{status:readyStatus});
      return new Response(JSON.stringify({status:"ok",catalogueSnapshotSchema:ready?1:undefined,metadataLanguageSchema:metadataLanguageSchema?1:undefined,collectionLayoutSchema:collectionLayoutSchema?1:undefined}),{status:200});
    }
  };
  vm.runInNewContext(source,context);
  return {downloads,blobs,window,api:window.MaCollectionCloudPush,view:document.body.children[0],elements,calls,published,profile,exportText};
}

test("une fusion conserve les collections et dossiers déjà présents",()=>{
  const {api}=harness();
  const previous=[{id:"base",title:"Avant",folders:[{id:"stay",title:"À conserver"},{id:"edit",title:"Avant"}]},{id:"only_remote",title:"Autre",folders:[]}];
  const pushed=[{id:"base",title:"Après",folders:[{id:"edit",title:"Après"},{id:"new",title:"Nouveau"}]}];
  const merged=api.mergeCollections(previous,pushed);
  assert.deepEqual(JSON.parse(JSON.stringify(merged)).map(x=>x.id),["base","only_remote"]);
  assert.equal(merged[0].title,"Après");
  assert.deepEqual(merged[0].folders.map(x=>x.id),["stay","edit","new"]);
  assert.equal(merged[0].folders[1].title,"Après");
  assert.equal(previous[0].folders[1].title,"Avant");
});

test("la fusion applique l'ordre de la sélection, conserve les catégories et dossiers hors sélection",()=>{
  const {api}=harness();
  const previous=[{id:"a",folders:[{id:"one"},{id:"keep"},{id:"two"}]},{id:"remote",folders:[]},{id:"b",folders:[]}];
  const incoming=[{id:"b",folders:[]},{id:"a",folders:[{id:"two",title:"Deux"},{id:"one"}]},{id:"new",folders:[]}];
  const merged=api.mergeCollections(previous,incoming);
  assert.deepEqual(Array.from(merged,c=>c.id),["b","remote","a","new"]);
  assert.deepEqual(Array.from(merged[2].folders,f=>f.id),["two","keep","one"]);
  assert.equal(merged[2].folders[0].title,"Deux");
  assert.deepEqual(Array.from(previous,c=>c.id),["a","remote","b"]);
  const layout=api.layoutForCollections({items:[]},merged,incoming.map(c=>c.id));
  assert.deepEqual(Array.from(layout.items,row=>row.collection_id),["b","remote","a","new"]);
  assert.throws(()=>api.mergeCollections(previous,[incoming[0],incoming[0]]),/double/);
});

test("les blocs n'interrompent jamais une paire UTF-16",()=>{
  const {api}=harness();
  const pieces=api.split("a".repeat(5999)+"😀"+"b".repeat(6100));
  assert.equal(pieces.join(""),"a".repeat(5999)+"😀"+"b".repeat(6100));
  assert.ok(pieces.every(p=>p.length<=6000));
  assert.ok(pieces.length>1);
});

test("les clés secrètes et mots de passe ne quittent pas le navigateur",()=>{
  const {api}=harness();
  assert.throws(()=>api.validateContent([{id:"x",password:"private"}]),/secret/i);
  assert.throws(()=>api.validateContent([{api_key:"private"}]),/secret/i);
});

test("publication réelle : profil UUID, blocs, empreinte, manifest validé en dernier",async()=>{
  const h=harness();
  await h.api.open();
  assert.equal(h.elements.get("mc-kovelyx-cloud-profile").value,h.profile);
  await h.api.publish();
  const chunkCalls=h.calls.filter(x=>x.path==="/v1/catalogue-chunk");
  assert.equal(chunkCalls.length,1);
  assert.equal(h.published.length,1);
  const head=h.published[0];
  assert.equal(head.profileId,h.profile);
  assert.equal(head.revision,0);
  assert.equal(head.kind,"collections");
  assert.equal(head.utf8Bytes,new TextEncoder().encode(h.exportText).length);
  assert.equal(chunkCalls[0].options.body.payload.text,h.exportText);
  const hash=Array.from(new Uint8Array(await webcrypto.subtle.digest("SHA-256",new TextEncoder().encode(h.exportText))),
    b=>b.toString(16).padStart(2,"0")).join("");
  assert.equal(head.sha256,hash);
  assert.equal(h.elements.get("mc-kovelyx-cloud-launch").hidden,false);
  assert.match(h.elements.get("mc-kovelyx-cloud-status").textContent,/publiés/);
});

test("un accusé HTTP 201 ne suffit pas : tous les blocs doivent être relus et validés",async()=>{
  const h=harness({readbackCorrupt:true});
  await h.api.open();
  await h.api.publish();
  assert.equal(h.published.length,1,"Le Worker a bien enregistré le manifeste");
  assert.equal(h.elements.get("mc-kovelyx-cloud-status").dataset.error,"true");
  assert.equal(h.elements.get("mc-kovelyx-cloud-launch").hidden,true);
  assert.match(h.elements.get("mc-kovelyx-cloud-status").textContent,/relecture complète/);
  assert.doesNotMatch(h.elements.get("mc-kovelyx-cloud-status").textContent,/publiés et relus/);
});

test("une relecture momentanément indisponible ne provoque pas un second envoi",async()=>{
  const h=harness({readbackUnavailable:true});
  await h.api.open();
  await h.api.publish();
  assert.equal(h.published.length,1);
  assert.equal(h.elements.get("mc-kovelyx-cloud-status").dataset.error,"true");
  assert.equal(h.calls.filter(x=>x.path==="/v1/catalogue-manifest").length,1);
});

test("Worker ancien : aucun bloc et aucun succès trompeur",async()=>{
  const h=harness({ready:false});
  await h.api.open();
  await h.api.publish();
  assert.equal(h.calls.filter(x=>x.path.includes("catalogue-")).length,0);
  assert.equal(h.published.length,0);
  assert.equal(h.elements.get("mc-kovelyx-cloud-status").dataset.error,"true");
});

test("conflit CAS : l'envoi ne peut pas annoncer un succès",async()=>{
  const h=harness({cloudError:"Conflit de révision"});
  await h.api.open();
  await h.api.publish();
  assert.equal(h.published.length,0);
  assert.match(h.elements.get("mc-kovelyx-cloud-status").textContent,/Conflit/);
  assert.equal(h.elements.get("mc-kovelyx-cloud-status").dataset.error,"true");
});

test("compte web = Better Auth / Cloudflare, jamais Supabase",()=>{
  const account=read("account-vault.js");
  const config=read("account-config.js");
  assert.match(account,/\/api\/auth\/sign-in\/email/);
  assert.match(account,/\/api\/auth\/sign-up\/email/);
  assert.match(account,/\/v1\/me/);
  assert.match(account,/provider: "cloudflare-better-auth"/);
  assert.doesNotMatch(account,/\/rest\/v1\/|\/auth\/v1\/|supabaseUrl/);
  assert.doesNotMatch(config,/sb_secret_|supabaseUrl/);
  assert.match(read("index.html"),/kovelyx-cloud-push\.js/);
  assert.doesNotMatch(read("index.html"),/id="account-cloud-signup"/);
  assert.doesNotMatch(read("account-ui.js"),/account\.cloudSignup\(/);
  assert.match(read("account-ui.js"),/await account\.cloudLogin\(email,pass\)/);
});

test("un échec HTTP de transfert ne valide jamais le manifeste",async()=>{
  const h=harness({chunkErrorStatus:503});
  await h.api.open();
  await h.api.publish();
  assert.equal(h.calls.filter(x=>x.path==="/v1/catalogue-manifest").length,0);
  assert.equal(h.published.length,0);
  assert.equal(h.elements.get("mc-kovelyx-cloud-status").dataset.error,"true");
  assert.match(h.elements.get("mc-kovelyx-cloud-status").textContent,/HTTP 503/);
});

test("un conflit HTTP 409 renvoyé sans exception reste bloquant",async()=>{
  const h=harness({manifestErrorStatus:409});
  await h.api.open();
  await h.api.publish();
  assert.equal(h.published.length,0);
  assert.equal(h.elements.get("mc-kovelyx-cloud-status").dataset.error,"true");
  assert.match(h.elements.get("mc-kovelyx-cloud-status").textContent,/Conflit de révision/);
});

test("le mode Remplacer annulé ne transmet aucune donnée",async()=>{
  const h=harness({confirmReplace:false});
  await h.api.open();
  h.elements.get("mc-kovelyx-cloud-mode").value="replace";
  await h.api.publish();
  assert.equal(h.calls.filter(x=>x.path==="/v1/catalogue-chunk").length,0);
  assert.equal(h.published.length,0);
});

test("le client ne publie jamais vers un profil non retourné par le Worker",async()=>{
  const h=harness();
  await h.api.open();
  h.elements.get("mc-kovelyx-cloud-profile").value="22222222-2222-4222-8222-222222222222";
  await h.api.publish();
  assert.equal(h.published.length,0);
  assert.equal(h.calls.filter(x=>x.path==="/v1/catalogue-chunk").length,0);
  assert.match(h.elements.get("mc-kovelyx-cloud-status").textContent,/profil.*valide/i);
});

test("motif Bttr identique au format accepté par Kovelyx PC (langue, source et options)",()=>{
  const {api}=harness();
  assert.equal(api.bttrPattern({}),"https://btttr.cc/poster/imdb/poster-default/{imdb_id}.jpg?lang=fr");
  assert.equal(api.bttrPattern({genre:false,rating:false,quality:true,age:true,source:"IM",language:"en"}),
    "https://btttr.cc/poster-nqa/imdb/poster-default/{imdb_id}.jpg?rs=IM");
  assert.equal(api.bttrPattern({genre:false,rating:true,source:"TR",language:"fr"}),
    "https://btttr.cc/poster-r/imdb/poster-default/{imdb_id}.jpg?lang=fr&rs=TR");
});

test("la publication reste sans réglage d’affiche si l’utilisateur choisit Conserver",async()=>{
  const h=harness();
  await h.api.open();
  await h.api.publish();
  assert.equal(h.calls.filter(x=>x.path==="/v1/sync" && x.options.method==="POST").length,0);
  assert.equal(h.elements.get("mc-kovelyx-cloud-status").dataset.error,"false");
  assert.match(h.elements.get("mc-kovelyx-cloud-sources").textContent,/1 dossiers sélectionnés.*1 sources TMDB/);
});

test("Bttr est publié comme préférence de profil après relecture complète des catalogues",async()=>{
  const h=harness();
  await h.api.open();
  h.elements.get("mc-kovelyx-cloud-poster-provider").value="bttr";
  h.elements.get("mc-kovelyx-cloud-bttr-source").value="TM";
  h.elements.get("mc-kovelyx-cloud-bttr-quality").checked=true;
  await h.api.publish();
  const poster=h.calls.filter(x=>x.path==="/v1/sync" && x.options.method==="POST");
  assert.equal(poster.length,1);
  assert.equal(poster[0].options.body.profileId,h.profile);
  assert.equal(poster[0].options.body.category,"profile_settings");
  assert.equal(poster[0].options.body.itemKey,"visual_custom_poster_v1");
  assert.equal(poster[0].options.body.payload.pattern,"https://btttr.cc/poster-q/imdb/poster-default/{imdb_id}.jpg?lang=fr&rs=TM");
  assert.equal(poster[0].options.body.payload.allScreens,true);
  assert.ok(h.calls.findIndex(x=>x.path==="/v1/sync" && x.options.method==="POST") >
    h.calls.findIndex(x=>x.path==="/v1/catalogue-manifest"),"La préférence doit suivre le manifeste confirmé");
  assert.equal(h.elements.get("mc-kovelyx-cloud-status").dataset.error,"false");
  assert.match(h.elements.get("mc-kovelyx-cloud-status").textContent,/Better Posters est aussi synchronisé/);
});

test("une nouvelle option Bttr est envoyée même si les catalogues étaient déjà à jour",async()=>{
  const h=harness();
  await h.api.open();
  await h.api.publish();
  const start=h.calls.length;
  h.elements.get("mc-kovelyx-cloud-poster-provider").value="bttr";
  await h.api.publish();
  const reads=h.calls.slice(start).filter(x=>x.path.startsWith("/v1/sync?"));
  assert.equal(reads.filter(x=>x.path.includes("snapshotHash=")).length,1);
  assert(reads.every(x=>x.path.includes("snapshotHash=")||x.path.includes("mode=collection-settings")));
  assert.equal(h.calls.filter(x=>x.path==="/v1/catalogue-manifest").length,1);
  assert.equal(h.calls.filter(x=>x.path==="/v1/sync" && x.options.method==="POST").length,1);
  assert.equal(h.elements.get("mc-kovelyx-cloud-status").dataset.error,"false");
});

test("un conflit de préférence n’est jamais annoncé comme un succès Better Posters",async()=>{
  const h=harness({posterErrorStatus:409});
  await h.api.open();
  h.elements.get("mc-kovelyx-cloud-poster-provider").value="bttr";
  await h.api.publish();
  assert.equal(h.published.length,1,"Les catalogues restent publiés");
  assert.equal(h.elements.get("mc-kovelyx-cloud-status").dataset.error,"true");
  assert.match(h.elements.get("mc-kovelyx-cloud-status").textContent,/n’a PAS été synchronisé/);
});

test("l’audit local signale les dossiers sans sources sans inventer leurs contenus",()=>{
  const {api}=harness();
  const count=api.sourceSummary([{folders:[{sources:[]},{sources:[{provider:"trakt"},{provider:"addon"}]}]}]);
  assert.equal(count.folders,2);
  assert.equal(count.missing,1);
  assert.equal(count.trakt,1);
  assert.equal(count.addons,1);
});


test("Bttr choisi avant le compte est reporté sans transférer les clés sensibles",async()=>{
  const h=harness();
  const chosen={
    posterProvider:"bttr", bttrGenre:false, bttrRating:true,
    bttrQuality:true, bttrAge:false, bttrSource:"IM", bttrLanguage:"en",
    tmdbKey:"SECRET-TMDB-NE-PAS-ENVOYER", realDebridKey:"SECRET-DEBRID"
  };
  assert.equal(h.api.configurePoster(chosen),true);
  assert.equal(h.elements.get("mc-kovelyx-cloud-poster-provider").value,"bttr");
  assert.equal(h.elements.get("mc-kovelyx-cloud-bttr").hidden,false);
  assert.equal(h.elements.get("mc-kovelyx-cloud-bttr-genre").checked,false);
  assert.equal(h.elements.get("mc-kovelyx-cloud-bttr-quality").checked,true);
  assert.equal(h.elements.get("mc-kovelyx-cloud-bttr-source").value,"IM");
  assert.equal(h.elements.get("mc-kovelyx-cloud-bttr-lang").value,"en");
  assert.equal(h.calls.length,0,"La configuration seule ne doit effectuer aucun envoi");
  await h.api.open();
  await h.api.publish();
  const preference=h.calls.find(row=>row.path==="/v1/sync" && row.options.method==="POST");
  assert.equal(preference.options.body.payload.pattern,
    "https://btttr.cc/poster-rq/imdb/poster-default/{imdb_id}.jpg?rs=IM");
  assert.doesNotMatch(JSON.stringify(h.calls),/SECRET-TMDB|SECRET-DEBRID/);
});

test("le choix Conserver dans l'assistant Cloud ne publie pas de préférence Bttr",async()=>{
  const h=harness();
  h.api.configurePoster({posterProvider:"bttr",bttrSource:"RT"});
  h.api.configurePoster({posterProvider:"none"});
  assert.equal(h.elements.get("mc-kovelyx-cloud-poster-provider").value,"keep");
  await h.api.open();
  await h.api.publish();
  assert.equal(h.calls.filter(row=>row.path==="/v1/sync" && row.options.method==="POST").length,0);
});

test("le résumé des catalogues indique les extensions requises mais ne fabrique pas de résultats",()=>{
  const h=harness();
  const count=h.api.sourceSummary([{folders:[{sources:[
    {provider:"tmdb",tmdbSourceType:"LIST",tmdbId:"123"},
    {provider:"addon",addonId:"aio-metadata",catalogId:"x"},
    {provider:"addon",addonId:"comet",catalogId:"y"},
    {provider:"addon",addonId:"aio-metadata",catalogId:"z"}]}]}]);
  assert.deepEqual(Array.from(count.addonIds),["aio-metadata","comet"]);
  assert.equal(count.addons,3);
  assert.equal(count.tmdb,1);
  assert.equal(count.missing,0);
});

test("les deux entrées Cloud passent par la personnalisation avant l'ouverture du compte",()=>{
  const destination=read("destination-picker.js");
  const elements=new Map();
  const make=()=>({hidden:true,addEventListener(){},appendChild(){},setAttribute(){},focus(){},classList:{contains:()=>false}});
  const document={
    createElement:make, getElementById:id=>{
      if(!elements.has(id))elements.set(id,make());
      return elements.get(id);
    },head:make(),body:make(),addEventListener(){},activeElement:make()
  };
  const actions=[];
  let finish=null;
  const window={
    MaCollectionImportStudio:{open:(destination,cb)=>{actions.push("wizard:"+destination);finish=cb;}},
    MaCollectionCloudPush:{
      configurePoster:config=>actions.push("poster:"+config.posterProvider),
      open:()=>actions.push("cloud:open")
    }
  };
  vm.runInNewContext(destination,{window,document});
  window.MaCollectionDestination.chooseCloud();
  assert.deepEqual(actions,["wizard:cloud"]);
  finish({posterProvider:"bttr",bttrLanguage:"fr"});
  assert.deepEqual(actions,["wizard:cloud","poster:bttr","cloud:open"]);
  assert.match(destination,/mc-choice-kovelyx-cloud"\)\.addEventListener\("click",startCloud\)/);
  assert.match(read("kovelyx-export.js"),/MaCollectionDestination\?\.chooseCloud/);
});

test('éditeur complet : lecture et écriture vérifiées avec protection contre une révision périmée',async()=>{
 const h=harness();await h.api.open();await h.api.publish();const snapshot=await h.api.readProfile(h.profile);
 assert.equal(JSON.stringify(snapshot.collections),h.exportText);
 const changed=JSON.parse(h.exportText);changed[0].title='Profil organisé';
 const saved=await h.api.writeProfile(h.profile,changed,snapshot.head);assert.equal(saved.collections[0].title,'Profil organisé');
 await assert.rejects(()=>h.api.writeProfile(h.profile,changed,null),/changé/);
});

test("comparaison : suppressions, modifications, ordre et paramètres de catégorie",()=>{
  const {api}=harness();
  const previous=[{id:"a",title:"Avant",folders:[{id:"x",title:"X"},{id:"y"},{id:"z"}]},{id:"b",folders:[{id:"old"}]}];
  const next=[{id:"c",folders:[{id:"new"}]},{id:"a",title:"Après",folders:[{id:"y"},{id:"x",title:"Modifié"},{id:"added"}]}];
  assert.deepEqual(JSON.parse(JSON.stringify(api.compareCollections(previous,next))),{
    addedCategories:1,removedCategories:1,changedCategories:1,addedFolders:2,removedFolders:2,changedFolders:1,reorderedCategories:0,reorderedFolders:1
  });
  assert.equal(api.compareCollections(previous,[previous[1],previous[0]]).reorderedCategories,1);
});

test("comparaison : ordre des clés JSON sans faux changement, identifiants dupliqués refusés",()=>{
  const {api}=harness();
  const previous=[{id:"a",title:"A",folders:[{id:"x",sources:[{provider:"tmdb",filters:{year:2025,language:"fr"}}]}]}];
  const next=[{folders:[{sources:[{filters:{language:"fr",year:2025},provider:"tmdb"}],id:"x"}],title:"A",id:"a"}];
  assert.equal(Object.values(api.compareCollections(previous,next)).every(x=>x===0),true);
  assert.throws(()=>api.compareCollections(previous,[...next,...next]),/double/);
  assert.throws(()=>api.compareCollections([],[{id:"x",folders:[{id:"y"},{id:"y"}]}]),/double/);
});

test("comparer le profil ne transmet aucune écriture, même en mode remplacement",async()=>{
  const h=harness();await h.api.open();await h.api.publish();h.calls.length=0;
  h.window.MaCollectionKovelyx.buildExport=async()=>JSON.stringify([{id:"new",folders:[{id:"added"}]}]);
  h.elements.get("mc-kovelyx-cloud-mode").value="replace";
  const result=await h.api.compareProfile();
  assert.equal(result.removedCategories,1);assert.equal(result.removedFolders,1);
  assert.equal(result.addedFolders,1);
  assert.equal(h.calls.every(c=>!c.options.method||c.options.method==="GET"),true);
  assert.match(h.elements.get("mc-kovelyx-cloud-comparison").textContent,/Remplacement/);
  assert.equal(h.elements.get("mc-kovelyx-cloud-compare").disabled,false);
});

test("sauvegarde : le JSON est identique au profil relu sans aucune publication",async()=>{
  const h=harness();await h.api.open();await h.api.publish();h.calls.length=0;
  await h.api.backupProfile();
  assert.equal(h.downloads.length,1);
  assert.deepEqual(JSON.parse(await h.blobs.get("blob:test").text()),JSON.parse(h.exportText));
  assert.equal(h.calls.every(c=>!c.options.method||c.options.method==="GET"),true);
});

test("sauvegarde : refus d'un profil non autorisé ou d'un instantané corrompu",async()=>{
  const h=harness({readbackCorrupt:true});await h.api.open();await h.api.publish();
  await h.api.backupProfile();
  assert.equal(h.downloads.length,0);
  assert.match(h.elements.get("mc-kovelyx-cloud-status").textContent,/Empreinte/);
  await assert.rejects(()=>h.api.readProfile("invalid"),/Profil invalide/);
});

test("profil vide : la comparaison fonctionne et la sauvegarde n'invente aucun fichier",async()=>{
  const h=harness();await h.api.open();
  assert.equal((await h.api.compareProfile()).addedCategories,1);
  await h.api.backupProfile();assert.equal(h.downloads.length,0);
  assert.match(h.elements.get("mc-kovelyx-cloud-status").textContent,/aucune collection/);
});


test("reprise de la configuration Cloud après annulation puis connexion",async()=>{
  const h=harness();
  const el=id=>h.elements.get("mc-kovelyx-cloud-"+id);
  let signed=false, resume;
  h.window.MaCollectionAccount.status=()=>({cloudSignedIn:signed,cloudEmail:signed?"test@example.test":null});
  h.window.MaCollectionAccountUi={openModal:(name,options)=>{assert.equal(name,"cloud");resume=options.onClose;return true;}};
  h.api.configurePoster({posterProvider:"bttr",bttrGenre:false,bttrQuality:true,bttrSource:"IM",bttrLanguage:"en"});
  await h.api.open();
  el("mode").value="replace";
  el("login").listeners.click();
  assert.equal(h.view.hidden,true);
  await resume({signedIn:false});
  assert.equal(h.view.hidden,false);
  assert.equal(h.calls.filter(x=>x.path==="/v1/profiles").length,0);
  el("login").listeners.click();
  signed=true;
  await resume({signedIn:true});
  assert.equal(h.view.hidden,false);
  assert.equal(el("profile").value,h.profile);
  assert.equal(el("mode").value,"replace");
  assert.equal(el("poster-provider").value,"bttr");
  assert.equal(el("bttr-genre").checked,false);
  assert.equal(el("bttr-quality").checked,true);
  assert.equal(el("bttr-source").value,"IM");
  assert.equal(el("bttr-lang").value,"en");
  assert.equal(h.calls.filter(x=>x.path==="/v1/profiles").length,1);
  assert.equal(h.published.length,0);
});

test("l’aperçu Bttr garde le même motif, annonce le cache et peut essayer un autre film",()=>{
  const h=harness(), image=h.elements.get("mc-kovelyx-cloud-bttr-preview");
  const caption=h.elements.get("mc-kovelyx-cloud-bttr-preview-status");
  h.api.configurePoster({posterProvider:"bttr",bttrLanguage:"fr",bttrSource:"IM"});
  assert.match(image.src,/tt0137523\.jpg\?lang=fr&rs=IM$/);
  image.complete=true; image.naturalWidth=500;
  h.api.showBttrPreview(image,caption,h.api.bttrPattern({source:"IM",language:"fr"}));
  assert.match(caption.textContent,/reçu/);
  image.listeners.error();
  assert.match(caption.textContent,/indisponible/);
  h.elements.get("mc-kovelyx-cloud-bttr-retry").listeners.click();
  assert.match(image.src,/tt1375666\.jpg\?lang=fr&rs=IM$/);
  assert.match(caption.textContent,/Chargement.*Inception/);
  image.listeners.load();
  assert.match(caption.textContent,/reçu/);
  assert.equal(h.calls.length,0);
});

test("le Cloud publie la langue française indépendamment de Better Posters",async()=>{
  const h=harness({metadataLanguageSchema:true});
  h.api.configurePoster({posterProvider:"bttr",tmdbLanguage:"fr"});
  await h.api.open();await h.api.publish();
  const writes=h.calls.filter(x=>x.path==="/v1/sync"&&x.options.method==="POST");
  assert.equal(writes.length,2);
  assert(writes.some(x=>x.options.body.itemKey==="visual_custom_poster_v1"));
  assert.deepEqual(JSON.parse(JSON.stringify(writes.find(x=>x.options.body.itemKey==="metadata_language_v1").options.body.payload)),{language:"fr"});
  assert.match(h.elements.get("mc-kovelyx-cloud-status").textContent,/Langue des métadonnées synchronisée/);
});
test("ancien Worker : ne pas annoncer une langue synchronisée ni empêcher la publication",async()=>{
  const h=harness();
  h.api.configurePoster({posterProvider:"bttr",tmdbLanguage:"fr"});
  await h.api.open();await h.api.publish();
  assert.equal(h.published.length,1);
  assert.equal(h.calls.filter(x=>x.path==="/v1/sync"&&x.options.method==="POST").length,1);
  assert.match(h.elements.get("mc-kovelyx-cloud-status").textContent,/ne prend pas encore en charge la langue Cloud/);
});

test("disposition complète : ordre, visibilité et noms français sans effacer les extensions",()=>{
 const {api}=harness();
 const old={show_catalog_type:false,hide_unreleased_content:true,items:[
   {key:"addon",addon_id:"test",enabled:false,order:0,custom_title:"Mon extension"},
   {key:"collection_a",collection_id:"a",is_collection:true,enabled:false,custom_title:"Old English",order:1},
   {key:"collection_b",collection_id:"b",is_collection:true,enabled:false,order:2},
   {key:"collection_removed",collection_id:"removed",is_collection:true,order:3}
 ]};
 const result=api.layoutForCollections(old,[{id:"b"},{id:"a"},{id:"c"}],["a","c"]);
 assert.deepEqual(Array.from(result.items,x=>x.key),["addon","collection_b","collection_a","collection_c"]);
 assert.deepEqual(Array.from(result.items,x=>x.enabled),[false,false,true,true]);
 assert.equal(result.items[2].custom_title,"");
 assert.equal(result.items[0].custom_title,"Mon extension");
 assert.equal(result.hide_unreleased_content,true);
 assert.equal(old.items[1].custom_title,"Old English");
});
test("la publication de profil envoie et vérifie aussi la disposition, sans republier si identique",async()=>{
 const h=harness({collectionLayoutSchema:true});
 await h.api.open();await h.api.publish();
 assert.deepEqual(h.published.map(x=>x.kind),["collections","layout"]);
 assert.equal(h.elements.get("mc-kovelyx-cloud-status").dataset.error,"false");
 assert.match(h.elements.get("mc-kovelyx-cloud-status").textContent,/Ordre et visibilité des collections enregistrés et relus/);
 const item=h.calls.find(x=>x.path==="/v1/catalogue-chunk"&&x.options.body.itemKey.startsWith("snapshot:layout:"));
 assert.equal(JSON.parse(item.options.body.payload.text).items[0].collection_id,"discover");
 await h.api.publish();
 assert.equal(h.published.length,2);
});
test("Worker précédent : les collections restent publiables, mais la disposition non vérifiée est annoncée",async()=>{
 const h=harness();await h.api.open();await h.api.publish();
 assert.equal(h.published.length,1);
 assert.match(h.elements.get("mc-kovelyx-cloud-status").textContent,/ordre et la visibilité de l’accueil ne sont pas encore confirmés/);
});

test('une republication conserve les extensions intercalées entre les catégories',()=>{
 const {api}=harness();
 const previous={items:[{key:'collection_a'},{key:'extension',custom_title:'Mes séries'},{key:'collection_b'},{key:'fin'}]};
 const next=api.layoutForCollections(previous,[{id:'b'},{id:'a'},{id:'c'}],['a','b','c']);
 assert.deepEqual(Array.from(next.items,x=>x.key),['collection_b','extension','collection_a','collection_c','fin']);
 assert.equal(next.items[1].custom_title,'Mes séries');
 assert.deepEqual(api.layoutForCollections(next,[{id:'b'},{id:'a'},{id:'c'}],['a','b','c']),next);
});

test("une limite de disponibilité suspend les nouvelles publications sans accuser la version",async()=>{
  const h=harness({readyStatus:429});
  await h.api.open();
  await h.api.publish();
  const status=h.elements.get("mc-kovelyx-cloud-status");
  assert.match(status.textContent,/HTTP 429/);
  await h.api.publish();
  assert.match(status.textContent,/Réessayez dans \d+ s/);
  assert.equal(h.published.length,0);
});

test("TMDB vérifié séparément, Trakt conservé et partage sans doublon",async()=>{
  let state={schema:1,revision:3,present:true,tmdbKey:"",traktClientId:"b".repeat(64)};
  const h=harness({access:(path,{body})=>{
    if(body) {
      assert.equal(path,"/v1/catalogue-access");
      assert.equal(body.profileId,h.profile);
      assert.equal(body.consent,true);
      assert.equal(body.revision,3);
      assert.equal(body.traktClientId,state.traktClientId);
      state={...state,revision:4,tmdbKey:body.tmdbKey};
    } else assert.equal(path,"/v1/catalogue-access?profileId="+h.profile);
    return Response.json(state);
  }});
  await h.api.open();
  const el=id=>h.elements.get("mc-tmdb-"+id);
  await el("check").listeners.click();
  assert.match(el("result").textContent,/Aucun accès/);
  for(let i=0;i<2;i++){
    el("key").value="a".repeat(32);
    await el("share").listeners.click();
    assert.match(el("result").textContent,/vérifié/);
    assert.equal(el("key").value,"");
  }
  assert.equal(h.calls.filter(c=>c.options.method==="POST").length,1);
  assert.throws(()=>h.api.validateContent([{tmdbKey:state.tmdbKey}]),/secret/);
});
test("TMDB refusé, annulation et conflit ne valident jamais un partage",async()=>{
  for(const mode of ["refus","annulation","conflit","relecture"]){
    const h=harness({confirmReplace:mode!=="annulation",tmdbStatus:mode==="refus"?401:200,
      access:(_,o)=>o.body ? Response.json({revision:1},{status:mode==="conflit"?409:200}) :
        Response.json({schema:1,revision:0,present:false})});
    await h.api.open();
    h.elements.get("mc-tmdb-key").value="c".repeat(32);
    await h.elements.get("mc-tmdb-share").listeners.click();
    assert.equal(h.calls.filter(c=>c.options.method==="POST").length,["conflit","relecture"].includes(mode)?1:0);
    assert.doesNotMatch(h.elements.get("mc-tmdb-result").textContent,/vérifié|c{32}/);
  }
});

test("bouton multi-appareils : clé Studio validée une fois puis clé du profil prioritaire",async()=>{
  let state={schema:1,revision:0,present:false};
  const key="d".repeat(32);
  const h=harness({access:(_,o)=>{
    if(o.body) state={schema:1,revision:1,present:true,tmdbKey:o.body.tmdbKey,traktClientId:""};
    return Response.json(state);
  }});
  h.window.MaCollectionImportStudio={getSettings:()=>({tmdbKey:key})};
  await h.api.open();
  const send=h.elements.get("mc-kovelyx-cloud-send").listeners.click;
  await send();
  assert.equal(state.tmdbKey,key);
  assert.equal(h.published.length,1);
  h.window.MaCollectionImportStudio={getSettings:()=>({tmdbKey:"f".repeat(32)})};
  await send();
  assert.equal(h.calls.filter(c=>c.path==="/v1/catalogue-access"&&c.options.method==="POST").length,1);
  assert.ok(!JSON.stringify(h.calls.filter(c=>!c.path.startsWith("/v1/catalogue-access"))).includes(key));
});
test("bouton multi-appareils : aucune publication sans accès TMDB valide",async()=>{
  for(const mode of ["absent","refus","annulation","indisponible"]){
    const h=harness({confirmReplace:mode!=="annulation",tmdbStatus:mode==="refus"?401:mode==="indisponible"?503:200,
      access:()=>Response.json({schema:1,revision:0,present:false})});
    if(mode!=="absent") h.window.previewTmdbKey=()=>"a".repeat(32);
    await h.api.open();
    await h.elements.get("mc-kovelyx-cloud-send").listeners.click();
    assert.equal(h.calls.some(c=>c.options.method==="POST"),false);
    assert.match(h.elements.get("mc-kovelyx-cloud-status").textContent,/suspendue/);
    assert.equal(h.elements.get("mc-kovelyx-cloud-send").disabled,false);
  }
});

test("les extensions seules restent synchronisables sans TMDB",async()=>{
  const h=harness();
  h.window.MaCollectionKovelyx.buildExport=async()=>JSON.stringify([{id:"a",folders:[{id:"f",sources:[{provider:"addon",addonId:"demo",catalogId:"films",type:"movie"}]}]}]);
  await h.api.open();
  await h.elements.get("mc-kovelyx-cloud-send").listeners.click();
  assert.equal(h.published.length,1);
  assert.ok(!h.calls.some(c=>c.path.startsWith("/v1/catalogue-access")));
});

const otherProfiles=["Deux","Trois"].map((displayName,i)=>({displayName,id:(i+2)+"1111111-1111-4111-8111-111111111111"}));
test("plusieurs profils : seules les destinations cochées reçoivent les listes", async()=>{
  const h=harness({others:otherProfiles,collectionLayoutSchema:true});
  const accounts=[h,...otherProfiles.map(()=>harness({collectionLayoutSchema:true}))];
  const routes=accounts.map(a=>a.window.MaCollectionAccount.cloudFetch);
  const ids=[h.profile,...otherProfiles.map(p=>p.id)];
  h.window.MaCollectionAccount.cloudFetch=(path,o={})=>{
    if(path==="/v1/profiles")return routes[0](path,o);
    const id=o.body?.profileId || new URL("https://worker.example"+path).searchParams.get("profileId");
    const i=ids.indexOf(id);
    assert.ok(i>=0);
    if(path.startsWith("/v1/catalogue-access"))return Response.json({schema:1,revision:1,present:true,tmdbKey:"a".repeat(32),traktClientId:""});
    return routes[i](path,o);
  };
  await h.api.open();
  const box=h.elements.get("mc-extra-profiles");
  box.children[1].children[0].checked=true;
  await h.elements.get("mc-kovelyx-cloud-send").listeners.click();
  assert.match(h.elements.get("mc-kovelyx-cloud-status").textContent,/2\/2 profils/);
  assert.equal(h.elements.get("mc-kovelyx-cloud-profile").value,h.profile);
  assert.deepEqual(accounts.map(a=>a.published[0]?.profileId),[ids[0],ids[1],undefined]);
});
test("annuler le remplacement groupé ne produit aucune écriture",async()=>{
  const h=harness({others:otherProfiles,confirmReplace:false});
  await h.api.open();
  h.elements.get("mc-extra-profiles").children[1].children[0].checked=true;
  h.elements.get("mc-kovelyx-cloud-mode").value="replace";
  await h.elements.get("mc-kovelyx-cloud-send").listeners.click();
  assert.equal(h.calls.filter(c=>c.options.method==="POST").length,0);
});

test("échec du premier profil : le suivant reste synchronisable, le résumé distingue les deux",async()=>{
  const h=harness({others:otherProfiles,collectionLayoutSchema:true,access:path=>{
    if(path.includes(h.profile))throw Error("Accès refusé");
    return Response.json({schema:1,revision:1,present:true,tmdbKey:"a".repeat(32),traktClientId:""});
  }});
  await h.api.open();
  h.elements.get("mc-extra-profiles").children[1].children[0].checked=true;
  await h.elements.get("mc-kovelyx-cloud-send").listeners.click();
  const result=h.elements.get("mc-kovelyx-cloud-status");
  assert.match(result.textContent,/1\/2 profils/);
  assert.match(result.textContent,/Deux — Synchronisé/);
  assert.equal(result.dataset.error,"true");
  assert.equal(h.published[0].profileId,otherProfiles[0].id);
});
test("verrouillage TMDB groupé : profils choisis, Trakt distinct, relecture et aucun export",async()=>{
  const keys=new Map(), key="d".repeat(32);
  const h=harness({others:otherProfiles,access:(path,o)=>{
    const id=o.body?.profileId || new URL("https://worker.example"+path).searchParams.get("profileId");
    const previous=keys.get(id) || {schema:1,revision:1,present:true,tmdbKey:"a".repeat(32),traktClientId:id[0].repeat(64)};
    if(o.body){
      assert.equal(o.body.lockTmdb,true);
      assert.equal(o.body.traktClientId,previous.traktClientId);
      assert.equal(o.body.revision,previous.revision);
      keys.set(id,{...previous,revision:previous.revision+1,tmdbLocked:true,tmdbKey:o.body.tmdbKey});
    }
    return Response.json(keys.get(id)||previous);
  }});
  await h.api.open();
  const el=id=>h.elements.get("mc-tmdb-"+id);
  h.elements.get("mc-extra-profiles").children[1].children[0].checked=true;
  for(let i=0;i<2;i++){
    el("key").value=key;
    await el("lock").listeners.click();
    assert.equal(el("key").value,"");
    assert.match(el("result").textContent,/2\/2 profils verrouillés/);
  }
  assert.deepEqual([...keys.keys()],[h.profile,otherProfiles[0].id]);
  assert.equal(h.calls.filter(c=>c.options.method==="POST").length,2);
  assert.equal(h.published.length,0);
  assert.equal(await h.api.previewAccessKey(),"");
  h.window.MaCollectionProfileSuite={activeCloudId:()=>h.profile};
  assert.equal(await h.api.previewAccessKey(),key);
  h.window.MaCollectionProfileSuite.activeCloudId=()=>otherProfiles[1].id;
  assert.equal(await h.api.previewAccessKey(),"");
  el("key").value="f".repeat(32);
  await el("share").listeners.click();
  assert.match(el("result").textContent,/verrouillée/);
  assert.equal(keys.get(h.profile).tmdbKey,key);
});

test("une clé saisie par erreur ne remplace jamais celle du premier profil en synchro",async()=>{
  const h=harness({access:()=>Response.json({schema:1,present:true,tmdbLocked:true,revision:4,
    tmdbKey:"b".repeat(32),traktClientId:""})});
  await h.api.open();
  h.elements.get("mc-tmdb-key").value="e".repeat(32);
  await h.elements.get("mc-kovelyx-cloud-send").listeners.click();
  assert.equal(h.calls.filter(c=>c.path==="/v1/catalogue-access"&&c.options.method==="POST").length,0);
  assert.equal(h.published.length,1);
});

test("le verrou refuse les conflits, les annulations et les changements de session",async()=>{
  for(const mode of ["session","annulation","conflit","lecture"]){
    let writes=0;
    const h=harness({confirmReplace:mode!=="annulation",access:(_,o)=>{
      if(mode==="session")h.window.MaCollectionAccount.status=()=>({cloudEmail:"test@example.test",cloudSignedIn:true,cloudSessionEpoch:2});
      if(o.body){ writes++;return Response.json({revision:1},{status:mode==="conflit"?409:200}); }
      return Response.json({schema:1,present:false,revision:0});
    }});
    await h.api.open();
    h.elements.get("mc-tmdb-key").value="f".repeat(32);
    await h.elements.get("mc-tmdb-lock").listeners.click();
    assert.equal(writes,["session","annulation"].includes(mode)?0:1);
    assert.doesNotMatch(h.elements.get("mc-tmdb-result").textContent,/1\/1|f{32}/);
  }
});

test("le lien TMDB revient après connexion sans ouvrir ni envoyer un export", async()=>{
  const h=harness();
  let signed=false, back;
  h.window.MaCollectionAccount.status=()=>({cloudSignedIn:signed,cloudEmail:signed?"test@example.test":null});
  h.window.MaCollectionAccountUi={openModal:(_,options)=>{back=options.onClose;}};
  let exports=0;
  h.window.MaCollectionKovelyx.buildExport=async()=>{exports++;return h.exportText;};
  await h.api.open({tmdbOnly:true});
  assert.equal(h.elements.get("mc-tmdb-panel").hidden,true);
  h.elements.get("mc-kovelyx-cloud-login").listeners.click();
  signed=true;
  await back();
  assert.equal(h.elements.get("mc-tmdb-panel").open,true);
  assert.equal(h.elements.get("mc-tmdb-panel").hidden,false);
  await h.elements.get("mc-kovelyx-cloud-send").listeners.click();
  assert.equal(exports,0);
  assert.deepEqual(h.calls.map(c=>c.path),["/v1/profiles"]);
  await h.api.open();
  assert.equal(exports,1);
});

test("une reconnexion au même compte invalide le partage TMDB en cours",async()=>{
  const h=harness({access:()=>{
    h.window.MaCollectionAccount.status=()=>({cloudSignedIn:true,cloudEmail:"test@example.test",cloudSessionEpoch:2});
    return Response.json({schema:1,revision:0,present:false});
  }});
  await h.api.open();
  h.elements.get("mc-tmdb-key").value="a".repeat(32);
  await h.elements.get("mc-tmdb-share").listeners.click();
  assert.equal(h.calls.some(c=>c.options.method==="POST"),false);
  assert.equal(h.elements.get("mc-tmdb-key").value,"");
});

test("le contrôle groupé du verrou ne publie rien et ne révèle aucune clé",async()=>{
  const h=harness({others:otherProfiles,access:path=>Response.json(path.endsWith(h.profile)?
    {schema:1,present:true,revision:2,tmdbKey:"a".repeat(32),tmdbLocked:true}:
    {schema:1,present:false,revision:0})});
  await h.api.open({tmdbOnly:true});
  h.elements.get("mc-extra-profiles").children[1].children[0].checked=true;
  const input=h.elements.get("mc-tmdb-key");
  input.value="b".repeat(32);
  await h.elements.get("mc-tmdb-check").listeners.click();
  const report=h.elements.get("mc-tmdb-result").textContent;
  assert.match(report,/Principal — Verrouillée · clé valide/);
  assert.match(report,/Deux — Aucune clé TMDB/);
  assert.doesNotMatch(report,/[a-f0-9]{32}/);
  assert.equal(input.value,"b".repeat(32));
  assert.equal(h.calls.length,3);
  assert.ok(h.calls.every(call=>!call.options.method || call.options.method==="GET"));
});

test("une reconnexion interrompt le contrôle groupé du verrou",async()=>{
  const h=harness({others:otherProfiles,access:()=>{
    h.window.MaCollectionAccount.status=()=>({cloudEmail:"test@example.test",cloudSignedIn:true,cloudSessionEpoch:2});
    return Response.json({schema:1,present:false,revision:0});
  }});
  await h.api.open({tmdbOnly:true});
  h.elements.get("mc-extra-profiles").children[1].children[0].checked=true;
  await h.elements.get("mc-tmdb-check").listeners.click();
  assert.match(h.elements.get("mc-tmdb-result").textContent,/Session modifiée/);
  assert.equal(h.calls.length,2);
});

test("le Studio interrompt les blocs après un changement de session ou de serveur", async () => {
  for (const change of ["session", "serveur"]) {
    const h = harness();
    const client = h.window.MaCollectionAccount;
    const send = client.cloudFetch.bind(client);
    client.cloudFetch = async (path, options) => {
      const result = await send(path, options);
      if (path === "/v1/catalogue-chunk") {
        if (change === "session")
          client.status = () => ({cloudSignedIn:true, cloudEmail:"test@example.test", cloudSessionEpoch:2});
        else h.window.MaCollectionBackendConfig.current = () => ({url:"https://other.example"});
      }
      return result;
    };
    const rows = JSON.parse(h.exportText);
    rows[0].title = "É".repeat(15000);
    await assert.rejects(h.api.writeProfile(h.profile, rows, null), /Session ou serveur modifié/);
    assert.equal(h.calls.filter(c => c.path === "/v1/catalogue-chunk").length, 1);
    assert.equal(h.published.length, 0);
  }
});

test("une session remplacée pendant la lecture ne peut pas renvoyer le profil précédent", async () => {
  const h = harness();
  const client = h.window.MaCollectionAccount;
  const send = client.cloudFetch.bind(client);
  client.cloudFetch = async (...args) => {
    const response = await send(...args);
    client.status = () => ({cloudSignedIn:false});
    return response;
  };
  await assert.rejects(h.api.readProfile(h.profile), /Session ou serveur modifié/);
});

test("la relecture refuse une page contenant plus de blocs que le manifeste", async () => {
  const h = harness();
  const client = h.window.MaCollectionAccount;
  const send = client.cloudFetch.bind(client);
  client.cloudFetch = async (path, options) => {
    const response = await send(path, options);
    if (!path.includes("snapshotKind=collections")) return response;
    const page = await response.json();
    page.items.push(page.items[0]);
    return Response.json(page);
  };
  await assert.rejects(h.api.writeProfile(h.profile, JSON.parse(h.exportText), null), /nombre de blocs annoncé/);
  assert.deepEqual(h.published.map(item => item.kind), ["collections"]);
});

test("une session remplacée en cours de disposition ne peut pas valider le second manifeste", async () => {
  const h = harness({collectionLayoutSchema:true});
  const client = h.window.MaCollectionAccount;
  const send = client.cloudFetch.bind(client);
  client.cloudFetch = async (path, options) => {
    const response = await send(path, options);
    if (options?.body?.itemKey?.startsWith("snapshot:layout:"))
      client.status = () => ({cloudSignedIn:false});
    return response;
  };
  await assert.rejects(h.api.writeProfile(h.profile, JSON.parse(h.exportText), null), /Session ou serveur modifié/);
  assert.deepEqual(h.published.map(item => item.kind), ["collections"]);
});

test("une page sans fin explicite ou avec des indicateurs contradictoires bloque toute publication", async () => {
  for (const page of [{items:[]},{items:[],nextOffset:null,partial:true},{items:[],nextOffset:null,offset:25}]) {
    const h = harness();
    const calls = [];
    h.window.MaCollectionAccount.cloudFetch = async (path,options) => {
      calls.push(options?.method || 'GET');
      return Response.json(page);
    };
    await assert.rejects(h.api.writeProfile(h.profile, JSON.parse(h.exportText), null), /synchronisation invalide/);
    assert.deepEqual(calls, ['GET']);
  }
});

test("publication simple interrompue entre deux blocs si la destination change", async () => {
  for (const change of ["session", "serveur", "profil"]) {
    const h = harness({others:otherProfiles});
    await h.api.open();
    const client = h.window.MaCollectionAccount;
    const send = client.cloudFetch;
    h.window.MaCollectionKovelyx.buildExport = async () => h.exportText.replace("Ancien","a".repeat(14500));
    client.cloudFetch = async (path,options) => {
      const response = await send(path,options);
      if (path === "/v1/catalogue-chunk") {
        if (change === "session")
          client.status = () => ({cloudSignedIn:true, cloudEmail:"test@example.test", cloudSessionEpoch:2});
        if (change === "serveur")
          h.window.MaCollectionBackendConfig.current = () => ({url:"https://other.example"});
        if (change === "profil")
          h.elements.get("mc-kovelyx-cloud-profile").value = otherProfiles[0].id;
      }
      return response;
    };
    await h.api.publish();
    assert.equal(h.calls.filter(c=>c.path==="/v1/catalogue-chunk").length,1);
    assert.equal(h.published.length,0);
    assert.equal(h.elements.get("mc-kovelyx-cloud-status").dataset.error,"true");
    assert.equal(h.elements.get("mc-kovelyx-cloud-launch").hidden,true);
  }
});

test("une nouvelle session doit recharger les profils avant toute publication", async () => {
  const h = harness();
  await h.api.open();
  h.window.MaCollectionAccount.status = () => ({cloudSignedIn:true, cloudEmail:"test@example.test", cloudSessionEpoch:3});
  await h.api.publish();
  assert.equal(h.calls.length,1);
  assert.equal(h.published.length,0);
  await h.api.open();
  await h.api.publish();
  assert.equal(h.published.length,1);
});

test("si le compte change après la disposition, les autres réglages ne sont pas envoyés", async () => {
  const h = harness({collectionLayoutSchema:true, metadataLanguageSchema:true});
  await h.api.open();
  h.elements.get("mc-kovelyx-cloud-language").value="fr";
  const client = h.window.MaCollectionAccount;
  const send = client.cloudFetch;
  client.cloudFetch = async (path,options) => {
    const response = await send(path,options);
    if (path === "/v1/catalogue-manifest" && options.body.kind === "layout")
      client.status = () => ({cloudSignedIn:true,cloudEmail:"next@example.test"});
    return response;
  };
  await h.api.publish();
  assert.deepEqual(h.published.map(p=>p.kind),["collections","layout"]);
  assert.equal(h.calls.filter(c=>c.path==="/v1/sync" && c.options.method==="POST").length,0);
  assert.equal(h.elements.get("mc-kovelyx-cloud-status").dataset.error,"true");
  assert.equal(h.elements.get("mc-kovelyx-cloud-launch").hidden,true);
});

test("un bloc trop long ou un secret distant est refusé avant import, même si son empreinte est correcte", async () => {
  for (const [title, extra, reason] of [["x".repeat(6001), {}, /Taille de bloc/], ["Films",{access_token:"private"}, /secret/]]) {
    const h = harness();
    const text = JSON.stringify([{id:"a",title,folders:[extra]}]);
    const bytes = new TextEncoder().encode(text);
    const sha256 = Buffer.from(await webcrypto.subtle.digest("SHA-256",bytes)).toString("hex");
    const header = {category:"preferences",itemKey:"catalogue_collections",revision:1,
      payload:{schema:1,sha256,parts:1,utf8Bytes:bytes.length}};
    h.window.MaCollectionAccount.cloudFetch = async path => Response.json({
      items:path.includes("snapshotKind") ? [{payload:{index:0,text}}] : [header], nextOffset:null
    });
    await assert.rejects(h.api.readProfile(h.profile),reason);
  }
});

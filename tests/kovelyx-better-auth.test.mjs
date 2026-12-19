import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { webcrypto } from "node:crypto";

const src = name => readFileSync(new URL("../"+name,import.meta.url),"utf8");
function store() {
  const values=new Map();
  return {
    getItem:k=>values.has(k)?values.get(k):null,
    setItem:(k,v)=>values.set(k,String(v)),
    removeItem:k=>values.delete(k),
  };
}
test("le compte web se connecte au véritable protocole Better Auth et la session reste par onglet",async()=>{
  const calls=[];
  const localStorage=store(), sessionStorage=store();
  const base="https://worker.example";
  const bearer="better-auth-token-test-1234567890";
  const fetch=async(url,options)=>{
    calls.push({url,options});
    if(url===base+"/api/auth/sign-in/email") {
      assert.equal(options.method,"POST");
      assert.deepEqual(JSON.parse(options.body),{email:"test@example.fr",password:"mot-de-passe-assez-long"});
      return new Response(JSON.stringify({user:{id:"alice",email:"test@example.fr"}}),{
        status:200,headers:{"set-auth-token":bearer}
      });
    }
    if(url===base+"/v1/me") {
      assert.equal(options.headers.Authorization,"Bearer "+bearer);
      return new Response(JSON.stringify({id:"alice",email:"test@example.fr"}),{status:200});
    }
    if(url===base+"/v1/profiles") {
      assert.equal(options.headers.Authorization,"Bearer "+bearer);
      return new Response(JSON.stringify({profiles:[]}),{status:200});
    }
    if(url===base+"/api/auth/sign-out")return new Response("{}",{status:200});
    throw new Error("Route inattendue : "+url);
  };
  const window={location:{search:""},MA_COLLECTION_ACCOUNT:{cloudUrl:base,enabled:true}};
  const context={window,fetch,localStorage,sessionStorage,URL,URLSearchParams,Response,TextEncoder,TextDecoder,crypto:webcrypto,console};
  vm.runInNewContext(src("account-config.js"),context);
  vm.runInNewContext(src("account-vault.js"),context);
  assert.equal(window.MaCollectionBackendConfig.current().url,base);
  await window.MaCollectionAccount.cloudLogin("test@example.fr","mot-de-passe-assez-long");
  assert.equal(window.MaCollectionAccount.status().cloudSignedIn,true);
  const saved=JSON.parse(sessionStorage.getItem("ma_collection_account_auth"));
  assert.equal(saved.provider,"cloudflare-better-auth");
  assert.equal(saved.server,base);
  const epoch=window.MaCollectionAccount.status().cloudSessionEpoch;
  await Promise.all(Array.from({length:3},()=>window.MaCollectionAccount.cloudFetch("/v1/profiles")));
  await window.MaCollectionAccount.cloudFetch("/v1/profiles");
  assert.equal(window.MaCollectionAccount.status().cloudSessionEpoch,epoch);
  assert.equal(calls.filter(c=>c.url.endsWith("/v1/me")).length,1,
    "Ne pas doubler toutes les écritures sur /v1/me");
  await assert.rejects(window.MaCollectionAccount.cloudFetch("https://evil.example/collect"),/Route Kovelyx/);
  await window.MaCollectionAccount.cloudLogout();
  assert.equal(sessionStorage.getItem("ma_collection_account_auth"),null);
  assert.equal(window.MaCollectionAccount.status().cloudSignedIn,false);
  assert.notEqual(window.MaCollectionAccount.status().cloudSessionEpoch,epoch);
  assert.equal(calls.filter(c=>c.url.endsWith("/rest/v1/")).length,0);
});

test("HTTP 429 respecte Retry-After sans relance automatique ni déconnexion",async()=>{
  let now=100000, attempts=0;
  const window={location:{search:""},MA_COLLECTION_ACCOUNT:{cloudUrl:"https://worker.example",enabled:true}};
  const fetch=async url=>{
    if(url.endsWith("/api/auth/sign-in/email")) return new Response(JSON.stringify({user:{id:"alice",email:"test@example.fr"}}),
      {headers:{"set-auth-token":"better-auth-token-test-1234567890"}});
    if(url.endsWith("/v1/me")) return new Response('{"id":"alice"}');
    attempts++;
    return attempts===1 ? new Response("{}",{status:429,headers:{"Retry-After":"900"}}) : new Response("{}");
  };
  const ctx={window,fetch,localStorage:store(),sessionStorage:store(),URL,URLSearchParams,Response,TextEncoder,TextDecoder,crypto:webcrypto,console,Date:class extends Date{static now(){return now}}};
  vm.runInNewContext(src("account-config.js"),ctx);
  vm.runInNewContext(src("account-vault.js"),ctx);
  const api=window.MaCollectionAccount;
  await api.cloudLogin("test@example.fr","mot-de-passe-assez-long");
  await assert.rejects(api.cloudFetch("/v1/sync"),/900 s/);
  now+=60000;
  await assert.rejects(api.cloudFetch("/v1/profiles"),/840 s/);
  assert.equal(attempts,1);
  assert.equal(api.status().cloudSignedIn,true);
  now+=840000;
  assert.ok((await api.cloudFetch("/v1/profiles")).ok);
  assert.equal(attempts,2);
});

test('une connexion en attente est annulée après déconnexion ou changement de serveur',async()=>{
  for (const change of ['logout','server']) {
    const window={location:{search:''},MA_COLLECTION_ACCOUNT:{cloudUrl:'https://test.example',enabled:true}};
    const sessionStorage=store();
    let reply;
    const fetch=()=>new Promise(resolve=>{reply=resolve;});
    const context={window,fetch,localStorage:store(),sessionStorage,URL,URLSearchParams,Response,TextEncoder,TextDecoder,crypto:webcrypto,console};
    vm.runInNewContext(src('account-config.js'),context);
    vm.runInNewContext(src('account-vault.js'),context);
    const api=window.MaCollectionAccount;
    const pending=api.cloudLogin('person@example.invalid','test-uniquement');
    if(change==='logout')api.signOutCloud();
    else window.MaCollectionBackendConfig.save('https://backup.example');
    reply(Response.json({user:{id:'fixture'},token:'test-only-not-a-real-session'}));
    await assert.rejects(pending,/modifié/);
    assert.equal(api.status().cloudSignedIn,false);
    assert.equal(sessionStorage.getItem('ma_collection_account_auth'),null);
  }
});

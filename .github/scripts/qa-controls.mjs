/**
 * Tests de clics navigateur en complément de qa-collection-fr.mjs.
 * Les fonctions réseau externes et connexions privées ne sont jamais activées.
 * Tous les clics ont lieu sur localhost, sans suppression ni modification du compte.
 */
import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true, args: ["--no-sandbox"] });
const problems = [];
const results = [];
async function run(label, fn) {
  try { await fn(); results.push(label); console.log("QA_CLICK_OK "+label); }
  catch(error) { problems.push({label, error:error.message}); console.error("QA_CLICK_FAIL "+label+" : "+error.message); }
}
const origin="http://127.0.0.1:8877/";
const manifestFixtures=origin+"qa-addons";
async function buildPage({width,height,hasTouch=false}) {
  const page=await browser.newPage({viewport:{width,height},hasTouch,acceptDownloads:true});
  // Limiter les attentes pour distinguer rapidement bouton inactif et lenteur du navigateur.
  page.setDefaultTimeout(7000);
  const jsErrors=[],localErrors=[];
  page.on("pageerror",e=>jsErrors.push(e.message));
  page.on("response",res=>{
    if(res.url().startsWith(origin) && !res.url().startsWith(manifestFixtures+"/") && res.status()>=400)
      localErrors.push(res.status()+" "+res.url());
  });
  await page.goto(origin,{waitUntil:"domcontentloaded",timeout:60000});
  await page.waitForFunction(()=>Boolean(window.MaCollectionExport?.assembleFilteredDatabase &&
      document.documentElement.lang === "fr" &&
      document.body.textContent.includes("Configurer ma collection")),{timeout:60000});
  return {page,jsErrors,localErrors};
}
async function toBrowse(page) {
  await page.locator("#title-screen-import-all").click({timeout:15000});
  await page.waitForFunction(()=>document.querySelector("#customize-overlay")?.classList.contains("open"),{timeout:15000});
  await page.locator("#customize-close").click({timeout:15000});
  await page.waitForFunction(()=>!document.querySelector("#customize-overlay")?.classList.contains("open"),{timeout:10000});
  await page.evaluate(()=>{
    // L'accueil dirige vers l'aperçu. Pour exercer les contrôles propres
    // à l'éditeur, basculer vers le même état que le bouton d'édition.
    isPreviewActive = false;
    isGuideActive = false;
    switchCategory(0);
  });
  await page.waitForFunction(()=>document.querySelector(".top-bar")?.classList.contains("mode-browse"),{timeout:15000});
}
try {
  const desktop=await buildPage({width:1440,height:900});
  const page=desktop.page;

  await run("site chargé : catégories et actions essentielles",async()=>{
    assert((await page.locator("#title-screen-overlay").count())===1);
    assert((await page.locator("#title-screen-import-all").count())===1);
    const counts=await page.evaluate(()=>({
      categories:typeof database!=="undefined" ? database.length : (window.NUVIO_DATABASE?.length || 0),
      uniqueButtons:[...document.querySelectorAll("button[id]")].length,
      duplicateButtonIds:[...document.querySelectorAll("button[id]")]
        .map(x=>x.id).filter((v,i,a)=>a.indexOf(v)!==i)
    }));
    assert(counts.categories>=10, "La base du site doit charger des catégories");
    assert(counts.uniqueButtons>=55);
    assert.deepEqual(counts.duplicateButtonIds,[]);
  });
  await run("plateformes et chaînes en haut après restauration et personnalisation",async()=>{
    for (const width of [390,1440]) {
      const check=await browser.newPage({viewport:{width,height:840}});
      try {
        await check.route("**/*",route=>new URL(route.request().url()).origin===new URL(origin).origin
          ?route.continue():route.abort());
        await check.goto(origin,{waitUntil:"domcontentloaded",timeout:60000});
        await check.waitForFunction(()=>window.MaCollectionAccountBridge?.apply&&window.collectionData?.length>10);
        const result=await check.evaluate(()=>{
          const ids=['collection-ERFS5GWK','27bda92a-f626-4093-a2ba-0a32dc09437a'];
          const data=window.collectionData;
          const before=data.length;
          const others=data.filter(c=>!ids.includes(c.id));
          const old=[...others.map(c=>c.id),...ids];
          window.MaCollectionAccountBridge.apply({collection:{categoryOrder:old}});
          const restored=data.slice(0,2).map(c=>c.id);
          // La prochaine configuration doit aussi corriger un ordre ancien.
          window.MaCollectionAccountBridge.apply({collection:{categoryOrder:old,categoryOrderVersion:2}});
          const manualPreserved=data.at(-1).id===ids[1];
          window.customizeState.categoryOrder=others.slice().reverse().map(c=>c.title);
          window.MaCollectionCustomizeTools.applyOrder();
          hideTitleScreen();isGuideActive=false;isPreviewActive=true;switchCategory(-2);
          const rendered=[...document.querySelectorAll('.nv-scroll>.nv-row')].slice(0,2)
            .map(row=>row.querySelector('.nv-row-title').textContent);
          return {ids,restored,actual:data.slice(0,2).map(c=>c.id),
            expectedTitles:data.slice(0,2).map(c=>c.title),rendered,manualPreserved,before,after:data.length};
        });
        assert.deepEqual(result.restored,result.ids);
        assert.deepEqual(result.actual,result.ids);
        assert.deepEqual(result.rendered,result.expectedTitles);
        assert.equal(result.before,result.after);
        assert(result.manualPreserved,'Le réordonnancement manuel reste possible');
      } finally {await check.close();}
    }
  });
  await run("accueil et outils lisibles sur ordinateur et mobile",async()=>{
    for (const width of [1440,960,390]) {
      await page.setViewportSize({width,height:835});
      const dock=page.getByRole("navigation",{name:"Navigation principale"});
      await dock.locator("#suite-menu").click();
      const tools=page.locator('#mc-tools');
      assert.equal(await tools.locator('.mc-tools-group').count(),4,
        'Le menu doit regrouper les outils par parcours, pas les empiler sans structure');
      assert.equal(await tools.locator('.mc-tools-option').count(),16,
        'Toutes les fonctions existantes doivent rester présentes dans les quatre rubriques');
      assert.equal(await tools.locator('.mc-tools-brand img').getAttribute('src'),'assets/kovelyx-logo.svg');
      await page.locator("#mc-tools").getByRole("button",{name:/Statistiques/}).click();
      const stats=page.getByRole("dialog",{name:"Statistiques de la collection"});
      assert.equal(await stats.locator("li").count(),await page.evaluate(()=>window.collectionData.length));
      await stats.getByRole("button",{name:"Fermer"}).click();
      await dock.locator("#home-tools-menu").click();
      await page.locator("#mc-tools [data-tools-close]").click();
      if(width<=720)await page.locator('#title-screen-studio').click();
      else await dock.getByRole("button",{name:"Studio",exact:true}).click();
      await page.locator("#mc-profile-suite").waitFor({state:"visible"});
      await page.keyboard.press("Escape");
      const layout=await page.evaluate(()=>{
        const center=id=>{
          const r=document.querySelector(id).getBoundingClientRect();
          return {mid:r.left+r.width/2,left:r.left,right:r.right,width:r.width};
        };
        return {
          primary:center("#title-screen-import-all"),
          quick:center("#title-screen-collection-only"),
          logo:center(".mc-home-brand img"),
          title:center(".title-screen-logo"),
          tools:[...document.querySelectorAll(".mc-home-tool")].map(button=>center("#"+button.id)),
          viewport:window.innerWidth,
          groups:[...document.querySelectorAll(".mc-home-tool-group h2")].map(heading=>heading.textContent.trim()),
          faq:document.querySelector("#title-screen-faq strong")?.textContent.trim(),
          brand:document.querySelector(".brand-subtitle")?.textContent.trim(),
          dockHeight:document.querySelector(".home-dock").getBoundingClientRect().height,
          themeInHeader:document.querySelector(".home-dock")?.contains(document.querySelector("#title-theme-toggle")),
          dockScrollable:document.querySelector(".home-dock").scrollWidth<=document.querySelector(".home-dock").clientWidth+
            document.querySelector(".home-dock").scrollWidth
        };
      });
      for(const name of ["primary","quick","logo","title"]){
        assert(layout[name].left>=-2 && layout[name].right<=layout.viewport+2,
          name+" dépasse horizontalement à "+width+" px");
      }
      assert(layout.tools.every(tool=>tool.left>=0 && tool.right<=layout.viewport));
      assert.deepEqual(layout.groups,["Aide et prise en main","Studio de personnalisation","Extensions et hébergement","Création et visuels","Profils et export"]);
      assert(layout.themeInHeader,"Le bouton de thème doit être aligné dans la navigation");
      assert(layout.dockHeight>=38&&layout.dockHeight<=56,"Barre d’accueil cinématique disproportionnée : "+layout.dockHeight);
      assert.equal(layout.faq,"FAQ et guides de configuration");
      assert(["Vos catalogues en français","Collection intégrale"].includes(layout.brand),
        "Sous-titre en français inattendu : "+layout.brand);
    }
    await page.setViewportSize({width:1440,height:900});
  });
  await run("accès direct à la recherche, aux profils et à l’import JSON",async()=>{
    await page.locator("#home-search").click();
    const search=page.locator("#command-input");
    assert(await search.evaluate(input=>document.activeElement===input));
    await search.fill("editeur rapide");
    assert.equal(await page.locator(".command-result-label").first().textContent(),"Éditeur rapide");
    await page.keyboard.press("Escape");
    assert(await page.locator("#home-search").evaluate(button=>document.activeElement===button));
    await page.keyboard.press("/");
    await search.fill("documentation");
    await search.press("Enter");
    await page.locator("#faq-overlay.open").waitFor();
    await page.locator("#faq-close").click();
    await page.locator("#faq-overlay").waitFor({state:"detached"});
    await page.evaluate(()=>window.MaCollectionStudio.open('accueil'));
    await page.locator("[data-hub-tab=profils]").first().click();
    assert.equal(await page.locator("[data-tab=profils]").getAttribute("aria-selected"),"true");
    await page.keyboard.press("Escape");
    await page.locator('#mc-home-more-tools summary').click();
    await page.locator("#title-screen-restore").click();
    assert.equal(await page.locator("[data-tab=import-collection]").getAttribute("aria-selected"),"true");
    assert(await page.locator("[data-action=collection-file]").isVisible());
    const sample=await page.evaluate(()=>{
      const category=window.collectionData.find(item=>item.folders?.some(folder=>folder.sources?.length));
      return [{...category,folders:[category.folders.find(folder=>folder.sources?.length)]}];
    });
    await page.locator("[data-collection-file]").setInputFiles({
      name:"collection-test.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(sample))
    });
    await page.getByRole("heading",{name:"Diagnostic de la sauvegarde"}).waitFor();
    const [download]=await Promise.all([
      page.waitForEvent("download"),page.locator("[data-action=collection-download]").click()
    ]);
    assert.match(download.suggestedFilename(),/\.json$/);
    await page.keyboard.press("Escape");
  });
  await run("rubriques FAQ, Bingecat et auto-hébergement : vrais boutons ouvrables",async()=>{
    const discover = page.locator("#title-scroll-indicator");
    await discover.focus();
    await page.keyboard.press("Enter");
    assert(await page.locator("#title-screen-walkthrough").evaluate(el=>el === document.activeElement));
    await page.keyboard.press("Tab");
    assert(await page.locator("#title-screen-faq").evaluate(el=>el === document.activeElement));
    await page.locator("#title-screen-faq").click();
    assert(await page.locator("#faq-overlay").evaluate(el=>el.classList.contains("open")));
    const faq=await page.locator("#faq-overlay .faq-body").innerText();
    assert(faq.includes("Comment actualiser les catalogues déjà importés ?"));
    assert(faq.includes("Kovelyx") && faq.includes("Nuvio"));
    await page.locator("#faq-close").click();
    await page.waitForFunction(()=>!document.querySelector("#faq-overlay"));
    await page.locator("#title-screen-bingecat").click();
    assert(await page.locator(".bc-choice-overlay").last().evaluate(el=>el.classList.contains("open")));
    assert.equal(await page.locator("#bc-choice-full").count(),1);
    await page.locator("#bc-choice-cancel").click();
    await page.waitForFunction(()=>!document.querySelector(".bc-choice-overlay"));
    await page.locator("#title-screen-selfhost").click();
    assert(await page.locator(".bc-choice-overlay").last().evaluate(el=>el.classList.contains("open")));
    assert.equal(await page.locator("#sh-choice-edit").count(),1);
    await page.locator("#sh-choice-cancel").click();
    await page.waitForFunction(()=>!document.querySelector(".bc-choice-overlay"));
    await page.evaluate(()=>{document.querySelector("#title-screen-overlay").scrollTop=0;});
  });
  await run("cartes de l'accueil : visite, assistant, éditeur rapide et cinématique",async()=>{
    const actions=[
      ["#title-screen-walkthrough","#walkthrough-overlay.active"],
      ["#title-screen-simple","#customize-overlay.open"],
      ["#title-screen-customize","#simple-editor-overlay.open"],
      ["#title-screen-start",".app-screen"]
    ];
    for(const [card,expected] of actions){
      const session=await buildPage({width:1280,height:800});
      try{
        await session.page.locator(card).click();
        await session.page.waitForFunction(({selector,isCinematic})=>{
          if(isCinematic) return !document.querySelector("#title-screen-overlay")?.classList.contains("active")
            && !!document.querySelector(".app-screen .main-viewer");
          return !!document.querySelector(selector);
        },{selector:expected,isCinematic:card==="#title-screen-start"},{timeout:15000});
        assert.deepEqual(session.jsErrors,[],"Erreur JS après clic sur "+card);
      }finally{await session.page.close();}
    }
  });
  await run("bouton thème de l'accueil : changement réel",async()=>{
    const theme=()=>page.evaluate(()=>document.documentElement.getAttribute("data-theme"));
    const original=await theme();
    await page.locator("#title-theme-toggle").click();
    assert.notEqual(await theme(),original);
  });
  await run("code de test : ouvrir et fermer",async()=>{
    await page.locator("#title-test-code-toggle").click();
    assert.equal(await page.locator("#title-test-code-panel").evaluate(n=>n.hidden),false);
    await page.locator("#title-test-code-toggle").click();
    assert.equal(await page.locator("#title-test-code-panel").evaluate(n=>n.hidden),true);
  });
  await run("assistant personnaliser : entrée et sortie",async()=>{await toBrowse(page);});
  await run("thème de l'éditeur : bouton actif",async()=>{
    const before=await page.evaluate(()=>document.documentElement.getAttribute("data-theme"));
    await page.locator("#topbar-theme-toggle").click();
    const after=await page.evaluate(()=>document.documentElement.getAttribute("data-theme"));
    assert.notEqual(after,before);
  });
  await run("survol GIFV : vrais GIF Ma-Art et vidéos distinctes",async()=>{
    const result=await page.evaluate(()=>{
      const cat=window.NUVIO_DATABASE.find(c=>c.id==="collection-ERFS5GWK");
      const folder=cat.folders.find(f=>f.title==="Netflix");
      const before=[gifDisableStreaming,gifDisableOther];
      try{
        gifDisableStreaming=false;gifDisableOther=true;
        const card=buildNuvioCard(folder,cat,0);
        const gif=card.querySelector("img.nv-card-gif");
        if(!gif)throw new Error("Vrai GIF Ma-Art classé comme vidéo ou désactivé");
        attachCardGif(card);
        const valid=gifsAllowedForCategory({...cat,title:"Mon streaming"});
        gifDisableStreaming=true;gifDisableOther=false;
        return {valid,disabled:!gifsAllowedForCategory(cat),src:gif.getAttribute("src"),
          staticCover:!!card.querySelector("img.nv-card-img"),video:isMotionVideoUrl("https://example.org/a.mp4")};
      }finally{[gifDisableStreaming,gifDisableOther]=before;}
    });
    assert(result.valid&&result.disabled&&result.video&&result.staticCover);
    assert(result.src?.endsWith(".gifv"));
  });
  await run("recherche : taper, vider et restaurer",async()=>{
    await page.locator("#dashboard-search").fill("recherche QA");
    assert(await page.locator("#search-container").evaluate(n=>n.classList.contains("has-value")));
    await page.locator("#search-clear").click();
    assert.equal(await page.locator("#dashboard-search").inputValue(),"");
  });
  await run("réorganisation : activer et désactiver",async()=>{
    await page.locator("#btn-reorder-toggle").click();
    assert(await page.locator("#btn-reorder-toggle").evaluate(n=>n.classList.contains("active")));
    await page.locator("#btn-reorder-toggle").click();
    assert(!(await page.locator("#btn-reorder-toggle").evaluate(n=>n.classList.contains("active"))));
  });
  await run("raccourcis clavier : fenêtre ouvrable et refermable",async()=>{
    await page.locator("#sidebar-toggle").click();
    assert.equal(await page.locator("#sidebar-toggle").getAttribute("aria-expanded"),"true");
    await page.locator("#btn-shortcuts-hint").click();
    assert(await page.locator("#shortcut-overlay").evaluate(n=>n.classList.contains("open")));
    await page.locator("#shortcut-close").click();
    assert(!(await page.locator("#shortcut-overlay").evaluate(n=>n.classList.contains("open"))));
  });
  await run("boutons inutiles supprimés, contrôles de navigation conservés",async()=>{
    assert.equal(await page.locator("#btn-sidebar-support").count(),0);
    assert.equal(await page.locator(".sidebar-footer a[href*='ImKaptain/nuvio-assets']").count(),0);
    assert.equal(await page.locator("#btn-shortcuts-hint").count(),1);
    assert.equal(await page.locator("#btn-replay-tour").count(),1);
    await page.locator("#sidebar-toggle").click();
    assert.equal(await page.locator("#sidebar-toggle").getAttribute("aria-expanded"),"false");
  });
  await run("aucun compteur externe ni parcours vers un compte tiers",async()=>{
    assert.equal(await page.locator("#telemetry-icon").count(),0);
    assert.equal(await page.locator("#visitor-count").count(),0);
    assert.equal(await page.locator("#destination-nuvio").count(),0);
    assert.equal(await page.locator("#title-screen-profile-studio").count(),0);
    assert.equal(await page.locator("#btn-import-kovelyx").count(),1);
    const source=await page.locator("html").evaluate(n=>n.outerHTML);
    assert(!source.includes("api.nuvio.tv"),"Un ancien serveur externe ne doit pas figurer dans la page");
  });
  await run("compte Kovelyx : connexion Better Auth Cloudflare sans Supabase",async()=>{
    await page.evaluate(()=>window.MaCollectionAccountUi.openModal("cloud"));
    const testHost="http://localhost:8877";
    const requests=[];
    const user={id:"00000000-0000-4000-8000-000000000123",email:"qa@example.org"};
    await page.route(testHost+"/api/auth/**",async route=>{
      const req=route.request();
      requests.push(req.url());
      const cors={"access-control-allow-origin":new URL(origin).origin,
                  "access-control-allow-headers":"content-type, authorization",
                  "access-control-allow-methods":"GET, POST, OPTIONS",
                  "access-control-expose-headers":"set-auth-token"};
      if (req.method()==="OPTIONS") return route.fulfill({status:204,headers:cors});
      const signup=req.url().includes("/sign-up/email");
      const body=signup?{user}:{
        user,token:"qa-better-auth-token-test-1234567890"
      };
      await route.fulfill({
        status:200,contentType:"application/json",
        headers:cors,
        body:JSON.stringify(body)
      });
    });
    try {
      assert.equal(await page.locator("#account-view-cloud").evaluate(n=>n.hidden),false);
      assert.equal(await page.locator("#account-cloud-signup").isDisabled(),false,
        "Le Worker Kovelyx connu doit rendre la connexion disponible");
      assert.equal(await page.locator("#account-cloud-key").count(),0,
        "Aucune clé publique Supabase dans le compte Kovelyx");
      await page.locator("#account-cloud-url").fill(testHost);
      await page.locator("#account-cloud-server-save").click();
      assert.equal(await page.locator("#account-cloud-signup").isDisabled(),false);
      await page.locator("#account-cloud-email").fill("qa@example.org");
      await page.locator("#account-cloud-password").fill("motdepasse-de-test-123");
      await page.locator("#account-cloud-signup").click();
      await page.waitForFunction(()=>document.querySelector("#account-cloud-status")?.textContent.includes("Compte créé"),{timeout:10000});
      assert.equal(await page.evaluate(()=>window.MaCollectionAccount.status().cloudSignedIn),false);
      await page.locator("#account-cloud-password").fill("motdepasse-de-test-123");
      await page.locator("#account-cloud-login").click();
      await page.waitForFunction(()=>window.MaCollectionAccount.status().cloudSignedIn===true,{timeout:10000});
      assert.equal(await page.locator("#account-cloud-logout").isHidden(),false);
      const state=await page.evaluate(()=>({
        email:window.MaCollectionAccount.status().cloudEmail,
        passwordValue:document.querySelector("#account-cloud-password").value,
        backend:window.MaCollectionBackendConfig.current().url
      }));
      assert.equal(state.email,"qa@example.org");
      assert.equal(state.passwordValue,"");
      assert.equal(state.backend,testHost);
      assert(requests.some(url=>url.includes("/sign-up/email")));
      assert(requests.some(url=>url.includes("/sign-in/email")));
      await page.locator("#account-cloud-logout").click();
      assert.equal(await page.evaluate(()=>window.MaCollectionAccount.status().cloudSignedIn),false);
    } finally {
      await page.unroute(testHost+"/api/auth/**");
      await page.evaluate(()=>{
        window.MaCollectionAccount.signOutCloud();
        window.MaCollectionBackendConfig.clear();
        window.MaCollectionAccountUi.closeModal();
      });
    }
  });
  await run("clés API : liens officiels à côté de chaque bouton Test",async()=>{
    await page.locator("#btn-import-kovelyx").click();
    await page.locator("#mc-choice-kovelyx").click();
    assert.equal(await page.locator("#mc-import-studio").evaluate(n=>n.hidden),false);
    await page.locator("#mc-import-next").click();
    const pair=[
      ["mc-tmdb","https://www.themoviedb.org/settings/api"],
      ["mc-mdblist","https://mdblist.com/preferences/"]
    ];
    for(const [field,url] of pair){
      const anchor=page.locator("label[for=\""+field+"\"] + .mc-key-actions a").first();
      assert.equal(await anchor.getAttribute("href"),url);
      assert.equal(await anchor.getAttribute("target"),"_blank");
      assert((await anchor.getAttribute("rel")).includes("noopener"));
    }
    await page.locator("#mc-import-next").click();
    await page.locator("#mc-import-next").click();
    for(const [id,url] of [
      ["ad","https://alldebrid.com/apikeys/"],
      ["rd","https://real-debrid.com/apitoken"]
    ]){
      const a=page.locator("label[for=\"mc-"+id+"\"] + .mc-key-actions a").first();
      assert.equal(await a.getAttribute("href"),url);
    }
    await page.locator("#mc-import-close").click();
  });
  await run("Kovelyx : envoi local direct, export JSON et fermeture",async()=>{
    const directImports=[];
    await page.evaluate(()=>{ window.__MA_COLLECTION_QA_NO_PROTOCOL=true; });
    await page.route("http://127.0.0.1:38761/*",async route=>{
      const request=route.request();
      const headers={
        "access-control-allow-origin":"http://127.0.0.1:8877",
        "access-control-allow-methods":"POST, OPTIONS",
        "access-control-allow-headers":"Content-Type",
        "access-control-allow-private-network":"true"
      };
      if(request.method()==="OPTIONS")return route.fulfill({status:204,headers,body:""});
      if(new URL(request.url()).pathname==="/health")return route.fulfill({status:200,headers,body:"Kovelyx prêt"});
      directImports.push(JSON.parse(request.postData()));
      await route.fulfill({status:202,headers,body:"Import en attente de confirmation"});
    });
    await page.locator("#btn-import-kovelyx").click();
    await page.locator("#mc-choice-kovelyx").click();
    assert.equal(await page.locator("#mc-import-studio").evaluate(n=>n.hidden),false);
    await page.locator("#mc-import-studio [data-key=importMode]").first().selectOption("account");
    await page.locator("#mc-import-next").click(); // Catalogues → clés
    await page.locator("#mc-tmdb").fill("qa-kovelyx-tmdb");
    await page.locator("#mc-mdblist").fill("qa-kovelyx-mdblist");
    await page.locator("#mc-import-next").click(); // Clés → affiches notées
    assert.deepEqual(await page.locator("#mc-poster-provider option").evaluateAll(ns=>ns.map(x=>x.value)),["none","bttr"]);
    await page.locator("#mc-poster-provider").selectOption("bttr");
    await page.locator("#mc-import-next").click(); // Affiches notées → débridage
    await page.locator("#mc-rd").fill("qa-kovelyx-realdebrid");
    await page.locator("#mc-import-next").click(); // Débridage → extensions
    await page.locator("#mc-addon-manifests").fill("https://example.org/manifest.json");
    await page.locator("#mc-import-next").click(); // Extensions → confirmation
    await page.locator("#mc-import-action").selectOption("merge");
    await page.locator("#mc-import-next").click(); // Confirmation → dialogue Kovelyx
    assert.equal(await page.locator("#kovelyx-export-overlay").evaluate(n=>n.hidden),false);
    await page.locator("#kovelyx-export-direct").click();
    await page.waitForFunction(()=>document.querySelector("#kovelyx-export-status")?.textContent.includes("Sélection envoyée"),{timeout:15000});
    assert.equal(directImports.length,1,"Un unique transfert local doit être envoyé");
    const incoming=directImports[0];
    assert.equal(incoming.settings.tmdbKey,"qa-kovelyx-tmdb");
    assert.equal(incoming.settings.mdblistKey,"qa-kovelyx-mdblist");
    assert.equal(incoming.settings.realDebridKey,"qa-kovelyx-realdebrid");
    assert.equal(incoming.settings.posterProvider,"bttr");
    assert.equal(incoming.settings.bttrLanguage,"fr");
    assert.equal(incoming.settings.tmdbLanguage,"fr");
    assert.equal(incoming.settings.importMode,"account");
    assert.equal(incoming.settings.importAction,"merge");
    assert.deepEqual(incoming.settings.addonManifests,["https://example.org/manifest.json"]);
    assert(incoming.collections.every(c=>c.id&&c.title&&Array.isArray(c.folders)));
    assert(incoming.collections.some(c=>(c.folders||[]).length),"Conserver les dossiers existants");
    await page.unroute("http://127.0.0.1:38761/*");
    await page.locator("#kovelyx-export-close").click();
    assert.equal(await page.locator("#btn-export-kovelyx").count(),1);
    await page.locator("#btn-export-kovelyx").click();
    assert.equal(await page.locator("#mc-import-studio").evaluate(n=>n.hidden),false);
    for(let step=0;step<6;step++)await page.locator("#mc-import-next").click();
    assert.equal(await page.locator("#kovelyx-export-overlay").evaluate(n=>n.hidden),false);
    const payload=JSON.parse(await page.evaluate(()=>window.MaCollectionKovelyx.buildExport()));
    assert(payload.length>=10);
    assert(payload.every(c=>c.id&&c.title&&Array.isArray(c.folders)));
    assert(!JSON.stringify(payload).includes("qa-kovelyx-tmdb"));
    assert(!JSON.stringify(payload).includes("qa-kovelyx-realdebrid"));
    // Tester un véritable clic et le contenu transmis à l'API Clipboard.
    await page.evaluate(()=>{
      window.__kovelyxClipboardTest=null;
      Object.defineProperty(navigator,"clipboard",{configurable:true,value:{
        writeText:async text=>{window.__kovelyxClipboardTest=text;}
      }});
    });
    await page.locator("#kovelyx-export-copy").click();
    await page.waitForFunction(()=>typeof window.__kovelyxClipboardTest==="string",{timeout:12000});
    assert.deepEqual(JSON.parse(await page.evaluate(()=>window.__kovelyxClipboardTest)),payload);
    assert.equal(await page.locator("#kovelyx-export-status").getAttribute("data-state"),"success");
    const event=page.waitForEvent("download",{timeout:20000});
    await page.locator("#kovelyx-export-download").click();
    const dl=await event;
    assert(/^kovelyx_collection_fr_\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()));
    const {readFile}=await import("node:fs/promises");
    assert.deepEqual(JSON.parse(await readFile(await dl.path(),"utf8")),payload);
    await page.locator("#kovelyx-export-close").click();
    assert.equal(await page.locator("#kovelyx-export-overlay").evaluate(n=>n.hidden),true);
    assert.equal(await page.locator("#btn-import-kovelyx").count(),1);
  });
  await run("Kovelyx : diagnostics fiables si pont absent, import déjà en attente ou version incompatible",async()=>{
    // Pas d'API réelle : exercer les clics et la gestion des erreurs avec
    // des réponses HTTP représentatives du pont local de Kovelyx.
    await page.evaluate(()=>{window.__MA_COLLECTION_QA_NO_PROTOCOL=true;});
    await page.locator("#btn-export-kovelyx").click();
    assert.equal(await page.locator("#mc-import-studio").evaluate(n=>n.hidden),false);
    for(let step=0;step<6;step++) await page.locator("#mc-import-next").click();
    assert.equal(await page.locator("#kovelyx-export-overlay").evaluate(n=>n.hidden),false);

    let scenario="health-unavailable";
    const seen=[];
    const headers={
      "access-control-allow-origin":"http://127.0.0.1:8877",
      "access-control-allow-methods":"GET, POST, OPTIONS",
      "access-control-allow-headers":"Content-Type",
      "access-control-allow-private-network":"true"
    };
    const pattern="http://127.0.0.1:38761/*";
    await page.route(pattern,async route=>{
      const req=route.request();
      const pathname=new URL(req.url()).pathname;
      seen.push({scenario,method:req.method(),pathname});
      if(scenario==="bridge-offline" && pathname==="/health" && req.method()==="GET")
        return route.abort("failed");
      if(req.method()==="OPTIONS")
        return route.fulfill({status:204,headers,body:""});
      if(pathname==="/health")
        return route.fulfill({status:scenario==="health-unavailable"?503:200,headers,
          body:scenario==="health-unavailable"?"Indisponible":"Kovelyx prêt"});
      return route.fulfill({status:scenario==="pending"?409:422,headers,body:"Refusé"});
    });
    try {
      const cases=[
        {value:"health-unavailable",expected:"pont local Kovelyx n'est pas prêt"},
        {value:"bridge-offline",expected:"Impossible de joindre Kovelyx PC"},
        {value:"pending",expected:"Un import attend déjà confirmation"},
        {value:"invalid-version",expected:"Votre version de Kovelyx ne reconnaît pas"}
      ];
      for(const item of cases){
        scenario=item.value;
        await page.locator("#kovelyx-export-direct").click();
        await page.waitForFunction(expected=>{
          const node=document.querySelector("#kovelyx-export-status");
          return node?.getAttribute("data-state")==="error" &&
            node.textContent.includes(expected);
        },item.expected,{timeout:15000});
        assert((await page.locator("#kovelyx-export-status").textContent()).includes(item.expected));
        await page.waitForFunction(()=>!document.querySelector("#kovelyx-export-direct")?.disabled,{timeout:7000});
      }
      assert(seen.some(x=>x.scenario==="pending"&&x.pathname==="/import"&&x.method==="POST"));
      assert(seen.some(x=>x.scenario==="invalid-version"&&x.pathname==="/import"&&x.method==="POST"));
      assert(!seen.some(x=>x.scenario==="health-unavailable"&&x.pathname==="/import"),
        "Un serveur non prêt ne doit pas recevoir la collection");
      assert(!seen.some(x=>x.scenario==="bridge-offline"&&x.pathname==="/import"),
        "Le pont hors ligne ne doit pas recevoir la collection");
    } finally {
      await page.unroute(pattern);
      await page.locator("#kovelyx-export-close").click();
    }
  });
  await run("Clés API : clics Test TMDB, MDBList, AllDebrid et Real-Debrid (réponses simulées)",async()=>{
    const requests=[];
    const routes=[
      {match:"https://api.themoviedb.org/3/movie/550?api_key=*",id:"tmdb"},
      {match:"https://api.mdblist.com/lists/user/?apikey=*",id:"mdblist"},
      {match:"https://api.alldebrid.com/v4/user",id:"alldebrid"},
      {match:"https://api.real-debrid.com/rest/1.0/user",id:"realdebrid"}
    ];
    for(const r of routes)await page.route(r.match,async route=>{
      const req=route.request();
      const url=new URL(req.url());
      const candidate=r.id==="tmdb" ? url.searchParams.get("api_key")
        : r.id==="mdblist" ? url.searchParams.get("apikey")
        : (req.headers().authorization || "").replace(/^Bearer\s+/i,"");
      const good=candidate==="qa-valid-"+r.id;
      requests.push({id:r.id,key:candidate,method:req.method()});
      await route.fulfill({status:good?200:401,contentType:"application/json",
        headers:{"access-control-allow-origin":"*"},
        body:JSON.stringify(good?(r.id==="tmdb"?{id:550,title:"Fiche TMDB de test"}:r.id==="alldebrid"?{status:"success",data:{user:{username:"test"}}}:r.id==="realdebrid"?{username:"test",id:1}:{success:true,name:"Compte de test"}):{success:false,error:"invalid credential"})});
    });
    await page.evaluate(()=>openSimpleEditor());
    if((await page.locator("#se-mode-advanced").getAttribute("aria-pressed"))!=="true"){
      await page.locator("#se-mode-advanced").click();
    }
    const cases=[
      {id:"tmdb",field:"#se-tmdb-key",button:"#se-tmdb-test",fn:"testTmdbKeyLive"},
      {id:"mdblist",field:"#se-mdblist-key",button:"#se-mdblist-test",fn:"testMdblistKeyLive"},
      {id:"alldebrid",field:"#se-alldebrid-key",button:"#se-alldebrid-test",fn:"testAllDebridKeyLive"},
      {id:"realdebrid",field:"#se-realdebrid-key",button:"#se-realdebrid-test",fn:"testRealDebridKeyLive"}
    ];
    assert((await page.locator("#se-tmdb-key").getAttribute("placeholder")).includes("v3"));
    for(const item of cases){
      const count=await page.locator("#toast-container .toast").count();
      await page.locator(item.field).fill("qa-valid-"+item.id);
      await page.locator(item.button).click();
      await page.waitForFunction(before=>document.querySelectorAll("#toast-container .toast").length>before,count,{timeout:10000});
      assert.equal(await page.locator("#toast-container .toast-message").last().textContent(),"✓ Cette clé fonctionne.");
      const invalid=await page.evaluate(async ({fn,id})=>window.MaCollectionServices[fn]("qa-invalid-"+id),item);
      assert.equal(invalid.ok,false, item.id+" doit refuser une mauvaise clé");
      assert.equal(invalid.unreachable,undefined);
    }
    for(const item of cases){
      const received=requests.filter(x=>x.id===item.id);
      assert.deepEqual(received.map(x=>x.key),["qa-valid-"+item.id,"qa-invalid-"+item.id]);
      assert(received.every(x=>x.method==="GET"));
    }
    await page.evaluate(()=>backToCinematicEditor());
    for(const r of routes) await page.unroute(r.match);
  });
  await run("AllDebrid prioritaire et Real-Debrid en repli : manifests vérifiés",async()=>{
    const result=await page.evaluate(()=>{
      const mod=window.MaCollectionDebrid;
      const keys={allDebridKey:"qa-only-alldebrid",realDebridKey:"qa-only-realdebrid"};
      const cfg={sortBy:"seeders",resolutions:["r2160p","r1080p"],removeTrash:true};
      return {
        priority:mod.select(keys).id,
        first:mod.torrentioManifest(cfg,keys),
        second:mod.torrentioManifest(cfg,keys,"realdebrid"),
        fallback:mod.torrentioManifest(cfg,{realDebridKey:keys.realDebridKey}),
        absent:mod.torrentioManifest(cfg,{})
      };
    });
    assert.equal(result.priority,"alldebrid");
    assert.equal(result.first.provider,"alldebrid");
    assert(result.first.url.startsWith("https://torrentio.strem.fun/"));
    assert(result.first.url.includes("alldebrid=qa-only-alldebrid"));
    assert(!result.first.url.includes("realdebrid=qa-only-realdebrid"));
    assert.equal(result.second.provider,"realdebrid");
    assert(result.second.url.includes("realdebrid=qa-only-realdebrid"));
    assert.equal(result.fallback.provider,"realdebrid");
    assert.equal(result.absent,null);
    assert.equal(await page.locator("#se-torbox-key").count(),0);
    assert.equal(await page.locator("#se-alldebrid-key").count(),1);
  });
  await run("Extensions : vrai manifest, faux JSON, HTML et HTTP 404",async()=>{
    await page.route(manifestFixtures+"/**",async route=>{
      const suffix=new URL(route.request().url()).pathname;
      const common={headers:{"access-control-allow-origin":"*"}};
      if(suffix.includes("/ok/"))
        return route.fulfill({...common,status:200,contentType:"application/json",
          body:JSON.stringify({id:"qa.stremio",version:"1.0.0",name:"QA Extension",resources:["stream"],types:["movie"]})});
      if(suffix.includes("/html/"))
        return route.fulfill({...common,status:200,contentType:"text/html",body:"<html>Not a manifest</html>"});
      if(suffix.includes("/json/"))
        return route.fulfill({...common,status:200,contentType:"application/json",body:JSON.stringify({message:"No addon here"})});
      return route.fulfill({...common,status:404,body:"Not found"});
    });
    const checks=await page.evaluate(async root=>{
      const test=window.MaCollectionServices.checkManifestAlive; // utilitaire local indépendant
      return Promise.all(["ok","html","json","missing"].map(async p=>({p,...await test(root+"/"+p+"/manifest.json")})));
    },manifestFixtures);
    assert.equal(checks[0].ok,true,"Manifest d'extension valide refusé");
    assert.equal(checks[1].ok,false,"Une page HTML ne doit pas passer");
    assert.equal(checks[2].ok,false,"Un JSON sans id d'extension ne doit pas passer");
    assert.equal(checks[3].ok,false,"HTTP 404 ne doit pas passer");
    await page.unroute(manifestFixtures+"/**");
  });
  await run("FR : sous-catégories sans parenthèses ni doublons, titres naturels",async()=>{
    const result=await page.evaluate(()=>{
      const rows=[{id:"qa",title:"Test",folders:[{id:"f",title:"Nouvelles séries",
        sources:[{provider:"tmdb",title:"Action Films (Films)",name:"Nouveaux animés (Animés)",genre:"Séries (Films)"},
                 {provider:"tmdb",title:"Films - Films",name:"Séries Séries",genre:"Films (Films) (Films)"},
                 {provider:"tmdb",title:"Films Action",name:"Action Séries",genre:"Prix du jury (1946–2025)"},
                 {provider:"addon",addonId:"qa",type:"movie",catalogId:"qa",name:"Action Films",genre:"Action"}]}]}];
      return window.MaCollectionExport.applyLocaleDict(rows,{});
    });
    const folder=result[0].folders[0];
    assert.equal(folder.title,"Nouvelles séries");
    assert.equal(folder.sources[0].title,"Films d'action");
    assert.equal(folder.sources[0].name,"Nouveaux animés");
    assert.equal(folder.sources[0].genre,"Séries");
    assert.equal(folder.sources[1].title,"Films");
    assert.equal(folder.sources[1].name,"Séries");
    assert.equal(folder.sources[1].genre,"Films");
    assert.equal(folder.sources[2].title,"Films d'action");
    assert.equal(folder.sources[2].name,"Séries d'action");
    assert.equal(folder.sources[2].genre,"Prix du jury — 1946–2025");
    assert.equal(folder.sources[3].title,"Films d\'action");
    assert.equal(folder.sources[3].genre,"Action");
    assert.equal(folder.sources[3].catalogId,"qa");
    await page.evaluate(()=>{
      const e=document.createElement("span");
      e.id="qa-fr-no-parentheses";
      e.textContent="Action Films (Films)";
      document.body.appendChild(e);
    });
    await page.waitForFunction(()=>document.querySelector("#qa-fr-no-parentheses")?.textContent==="Films d'action",{timeout:12000});
  });
  await run("export JSON : fichier valide et sources conservées",async()=>{
    const wait=page.waitForEvent("download",{timeout:20000});
    await page.evaluate(()=>window.MaCollectionExport.compileAndDownloadJSON(true));
    const download=await wait;
    assert(download.suggestedFilename().endsWith(".json"));
    const {readFile}=await import("node:fs/promises");
    await page.waitForFunction(()=>!document.querySelector("#popup-overlay")?.classList.contains("open"));
    const payload=JSON.parse(await readFile(await download.path(),"utf8"));
    assert(Array.isArray(payload)&&payload.length>=10, "L'export doit contenir les catégories du site");
    assert(payload.every(c=>c.id&&Array.isArray(c.folders)));
  });
  await run("Kovelyx Cloud : Bttr avant compte et mêmes réglages depuis les deux entrées",async()=>{
    const preview=await page.locator("#preview-send").isVisible();
    await page.locator(preview?"#preview-send":"#btn-import-kovelyx").click();
    await page.locator("#mc-choice-kovelyx-cloud").click();
    assert.equal(await page.locator("#mc-import-studio").evaluate(n=>n.hidden),false);
    assert((await page.locator("#mc-import-title").textContent()).includes("Kovelyx Cloud"));
    assert((await page.locator("#mc-import-inner").innerText()).includes("Étape 1 sur 3"));
    await page.locator("#mc-import-next").click();
    assert.equal(await page.locator("#mc-poster-provider").count(),1);
    await page.locator("#mc-poster-provider").selectOption("bttr");
    await page.locator("#mc-import-studio [data-check=bttrGenre]").uncheck();
    await page.locator("#mc-import-studio [data-check=bttrQuality]").check();
    await page.locator("#mc-import-studio [data-key=bttrSource]").selectOption("IM");
    await page.locator("#mc-import-studio [data-key=bttrLanguage]").selectOption("en");
    await page.locator("#mc-import-next").click();
    assert((await page.locator("#mc-import-inner").innerText()).includes("Prêt pour Kovelyx Cloud"));
    await page.locator("#mc-import-next").click();
    assert.equal(await page.locator("#mc-import-studio").evaluate(n=>n.hidden),true);
    assert.equal(await page.locator("#mc-kovelyx-cloud").evaluate(n=>n.hidden),false);
    assert.equal(await page.locator("#mc-kovelyx-cloud-poster-provider").inputValue(),"bttr");
    assert.equal(await page.locator("#mc-kovelyx-cloud-bttr-genre").isChecked(),false);
    assert.equal(await page.locator("#mc-kovelyx-cloud-bttr-quality").isChecked(),true);
    assert.equal(await page.locator("#mc-kovelyx-cloud-bttr-source").inputValue(),"IM");
    assert.equal(await page.locator("#mc-kovelyx-cloud-bttr-lang").inputValue(),"en");
    assert(!((await page.locator("#mc-kovelyx-cloud").innerText()).includes("qa-kovelyx-tmdb")));
    // Connexion simulée : aucune clé ou session réelle, aucune publication.
    const host="https://qa-resume.example.org";
    const user={id:"qa-resume-user",email:"resume@example.org"};
    const profile="11111111-1111-4111-8111-111111111111";
    await page.evaluate(host=>{
      window.MaCollectionAccount.signOutCloud();
      window.MaCollectionBackendConfig.save(host);
    },host);
    let authCalls=0, profileCalls=0;
    await page.route(host+"/**",async route=>{
      const req=route.request(), path=new URL(req.url()).pathname;
      const headers={"access-control-allow-origin":new URL(origin).origin,
        "access-control-allow-headers":"content-type, authorization",
        "access-control-allow-methods":"GET, POST, OPTIONS",
        "access-control-expose-headers":"set-auth-token"};
      if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
      if(path==="/api/auth/sign-in/email") {
        authCalls++;
        return route.fulfill({status:200,headers,contentType:"application/json",
          body:JSON.stringify({user,token:"qa-resume-token-1234567890"})});
      }
      if(path==="/v1/me")return route.fulfill({status:200,headers,contentType:"application/json",body:JSON.stringify(user)});
      if(path==="/v1/profiles"){
        profileCalls++;
        return route.fulfill({status:200,headers,contentType:"application/json",
          body:JSON.stringify({profiles:[{id:profile,displayName:"Profil test"}]})});
      }
      return route.abort();
    });
    try {
      await page.locator("#mc-kovelyx-cloud-mode").selectOption("replace");
      await page.locator("#mc-kovelyx-cloud-login").click();
      await page.locator("#account-overlay.open").waitFor();
      await page.locator("#account-close").click();
      await page.locator("#mc-kovelyx-cloud").waitFor({state:"visible"});
      assert.equal(await page.locator("#mc-kovelyx-cloud-mode").inputValue(),"replace");
      assert.equal(await page.locator("#mc-kovelyx-cloud-bttr-source").inputValue(),"IM");
      await page.locator("#mc-kovelyx-cloud-login").click();
      await page.locator("#account-cloud-email").fill(user.email);
      await page.locator("#account-cloud-password").fill("motdepasse-de-test-123");
      await page.locator("#account-cloud-login").click();
      await page.waitForFunction(()=>!document.querySelector("#mc-kovelyx-cloud").hidden &&
        document.querySelector("#mc-kovelyx-cloud-profile").value==="11111111-1111-4111-8111-111111111111");
      assert.equal(await page.locator("#account-overlay").getAttribute("aria-hidden"),"true");
      assert.equal(await page.locator("#account-cloud-password").inputValue(),"");
      assert.equal(await page.locator("#mc-kovelyx-cloud-mode").inputValue(),"replace");
      assert.equal(await page.locator("#mc-kovelyx-cloud-poster-provider").inputValue(),"bttr");
      assert.equal(await page.locator("#mc-kovelyx-cloud-bttr-lang").inputValue(),"en");
      assert.equal(authCalls,1);
      assert.equal(profileCalls,1);
    } finally {
      await page.evaluate(()=>{
        window.MaCollectionAccount.signOutCloud();
        window.MaCollectionBackendConfig.clear();
      });
      await page.unroute(host+"/**");
    }
    await page.locator("#mc-kovelyx-cloud-cancel").click();
    await page.evaluate(()=>{isPreviewActive=false;isGuideActive=false;switchCategory(0);});
    await page.locator("#btn-export-kovelyx").click();
    for(let step=0;step<6;step++)await page.locator("#mc-import-next").click();
    assert.equal(await page.locator("#kovelyx-export-overlay").evaluate(n=>n.hidden),false);
    await page.locator("#kovelyx-export-cloud").click();
    assert.equal(await page.locator("#kovelyx-export-overlay").evaluate(n=>n.hidden),true);
    assert.equal(await page.locator("#mc-import-studio").evaluate(n=>n.hidden),false);
    assert((await page.locator("#mc-import-title").textContent()).includes("Kovelyx Cloud"));
    await page.locator("#mc-import-close").click();
  });
  await run("choix Nuvio : copie et téléchargement réels sans transmettre de clé API",async()=>{
    const preview=await page.locator("#preview-send").isVisible();
    await page.locator(preview?"#preview-send":"#btn-import-kovelyx").click();
    assert.equal(await page.locator("#mc-destinations").evaluate(n=>n.hidden),false);
    assert.equal(await page.locator(".mc-destinations-grid button").count(),3);
    const portableDownload = page.waitForEvent("download");
    await page.locator("#mc-choice-file").click();
    const portable = await portableDownload;
    assert.match(portable.suggestedFilename(), /^ma_collection_complete_.*\.json$/);
    assert.equal(await page.locator("#mc-choice-nuvio").count(),1);
    await page.locator("#mc-choice-nuvio").click();
    assert.equal(await page.locator("#mc-import-studio").evaluate(n=>n.hidden),false);
    assert((await page.locator("#mc-import-title").textContent()).includes("Nuvio"));
    // Le formulaire spécifique au compte Kovelyx ne doit pas apparaître sur Nuvio.
    assert.equal(await page.locator("#mc-import-studio [data-key=importMode]").count(),0);
    assert((await page.locator("#mc-import-inner").innerText()).includes("Étape 1 sur 2"));
    await page.locator("#mc-import-next").click();
    const nuvioFinal=await page.locator("#mc-import-inner").innerText();
    assert(nuvioFinal.includes("Destination Nuvio — export JSON manuel"));
    assert(!nuvioFinal.includes("Destination Kovelyx PC"));
    assert.equal(await page.locator("#mc-import-studio [data-key=importAction]").count(),0);
    await page.locator("#mc-import-next").click();
    assert.equal(await page.locator("#mc-nuvio-export").evaluate(n=>n.hidden),false);
    assert.equal(await page.locator('#mc-nuvio-export a[href="https://nuvio.tv/"]').getAttribute("rel"),"noopener noreferrer");
    const payload=JSON.parse(await page.evaluate(()=>window.MaCollectionDestination.buildNuvioJSON()));
    assert(payload.length>=10);
    assert(payload.some(c=>Array.isArray(c.folders) && c.folders.length));
    const json=JSON.stringify(payload);
    assert(!json.includes("qa-kovelyx-tmdb"));
    assert(!json.includes("qa-kovelyx-realdebrid"));
    const downloadEvent=page.waitForEvent("download",{timeout:20000});
    await page.locator("#mc-nuvio-download").click();
    const file=await downloadEvent;
    assert(/^ma_collection_nuvio_fr_\d{4}-\d\d-\d\d\.json$/.test(file.suggestedFilename()));
    const {readFile}=await import("node:fs/promises");
    assert.deepEqual(JSON.parse(await readFile(await file.path(),"utf8")),payload);
    assert.deepEqual(JSON.parse(await readFile(await portable.path(),"utf8")),payload);
    await page.locator("#mc-nuvio-close").click();
    assert.equal(await page.locator("#mc-nuvio-export").evaluate(n=>n.hidden),true);
  });
  await run("aucune esperluette dans un libellé ajouté après le chargement",async()=>{
    await page.evaluate(()=>{
      const span=document.createElement("span");
      span.id="qa-text-et-late";
      span.textContent="Test & vérification";
      document.body.append(span);
      const btn=document.createElement("button");
      btn.id="qa-title-et-late";
      btn.setAttribute("title","Rangées & Options");
      document.body.append(btn);
      // Tester aussi un changement d'attribut après l'insertion.
      btn.setAttribute("title","Profil & Catégories");
    });
    await page.waitForFunction(()=>
      document.querySelector("#qa-text-et-late")?.textContent==="Test Et vérification" &&
      document.querySelector("#qa-title-et-late")?.title==="Profil Et Catégories",
      {timeout:12000});
  });
  await run("aucune ressource locale manquante ni exception JS (ordinateur)",async()=>{
    assert.deepEqual(desktop.jsErrors,[]);
    assert.deepEqual(desktop.localErrors,[]);
  });
  await page.close();

  await run("Découvrir les outils sur petit écran tactile",async()=>{
    const {page:phone}=await buildPage({width:320,height:568,hasTouch:true});
    try {
      await phone.emulateMedia({reducedMotion:"reduce"});
      const discover=phone.locator("#title-scroll-indicator");
      await discover.tap();
      assert(await phone.locator("#title-screen-walkthrough").evaluate(el=>el === document.activeElement));
      assert((await discover.boundingBox()).height >= 44);
    } finally {await phone.close();}
  });

  const mobile=await buildPage({width:390,height:844});
  const mp=mobile.page;
  await run("navigation mobile : personnalisation et catégories",async()=>{await toBrowse(mp);});
  await run("mobile : options de navigation",async()=>{
    await mp.locator("#topbar-more-toggle").click();
    assert.equal(await mp.locator("#topbar-more-toggle").getAttribute("aria-expanded"),"true");
    await mp.locator("#topbar-more-toggle").click();
    assert.equal(await mp.locator("#topbar-more-toggle").getAttribute("aria-expanded"),"false");
  });
  await run("mobile : volet menu ouvrable",async()=>{
    await mp.locator("#sidebar-toggle").click();
    assert.equal(await mp.locator("#sidebar-toggle").getAttribute("aria-expanded"),"true");
    await mp.locator("#sidebar-toggle").click();
    assert.equal(await mp.locator("#sidebar-toggle").getAttribute("aria-expanded"),"false");
  });
  await run("mobile : volet d'export ouvrable",async()=>{
    await mp.locator("#control-fab").click();
    assert.equal(await mp.locator("#control-fab").getAttribute("aria-expanded"),"true");
    await mp.locator("#control-fab").click();
    assert.equal(await mp.locator("#control-fab").getAttribute("aria-expanded"),"false");
  });
  await run("aucune ressource locale manquante ni exception JS (mobile)",async()=>{
    assert.deepEqual(mobile.jsErrors,[]);
    assert.deepEqual(mobile.localErrors,[]);
  });
  await mp.close();
} finally {
  await browser.close();
}
console.log(JSON.stringify({successful:results.length,failed:problems.length,failures:problems},null,2));
if(problems.length)process.exitCode=1;

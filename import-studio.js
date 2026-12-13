/* Assistant local pour Kovelyx PC, sans serveur externe de comptes.
   Les clés restent en mémoire dans cet onglet. Aucune clé dans les exports JSON de catalogues. */
(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const stepTitles = ["Catalogues", "Métadonnées", "Affiches notées", "Débridage", "Extensions", "Confirmation", "Confirmation"];
  const stepsByDestination = {
    kovelyx: [0, 1, 2, 3, 4, 5],
    cloud: [0, 2, 6],
    nuvio: [0, 5],
  };
  const state = {
    destination: "kovelyx", step: 0, selectedFolder: "", onFinish: null,
    artwork: {}, tmdbKey: "", mdblistKey: "", traktToken: "",
    posterProvider: "none", rpdbTheme: "t0-free-rpdb", rpdbKey: "", topPosterKey: "",
    bttrQuality: false, bttrGenre: true, bttrRating: true, bttrAge: false,
    bttrSource: "Average", bttrLanguage: "fr",
    allDebridKey: "", realDebridKey: "", preferredDebridProvider: "alldebrid", addonManifests: "",
    tmdbLanguage: "fr", importMode: "local", importAction: "replace",
  };
  let selected = [];
  const node = document.createElement("div");
  node.id = "mc-import-studio";
  node.className = "quick-push-overlay";
  node.hidden = true;
  node.setAttribute("role","dialog");
  node.setAttribute("aria-modal","true");
  node.setAttribute("aria-labelledby","mc-import-title");
  node.innerHTML = '<div class="quick-push-panel mc-import-panel"><div id="mc-import-inner"></div></div>';
  document.body.appendChild(node);
  const css = document.createElement("style");
  css.textContent = `
    #mc-import-studio[hidden]{display:none!important}
    #mc-import-studio{z-index:11000}
    .mc-import-panel{width:min(740px,calc(100vw - 24px));max-width:740px;max-height:min(92vh,920px);overflow-y:auto;text-align:left;padding:24px}
    .mc-import-head{display:flex;justify-content:space-between;align-items:start;gap:16px}
    .mc-import-head h2{margin:0 0 5px;font-size:1.5rem;color:var(--text-primary,#f7f7ff)}
    .mc-import-head p{margin:0 0 12px;color:var(--text-muted,#9ca3af);font-size:.91rem}
    .mc-import-close{background:transparent;border:1px solid #7776;border-radius:10px;color:inherit;cursor:pointer;font-size:1.4rem;padding:2px 11px}
    .mc-import-progress{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:5px;margin:10px 0 18px}
    .mc-import-progress span{height:5px;background:#aaa3;border-radius:8px}
    .mc-import-progress span.active{background:#a78bfa}
    .mc-import-card{background:rgba(120,120,150,.08);border:1px solid rgba(150,150,180,.21);padding:14px;border-radius:13px;margin:12px 0}
    .mc-import-card p{margin:6px 0;color:var(--text-muted,#b6b5c4);font-size:.91rem;line-height:1.55}
    .mc-import-form{display:grid;gap:13px}
    .mc-import-form label{display:grid;gap:5px;font-weight:600;font-size:.91rem}
    .mc-import-form textarea{box-sizing:border-box;width:100%;min-width:0;padding:12px;border-radius:9px;border:1px solid #aaa5;color:var(--text-primary,#fff);background:var(--bg-secondary,#20202e);font:inherit;resize:vertical}
    .mc-import-form input,.mc-import-form select{box-sizing:border-box;width:100%;min-width:0;padding:12px;border-radius:9px;border:1px solid #aaa5;color:var(--text-primary,#fff);background:var(--bg-secondary,#20202e);font:inherit}
    .mc-import-form input:focus,.mc-import-form select:focus{outline:2px solid #a78bfa;outline-offset:1px}
    .mc-import-form input[type=checkbox]{width:auto}
    .mc-import-form label.mc-inline{display:flex;align-items:center;gap:10px;font-weight:400}
    .mc-import-2col{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
    .mc-import-image{width:106px;height:152px;object-fit:cover;background:#333;border-radius:10px;border:1px solid #6665;flex-shrink:0}
    .mc-import-art-layout{display:flex;gap:15px;align-items:flex-start}
    .mc-import-actions{display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-top:22px;border-top:1px solid #aaa3;padding-top:15px}
    .mc-import-actions button,.mc-import-action{padding:11px 16px;border-radius:10px;cursor:pointer;font-weight:600}
    .mc-key-actions{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
    .mc-key-link{color:var(--accent-light,#b8a2ff);font-size:.88rem;text-decoration:underline;text-underline-offset:3px;font-weight:600}
    .mc-key-link:hover,.mc-key-link:focus-visible{color:#d9ceff}
    .mc-key-link:focus-visible{outline:2px solid currentColor;outline-offset:3px;border-radius:3px}
    .mc-import-actions .primary,.mc-import-action.primary{background:#8052ce;color:white;border:1px solid #9a72d7}
    .mc-import-actions .secondary,.mc-import-action.secondary{background:transparent;color:inherit;border:1px solid #aaa5}
    .mc-import-note{font-size:.85rem;color:var(--text-muted,#aeb0bd);line-height:1.5}
    .mc-import-error{color:#ffaaaa!important}
    @media(max-width:560px){.mc-import-panel{padding:15px}.mc-import-2col{grid-template-columns:1fr}.mc-import-art-layout{flex-direction:column}}
  `;
  document.head.appendChild(css);
  const current = () => byId("mc-import-inner");
  function getSelected() {
    try {
      const items = window.MaCollectionExport?.assembleFilteredDatabase?.() || [];
      return Array.isArray(items) ? items : [];
    } catch (_) { return []; }
  }
  function folders() {
    return selected.flatMap(c => (c.folders || []).map(f => ({
      categoryId:String(c.id || ""), categoryTitle:String(c.title || ""),
      folderId:String(f.id || ""), title:String(f.title || ""), folder:f,
      key: String(c.id || "") + "::" + String(f.id || "")
    })));
  }
  function validUrl(value) {
    if (!value) return "";
    let url;
    try { url = new URL(value); } catch (_) { throw Error("Utilisez une URL complète https:// pour vos affiches."); }
    if (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost","127.0.0.1"].includes(url.hostname)))
      throw Error("Seuls les liens HTTPS (ou locaux pour les tests) sont acceptés.");
    return url.href;
  }
  function decorateCollections(data) {
    if (!Array.isArray(data)) return data;
    return data.map(c => ({
      ...c,
      folders: (c.folders || []).map(f => {
        const custom = state.artwork[String(c.id || "") + "::" + String(f.id || "")];
        if (!custom) return f;
        const result = { ...f };
        for (const field of ["coverImageUrl", "titleLogoUrl", "heroBackdropUrl"]) {
          if (custom[field]) result[field] = custom[field];
        }
        if (custom.tileShape) result.tileShape = custom.tileShape;
        return result;
      }),
    }));
  }
  const settings = () => ({
    tmdbKey:state.tmdbKey.trim(), mdblistKey:state.mdblistKey.trim(),
    tmdbLanguage:state.tmdbLanguage==="en"?"en":"fr",
    importMode:state.importMode==="account"?"account":"local",
    importAction:state.importAction==="merge"?"merge":"replace",
    traktToken:state.traktToken.trim(), posterProvider:state.posterProvider,
    rpdbTheme:state.rpdbTheme, rpdbKey:state.rpdbKey.trim(), topPosterKey:state.topPosterKey.trim(),
    bttrQuality:state.bttrQuality, bttrGenre:state.bttrGenre, bttrRating:state.bttrRating,
    bttrAge:state.bttrAge, bttrSource:state.bttrSource, bttrLanguage:state.bttrLanguage,
    allDebridKey:state.allDebridKey.trim(), realDebridKey:state.realDebridKey.trim(),
    preferredDebridProvider:state.preferredDebridProvider,
    addonManifests:state.addonManifests.split(/\r?\n/).map(s=>s.trim()).filter(Boolean),
  });
  // Partage le même motif et la même gestion d'aperçu que la publication Cloud.
  function bttrPreviewPattern() {
    return window.MaCollectionCloudPush.bttrPattern({
      genre:state.bttrGenre, rating:state.bttrRating, quality:state.bttrQuality,
      age:state.bttrAge, source:state.bttrSource, language:state.bttrLanguage
    });
  }
  function updateBttrPreview() {
    const active = state.posterProvider === "bttr";
    for (const id of ["mc-poster-bttr","mc-bttr-card"]) {
      const panel = byId(id);
      if (panel) panel.hidden = !active;
    }
    if (!active) return;
    window.MaCollectionCloudPush?.showBttrPreview(byId("mc-bttr-preview"),
      byId("mc-bttr-status"), bttrPreviewPattern());
  }
  // Pages officielles de création des clés, ouvertes sans transmettre de secret.
  const apiKeyPages = Object.freeze({
    tmdb: "https://www.themoviedb.org/settings/api",
    mdblist: "https://mdblist.com/preferences/",
    ad: "https://alldebrid.com/apikeys/",
    rd: "https://real-debrid.com/apitoken"
  });
  function field(id,label,key,placeholder,type="password") {
    const testable = Object.prototype.hasOwnProperty.call(apiKeyPages,id);
    const controls = testable
      ? `<div class="mc-key-actions"><button type="button" class="mc-import-action secondary" data-keytest="${id}">Tester la clé</button>
           <a class="mc-key-link" href="${apiKeyPages[id]}" target="_blank" rel="noopener noreferrer" aria-label="Obtenir une clé API ${esc(label)} (nouvel onglet)">Obtenir ma clé ↗</a>
           <span class="mc-import-note" id="mc-keytest-${id}" role="status" aria-live="polite"></span></div>`
      : "";
    return `<label for="mc-${id}">${label}<input id="mc-${id}" data-key="${key}" type="${type}" autocomplete="off" spellcheck="false" placeholder="${esc(placeholder)}" value="${esc(state[key])}"></label>` + controls;
  }
  function stepHtml(step) {
    const rows = folders();
    if (step === 0) return `
      <div id="mc-import-art"></div>
      <div class="mc-import-card"><strong>${selected.length} catégories • ${rows.length} dossiers sélectionnés</strong>
      <p>Les sélections et filtres déjà faits dans Ma-Collection sont conservés. Vous pouvez encore modifier les catalogues avant l'import.</p></div>
      ${state.destination === "kovelyx" ? `<div class="mc-import-card"><strong>Choisir le mode de connexion</strong>
         <p>Vous pouvez utiliser Kovelyx avec ou sans compte. La connexion à un compte se fait dans Kovelyx PC, avec un serveur de comptes que vous avez configuré. Si aucun serveur n'est disponible, choisissez Sans connexion.</p>
         <div class="mc-import-form"><label>Mode d'importation<select data-key="importMode">
           <option value="local" ${state.importMode==="local"?"selected":""}>Sans connexion — importer dans le profil local actif</option>
           <option value="account" ${state.importMode==="account"?"selected":""}>Avec mon compte — charger mes profils synchronisés</option>
         </select></label></div></div>` : "" }
      <button type="button" class="mc-import-action secondary" id="mc-edit-collections">✏️ Modifier les catégories et les sous-catégories</button>
      <p class="mc-import-note">Cette action ouvre la personnalisation guidée existante, puis vous ramène à cette préparation d'import.</p>`;
    if (step === 1) return `
      <p class="mc-import-note">${state.destination==="nuvio"?"Ces clés ne sont pas intégrées au JSON Nuvio. Saisissez-les directement dans les paramètres de Nuvio après l’import ; seules les affiches personnalisées des catalogues sont exportées.":"Ces clés sont facultatives et restent dans cet onglet. Pour Kovelyx, TMDB et MDBList peuvent être transférés via le nouveau pont local après votre confirmation. Trakt nécessite une autorisation propre à chaque service."}</p>
      <div class="mc-import-form">
        <label>Langue des résumés TMDB<select data-key="tmdbLanguage">
          <option value="fr" ${state.tmdbLanguage==="fr"?"selected":""}>Français (par défaut)</option>
          <option value="en" ${state.tmdbLanguage==="en"?"selected":""}>Anglais</option>
        </select></label>
        ${field("tmdb","Clé API TMDB","tmdbKey","Clé personnelle TMDB")}
        ${field("mdblist","Clé API MDBList","mdblistKey","Clé personnelle MDBList")}
      </div>
      <p class="mc-import-note">Les jetons Trakt sont liés à l'instance AIO Metadata qui les a délivrés. La connexion Trakt dans l'application se fait séparément via OAuth.</p>`;
    if (step === 2) return `<p class="mc-import-note">Choisissez les affiches d'origine (par défaut) ou personnalisez les affiches avec Bttr Posters. Vos affiches, logos et GIF de dossiers restent inchangés.</p>
      <div class="mc-import-form">
        <label>Affiches des œuvres<select id="mc-poster-provider" data-key="posterProvider">
          ${[["none","Par défaut (affiches d'origine)"],["bttr","Bttr Posters"]].map(([v,n])=>`<option value="${v}" ${state.posterProvider===v?"selected":""}>${n}</option>`).join("")}
        </select></label>
        <div id="mc-poster-bttr" ${state.posterProvider==="bttr"?"":"hidden"}>
          <label class="mc-inline"><input type="checkbox" data-check="bttrQuality" ${state.bttrQuality?"checked":""}> Qualité 4K / Dolby Vision</label>
          <label class="mc-inline"><input type="checkbox" data-check="bttrGenre" ${state.bttrGenre?"checked":""}> Genre</label>
          <label class="mc-inline"><input type="checkbox" data-check="bttrRating" ${state.bttrRating?"checked":""}> Note</label>
          <label class="mc-inline"><input type="checkbox" data-check="bttrAge" ${state.bttrAge?"checked":""}> Classification d'âge</label>
          <div class="mc-import-2col">
          <label>Source des notes<select data-key="bttrSource">${["Average","TM","IM","RT","TR"].map(v=>`<option value="${v}" ${state.bttrSource===v?"selected":""}>${v}</option>`).join("")}</select></label>
          <label>Langue<select data-key="bttrLanguage">${[["fr","Français"],["en","Anglais"],["es","Espagnol"],["de","Allemand"]].map(([v,n])=>`<option value="${v}" ${state.bttrLanguage===v?"selected":""}>${n}</option>`).join("")}</select></label>
          </div>
        </div>
      </div>
      <div class="mc-import-card" id="mc-bttr-card" ${state.posterProvider==="bttr"?"":"hidden"}>
        <strong>Aperçu Better Posters</strong>
        <div class="mc-import-art-layout" style="margin-top:12px">
          <img id="mc-bttr-preview" class="mc-import-image" alt="Aperçu Better Posters" referrerpolicy="no-referrer">
          <div><p id="mc-bttr-status" class="mc-import-note" role="status" aria-live="polite">Aperçu des affiches notées.</p>
            <button type="button" class="mc-import-action secondary" id="mc-bttr-retry">Essayer un autre film</button></div>
        </div></div>`;
    if (step === 3) return `<p class="mc-import-note">AllDebrid en priorité et Real-Debrid en secours, selon les possibilités de vos extensions. Les clés ne sont jamais intégrées au JSON public des catalogues.</p>
      <div class="mc-import-form">
        ${field("ad","Clé API AllDebrid (prioritaire)","allDebridKey","Clé AllDebrid")}
        ${field("rd","Clé API Real-Debrid (secondaire)","realDebridKey","Clé Real-Debrid")}
        <label>Priorité<select id="mc-debrid-priority" data-key="preferredDebridProvider">
          <option value="alldebrid" ${state.preferredDebridProvider==="alldebrid"?"selected":""}>AllDebrid d'abord</option>
          <option value="realdebrid" ${state.preferredDebridProvider==="realdebrid"?"selected":""}>Real-Debrid d'abord</option>
        </select></label>
      </div><p class="mc-import-note">Kovelyx PC peut enregistrer Real-Debrid via son intégration native ; AllDebrid s'utilise via une extension compatible (Torrentio, etc.) et doit être configuré dans cette extension. Les extensions restent configurables directement dans Kovelyx.</p>`;
    if (step === 4) return `<div class="mc-import-card"><strong>Extensions configurées</strong>
        <p>Collez uniquement les URL HTTPS complètes de vos extensions déjà configurées : Torrentio, Comet, MediaFusion ou autres. Une URL générique ne contient pas nécessairement vos réglages.</p></div>
        <div class="mc-import-form"><label>Manifests personnels (un par ligne)
        <textarea id="mc-addon-manifests" data-key="addonManifests" rows="5" spellcheck="false" autocomplete="off" placeholder="https://votre-instance.exemple/config/manifest.json">${esc(state.addonManifests)}</textarea></label></div>
        <p class="mc-import-note">Kovelyx proposera d’installer les extensions dans le profil actif, après confirmation. Un manifest inaccessible doit être corrigé manuellement. Leur configuration peut être finalisée dans Kovelyx.</p>`;
    if (step === 6) return `
      <div class="mc-import-card"><strong>Prêt pour Kovelyx Cloud</strong>
        <p>${selected.length} catégories et ${rows.length} dossiers sélectionnés.</p>
        <p>Affiches des œuvres : ${esc(state.posterProvider === "bttr" ? "Bttr Posters personnalisé" : "Conserver les réglages existants")}.</p>
        <div class="mc-import-form"><label>Langue des métadonnées TMDB<select data-key="tmdbLanguage">
          <option value="fr" ${state.tmdbLanguage==="fr"?"selected":""}>Français</option>
          <option value="en" ${state.tmdbLanguage==="en"?"selected":""}>Anglais</option>
        </select></label></div>
        <p>Choisissez ensuite le compte, le profil et la fusion ou le remplacement dans la fenêtre de publication Cloud.</p>
      </div>
      <p class="mc-import-note">Important : Cloudflare synchronise les définitions et les sources, pas les films ou séries eux-mêmes. Chaque appareil devra disposer des accès TMDB, Trakt et extensions nécessaires. Aucune clé saisie précédemment dans l'assistant n'est envoyée au Cloud.</p>`;
    if (step === 5 && state.destination === "nuvio") return `
      <div class="mc-import-card"><strong>Destination Nuvio — export JSON manuel</strong>
        <p>${selected.length} catégories • ${rows.length} dossiers.</p>
        <p>Après cette étape, vous pourrez copier ou télécharger le fichier JSON et l'importer dans la section Collections de Nuvio.</p>
      </div>
      <p class="mc-import-note">Aucune connexion à un compte Nuvio n'est faite par Ma-Collection. Aucun mot de passe, jeton ou clé API saisi dans cet assistant n'est intégré au fichier. Les paramètres de métadonnées, de débridage et les extensions restent à configurer directement dans Nuvio.</p>
      <p class="mc-import-note">Ce parcours n'efface ni ne remplace vos anciennes collections : Nuvio applique ses propres règles d'importation et vous demande de confirmer dans l'application ou sur son site.</p>`;
    if (step === 5) {
      return `<div class="mc-import-card"><strong>Destination Kovelyx PC</strong>
        <p>${selected.length} catégories • ${rows.length} dossiers.</p>
        <p>Les réglages seront transmis uniquement à votre application locale ; aucun mot de passe de compte n'est demandé par le site.</p></div>
        <div class="mc-import-form">
          <p>Profil choisi : ${state.importMode==="account"?"compte Kovelyx":"profil local actif"}.</p>
          <label>Que faire des collections existantes ?
            <select id="mc-import-action" data-key="importAction">
              <option value="replace" ${state.importAction==="replace"?"selected":""}>Remplacer toute l'ancienne collection (sauvegarde avant)</option>
              <option value="merge" ${state.importAction==="merge"?"selected":""}>Conserver l'existant et ajouter les nouvelles catégories/dossiers</option>
            </select>
          </label>
          <p class="mc-import-note">Le remplacement n'est exécuté qu'après confirmation explicite dans Kovelyx. Une sauvegarde JSON du profil ciblé sera créée.</p>
        </div>`;
    }
    return `<div class="mc-import-card"><strong>Vérification avant import</strong>
      <p>Destination : <strong>${"Kovelyx PC"}</strong></p>
      <p>Catalogues : ${selected.length} catégories / ${rows.length} dossiers</p>
      <p>TMDB : ${state.tmdbKey?"clé saisie":"non renseignée"} • MDBList : ${state.mdblistKey?"clé saisie":"non renseignée"}</p>
      <p>Affiches des œuvres : ${esc(state.posterProvider==="bttr"?"Bttr Posters":"Par défaut")}</p>
      <p>AllDebrid : ${state.allDebridKey?"clé saisie":"non renseignée"} • Real-Debrid : ${state.realDebridKey?"clé saisie":"non renseignée"}</p>
      <p>Extensions : ${state.addonManifests.split(/\r?\n/).filter(x=>x.trim()).length}</p></div>
      <p class="mc-import-note">${true?
        "L'étape suivante transmet les catalogues à Kovelyx PC, puis exige votre confirmation dans l'application. Les clés compatibles ne s'installent qu'avec la nouvelle version de Kovelyx ; le téléchargement JSON n'inclut aucune clé.":
        "Import local dans Kovelyx."}</p>`;
  }
  function bind() {
    const refreshArt=()=>{
      window.ExpressArt?.follow(state.tmdbLanguage);
      if(byId("mc-import-art")) window.ExpressArt?.mount(byId("mc-import-art"),selected);
    };
    if(byId("mc-import-art")) refreshArt();
    const keyControls = current().querySelectorAll("[data-key]");
    keyControls.forEach(input => {
      const update = () => { state[input.dataset.key] = input.value;
        if(input.dataset.key==="tmdbLanguage"){
          state.bttrLanguage=input.value;
          const language=current().querySelector('[data-key="bttrLanguage"]');
          if(language)language.value=input.value;
          refreshArt();
          updateBttrPreview();
        }
         if (["posterProvider","bttrSource","bttrLanguage"].includes(input.dataset.key)) updateBttrPreview(); };
      input.addEventListener("change", update);
      if (input.tagName === "INPUT" || input.tagName === "TEXTAREA") input.addEventListener("input", update);
    });
    current().querySelectorAll("[data-check]").forEach(input => input.addEventListener("change", () => { state[input.dataset.check] = input.checked; updateBttrPreview(); }));
    const testerNames = {
      tmdb:"testTmdbKeyLive", mdblist:"testMdblistKeyLive",
      ad:"testAllDebridKeyLive", rd:"testRealDebridKeyLive"
    };
    current().querySelectorAll("[data-keytest]").forEach(button => button.addEventListener("click", async () => {
      const id = button.dataset.keytest, value = byId("mc-"+id)?.value.trim();
      const label = byId("mc-keytest-"+id);
      const fn = window.MaCollectionServices?.[testerNames[id]]; // Validation directe auprès des fournisseurs API
      if (!label) return;
      if (!value) { label.textContent = "Renseignez une clé."; return; }
      if (typeof fn !== "function") { label.textContent = "Vérification indisponible."; return; }
      button.disabled=true;
      label.textContent="Vérification…";
      try {
        const result = await fn(value);
        label.textContent=result.ok ? "✓ Clé acceptée par le service." :
          result.unreachable ? "Serveur injoignable : résultat indéterminé." : "Clé refusée par le service.";
      } catch (_) { label.textContent="Service injoignable : résultat indéterminé."; }
      finally { button.disabled=false; }
    }));
    if (byId("mc-bttr-preview")) {
      window.MaCollectionCloudPush?.bindBttrPreview(byId("mc-bttr-preview"), byId("mc-bttr-status"),
        byId("mc-bttr-retry"), bttrPreviewPattern);
      updateBttrPreview();
    }
    byId("mc-edit-collections")?.addEventListener("click", () => {
      close();
      if (typeof window.startCustomize !== "function") return;
      window.__maCollectionAfterCustomize = () => open(state.destination, state.onFinish, false);
      window.startCustomize();
    });

  }
  function draw(focusStep=false) {
    selected = getSelected();
    const panel = current();
    const steps = stepsByDestination[state.destination];
    const step = steps[state.step];
    panel.innerHTML = `<div class="mc-import-head"><div><h2 id="mc-import-title" tabindex="-1">${state.destination==="nuvio"?"Nuvio":state.destination==="cloud"?"Kovelyx Cloud":"Kovelyx PC"} — Personnaliser</h2>
      <p>Étape ${state.step+1} sur ${steps.length} · ${stepTitles[step]}</p></div><button type="button" class="mc-import-close" id="mc-import-close" aria-label="Fermer">×</button></div>
      <div class="mc-import-progress" aria-label="Progression">${steps.map((_,i)=>`<span class="${i<=state.step?"active":""}"></span>`).join("")}</div>
      ${stepHtml(step)}
      <p id="mc-import-error" class="mc-import-error" role="alert"></p>
      <div class="mc-import-actions">
        <button class="secondary" id="mc-import-back" type="button">${state.step?"← Retour":"Annuler"}</button>
        <button class="primary" id="mc-import-next" type="button">${state.step===steps.length-1?(state.destination==="cloud"?"Configurer le profil Cloud →":"Continuer vers "+(state.destination==="nuvio"?"Nuvio":"Kovelyx")+" →"):"Continuer →"}</button>
      </div>`;
    byId("mc-import-close").onclick=close;
    byId("mc-import-back").onclick=() => { if (state.step) { state.step--; draw(true); } else close(); };
    byId("mc-import-next").onclick=() => {
      if (step===4) {
        const urls = state.addonManifests.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
        if (urls.length > 15 || urls.some(value => {
          try { const url=new URL(value); return url.protocol!=="https:" || !!url.username || !!url.password ||
            !url.pathname.endsWith("/manifest.json") || value.length>2048; }
          catch (_) { return true; }
        })) {
          byId("mc-import-error").textContent="15 extensions maximum : utilisez des URL HTTPS personnelles se terminant par /manifest.json.";
          return;
        }
      }
      if (state.step<steps.length-1) { state.step++; draw(true); return; }
      if (!folders().length) { byId("mc-import-error").textContent="Sélectionnez au moins un dossier."; return; }
      const done = state.onFinish, payload = settings();
      close();
      if (typeof done==="function") done(payload);
    };
    bind();
    if (focusStep) {
      panel.parentElement.scrollTop = 0;
      byId("mc-import-title").focus({preventScroll:true});
    }
  }
  function open(destination, onFinish, reset=true) {
    state.destination = destination==="nuvio" ? "nuvio" : destination==="cloud" ? "cloud" : "kovelyx";
    state.onFinish = onFinish;
    if (reset) {
      state.step = 0;
      const locale=window.customizeState?.locale;
      if (locale==='en'||locale==='fr') state.tmdbLanguage=state.bttrLanguage=locale;
    }
    node.hidden = false;
    draw();
    byId("mc-import-close")?.focus();
  }
  function close() { node.hidden = true; }
  node.addEventListener("click", e => { if (e.target===node) close(); });
  document.addEventListener("keydown", e => { if (e.key==="Escape" && !node.hidden) { e.stopPropagation(); close(); } },true);
  window.MaCollectionImportStudio = Object.freeze({ open, close, decorateCollections, getSettings:settings });
})();
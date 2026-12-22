/* Ma-Collection -> Kovelyx Cloudflare D1. Aucune API Nuvio/Supabase. */
(() => {
  "use strict";
  const MAX_BYTES = 4_000_000;
  const MAX_PARTS = 700;
  const CHUNK_CHARS = 6000;
  const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
  const sensitiveKey = /^(tmdb[_-]?key|trakt[_-]?client[_-]?id|api[_-]?key|access[_-]?token|refresh[_-]?token|password|client[_-]?secret|private[_-]?key)$/i;
  const $ = id => document.getElementById(id);
  const view = document.createElement("div");
  view.id = "mc-kovelyx-cloud";
  view.hidden = true;
  view.className = "quick-push-overlay";
  view.setAttribute("role", "dialog");
  view.setAttribute("aria-modal", "true");
  view.setAttribute("aria-labelledby", "mc-kovelyx-cloud-title");
  view.innerHTML = [
    '<div class="quick-push-panel mc-cloud-panel">',
    '<header class="mc-cloud-head"><img src="assets/kovelyx-logo.svg" alt="" width="44" height="44"><div><h2 id="mc-kovelyx-cloud-title">Kovelyx Cloud</h2><p id="mc-cloud-subtitle">Synchroniser mes catalogues</p></div></header>',
    '<div class="mc-cloud-body">',
    '<section class="mc-cloud-card"><h3>1. Compte et profils</h3>',
    '<p id="mc-kovelyx-cloud-account" class="mc-cloud-account"></p>',
    '<div class="quick-push-actions"><button type="button" class="quick-push-btn-secondary" id="mc-kovelyx-cloud-login">Compte Kovelyx</button>',
    '<button type="button" class="quick-push-btn-secondary" id="mc-kovelyx-cloud-reload">Charger les profils</button></div>',
    '<label for="mc-kovelyx-cloud-profile">Profil principal de destination</label>',
    '<select id="mc-kovelyx-cloud-profile" style="width:100%;padding:12px;margin:7px 0 14px;background:#191628;color:white;border-radius:9px;border:1px solid #8b5cf6"></select>',
    '<div class="quick-push-actions"><button type="button" class="quick-push-btn-secondary" id="mc-kovelyx-cloud-backup">Sauvegarder ce profil (.json)</button>',
    '<button type="button" class="quick-push-btn-secondary" id="mc-kovelyx-cloud-compare">Comparer avant publication</button></div>',
    '<p id="mc-kovelyx-cloud-comparison" role="status" aria-live="polite"></p></section>',
    '<section class="mc-cloud-card" id="mc-extra-card" hidden><fieldset id="mc-extra-profiles" style="border:0;padding:0;min-width:0;margin:0"></fieldset>',
    '<p class="mc-cloud-muted">Chaque profil reçoit la sélection et les réglages choisis. Comparer et sauvegarder concernent uniquement le profil principal. Les historiques et les clés déjà partagées restent séparés.</p></section>',
    '<section class="mc-cloud-card" id="mc-cloud-options"><h3>2. Collections et langue</h3>',
    '<label for="mc-kovelyx-cloud-mode">Comment publier ?</label>',
    '<select id="mc-kovelyx-cloud-mode" style="width:100%;padding:12px;margin:7px 0 14px;background:#191628;color:white;border-radius:9px;border:1px solid #8b5cf6">',
    '<option value="merge">Fusionner : conserver les catégories/dossiers existants</option>',
    '<option value="replace">Appliquer exactement ma configuration (remplacement confirmé)</option>',
    '</select>',
    '<label for="mc-kovelyx-cloud-language">Langue des métadonnées et des catégories</label>',
    '<select id="mc-kovelyx-cloud-language"><option value="fr">Français</option><option value="en">Anglais</option><option value="keep">Conserver le réglage du profil</option></select>',
    '<details id="mc-tmdb-panel" class="mc-cloud-muted"><summary>Accès TMDB sur mes appareils</summary>',
    '<p>Une clé API v3 valide est nécessaire pour synchroniser les sources TMDB. La clé du profil est prioritaire. À défaut, vous pouvez partager celle du Studio ou en saisir une ici. Kovelyx la chiffre dans sa base pour ce profil uniquement.</p>',
    '<button type="button" class="quick-push-btn-secondary" id="mc-tmdb-check">Vérifier l’accès TMDB</button>',
    '<label for="mc-tmdb-key">Nouvelle clé API TMDB v3</label>',
    '<input type="password" id="mc-tmdb-key" autocomplete="off" spellcheck="false" autocapitalize="none" style="width:100%;box-sizing:border-box;padding:10px;margin:6px 0;background:#191628;color:white;border:1px solid #8b5cf6;border-radius:9px">',
    '<button type="button" class="quick-push-btn-secondary" id="mc-tmdb-share">Valider et partager sur ce profil</button>',
    '<button type="button" class="quick-push-btn-secondary" id="mc-tmdb-lock">Verrouiller TMDB sur les profils sélectionnés</button>',
    '<p>La clé saisie ou celle du Studio sera vérifiée puis protégée contre les remplacements automatiques. Pour la changer, saisissez la nouvelle clé et verrouillez-la à nouveau. Les historiques restent séparés.</p>',
    '<p role="status" aria-live="polite" id="mc-tmdb-result"></p></details>',
    '<fieldset id="mc-cloud-art" style="border:0;margin:6px 0"></fieldset>',
    '<p class="mc-cloud-muted">Les titres, l’ordre et la visibilité des collections choisies suivent les profils sélectionnés sur PC, téléphone, tablette et TV. Seuls les profils sélectionnés changent.</p></section>',
    '<section class="mc-cloud-card" id="mc-cloud-posters"><h3>3. Affiches des films et séries</h3>',
    '<label for="mc-kovelyx-cloud-poster-provider">Affiches des œuvres sur ce profil</label>',
    '<select id="mc-kovelyx-cloud-poster-provider" style="width:100%;padding:12px;margin:7px 0 14px;background:#191628;color:white;border-radius:9px;border:1px solid #8b5cf6">',
    '<option value="keep">Conserver les affiches et réglages existants</option>',
    '<option value="bttr">Activer Bttr Posters pour ce profil</option>',
    '</select>',
    '<div id="mc-kovelyx-cloud-bttr" hidden class="mc-cloud-bttr">',
    '<p class="mc-cloud-muted">Choisissez les notes et les visuels des œuvres. Les affiches et animations des dossiers sont conservées.</p>',
    '<div class="mc-cloud-bttr-grid">',
    '<div><label for="mc-kovelyx-cloud-bttr-source">Source des notes</label>',
    '<select id="mc-kovelyx-cloud-bttr-source" style="width:100%;padding:10px;margin:7px 0 10px;background:#191628;color:white;border:1px solid #8b5cf6;border-radius:8px">',
    '<option value="Average">Moyenne</option><option value="TM">TMDB</option><option value="IM">IMDb</option><option value="RT">Rotten Tomatoes</option><option value="TR">Trakt</option></select></div>',
    '<div><label for="mc-kovelyx-cloud-bttr-lang">Langue des affiches de films et séries</label>',
    '<select id="mc-kovelyx-cloud-bttr-lang" style="width:100%;padding:10px;margin:7px 0 10px;background:#191628;color:white;border:1px solid #8b5cf6;border-radius:8px">',
    '<option value="fr">Français</option><option value="en">Anglais</option><option value="es">Espagnol</option><option value="de">Allemand</option></select></div></div>',
    '<div class="mc-cloud-toggles">',
    '<label><input type="checkbox" id="mc-kovelyx-cloud-bttr-genre" checked> Genres</label>',
    '<label><input type="checkbox" id="mc-kovelyx-cloud-bttr-rating" checked> Notes</label>',
    '<label><input type="checkbox" id="mc-kovelyx-cloud-bttr-quality"> Qualité</label>',
    '<label><input type="checkbox" id="mc-kovelyx-cloud-bttr-age"> Classification d’âge</label>',
    '</div>',
    '<div class="mc-cloud-preview">',
    '<img id="mc-kovelyx-cloud-bttr-preview" alt="Aperçu Better Posters" referrerpolicy="no-referrer" style="height:150px;width:100px;object-fit:cover;border-radius:10px;background:var(--bg-secondary,#24232f)">',
    '<div style="flex:1;min-width:150px"><p id="mc-kovelyx-cloud-bttr-preview-status" role="status" aria-live="polite" style="font-size:.85rem">Aperçu avant publication</p><button type="button" class="quick-push-btn-secondary" id="mc-kovelyx-cloud-bttr-retry">Essayer un autre film</button></div></div>',
    '</div>',
    '</section><section class="mc-cloud-card mc-cloud-summary"><h3>4. Récapitulatif</h3>',
    '<p id="mc-kovelyx-cloud-sources"></p>',
    '<details><summary>Informations sur la synchronisation</summary><p>TMDB, Trakt et les extensions chargent les œuvres sur chaque appareil. Les exports de collections ne contiennent aucune clé privée. Les GIF des dossiers sont conservés lorsqu’ils sont activés.</p></details></section></div>',
    '<footer class="mc-cloud-footer"><progress id="mc-kovelyx-cloud-progress" max="100" value="0" hidden aria-label="Progression du transfert"></progress>',
    '<p id="mc-kovelyx-cloud-status" role="status" aria-live="polite"></p>',
    '<div id="mc-kovelyx-cloud-launch" hidden>',
    (/Android/i.test(window.navigator?.userAgent || "") ? '<a class="quick-push-btn-primary" href="kovelyx://">Ouvrir Kovelyx sur cet appareil</a>' : ''),
    '<p>Ouvrez Kovelyx et sélectionnez le profil synchronisé sur vos appareils.</p></div>',
    '<div class="quick-push-actions"><button type="button" id="mc-kovelyx-cloud-cancel" class="quick-push-btn-secondary">Fermer</button>',
    '<button type="button" id="mc-kovelyx-cloud-send" class="quick-push-btn-primary">Synchroniser ce profil sur mes appareils</button></div></footer>',
    '</div>'
  ].join("");
  document.body.appendChild(view);
  const style = document.createElement("style");
  style.textContent = `
    #mc-kovelyx-cloud[hidden],#mc-kovelyx-cloud [hidden]{display:none!important}
    #mc-kovelyx-cloud{z-index:var(--z-above-title,21000);padding:12px;box-sizing:border-box}
    #mc-kovelyx-cloud .mc-cloud-panel{width:min(720px,100%);max-width:720px;max-height:calc(100dvh - 24px);display:flex;flex-direction:column;padding:0;overflow:hidden;text-align:left;border:1px solid #a78bfa38;border-radius:20px;box-sizing:border-box}
    #mc-kovelyx-cloud[data-purpose="tmdb"] :is(#mc-cloud-posters,.mc-cloud-summary,#mc-kovelyx-cloud-send,#mc-tmdb-share,#mc-kovelyx-cloud-launch),
    #mc-kovelyx-cloud[data-purpose="tmdb"] #mc-cloud-options > :not(#mc-tmdb-panel),
    #mc-kovelyx-cloud[data-purpose="tmdb"] #mc-kovelyx-cloud-profile ~ div,
    #mc-kovelyx-cloud[data-purpose="tmdb"] #mc-extra-card > p{display:none!important}
    #mc-kovelyx-cloud[data-purpose="tmdb"] #mc-tmdb-lock{display:block;width:100%;margin-top:10px;background:#7045d8;color:white;font-weight:600}
    #mc-kovelyx-cloud[data-purpose="tmdb"] #mc-tmdb-panel summary{color:var(--text-primary,#fff);font-weight:600;font-size:1rem}
    #mc-tmdb-panel label{display:block;margin:10px 0 2px;font-weight:600}
    #mc-tmdb-result{white-space:pre-line;color:var(--text-primary,#fff)}
    #mc-kovelyx-cloud[data-purpose="tmdb"][data-profiles="empty"] :is(#mc-cloud-options,#mc-kovelyx-cloud-profile,label[for="mc-kovelyx-cloud-profile"],#mc-kovelyx-cloud-reload),
    #mc-kovelyx-cloud[data-purpose="tmdb"] #mc-tmdb-panel > p:not(#mc-tmdb-result){display:none}
    #mc-kovelyx-cloud[data-purpose="tmdb"] #mc-tmdb-check{margin-top:8px}
    #mc-kovelyx-cloud[data-purpose="tmdb"] #mc-tmdb-panel{color:var(--text-primary,#fff)}
    #mc-kovelyx-cloud[data-purpose="tmdb"][data-profiles="empty"] #mc-kovelyx-cloud-login{width:100%;background:#7045d8;color:white}
    .mc-cloud-head{display:flex;align-items:center;gap:13px;padding:18px 22px;background:#a78bfa0b;border-bottom:1px solid #a78bfa24;flex:none}
    .mc-cloud-head h2{margin:0;font-size:1.3rem;line-height:1.25}
    .mc-cloud-head p{margin:4px 0 0;color:#a8a5b9;font-size:.86rem}
    .mc-cloud-body{min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:14px 20px;display:grid;gap:12px}
    .mc-cloud-card{padding:14px 16px;border:1px solid #a78bfa26;background:#a78bfa07;border-radius:13px;min-width:0}
    .mc-cloud-card h3{margin:0 0 12px;font-size:.96rem;letter-spacing:.01em}
    .mc-cloud-card p{font-size:.83rem;line-height:1.5;margin:6px 0;overflow-wrap:anywhere}
    .mc-cloud-account{color:#bca9fb}
    .mc-cloud-card>label,.mc-cloud-bttr-grid label{display:block;font-size:.85rem;font-weight:600;margin:8px 0 2px}
    #mc-kovelyx-cloud select{box-sizing:border-box;width:100%;min-height:42px;min-width:0;margin:6px 0 9px!important;padding:9px 11px!important;border:1px solid #a78bfa55!important;background:var(--bg-secondary,#211e2c)!important;border-radius:10px!important;color:var(--text-primary,#fff)!important;font:inherit;font-size:.86rem}
    #mc-kovelyx-cloud select:focus-visible{outline:2px solid #a78bfa;outline-offset:2px}
    #mc-kovelyx-cloud .quick-push-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin:8px 0}
    #mc-kovelyx-cloud button,#mc-kovelyx-cloud a.quick-push-btn-primary{font-size:.82rem;padding:10px 13px;border-radius:10px;min-height:40px}
    .mc-cloud-bttr-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    .mc-cloud-toggles{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 12px}
    .mc-cloud-toggles label{display:flex;align-items:center;gap:6px;padding:7px 9px;border:1px solid #a78bfa33;border-radius:8px;font-size:.82rem}
    .mc-cloud-toggles input{accent-color:#9667ed}
    .mc-cloud-preview{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:10px;background:#0002;border-radius:12px}
    #mc-kovelyx-cloud-bttr-preview{width:78px!important;height:117px!important}
    .mc-cloud-muted,.mc-cloud-summary details{color:var(--text-muted,#b0adbf);font-size:.82rem}
    .mc-cloud-summary summary{cursor:pointer;margin-top:8px}
    #mc-extra-card[hidden]{display:none}
    #mc-extra-profiles label{display:flex;align-items:center;gap:12px;cursor:pointer;padding:10px;border-radius:10px;background:#8882;margin-top:6px;overflow-wrap:anywhere}
    #mc-extra-profiles label:has(:checked){background:#8955fb33;box-shadow:inset 0 0 0 1px #a986ff}
    #mc-extra-profiles input{width:20px;height:20px;flex-shrink:0;accent-color:#925ffa}
    #mc-kovelyx-cloud-status{white-space:pre-line;overflow-wrap:anywhere}
    #mc-kovelyx-cloud-launch:not([hidden]){display:grid;gap:8px;margin:10px 0}
    #mc-kovelyx-cloud-launch a{display:inline-flex;align-items:center;justify-content:center;justify-self:start;box-sizing:border-box;line-height:1.35}
    #mc-kovelyx-cloud-launch p{margin:0;font-size:.84rem;line-height:1.45}
    .mc-cloud-footer{flex:none;max-height:40dvh;overflow:auto;box-sizing:border-box;padding:12px 20px;background:var(--bg-primary,#181622);border-top:1px solid #a78bfa28}
    #mc-kovelyx-cloud-status{font-size:.83rem;line-height:1.5;margin:0 0 5px;max-height:130px;overflow:auto}
    #mc-kovelyx-cloud-status[data-error="true"]{color:#fca5a5}
    #mc-kovelyx-cloud-progress{height:7px;width:100%;margin-bottom:8px;accent-color:#a78bfa}
    #mc-kovelyx-cloud .mc-cloud-footer .quick-push-actions{margin-bottom:0}
    @media(max-width:520px){.mc-cloud-head{padding:14px}.mc-cloud-body{padding:10px;gap:9px}.mc-cloud-card{padding:12px}.mc-cloud-footer{padding:10px 12px}.mc-cloud-bttr-grid{grid-template-columns:1fr}#mc-kovelyx-cloud .mc-cloud-footer .quick-push-actions button{flex:1}}
  `;
  document.head.appendChild(style);
  let busy = false;
  let profiles = [];
  let profilesScope = "";
  const account = () => window.MaCollectionAccount;
  const uuid = value => uuidPattern.test(String(value || ""));
  function status(message, error = false) {
    if (batch) {
      batch.detail = message;
      batch.error = error;
      message = batch.label + " · " + message;
    }
    const el = $("mc-kovelyx-cloud-status");
    if (el) { el.textContent = message; el.dataset.error = String(error); }
    const bar = $("mc-kovelyx-cloud-progress");
    if (bar) {
      const transfer = /:\s*(\d+)\/(\d+) blocs\./.exec(message);
      if (transfer) {bar.hidden=false;bar.max=Number(transfer[2]);bar.value=Number(transfer[1]);}
      else if (error || !busy) bar.hidden=true;
    }
  }
  function setBusy(value) {
    busy = value;
    if ($("mc-extra-profiles")) $("mc-extra-profiles").disabled = value;
    if ($("mc-cloud-art")) $("mc-cloud-art").disabled=value;
    if (!value && $("mc-kovelyx-cloud-progress")) $("mc-kovelyx-cloud-progress").hidden=true;
    for (const id of ["mc-kovelyx-cloud-backup", "mc-kovelyx-cloud-compare", "mc-tmdb-check", "mc-tmdb-key", "mc-tmdb-share", "mc-tmdb-lock"])
      if ($(id)) $(id).disabled = value;
    for (const id of ["mc-kovelyx-cloud-reload", "mc-kovelyx-cloud-send", "mc-kovelyx-cloud-profile", "mc-kovelyx-cloud-mode", "mc-kovelyx-cloud-poster-provider", "mc-kovelyx-cloud-bttr-source", "mc-kovelyx-cloud-bttr-lang", "mc-kovelyx-cloud-bttr-genre", "mc-kovelyx-cloud-bttr-rating", "mc-kovelyx-cloud-bttr-quality", "mc-kovelyx-cloud-bttr-age", "mc-kovelyx-cloud-language", "mc-kovelyx-cloud-login", "mc-kovelyx-cloud-cancel"])
      if ($(id)) $(id).disabled = value;
  }
  function close() {
    if (busy) return;
    clearTmdb();
    view.hidden = true;
    if (window.location?.hash === "#/tmdb") window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }
  function sessionScope() {
    const s = account()?.status?.();
    return s?.cloudSignedIn && (s.cloudUserId || s.cloudEmail) ?
      JSON.stringify([s.cloudUserId || s.cloudEmail, s.cloudSessionEpoch, window.MaCollectionBackendConfig.current().url]) : "";
  }

  // Identique au motif validé par DesktopCollectionImportBridge.posterPattern.
  // Seul le motif PUBLIC est synchronisé ; aucune clé API dans profile_settings.
  function bttrPattern(options = {}) {
    const genre = options.genre !== false;
    const rating = options.rating !== false;
    let modifiers = "";
    if (!genre && !rating) modifiers = "n";
    else {
      if (!genre) modifiers += "r";
      if (!rating) modifiers += "g";
    }
    if (options.quality) modifiers += "q";
    if (options.age) modifiers += "a";
    const format = modifiers ? "poster-" + modifiers : "poster";
    const lang = ["fr", "en", "es", "de"].includes(options.language) ? options.language : "fr";
    const source = ["TM", "IM", "RT", "TR"].includes(options.source) ? options.source : "";
    const query = [];
    if (lang !== "en") query.push("lang=" + lang);
    if (source) query.push("rs=" + source);
    return "https://btttr.cc/" + format + "/imdb/poster-default/{imdb_id}.jpg" +
      (query.length ? "?" + query.join("&") : "");
  }
  function selectedPoster() {
    const $id = name => $("mc-kovelyx-cloud-bttr-" + name);
    return {
      genre:$id("genre")?.checked !== false, rating:$id("rating")?.checked !== false,
      quality:$id("quality")?.checked === true, age:$id("age")?.checked === true,
      source:$id("source")?.value || "Average", language:$id("lang")?.value || "fr"
    };
  }
  function configurePoster(config = {}) {
    if (busy) return false;
    // Les clés TMDB, MDBList, debrid et les sessions ne sont JAMAIS copiées ici.
    const language = $("mc-kovelyx-cloud-language");
    if (language && ["fr","en","keep"].includes(config?.tmdbLanguage)) language.value = config.tmdbLanguage;
    const provider = $("mc-kovelyx-cloud-poster-provider");
    if (provider) provider.value = config?.posterProvider === "bttr" ? "bttr" : "keep";
    const checkboxes = [
      ["genre", "bttrGenre"], ["rating", "bttrRating"],
      ["quality", "bttrQuality"], ["age", "bttrAge"]
    ];
    for (const [id, name] of checkboxes) {
      const input = $("mc-kovelyx-cloud-bttr-" + id);
      if (input && typeof config?.[name] === "boolean") input.checked = config[name];
    }
    const source = $("mc-kovelyx-cloud-bttr-source");
    if (source && ["Average", "TM", "IM", "RT", "TR"].includes(config?.bttrSource))
      source.value = config.bttrSource;
    const lang = $("mc-kovelyx-cloud-bttr-lang");
    if (lang && ["fr", "en", "es", "de"].includes(config?.bttrLanguage))
      lang.value = config.bttrLanguage;
    updatePosterPreview();
    return true;
  }
  // Un seul aperçu par combinaison : ni proxy Cloudflare, ni requêtes répétées
  // quand on retrouve la même image après connexion. Le second film est demandé
  // uniquement par l'utilisateur, ce qui distingue un titre indisponible d'une panne.
  const PREVIEW_FILMS = Object.freeze(["tt0137523","tt1375666"]);
  const PREVIEW_NAMES = Object.freeze(["Fight Club","Inception"]);
  function showBttrPreview(image, caption, pattern, retry = false) {
    if (!image || !caption) return;
    const previous = image.dataset.bttrSample === "1" ? 1 : 0;
    const sample = retry ? 1 - previous : previous;
    image.dataset.bttrSample = String(sample);
    const url = pattern.replace("{imdb_id}", PREVIEW_FILMS[sample]);
    image.alt = "Aperçu Better Posters — " + PREVIEW_NAMES[sample];
    if (image.src === url) {
      if (image.complete) caption.textContent = image.naturalWidth > 0
        ? "Aperçu Better Posters reçu."
        : "Aperçu indisponible. Essayez un autre film ; les réglages sont conservés.";
      return;
    }
    caption.textContent = "Chargement de l’aperçu : " + PREVIEW_NAMES[sample] + "…";
    image.src = url;
  }
  function bindBttrPreview(image, caption, retryButton, getPattern) {
    if (!image || !caption) return;
    image.addEventListener("load", () => { caption.textContent = "Aperçu Better Posters reçu."; });
    image.addEventListener("error", () => {
      caption.textContent = "Aperçu indisponible. Essayez un autre film ; les réglages sont conservés.";
    });
    retryButton?.addEventListener("click", () => showBttrPreview(image, caption, getPattern(), true));
  }
  function updatePosterPreview() {
    const chosen = $("mc-kovelyx-cloud-poster-provider")?.value === "bttr";
    const panel = $("mc-kovelyx-cloud-bttr");
    if (panel) panel.hidden = !chosen;
    if (!chosen) return;
    const image = $("mc-kovelyx-cloud-bttr-preview");
    const caption = $("mc-kovelyx-cloud-bttr-preview-status");
    showBttrPreview(image, caption, bttrPattern(selectedPoster()));
  }

  function sourceSummary(data) {
    const count = {folders:0, tmdb:0, trakt:0, addons:0, missing:0, addonIds:[]};
    const addonIds = new Set();
    for (const category of data) for (const folder of category.folders || []) {
      count.folders++;
      const sources = Array.isArray(folder.sources) && folder.sources.length ? folder.sources : folder.catalogSources || [];
      if (!sources.length) count.missing++;
      for (const source of sources) {
        const provider = String(source.provider || (source.tmdbSourceType ? "tmdb" : "addon")).toLowerCase();
        if (provider === "tmdb") count.tmdb++;
        else if (provider === "trakt") count.trakt++;
        else { count.addons++; if (source.addonId) addonIds.add(String(source.addonId)); }
      }
    }
    count.addonIds = [...addonIds].sort();
    return count;
  }
  async function applyPosterPreference(profileId, request) {
    if ($("mc-kovelyx-cloud-poster-provider")?.value !== "bttr") return false;
    const payload = {pattern:bttrPattern(selectedPoster()),screens:[],allScreens:true};
    const rows = await pagedSync(profileId, undefined, undefined, request);
    const existing = rows.find(row => row.category === "profile_settings" &&
      row.itemKey === "visual_custom_poster_v1" && !row.deleted);
    if (existing?.payload?.pattern === payload.pattern && existing?.payload?.allScreens === true) return false;
    await request("/v1/sync", {method:"POST", body:{
      profileId, category:"profile_settings", itemKey:"visual_custom_poster_v1",
      revision:existing?.revision || 0, deleted:false, payload
    }});
    const confirmed = (await pagedSync(profileId, undefined, undefined, request)).find(row => row.category === "profile_settings" &&
      row.itemKey === "visual_custom_poster_v1" && !row.deleted);
    if (confirmed?.payload?.pattern !== payload.pattern || confirmed?.payload?.allScreens !== true)
      throw new Error("Le réglage Better Posters n’a pas été confirmé après relecture.");
    return true;
  }
  async function applyLanguagePreference(profileId, supported, request) {
    const language = $("mc-kovelyx-cloud-language")?.value;
    if (!["fr","en"].includes(language)) return "";
    if (!supported) return "Le Worker actuel ne prend pas encore en charge la langue Cloud ; conservez ou choisissez la langue dans Kovelyx.";
    const key="metadata_language_v1";
    const find=rows=>rows.find(row=>row.category==="profile_settings"&&row.itemKey===key);
    const existing=find(await pagedSync(profileId, undefined, undefined, request));
    if (!existing?.deleted && existing?.payload?.language===language) return "Langue des métadonnées déjà synchronisée.";
    await request("/v1/sync",{method:"POST",body:{
      profileId,category:"profile_settings",itemKey:key,revision:existing?.revision||0,deleted:false,payload:{language}
    }});
    const confirmed=find(await pagedSync(profileId, undefined, undefined, request));
    if (confirmed?.deleted || confirmed?.payload?.language!==language) throw Error("Langue des métadonnées non confirmée.");
    return "Langue des métadonnées synchronisée.";
  }
  async function finishPosterPreference(profileId, successMessage, languageSupported=false, layoutSupported=false, collections=[], selectedIds=[], expectedHash="", transport) {
    const {request, check} = transport;
    check();
    let details=[], failures=[];
    try {
      details.push(await synchronizeLayout(profileId, collections, selectedIds, expectedHash, layoutSupported, request));
    } catch (error) {
      failures.push("Ordre et visibilité non synchronisés ("+(error.message||"erreur inconnue")+"). Les collections publiées restent conservées.");
    }
    check();
    try {
      const changed = await applyPosterPreference(profileId, request);
      if ($("mc-kovelyx-cloud-poster-provider")?.value === "bttr") details.push(changed
        ? "Better Posters est aussi synchronisé." : "Better Posters est déjà configuré.");
    } catch (error) {
      failures.push("Le réglage Better Posters n’a PAS été synchronisé ("+(error.message||"erreur inconnue")+").");
    }
    check();
    try {
      const language=await applyLanguagePreference(profileId, languageSupported, request);
      if (language) (languageSupported?details:failures).push(language);
    } catch(error) {
      failures.push("Langue des métadonnées non synchronisée ("+(error.message||"erreur inconnue")+").");
    }
    check();
    $("mc-kovelyx-cloud-launch").hidden = false;
    status([successMessage,...details,...failures].join(" "), failures.length>0);
  }

  function validateContent(value, depth = 0) {
    if (depth > 64) throw new Error("Structure de catalogue trop profonde.");
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) return value.forEach(item => validateContent(item, depth + 1));
    for (const [key, item] of Object.entries(value)) {
      if (sensitiveKey.test(key)) throw new Error("Un champ secret ne doit pas être publié dans un catalogue.");
      validateContent(item, depth + 1);
    }
  }

  // Keep the relative positions of unselected entries; reorder the selected entries
  // according to the incoming configuration, including newly selected entries.
  function reorderSelected(rows, incoming) {
    const selected = new Set(incoming.map(row => row.id));
    const byId = new Map(rows.map(row => [row.id, row]));
    const ordered = incoming.map(row => byId.get(row.id));
    let next = 0;
    return rows.map(row => selected.has(row.id) ? ordered[next++] : row);
  }

  function mergeCollections(existing, incoming) {
    if (!Array.isArray(existing) || !Array.isArray(incoming)) throw new Error("Format des collections invalide.");
    // Reject duplicate identities before merging rather than publishing an ambiguous order.
    compareCollections(existing, existing);
    compareCollections(incoming, incoming);
    const output = existing.map(row => structuredClone(row));
    const index = new Map(output.map((row, position) => [row.id, position]));
    for (const category of incoming) {
      if (!category || typeof category.id !== "string" || !Array.isArray(category.folders))
        throw new Error("Catégorie importée invalide.");
      const pos = index.get(category.id);
      if (pos === undefined) { index.set(category.id, output.length); output.push(category); continue; }
      const previous = output[pos];
      const folders = (previous.folders || []).map(row => structuredClone(row));
      const folderIndex = new Map(folders.map((row, i) => [row.id, i]));
      for (const folder of category.folders) {
        const fi = folderIndex.get(folder.id);
        if (fi === undefined) { folderIndex.set(folder.id, folders.length); folders.push(folder); }
        else folders[fi] = { ...folders[fi], ...folder };
      }
      output[pos] = { ...previous, ...category, folders:reorderSelected(folders, category.folders) };
    }
    return reorderSelected(output, incoming);
  }

  function canonical(value) {
    if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
    if (value && typeof value === "object")
      return "{" + Object.keys(value).sort().map(key => JSON.stringify(key) + ":" + canonical(value[key])).join(",") + "}";
    return JSON.stringify(value);
  }

  function compareCollections(previous, next) {
    function rows(categories) {
      if (!Array.isArray(categories)) throw new Error("Format des collections invalide.");
      const map = new Map();
      for (const category of categories) {
        if (!category || typeof category.id !== "string" || map.has(category.id) || !Array.isArray(category.folders))
          throw new Error("Catégories invalides ou identifiants en double.");
        const ids = new Set();
        for (const folder of category.folders) {
          if (!folder || typeof folder.id !== "string" || ids.has(folder.id))
            throw new Error("Dossiers invalides ou identifiants en double.");
          ids.add(folder.id);
        }
        map.set(category.id, category);
      }
      return map;
    }
    const before = rows(previous), after = rows(next);
    const result = {addedCategories:0, removedCategories:0, changedCategories:0, addedFolders:0, removedFolders:0, changedFolders:0, reorderedCategories:0, reorderedFolders:0};
    for (const [id, row] of before) {
      if (!after.has(id)) { result.removedCategories++; result.removedFolders += row.folders.length; }
    }
    for (const [id, row] of after) {
      const old = before.get(id);
      if (!old) { result.addedCategories++; result.addedFolders += row.folders.length; continue; }
      const {folders:oldFolders,...oldSettings} = old, {folders:newFolders,...newSettings} = row;
      if (canonical(oldSettings) !== canonical(newSettings)) result.changedCategories++;
      const a = new Map(oldFolders.map(f => [f.id,f])), b = new Map(newFolders.map(f => [f.id,f]));
      for (const key of a.keys()) if (!b.has(key)) result.removedFolders++;
      for (const [key, folder] of b) {
        if (!a.has(key)) result.addedFolders++;
        else if (canonical(a.get(key)) !== canonical(folder)) result.changedFolders++;
      }
      if (canonical([...a.keys()].filter(key => b.has(key))) !== canonical([...b.keys()].filter(key => a.has(key)))) result.reorderedFolders++;
    }
    if (canonical([...before.keys()].filter(id => after.has(id))) !== canonical([...after.keys()].filter(id => before.has(id)))) result.reorderedCategories = 1;
    return result;
  }

  function chosenProfile() {
    const id = $("mc-kovelyx-cloud-profile").value;
    if (!uuid(id) || !profiles.some(p => p.id === id)) throw new Error("Choisissez un profil Kovelyx valide.");
    return id;
  }
  function profileTransport(selectedId) {
    const client = account();
    const scope = sessionScope();
    function check() {
      if (selectedId && (scope !== profilesScope || selectedId !== $("mc-kovelyx-cloud-profile").value))
        throw Error("Profil ou session modifié. Rechargez les profils avant de continuer.");
      if (!scope || client !== account() || scope !== sessionScope())
        throw Error("Session ou serveur modifié. Rechargez les profils avant de continuer.");
    }
    async function request(path, options) {
      check();
      const result = await cloud(path, options);
      check();
      return result;
    }
    return {request, check};
  }

  async function readProfile(profileId) {
    return readBoundProfile(profileId, profileTransport());
  }

  async function readBoundProfile(profileId, transport) {
    if (!uuid(profileId)) throw new Error("Profil invalide.");
    const head = await existingHead(profileId, "collections", transport.request);
    const collections = head ? await readCurrent(profileId, head, "collections", transport.request) : [];
    transport.check();
    validateContent(collections);
    compareCollections(collections, collections);
    return {profileId, head, collections};
  }
  async function writeProfile(profileId, collections, expectedHead) {
    if (!uuid(profileId) || !Array.isArray(collections)) throw new Error("Profil ou collection invalide.");
    validateContent(collections);
    const transport = profileTransport();
    const current = await existingHead(profileId, "collections", transport.request);
    if ((current?.revision || 0) !== (expectedHead?.revision || 0) ||
        (current?.sha256 || "") !== (expectedHead?.sha256 || ""))
      throw new Error("Ce profil a changé sur un autre appareil. Rechargez-le avant de publier ; le brouillon est conservé.");
    const text=JSON.stringify(collections), bytes=new TextEncoder().encode(text);
    if (!bytes.length || bytes.length>MAX_BYTES) throw new Error("Profil supérieur à 4 Mo : utilisez le fichier JSON local.");
    const hash=await sha256(bytes);
    if (hash!==current?.sha256) {
      const parts=split(text);
      for(let i=0;i<parts.length;i++) await transport.request("/v1/catalogue-chunk", {method:"POST",body:{
        profileId,category:"catalogues",itemKey:"snapshot:collections:"+hash+":"+String(i).padStart(6,"0"),
        revision:0,deleted:false,payload:{index:i,text:parts[i]}
      }});
      await transport.request("/v1/catalogue-manifest",{method:"POST",body:{profileId,kind:"collections",sha256:hash,
        parts:parts.length,utf8Bytes:bytes.length,revision:current?.revision||0}});
    }
    const verified=await readBoundProfile(profileId, transport);
    if (verified.head?.sha256!==hash || JSON.stringify(verified.collections)!==text)
      throw new Error("Publication acceptée, mais relecture non confirmée. Vérifiez la synchronisation avant de réessayer.");
    // Le Studio de profil utilise le même contrat que l’assistant de publication.
    // Ne jamais annoncer une synchronisation complète en cas de publication partielle.
    let layoutStatus;
    try {
      transport.check();
      const server=window.MaCollectionBackendConfig.current().url;
      const response=await fetch(server+"/ready",{mode:"cors",cache:"no-store",credentials:"omit"});
      const ready=await response.json();
      layoutStatus=await synchronizeLayout(profileId,verified.collections,verified.collections.map(c=>c.id),hash,response.ok&&ready.collectionLayoutSchema===1,transport.request);
    } catch(error) {
      layoutStatus="Ordre et visibilité non synchronisés : "+(error.message||"erreur inconnue")+".";
    }
    transport.check();
    return {...verified,layoutStatus};
  }
  async function compareProfile() {
    if (busy) return;
    setBusy(true);
    clearComparison();
    try {
      const {collections:previous} = await readProfile(chosenProfile());
      const incoming = JSON.parse(await window.MaCollectionKovelyx.buildExport());
      if (!Array.isArray(incoming) || !incoming.length) throw new Error("Sélectionnez des catalogues avant la comparaison.");
      validateContent(incoming);
      compareCollections(incoming, incoming);
      const mode = $("mc-kovelyx-cloud-mode").value;
      const result = compareCollections(previous, mode === "merge" ? mergeCollections(previous, incoming) : incoming);
      $("mc-kovelyx-cloud-comparison").textContent =
        (mode === "merge" ? "Fusion" : "Remplacement") + " : " + result.addedCategories + " catégories ajoutées, " + result.changedCategories + " modifiées, " + result.removedCategories +
        " retirées ; " + result.addedFolders + " dossiers ajoutés, " + result.changedFolders + " modifiés, " + result.removedFolders +
        " retirés ; ordre modifié dans " + result.reorderedFolders + " sections" + (result.reorderedCategories ? " et entre les catégories" : "") + ".";
      status("Comparaison terminée. Aucun changement envoyé au serveur. Les réglages d’affiches Bttr se choisissent séparément. Recomparez si vous modifiez la sélection.");
      return result;
    } catch (error) { status(error.message || "Comparaison impossible.", true); }
    finally { setBusy(false); }
  }
  async function backupProfile() {
    if (busy) return;
    setBusy(true);
    try {
      const {collections:collection} = await readProfile(chosenProfile());
      if (!collection.length) throw new Error("Ce profil ne contient aucune collection à sauvegarder.");
      const blob = new Blob([JSON.stringify(collection, null, 2)], {type:"application/json;charset=utf-8"});
      const url = URL.createObjectURL(blob);
      try {
        const link = document.createElement("a");
        link.href = url; link.download = "Kovelyx-collections-" + new Date().toISOString().slice(0,10) + ".json";
        document.body.appendChild(link); link.click(); link.remove();
      } finally { URL.revokeObjectURL(url); }
      status("Collections téléchargées après vérification intégrale. Ce fichier conserve les sources et les affiches du profil ; il ne contient pas les réglages du lecteur ni l’historique.");
    } catch (error) { status(error.message || "Sauvegarde impossible.", true); }
    finally { setBusy(false); }
  }
  function clearComparison() {
    $("mc-kovelyx-cloud-launch").hidden = true;
    const el = $("mc-kovelyx-cloud-comparison");
    if (el) el.textContent = "";
  }

  async function sha256(bytes) {
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    return Array.from(digest, byte => byte.toString(16).padStart(2, "0")).join("");
  }

  function split(text) {
    const parts = [];
    for (let start = 0; start < text.length;) {
      let end = Math.min(start + CHUNK_CHARS, text.length);
      if (end < text.length && /[\uD800-\uDBFF]/.test(text[end - 1]) && /[\uDC00-\uDFFF]/.test(text[end])) end--;
      parts.push(text.slice(start, end));
      start = end;
    }
    if (!parts.length || parts.length > MAX_PARTS) throw new Error("Trop de blocs pour Kovelyx Cloud.");
    return parts;
  }

  async function cloud(path, options) {
    if (batch && !batch.current()) throw Error("Compte ou serveur modifié. Rechargez les profils.");
    const client = account();
    if (!client?.cloudFetch) throw new Error("Compte Kovelyx Cloudflare indisponible. Rechargez la page.");
    const response = await client.cloudFetch(path, options);
    // Défense supplémentaire si un client Cloud alternatif retourne une
    // réponse HTTP d'erreur sans lever d'exception. Ne jamais considérer
    // un 401, 409, 429 ou 503 comme une confirmation de publication.
    if (!response || !response.ok) {
      const code = Number.isInteger(response?.status) ? response.status : 0;
      throw new Error("Kovelyx Cloudflare a refusé la demande (HTTP " + code +
        ")." + (code === 409 ? " Conflit de révision : aucun remplacement." : ""));
    }
    return response.json();
  }
  async function pagedSync(profileId, kind, hash, request = cloud, maxRows = 100000) {
    const rows = [];
    for (let offset = 0; offset <= 100000; offset += 25) {
      let path = "/v1/sync?profileId=" + encodeURIComponent(profileId) + "&offset=" + offset + "&limit=25";
      if (kind) path += "&snapshotKind=" + kind + "&snapshotHash=" + hash;
      else path += "&mode=collection-settings";
      const page = await request(path);
      if (!Array.isArray(page?.items) || page.nextOffset === undefined ||
          (page.offset !== undefined && page.offset !== offset) ||
          (page.partial !== undefined && page.partial !== (page.nextOffset !== null)))
        throw new Error("Réponse de synchronisation invalide.");
      if (page.items.length > 25 || rows.length + page.items.length > maxRows)
        throw new Error("Pagination du catalogue incompatible avec le nombre de blocs annoncé.");
      if (kind && page.items.some(row => typeof row?.payload?.text !== "string" ||
          !row.payload.text.length || row.payload.text.length > CHUNK_CHARS))
        throw new Error("Taille de bloc de catalogue invalide.");
      rows.push(...page.items);
      if (page.nextOffset === null) return rows;
      if (page.nextOffset !== offset + 25 || page.items.length !== 25)
        throw new Error("Pagination Cloudflare invalide.");
    }
    throw new Error("Trop de données à synchroniser.");
  }

  async function existingHead(profileId, kind = "collections", request = cloud) {
    if (!["collections","layout"].includes(kind)) throw new Error("Type de catalogue invalide.");
    const rows = await pagedSync(profileId, undefined, undefined, request);
    const row = rows.find(x => x.category === "preferences" && x.itemKey === "catalogue_" + kind && !x.deleted);
    if (!row) return null;
    const head = row.payload || {};
    if (head.schema !== 1 || !/^[a-f0-9]{64}$/.test(head.sha256 || "") ||
        !Number.isSafeInteger(head.parts) || head.parts < 1 || head.parts > MAX_PARTS ||
        !Number.isSafeInteger(head.utf8Bytes) || head.utf8Bytes < 1 || head.utf8Bytes > MAX_BYTES ||
        !Number.isSafeInteger(row.revision) || row.revision < 1)
      throw new Error("Catalogue distant incompatible : aucune donnée modifiée.");
    return { ...head, revision: row.revision };
  }

  async function readCurrent(profileId, head, kind = "collections", request = cloud) {
    const rows = await pagedSync(profileId, kind, head.sha256, request, head.parts);
    const chunks = rows.map(row => row?.payload);
    if (chunks.length !== head.parts || chunks.some(chunk => !Number.isSafeInteger(chunk?.index)))
      throw new Error("Catalogue distant incomplet : publication annulée.");
    chunks.sort((a,b) => a.index - b.index);
    if (chunks.some((chunk,i) => chunk.index !== i))
      throw new Error("Catalogue distant incomplet : publication annulée.");
    const raw = chunks.map(item => item.text).join("");
    const bytes = new TextEncoder().encode(raw);
    if (bytes.length !== head.utf8Bytes || await sha256(bytes) !== head.sha256)
      throw new Error("Empreinte du catalogue distant invalide : publication annulée.");
    const data = JSON.parse(raw);
    validateContent(data);
    if (kind === "collections" ? !Array.isArray(data) : (!data || typeof data !== "object" || Array.isArray(data) || !Array.isArray(data.items)))
      throw new Error("Catalogue distant illisible : publication annulée.");
    return data;
  }

  // Les collections suivent exactement l’ordre du document publié. Les rangées
  // propres aux extensions et les autres réglages du profil ne sont pas modifiés.
  function layoutForCollections(previous, collections, selectedIds) {
    if (!previous || !Array.isArray(previous.items) || !Array.isArray(collections)) throw new Error("Disposition du profil invalide.");
    const chosen = new Set(selectedIds);
    const isCollection = row => row.is_collection === true || (typeof row.key === "string" && row.key.startsWith("collection_"));
    const collectionId = row => row.collection_id || String(row.key || "").replace(/^collection_/, "");
    const old = [...previous.items].sort((a,b) => (a.order ?? 0)-(b.order ?? 0));
    const byId = new Map(old.filter(isCollection).map(row => [collectionId(row), row]));
    const items = collections.map(c => {
      const row = byId.get(c.id) || {};
      return {...row, addon_id:"", type:"", catalog_id:"", is_collection:true,
        collection_id:c.id, key:"collection_"+c.id,
        enabled:chosen.has(c.id) ? true : row.enabled !== false,
        custom_title:chosen.has(c.id) ? "" : (row.custom_title || "")};
    });
    const output = [];
    let next = 0;
    let lastCollectionEnd = 0;
    let hadCollection = false;
    for (const row of old) {
      if (isCollection(row)) {
        hadCollection = true;
        if (next < items.length) output.push(items[next++]);
        lastCollectionEnd = output.length;
      } else output.push({...row});
    }
    output.splice(hadCollection ? lastCollectionEnd : output.length, 0, ...items.slice(next));
    return {...previous, items:output.map((row,order)=>({...row,order}))};
  }

  async function synchronizeLayout(profileId, collections, selectedIds, expectedHash, supported, request = cloud) {
    if (!supported) return "L’ordre et la visibilité de l’accueil ne sont pas encore confirmés : le Worker doit prendre en charge la disposition Cloud.";
    // CAS sur les deux manifestes : si la collection a changé entre-temps,
    // ne pas imposer une ancienne disposition. Aucun historique n'est consulté.
    const head = await existingHead(profileId,"layout",request);
    const previous = head ? await readCurrent(profileId,head,"layout",request) :
      {show_catalog_type:true,hide_unreleased_content:false,items:[]};
    const next = layoutForCollections(previous,collections,selectedIds);
    if ((await existingHead(profileId,"collections",request))?.sha256 !== expectedHash)
      throw new Error("Le profil a changé sur un autre appareil. Rechargez sa configuration.");
    if (!head || canonical(next)!==canonical(previous)) {
      validateContent(next);
      const text=JSON.stringify(next),bytes=new TextEncoder().encode(text),hash=await sha256(bytes),parts=split(text);
      if (bytes.length>MAX_BYTES) throw new Error("Disposition trop volumineuse.");
      for (let i=0;i<parts.length;i++) await request("/v1/catalogue-chunk",{method:"POST",body:{
        profileId,category:"catalogues",itemKey:"snapshot:layout:"+hash+":"+String(i).padStart(6,"0"),
        revision:0,deleted:false,payload:{index:i,text:parts[i]}
      }});
      await request("/v1/catalogue-manifest",{method:"POST",body:{
        profileId,kind:"layout",sha256:hash,parts:parts.length,utf8Bytes:bytes.length,revision:head?.revision||0
      }});
      const saved=await existingHead(profileId,"layout",request);
      if (saved?.sha256!==hash || canonical(await readCurrent(profileId,saved,"layout",request))!==canonical(next))
        throw new Error("Relecture de la disposition non confirmée.");
    }
    if ((await existingHead(profileId,"collections",request))?.sha256!==expectedHash)
      throw new Error("Une autre modification du profil est intervenue pendant la publication.");
    return "Ordre et visibilité des collections enregistrés et relus dans le Cloud.";
  }

  function clearTmdb() {
    const input = $("mc-tmdb-key");
    if (input) input.value = "";
    if ($("mc-tmdb-result")) $("mc-tmdb-result").textContent = "";
  }

  async function checkTmdbKey(key) {
    if (!/^[a-f0-9]{32}$/i.test(key)) throw Error("Utilisez une clé API TMDB v3 de 32 caractères.");
    const response = await fetch("https://api.themoviedb.org/3/movie/550?api_key=" + encodeURIComponent(key), {
      credentials:"omit", cache:"no-store", referrerPolicy:"no-referrer", redirect:"error",
      signal:AbortSignal.timeout(12000)
    });
    if (response.status === 401 || response.status === 403) throw Error("TMDB refuse cette clé. Vérifiez la clé API v3.");
    if (response.status === 429) throw Error("Limite temporaire de TMDB. Réessayez plus tard.");
    if (!response.ok || (await response.json()).id !== 550) throw Error("Réponse TMDB indisponible.");
  }

  function localTmdbKey() {
    const studio = window.MaCollectionImportStudio?.getSettings?.()?.tmdbKey;
    return (studio || window.previewTmdbKey?.() || "").trim();
  }

  async function tmdbAccess(save, syncing = false) {
    if (busy && !syncing) return false;
    const output = $("mc-tmdb-result");
    const input = $("mc-tmdb-key");
    let attempted = false;
    if (!syncing) setBusy(true);
    try {
      const profileId = chosenProfile();
      const server = window.MaCollectionBackendConfig.current().url;
      const session = sessionScope();
      const current = () => session && sessionScope() === session && chosenProfile() === profileId;
      const typed = input.value.trim();
      const offered = batch?.typed || "";
      input.value = "";
      output.textContent = "Vérification de l’accès du profil…";
      const route = "/v1/catalogue-access?profileId=" + profileId;
      const previous = await cloud(route);
      if (previous.schema !== 1 || typeof previous.present !== "boolean" ||
          !Number.isSafeInteger(previous.revision) || previous.revision < 0 ||
          (previous.present && (typeof previous.traktClientId !== "string" ||
          !/^(?:[a-f0-9]{64})?$/i.test(previous.traktClientId)))) throw Error("Accès du profil illisible.");
      if (!current()) throw Error("Profil modifié.");
      // Un profil déjà configuré reste prioritaire sauf remplacement explicite.
      if (syncing) save = !previous.tmdbKey;
      const key = save ? (typed || offered || localTmdbKey()) : previous.tmdbKey;
      if (!key) {
        output.textContent = "Aucun accès TMDB partagé. Saisissez une clé API TMDB v3 pour synchroniser ce profil.";
        return;
      }
      if (save && previous.tmdbLocked && previous.tmdbKey !== key) {
        output.textContent = "Cette clé est verrouillée. Pour la remplacer, utilisez le bouton Verrouiller TMDB.";
        return false;
      }
      if (save && previous.tmdbKey !== key && !window.confirm(
        "Valider la clé TMDB " + (typed || offered ? "saisie" : "de Ma-Collection") +
        " et la partager avec les appareils du profil « " +
        (profiles.find(p => p.id === profileId).displayName || profileId) + " » via " + server +
        " ? Seule la clé TMDB de ce profil sera remplacée.")) {
        output.textContent = "Partage TMDB annulé. Aucun changement.";
        return false;
      }
      try { await checkTmdbKey(key); }
      catch (error) {
        output.textContent = (/^(Utilisez |TMDB refuse |Limite temporaire de TMDB)/.test(error.message) ?
          error.message : "Impossible de joindre TMDB. Réessayez plus tard.") + " Aucun changement.";
        return;
      }
      if (!current()) throw Error("Profil modifié.");
      if (save && previous.tmdbKey !== key) {
        attempted = true;
        const traktClientId = previous.traktClientId || "";
        const written = await cloud("/v1/catalogue-access", {method:"POST", body:{
          profileId, consent:true, revision:previous.revision, tmdbKey:key, traktClientId
        }});
        const confirmed = await cloud(route);
        if (!current() || !confirmed.present || confirmed.revision !== previous.revision + 1 ||
            confirmed.revision !== written.revision || confirmed.tmdbKey !== key ||
            confirmed.traktClientId !== traktClientId) throw Error("Relecture impossible.");
      }
      output.textContent = previous.tmdbLocked ? "Accès TMDB vérifié et verrouillé pour ce profil." :
        "Accès TMDB vérifié pour ce profil. Les appareils le récupèrent à la prochaine synchronisation.";
      return true;
    } catch {
      output.textContent = attempted ? "Partage non confirmé. Vérifiez à nouveau le profil avant de réessayer." :
        "Accès indisponible. Vérifiez la connexion au compte et le profil sélectionné.";
    } finally { if (!syncing) setBusy(false); }
  }
  // Private to the signed-in session. Never add the cloud key to the Studio
  // defaults, which could offer it for sharing on a different profile.
  let previewAccess;
  function previewScope() {
    const id = window.MaCollectionProfileSuite?.activeCloudId?.();
    const session = account()?.status?.();
    if (!uuid(id) || !session?.cloudSignedIn) return "";
    return JSON.stringify([id,session.cloudUserId || session.cloudEmail,session.cloudSessionEpoch,
      window.MaCollectionBackendConfig.current().url]);
  }
  async function previewAccessKey() {
    const scope = previewScope();
    if (!scope) { previewAccess = null; return ""; }
    if (previewAccess?.scope !== scope || previewAccess.until <= Date.now()) {
      const result = cloud("/v1/catalogue-access?profileId="+JSON.parse(scope)[0]).then(row =>
        row.schema===1 && row.present===true && row.tmdbLocked===true &&
        /^[a-f0-9]{32}$/i.test(row.tmdbKey) ? row.tmdbKey : "").catch(()=>"");
      previewAccess = {scope,until:Date.now()+60000,result};
    }
    const selected = previewAccess;
    const value = await selected.result;
    return previewAccess===selected && previewScope()===scope ? value : "";
  }

  // Read only the chosen profiles. Never copy a key into the form or the report.
  async function verifySelectedLocks() {
    if (busy) return;
    const output = $("mc-tmdb-result");
    setBusy(true);
    try {
      const session = sessionScope();
      const primary = chosenProfile();
      const current = () => session && sessionScope() === session && primary === chosenProfile();
      const ids = new Set([primary,...additional.filter(el=>el.checked).map(el=>el.value)]);
      const checked = new Map(), report = [];
      output.textContent = "Vérification des profils sélectionnés…";
      for (const id of ids) {
        const profile = profiles.find(p=>p.id === id);
        if (!profile || !current()) throw Error();
        let label = "Vérification impossible";
        try {
          const row = await cloud("/v1/catalogue-access?profileId="+id);
          if (!current() || row.schema !== 1 || typeof row.present !== "boolean") throw Error();
          if (!row.present || row.tmdbKey === "") label = "Aucune clé TMDB";
          else {
            if (typeof row.tmdbKey !== "string" || !/^[a-f0-9]{32}$/i.test(row.tmdbKey)) throw Error();
            if (!checked.has(row.tmdbKey)) {
              checked.set(row.tmdbKey, await checkTmdbKey(row.tmdbKey).then(()=>true,()=>false));
            }
            const lock = row.tmdbLocked === true ? "Verrouillée" : "Non verrouillée";
            label = lock + (checked.get(row.tmdbKey) ? " · clé valide" : " · validation TMDB impossible");
          }
        } catch { /* Do not display server errors or URLs containing credentials. */ }
        if (!current()) throw Error();
        report.push((profile.displayName || id)+" — "+label);
      }
      output.textContent = report.join("\n");
    } catch { output.textContent = "Session modifiée. Rechargez les profils."; }
    finally { setBusy(false); }
  }

  async function lockTmdb() {
    if (busy) return;
    const input = $("mc-tmdb-key"), output = $("mc-tmdb-result");
    if (view.dataset.purpose === "tmdb") status("");
    setBusy(true);
    try {
      const primary = chosenProfile();
      const ids = [...new Set([primary,...additional.filter(el=>el.checked).map(el=>el.value)])];
      const targets = ids.map(id=>profiles.find(p=>p.id===id));
      const key = input.value.trim() || localTmdbKey();
      input.value = "";
      const server = window.MaCollectionBackendConfig.current().url;
      const owner = account().status().cloudEmail;
      const epoch = account().status().cloudSessionEpoch;
      const current = () => epoch===account().status().cloudSessionEpoch && owner && account().status().cloudSignedIn &&
        owner===account().status().cloudEmail && server===window.MaCollectionBackendConfig.current().url &&
        primary===chosenProfile();
      if (!current() || targets.some(p=>!p)) throw Error();
      if (!key) { output.textContent = "Saisissez une clé TMDB v3 ou configurez celle du Studio."; return; }
      if (!window.confirm("Valider et verrouiller la même clé TMDB sur "+server+
        " ? Les clés TMDB existantes seront remplacées uniquement sur ces profils :\n"+
        targets.map(p=>p.displayName || p.id).join("\n"))) {
        output.textContent = "Verrouillage annulé."; return;
      }
      output.textContent = "Validation auprès de TMDB…";
      try { await checkTmdbKey(key); }
      catch { output.textContent = "Clé non validée par TMDB. Aucun changement."; return; }
      const failed = [];
      for (const profile of targets) {
        try {
          if (!current()) throw Error();
          const profileId = profile.id;
          const path = "/v1/catalogue-access?profileId="+profileId;
          const old = await cloud(path);
          if (!current() || old.schema!==1 || typeof old.present!=="boolean" ||
              !Number.isSafeInteger(old.revision) || old.revision<0 ||
              (old.present && (typeof old.traktClientId!=="string" ||
               !/^(?:[a-f0-9]{64})?$/i.test(old.traktClientId)))) throw Error();
          if (old.present && old.tmdbLocked===true && old.tmdbKey===key) continue;
          const traktClientId = old.present ? old.traktClientId : "";
          const saved = await cloud("/v1/catalogue-access",{method:"POST",body:{
            profileId, consent:true, revision:old.revision, tmdbKey:key, traktClientId, lockTmdb:true
          }});
          if (!current() || saved.revision!==old.revision+1) throw Error();
          const result = await cloud(path);
          if (!current() || result.schema!==1 || result.present!==true || result.tmdbLocked!==true ||
              result.revision!==saved.revision || result.tmdbKey!==key || result.traktClientId!==traktClientId) throw Error();
        } catch { failed.push(profile.displayName || profile.id); }
      }
      if (!current()) throw Error();
      const summary = (targets.length-failed.length)+"/"+targets.length+" profils verrouillés et vérifiés."+
        (failed.length ? " À vérifier : "+failed.join(", ") : " Accès disponible à la prochaine synchronisation.");
      if (view.dataset.purpose === "tmdb") {
        output.textContent = "";
        status(summary, !!failed.length);
      } else output.textContent = summary;
    } catch { output.textContent = "Vérifiez votre compte et rechargez les profils."; }
    finally { previewAccess = null; input.value = ""; setBusy(false); }
  }
  $("mc-tmdb-lock")?.addEventListener("click", lockTmdb);
  $("mc-tmdb-check")?.addEventListener("click", () =>
    view.dataset.purpose === "tmdb" ? verifySelectedLocks() : tmdbAccess(false));
  $("mc-tmdb-share")?.addEventListener("click", () => tmdbAccess(true));
  $("mc-kovelyx-cloud-profile").addEventListener("change", clearTmdb);

  let batch = null;
  let additional = [];
  function renderDestinations() {
    const box = $("mc-extra-profiles");
    if (!box) return;
    box.replaceChildren();
    additional = [];
    const primary = $("mc-kovelyx-cloud-profile").value;
    const card = $("mc-extra-card");
    card.hidden = profiles.length < 2;
    const title = document.createElement("legend");
    title.textContent = view.dataset.purpose === "tmdb" ? "Verrouiller aussi sur" : "Synchroniser aussi avec";
    box.appendChild(title);
    for (const profile of profiles) {
      if (profile.id === primary) continue;
      const label = document.createElement("label");
      const check = document.createElement("input");
      check.type = "checkbox";
      check.value = profile.id;
      check.addEventListener("change", updateCount);
      const caption = document.createElement("span");
      caption.textContent = profile.displayName || "Profil Kovelyx";
      label.appendChild(check);
      label.appendChild(caption);
      box.appendChild(label);
      additional.push(check);
    }
    updateCount();
  }
  function updateCount() {
    const count = 1 + additional.filter(el=>el.checked).length;
    if (view.dataset.purpose === "tmdb" && profiles.length) {
      status("La clé saisie ou celle du Studio sera vérifiée puis chiffrée pour les profils choisis. Vos catalogues et historiques restent séparés.");
      $("mc-tmdb-result").textContent = "";
    }
    $("mc-kovelyx-cloud-send").textContent = count === 1 ?
      "Synchroniser ce profil sur mes appareils" : "Synchroniser les " + count + " profils";
    $("mc-kovelyx-cloud-launch").hidden = true;
  }
  $("mc-kovelyx-cloud-profile").addEventListener("change", renderDestinations);

  async function loadProfiles() {
    if (busy) return;
    setBusy(true);
    try {
      clearTmdb();
      const session = sessionScope();
      if (!session) throw Error("Connectez-vous au compte Kovelyx.");
      const result = await cloud("/v1/profiles");
      if (session !== sessionScope()) throw Error("Session modifiée. Rechargez les profils.");
      profiles = (result.profiles || []).filter(row => uuid(row.id));
      profilesScope = session;
      const list = $("mc-kovelyx-cloud-profile");
      const previous = list.value || window.MaCollectionProfileSuite?.activeCloudId?.();
      list.replaceChildren();
      for (const row of profiles) {
        const option = document.createElement("option");
        option.value = row.id;
        option.textContent = row.displayName || "Profil Kovelyx";
        list.appendChild(option);
      }
      if (profiles.some(row => row.id === previous)) list.value = previous;
      renderDestinations();
      const s = account().status();
      $("mc-kovelyx-cloud-account").textContent = "Compte connecté : " + (s.cloudEmail || "Kovelyx");
      status(profiles.length ? "Choisissez le profil à synchroniser." : "Aucun profil. Créez-le dans Kovelyx, puis actualisez.");
    } catch (error) {
      profiles = [];
      profilesScope = "";
      $("mc-kovelyx-cloud-profile").replaceChildren();
      renderDestinations();
      status(error.message || "Connexion impossible.", true);
    } finally { setBusy(false); }
  }

  function showCategoryArt(){
    const field=$("mc-cloud-art");
    if(!field||!window.ExpressArt)return;
    const rows=window.MaCollectionExport?.assembleFilteredDatabase?.() || [];
    window.ExpressArt.mount(field,rows,clearComparison);
  }
  $("mc-kovelyx-cloud-language")?.addEventListener("change",event=>{
    const value=event.target.value;
    if(value!=="keep"){
      window.ExpressArt?.follow(value);
      $("mc-kovelyx-cloud-bttr-lang").value=value;
      updatePosterPreview();
      showCategoryArt();
    }
    clearComparison();
  });

  async function open({tmdbOnly = false} = {}) {
    if (busy) return;
    $("mc-tmdb-check").textContent = tmdbOnly ? "Vérifier les profils sélectionnés" : "Vérifier l’accès TMDB";
    view.dataset.purpose = tmdbOnly ? "tmdb" : "catalogues";
    view.dataset.profiles = "empty";
    const subtitle = $("mc-cloud-subtitle");
    if (subtitle) subtitle.textContent = tmdbOnly ? "Verrouiller la clé TMDB de mes profils" : "Synchroniser mes catalogues";
    clearTmdb();
    view.hidden = false;
    clearComparison();
    if (!tmdbOnly) {
      window.ExpressArt?.follow($("mc-kovelyx-cloud-language")?.value);
      showCategoryArt();
    }
    const signed = account()?.status()?.cloudSignedIn;
    $("mc-kovelyx-cloud-account").textContent = signed ? "Vérification de la session…" :
      "Connectez-vous au compte Kovelyx Cloudflare utilisé sur vos appareils.";
    status(signed ? "Chargement des profils…" : "Cliquez sur « Compte Kovelyx » pour vous connecter.");
    if (signed) await loadProfiles();
    else {
      profiles = [];
      profilesScope = "";
      $("mc-kovelyx-cloud-profile").replaceChildren();
      renderDestinations();
    }
    if (tmdbOnly) {
      const connected = signed && profiles.length > 0;
      const panel = $("mc-tmdb-panel");
      view.dataset.profiles = connected ? "ready" : "empty";
      panel.hidden = !connected;
      panel.open = !!connected;
      if (connected) updateCount();
      if (!view.hidden) $(connected ? "mc-kovelyx-cloud-profile" : "mc-kovelyx-cloud-login").focus();
      return;
    }
    if ($("mc-tmdb-panel")) $("mc-tmdb-panel").hidden = false;
    updatePosterPreview();
    const info = $("mc-kovelyx-cloud-sources");
    if (info) {
      try {
        const rows = JSON.parse(await window.MaCollectionKovelyx.buildExport());
        const count = sourceSummary(rows);
        const panel = $("mc-tmdb-panel");
        if (panel) panel.open = count.tmdb > 0;
        if (count.tmdb && $("mc-tmdb-result"))
          $("mc-tmdb-result").textContent = "La synchronisation vérifiera d’abord la clé du profil. Si elle manque, utilisez celle de Ma-Collection ou saisissez-la ici.";
        info.textContent = count.folders + " dossiers sélectionnés · " + count.tmdb +
          " sources TMDB · " + count.trakt + " Trakt · " + count.addons + " sources d’extensions" +
          (count.addonIds.length ? " · Extensions requises dans le profil Kovelyx : " +
            count.addonIds.slice(0, 6).join(", ") + (count.addonIds.length > 6 ? "…" : "") : "") +
          (count.missing ? " · Attention : " + count.missing + " dossiers sans source" : "") +
          ". Les extensions installées sur ce profil sont synchronisées par Kovelyx ; les films et séries restent chargés par leurs fournisseurs.";
      } catch (_) { info.textContent = "Le contrôle des sources sera effectué à la publication."; }
    }
    if (!view.hidden) $(signed && profiles.length ? "mc-kovelyx-cloud-profile" : "mc-kovelyx-cloud-login").focus();
  }

  let readyPause;
  // L'API de transfert de catalogues reste utilisable pour les sauvegardes sans accès privé.
  async function publish({syncDevices = false} = {}) {
    if (busy) return;
    if (profiles.length && profilesScope !== sessionScope())
      return status("Session ou serveur modifié. Rechargez les profils avant de continuer.", true);
    const extras = additional.filter(el=>el.checked);
    if (!syncDevices || !extras.length) return publishOne(syncDevices);
    const select = $("mc-kovelyx-cloud-profile");
    const primary = chosenProfile();
    const ids = [...new Set([primary,...extras.map(el=>el.value)])];
    const targets = ids.map(id=>profiles.find(p=>p.id===id));
    if (targets.some(p=>!p)) return status("Rechargez les profils avant l’envoi.",true);
    const names = targets.map(p=>p.displayName || p.id);
    const action = $("mc-kovelyx-cloud-mode").value === "replace"
      ? "Remplacer toutes les collections des profils suivants" : "Fusionner les collections avec celles des profils suivants";
    if (!window.confirm(action + " ?\\n" + names.join("\\n"))) return;
    const session = sessionScope();
    const current = () => session && sessionScope() === session;
    const results = [];
    let complete = 0;
    setBusy(true);
    try {
      batch = {current,typed:$("mc-tmdb-key").value.trim(),label:"Préparation"};
      batch.payload = await window.MaCollectionKovelyx.buildExport();
      for (const [index, profile] of targets.entries()) {
        if (!current()) { results.push("Compte ou serveur modifié. Envoi interrompu."); break; }
        select.value = profile.id;
        batch.label = (index+1) + "/" + ids.length + " · " + names[index];
        batch.error = true;
        await publishOne(true);
        if (!batch.error) complete++;
        results.push(names[index] + " — " + (batch.error ? batch.detail : "Synchronisé et vérifié"));
      }
    } catch (error) {
      results.push(error.message || "Synchronisation interrompue.");
    } finally {
      batch = null;
      select.value = primary;
      clearTmdb();
      setBusy(false);
      $("mc-kovelyx-cloud-launch").hidden = complete === 0;
      status(complete + "/" + ids.length + " profils synchronisés\\n" + results.join("\\n"), complete !== ids.length);
    }
  }

  async function publishOne(syncDevices) {
    const profileId = $("mc-kovelyx-cloud-profile").value;
    if (!uuid(profileId) || !profiles.some(p => p.id === profileId))
      return status("Choisissez un profil Kovelyx valide.", true);
    const mode = $("mc-kovelyx-cloud-mode").value;
    if (!batch && mode === "replace" && !window.confirm("Remplacer toutes les collections de ce profil sur vos appareils ? Les autres profils ne seront pas touchés."))
      return;
    $("mc-kovelyx-cloud-launch").hidden = true;
    setBusy(true);
    try {
      // Bind every request, including the final re-read and optional settings,
      // to the account, server and destination selected before the first await.
      const transport = profileTransport(profileId);
      const {request, check} = transport;
      check();
      // /ready ne contient jamais de données de compte : refus précoce des Workers obsolètes.
      const server = window.MaCollectionBackendConfig.current().url;
      if (readyPause?.server === server && Date.now() < readyPause.until)
        throw new Error("Limite temporaire du Cloud. Réessayez dans " + Math.ceil((readyPause.until-Date.now())/1000) + " s.");
      const readyResponse = await fetch(server + "/ready", { mode:"cors",cache:"no-store",credentials:"omit" });
      if (readyResponse.status === 429) {
        readyPause = {server,until:Date.now()+60000};
        throw new Error("Limite temporaire du Cloud (HTTP 429). Réessayez dans une minute.");
      }
      if (!readyResponse.ok) throw new Error("Cloud indisponible (HTTP " + readyResponse.status + "). Publication annulée.");
      const ready = await readyResponse.json().catch(() => ({}));
      if (ready.status !== "ok" || ready.catalogueSnapshotSchema !== 1)
        throw new Error("Votre Worker Kovelyx Cloudflare est trop ancien pour les catalogues. Mettez-le à jour après sauvegarde D1.");
      check();
      status("Préparation des catalogues sans identifiants privés…");
      const exporter = window.MaCollectionKovelyx;
      if (!exporter?.buildExport) throw new Error("L'export Kovelyx est indisponible.");
      const incoming = JSON.parse(batch ? batch.payload : await exporter.buildExport());
      if (!Array.isArray(incoming) || !incoming.length) throw new Error("Sélectionnez des catalogues avant l'envoi.");
      const inventory = sourceSummary(incoming);
      if (!inventory.folders || inventory.missing)
        throw new Error("Publication annulée : " + inventory.missing +
          " dossier(s) sans source exploitable. Sélectionnez au moins une source par dossier.");
      // Conflits : ne jamais publier avec une révision périmée.
      const old = await existingHead(profileId, "collections", request);
      const merged = mode === "merge" && old ? mergeCollections(await readCurrent(profileId, old, "collections", request), incoming) : incoming;
      validateContent(merged);
      const payload = JSON.stringify(merged);
      const bytes = new TextEncoder().encode(payload);
      if (!bytes.length || bytes.length > MAX_BYTES)
        throw new Error("Sélection supérieure à 4 Mo pour le cloud Kovelyx. Réduisez-la ou utilisez l'import PC.");
      const hash = await sha256(bytes);
      check();
      if (syncDevices && sourceSummary(merged).tmdb) {
        status("Vérification de TMDB pour ce profil…");
        if (profileId !== chosenProfile() || server !== window.MaCollectionBackendConfig.current().url)
          throw new Error("Le profil ou le serveur a changé. Relancez la synchronisation.");
        if (!await tmdbAccess(false, true)) {
          const panel = $("mc-tmdb-panel");
          if (panel) panel.open = true;
          status("Synchronisation suspendue. " + $("mc-tmdb-result").textContent, true);
          panel?.scrollIntoView?.({block:"center"});
          return;
        }
      }
      if (old?.sha256 === hash) {
        // La fusion a déjà relu et vérifié tous les blocs. Confirmer la révision
        // évite de les transférer deux fois si le profil est toujours à jour.
        if (mode !== "merge") await readCurrent(profileId, old, "collections", request);
        const confirmed = await existingHead(profileId, "collections", request);
        if (confirmed?.sha256 !== hash || confirmed.revision !== old.revision)
          throw new Error("La collection du profil a changé. Actualisez avant de réessayer.");
        await finishPosterPreference(profileId, "Catalogues déjà présents et relus intégralement sur ce profil. Aucun remplacement nécessaire.", ready.metadataLanguageSchema === 1, ready.collectionLayoutSchema === 1, merged, incoming.map(c=>c.id), hash, transport);
        return;
      }
      const parts = split(payload);
      for (let i = 0; i < parts.length; i++) {
        await request("/v1/catalogue-chunk", {
          method: "POST",
          body: {
            profileId, category: "catalogues",
            itemKey: "snapshot:collections:" + hash + ":" + String(i).padStart(6,"0"),
            revision: 0, deleted: false, payload: {index:i, text:parts[i]}
          }
        });
        if (i === 0 || i % 20 === 0 || i === parts.length - 1)
          status("Envoi sécurisé vers Cloudflare : " + (i + 1) + "/" + parts.length + " blocs.");
      }
      // Commit atomique après réception de TOUS les blocs, CAS contre un autre appareil.
      await request("/v1/catalogue-manifest", {
        method: "POST",
        body: {
          profileId, kind:"collections", sha256:hash,
          parts:parts.length, utf8Bytes:bytes.length,
          revision: old?.revision || 0
        }
      });
      // Un HTTP 201 de l'écriture ne prouve pas que le profil relira l'archive
      // (D1, pagination, résolution du hash et blocs peuvent échouer séparément).
      // Vérifier la restitution sans republier ou écraser les données existantes.
      try {
        const saved = await existingHead(profileId, "collections", request);
        if (!saved || saved.sha256 !== hash || saved.parts !== parts.length ||
            saved.utf8Bytes !== bytes.length)
          throw new Error("manifeste distant non confirmé");
        const recovered = await readCurrent(profileId, saved, "collections", request);
        if (JSON.stringify(recovered) !== payload)
          throw new Error("contenu différent après relecture");
      } catch (_) {
        status("Envoi accepté par Kovelyx, mais la relecture complète n'est pas encore vérifiée. Vérifiez la synchronisation du profil avant de réessayer.", true);
        return;
      }
      await finishPosterPreference(profileId, "Catalogues publiés et relus intégralement sur ce profil Kovelyx. Les appareils connectés au même compte et profil récupèrent cette configuration à leur prochaine synchronisation.", ready.metadataLanguageSchema === 1, ready.collectionLayoutSchema === 1, merged, incoming.map(c=>c.id), hash, transport);
    } catch (error) {
      status(error.message || "Publication impossible ; les catalogues existants sont conservés.",true);
    } finally { if (!batch) setBusy(false); }
  }

  $("mc-kovelyx-cloud-poster-provider")?.addEventListener("change", updatePosterPreview);
  for (const field of ["source","lang","genre","rating","quality","age"]) {
    $("mc-kovelyx-cloud-bttr-" + field)?.addEventListener("change", updatePosterPreview);
  }
  bindBttrPreview($("mc-kovelyx-cloud-bttr-preview"), $("mc-kovelyx-cloud-bttr-preview-status"),
    $("mc-kovelyx-cloud-bttr-retry"), () => bttrPattern(selectedPoster()));
  $("mc-kovelyx-cloud-login").addEventListener("click", () => {
    if (busy) return;
    const accountUi = window.MaCollectionAccountUi;
    if (!accountUi?.openModal) return status("Le dialogue de connexion est indisponible.", true);
    // Garder les sélections et l'état du formulaire en mémoire ; ne pas relancer
    // l'assistant, même si la connexion est annulée ou le mot de passe refusé.
    clearTmdb();
    view.hidden = true;
    const tmdbOnly = view.dataset.purpose === "tmdb";
    if (accountUi.openModal("cloud", {onClose: () => open({tmdbOnly})}) === false) {
      view.hidden = false;
      status("Le dialogue de connexion est indisponible.", true);
    }
  });
  $("mc-kovelyx-cloud-reload").addEventListener("click", () => {
    if (view.dataset.purpose === "tmdb") return open({tmdbOnly:true});
    clearComparison(); return loadProfiles();
  });
  $("mc-kovelyx-cloud-backup")?.addEventListener("click", backupProfile);
  $("mc-kovelyx-cloud-compare")?.addEventListener("click", compareProfile);
  for (const id of ["mc-kovelyx-cloud-profile", "mc-kovelyx-cloud-mode"])
    $(id)?.addEventListener("change", clearComparison);
  $("mc-kovelyx-cloud-cancel").addEventListener("click", close);
  $("mc-kovelyx-cloud-send").addEventListener("click", () => {
    if (view.dataset.purpose !== "tmdb") return publish({syncDevices:true});
  });
  view.addEventListener("click", event => { if (event.target === view) close(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape" && !view.hidden) close(); });
  window.MaCollectionCloudPush = Object.freeze({ open, publish, previewAccessKey, previewScope, configurePoster, split, mergeCollections, validateContent, bttrPattern, showBttrPreview, bindBttrPreview, sourceSummary, compareCollections, compareProfile, readProfile, writeProfile, backupProfile, layoutForCollections });
})();

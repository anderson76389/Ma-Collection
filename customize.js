(function() {
  const overlay = document.getElementById('customize-overlay');
  if (!overlay) return;
  const body = document.getElementById('customize-body');
  
  const escapeMarkup=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const roleIds={streaming:'collection-ERFS5GWK',networks:'27bda92a-f626-4093-a2ba-0a32dc09437a',anime:'collection-b530d60c',kids:'collection-NKKHPRKV',reality:'collection-KBP5HRRD'};
  const role=(cat,name)=>cat?.id===roleIds[name]||({streaming:['Streaming Services','Plateformes de Streaming'],networks:['Networks','Chaînes'],anime:['Anime','Animés'],kids:['Kids & Family','Kids and Family','Enfants et famille'],reality:['Reality TV','Télé-Réalité']}[name]||[]).includes(cat?.title);
  let currentStep = 1;
  const TOTAL_STEPS = 5;
  const STEP_NAMES = ['Région et langue', 'Filtres', 'Catégories', 'Plateformes', 'Chaînes'];
  let originalState=null, afterCustomize=null, opener=null;
  
  const REGION_OPTIONS = [
    { code: 'US', flag: '🇺🇸', label: 'États-Unis' },
    { code: 'GB', flag: '🇬🇧', label: 'Royaume-Uni' },
    { code: 'CA', flag: '🇨🇦', label: 'Canada' },
    { code: 'AU', flag: '🇦🇺', label: 'Australie' },
    { code: 'NZ', flag: '🇳🇿', label: 'Nouvelle-Zélande' },
    { code: 'IE', flag: '🇮🇪', label: 'Irlande' },
    { code: 'DE', flag: '🇩🇪', label: 'Allemagne' },
    { code: 'FR', flag: '🇫🇷', label: 'France' },
    { code: 'ES', flag: '🇪🇸', label: 'Espagne' },
    { code: 'MX', flag: '🇲🇽', label: 'Mexique' },
    { code: 'IT', flag: '🇮🇹', label: 'Italie' },
    { code: 'NL', flag: '🇳🇱', label: 'Pays-Bas' },
    { code: 'SE', flag: '🇸🇪', label: 'Suède' },
    { code: 'NO', flag: '🇳🇴', label: 'Norvège' },
    { code: 'DK', flag: '🇩🇰', label: 'Danemark' },
    { code: 'FI', flag: '🇫🇮', label: 'Finlande' },
    { code: 'PL', flag: '🇵🇱', label: 'Pologne' },
    { code: 'PT', flag: '🇵🇹', label: 'Portugal' },
    { code: 'BR', flag: '🇧🇷', label: 'Brésil' },
    { code: 'TR', flag: '🇹🇷', label: 'Turquie' },
    { code: 'IN', flag: '🇮🇳', label: 'Inde' }
  ];

  window.customizeState = {
    locale: 'fr',
    country: 'FR',
    countries: ['FR'],
    foreignNative: true,
    excludeAnime: false,
    excludeAnimation: false,
    excludeHorror: false,
    excludeRomance: false,
    excludeKids: false,
    excludeReality: false,
    selectedCategories: new Set(),
    selectedStreaming: new Set(),
    selectedNetworks: new Set(),
    categoryOrder: [],
    streamingOrder: [],
    networkOrder: [],
    streamingSort: 'popular',
    voteScale: 1,
    ratingBump: 0
  };
  window.maCollectionCustomize = window.customizeState;

  function initSelectAllDefaults(data) {
    window.customizeState.selectedCategories = new Set();
    window.customizeState.selectedStreaming = new Set();
    window.customizeState.selectedNetworks = new Set();

    data.forEach(cat => {
      const title = cat.title || '';
      if (role(cat,'streaming')) {
        cat.folders?.forEach(f => {
          if (f.title) window.customizeState.selectedStreaming.add(f.title);
        });
      } else if (role(cat,'networks')) {
        cat.folders?.forEach(f => {
          if (f.title) window.customizeState.selectedNetworks.add(f.title);
        });
      } else {
        window.customizeState.selectedCategories.add(title);
      }
    });

    // Exclusions start unchecked (everything allowed by default)
    window.customizeState.excludeAnime = false;
    window.customizeState.excludeAnimation = false;
    window.customizeState.excludeHorror = false;
    window.customizeState.excludeRomance = false;
    window.customizeState.excludeKids = false;
    window.customizeState.excludeReality = false;
    window.customizeState.categoryOrder = [];
    window.customizeState.streamingOrder = [];
    window.customizeState.networkOrder = [];
  }

  function render() {
    if (currentStep === 1) renderStep1();
    else if (currentStep === 2) renderStep2();
    else if (currentStep === 3) renderStep3();
    else if (currentStep === 4) renderStep4();
    else if (currentStep === 5) renderStep5();
    if(body&&body.dataset.mcMotionStep!==String(currentStep)){
      body.dataset.mcMotionStep=String(currentStep);
      window.MaCollectionMotion?.screen(body);
    }
  }

  function nextStep() {
    if (currentStep < TOTAL_STEPS) {
      currentStep++;
      render();
    } else {
      finishCustomize();
    }
  }

  function prevStep() {
    if (currentStep > 1) {
      currentStep--;
      render();
    }
  }

  function finishCustomize() {
    const data=window.collectionData || [];
    if (!data.some(cat=>(cat.folders||[]).some(f=>folderIncluded(cat,f)&&f.sources?.length))) {
      const notice=document.getElementById('cust-validation');
      if(notice){notice.hidden=false;notice.textContent='Sélectionne au moins une catégorie, plateforme ou chaîne contenant des sources. Reviens aux étapes précédentes pour modifier ta sélection.';notice.focus();}
      return;
    }
    originalState=null;opener=null;
    overlay.hidden = true;
    overlay.classList.remove('open');
    overlay.classList.remove('active');
    
    if (window.hideTitleScreen) window.hideTitleScreen();
    if (window.initializeSelections) window.initializeSelections();
    
    applyCustomizeStateToSelectedMap();
    applyCustomizeOrderToDatabase();
    
    if (typeof isPreviewActive !== 'undefined' && isPreviewActive) {
      if (window.renderSidebar) window.renderSidebar();
      if (window.renderPreviewCollection) window.renderPreviewCollection();
    } else {
      if (window.jumpToCategory) window.jumpToCategory(window.currentCategoryIdx || 0);
    }

    // Optional handoff (e.g. Set Up & Send → Guided Customize → Send wizard)
    const after = afterCustomize;
    afterCustomize = null;
    window.__maCollectionAfterCustomize = null;
    if (typeof after === 'function') {
      setTimeout(() => after(), 80);
    }
  }

  function applyCustomizeOrderToDatabase() {
    const data = window.collectionData || window.database || window.NUVIO_DATABASE;
    if (!data || !Array.isArray(data)) return;
    const st = window.customizeState;

    if (st.categoryOrder?.length) {
      const ordered = orderedByTitles(data,st.categoryOrder);
      data.length = 0;
      ordered.forEach((c) => data.push(c));
      if (window.database && window.database !== data) {
        window.database.length = 0;
        data.forEach((c) => window.database.push(c));
      }
      if (window.NUVIO_DATABASE && window.NUVIO_DATABASE !== data) {
        window.NUVIO_DATABASE.length = 0;
        data.forEach((c) => window.NUVIO_DATABASE.push(c));
      }
    }

    const streamCat = data.find((c) => role(c,'streaming'));
    if (streamCat?.folders && st.streamingOrder?.length) {
      reorderFolders(streamCat.folders, st.streamingOrder);
    }
    const netCat = data.find((c) => role(c,'networks'));
    if (netCat?.folders && st.networkOrder?.length) {
      reorderFolders(netCat.folders, st.networkOrder);
    }
  }

  function orderedByTitles(items,orderTitles){
    const rank=new Map(orderTitles.map((t,i)=>[t,i]));
    // Le tri stable préserve tous les dossiers, y compris les homonymes.
    return [...items].sort((a,b)=>(rank.get(a.title)??Number.MAX_SAFE_INTEGER)-(rank.get(b.title)??Number.MAX_SAFE_INTEGER));
  }
  function reorderFolders(folders,orderTitles){
    const ordered=orderedByTitles(folders,orderTitles);
    folders.splice(0,folders.length,...ordered);
  }

  /** HTML5 drag-and-drop reorder for Guided Customize selection grids. */
  function enableDragReorder(gridEl, orderKey) {
    if (!gridEl) return;
    const cards = [...gridEl.querySelectorAll(':scope > label, :scope > .cust-drag-item')];
    const previous=window.customizeState[orderKey]||[];
    if(previous.length){
      const rank=new Map(previous.map((name,i)=>[name,i]));
      cards.sort((a,b)=>(rank.get(a.dataset.dragId)??Number.MAX_SAFE_INTEGER)-(rank.get(b.dataset.dragId)??Number.MAX_SAFE_INTEGER));
      cards.forEach(card=>gridEl.appendChild(card));
    }
    // Une commande équivalente au glisser-déposer fonctionne au toucher
    // et au clavier, sans insérer de bouton à l'intérieur d'un label.
    if(cards.length){
      const toolbar=document.createElement('div');toolbar.className='cust-order-tools';
      const label=document.createElement('label');label.textContent='Réorganiser les éléments';
      const select=document.createElement('select');label.append(select);toolbar.append(label);
      const up=document.createElement('button'),down=document.createElement('button');
      up.type=down.type='button';up.className=down.className='cust-mini-btn';
      up.textContent='↑ Monter';down.textContent='↓ Descendre';
      up.dataset.orderMove='up';down.dataset.orderMove='down';
      toolbar.append(up,down);gridEl.before(toolbar);
      const refresh=(selected='')=>{
        const current=[...gridEl.querySelectorAll(':scope > label')];
        select.replaceChildren(...current.map((node,index)=>{
          const opt=document.createElement('option');opt.value=String(index);
          opt.textContent=node.dataset.dragId||node.querySelector('input')?.value||'';
          return opt;
        }));
        const i=current.findIndex(node=>node.dataset.dragId===selected);
        if(i>=0)select.value=String(i);
        up.disabled=Number(select.value)<=0;down.disabled=Number(select.value)>=current.length-1;
      };
      const move=delta=>{
        const current=[...gridEl.querySelectorAll(':scope > label')],i=Number(select.value),j=i+delta;
        if(!current[i]||!current[j])return;
        const name=current[i].dataset.dragId;
        gridEl.insertBefore(current[i],delta<0?current[j]:current[j].nextSibling);
        persistGridOrder(gridEl,orderKey);refresh(name);
      };
      select.addEventListener('change',()=>{up.disabled=Number(select.value)<=0;down.disabled=Number(select.value)>=select.options.length-1;});
      up.addEventListener('click',()=>move(-1));down.addEventListener('click',()=>move(1));
      gridEl.addEventListener('dragend',()=>refresh());
      refresh();
    }
    cards.forEach((card) => {
      card.setAttribute('draggable', 'true');
      card.classList.add('cust-drag-item');
      card.addEventListener('dragstart', (e) => {
        card.classList.add('is-dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', card.dataset.dragId || '');
      });
      card.addEventListener('dragend', () => {
        card.classList.remove('is-dragging');
        persistGridOrder(gridEl, orderKey);
      });
      card.addEventListener('dragover', (e) => {
        e.preventDefault();
        const dragging = gridEl.querySelector('.is-dragging');
        if (!dragging || dragging === card) return;
        const rect = card.getBoundingClientRect();
        const before = (e.clientY - rect.top) < rect.height / 2;
        gridEl.insertBefore(dragging, before ? card : card.nextSibling);
      });
    });
    persistGridOrder(gridEl, orderKey);
  }

  function persistGridOrder(gridEl, orderKey) {
    const titles = [...gridEl.querySelectorAll(':scope > label, :scope > .cust-drag-item')]
      .map((el) => el.dataset.dragId || el.querySelector('input')?.value)
      .filter(Boolean);
    window.customizeState[orderKey] = titles;
  }

  function folderIncluded(cat,f){
    const st=window.customizeState;
    if(role(cat,'streaming')){if(!st.selectedStreaming.has(f.title))return false;}
    else if(role(cat,'networks')){if(!st.selectedNetworks.has(f.title))return false;}
    else if(!st.selectedCategories.has(cat.title||''))return false;
    if((st.excludeAnime||st.excludeAnimation)&&role(cat,'anime'))return false;
    if(st.excludeKids&&role(cat,'kids'))return false;
    if(st.excludeReality&&role(cat,'reality'))return false;
    if(st.excludeHorror&&['Horror','Horreur'].includes(f.title))return false;
    if(st.excludeRomance&&f.title==='Romance')return false;
    return true;
  }
  function applyCustomizeStateToSelectedMap() {
    const data=window.collectionData || window.database || window.NUVIO_DATABASE;
    if(!data)return;
    data.forEach(cat=>(cat.folders||[]).forEach(f=>{if(!folderIncluded(cat,f))deselectFolder(f);}));
    window.maCollectionCustomize=window.customizeState;
  }

  function deselectCategory(cat) {
     cat.folders?.forEach(f => deselectFolder(f));
  }
  
  function deselectFolder(f) {
     const fKey = window.getFolderKey ? window.getFolderKey(f) : (f.title || '');
     if (window.selectedMap && window.selectedMap[fKey]) {
       for (let k in window.selectedMap[fKey]) {
         window.selectedMap[fKey][k] = false;
       }
     }
  }

  function getStepWrapper(title, subtitle, contentHtml, extraHeaderHtml) {
    let progressSegments = '';
    for(let i=1; i<=TOTAL_STEPS; i++) {
      const isDone = i < currentStep;
      const isActive = i === currentStep;
      progressSegments += `
        <div class="cust-prog-seg ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}" title="${STEP_NAMES[i-1]}">
          <span class="cust-prog-bar"></span>
        </div>
      `;
    }

    return `
      <div class="cust-step">
        <div class="cust-prog-wrap">
          <div class="cust-prog-track">${progressSegments}</div>
          <div class="cust-prog-meta">
            <span class="cust-prog-badge">Étape ${currentStep} sur ${TOTAL_STEPS}</span>
            <span class="cust-prog-name">${STEP_NAMES[currentStep-1]}</span>
          </div>
        </div>
        
        <div class="cust-step-head">
          <div class="cust-step-head-info">
            <h3 class="cust-step-title">${title}</h3>
            <p class="cust-step-sub">${subtitle}</p>
          </div>
          ${extraHeaderHtml || ''}
        </div>
        
        <div class="cust-step-content">${contentHtml}</div>
        
        <p id="cust-validation" class="cust-validation" role="alert" tabindex="-1" hidden></p>
        <div class="cust-step-footer">
          <button type="button" class="cust-btn-back" id="cust-btn-prev" ${currentStep === 1 ? 'disabled' : ''}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            <span>Retour</span>
          </button>
          
          <button type="button" class="cust-btn-next" id="cust-btn-next">
            <span>${currentStep === TOTAL_STEPS ? 'Appliquer la configuration' : 'Continuer'}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>
      </div>
    `;
  }

  function bindNav() {
    document.getElementById('cust-btn-prev')?.addEventListener('click', prevStep);
    document.getElementById('cust-btn-next')?.addEventListener('click', nextStep);
  }

  function renderStep1() {
    const html = `
      <div class="cust-step-fields">
        <div class="cust-field-card">
          <div class="cust-field-icon-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/><path d="M2 12h20"/></svg>
          </div>
          <div class="cust-field-main">
            <div class="cust-field-labels">
              <label for="cust-country" class="cust-field-title">Your Region</label>
              <p class="cust-field-hint">Prioritizes streaming catalogs and regional availability for your country</p>
            </div>
            <div class="cust-select-wrap">
              <select id="cust-country" class="cust-select">
                ${REGION_OPTIONS.map((opt) => {
                  const selected = (window.customizeState.country === opt.code || (!window.customizeState.country && opt.code === 'FR')) ? 'selected' : '';
                  return `<option value="${opt.code}" ${selected}>${opt.flag} ${opt.label}</option>`;
                }).join('')}
              </select>
              <svg class="cust-select-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
          </div>
        </div>

        <div class="cust-field-card">
          <div class="cust-field-icon-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>
          </div>
          <div class="cust-field-main">
            <div class="cust-field-labels">
              <label for="cust-locale" class="cust-field-title">Interface & Catalog Language</label>
              <p class="cust-field-hint">Translates folder names and discovery metadata where supported</p>
            </div>
            <div class="cust-select-wrap">
              <select id="cust-locale" class="cust-select">
                <option value="en" ${window.customizeState.locale === 'en' ? 'selected' : ''}>English</option>
                <option value="es" ${window.customizeState.locale === 'es' ? 'selected' : ''}>Español</option>
                <option value="fr" ${window.customizeState.locale === 'fr' ? 'selected' : ''}>Français</option>
                <option value="de" ${window.customizeState.locale === 'de' ? 'selected' : ''}>Deutsch</option>
                <option value="it" ${window.customizeState.locale === 'it' ? 'selected' : ''}>Italiano</option>
                <option value="nl" ${window.customizeState.locale === 'nl' ? 'selected' : ''}>Nederlands</option>
                <option value="fi" ${window.customizeState.locale === 'fi' ? 'selected' : ''}>Suomi</option>
                <option value="pl" ${window.customizeState.locale === 'pl' ? 'selected' : ''}>Polski</option>
                <option value="pt" ${window.customizeState.locale === 'pt' ? 'selected' : ''}>Português</option>
                <option value="ru" ${window.customizeState.locale === 'ru' ? 'selected' : ''}>Русский</option>
                <option value="tr" ${window.customizeState.locale === 'tr' ? 'selected' : ''}>Türkçe</option>
                <option value="sv" ${window.customizeState.locale === 'sv' ? 'selected' : ''}>Svenska</option>
                <option value="da" ${window.customizeState.locale === 'da' ? 'selected' : ''}>Dansk</option>
                <option value="no" ${window.customizeState.locale === 'no' ? 'selected' : ''}>Norsk</option>
                <option value="ar" ${window.customizeState.locale === 'ar' ? 'selected' : ''}>العربية</option>
              </select>
              <svg class="cust-select-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
          </div>
        </div>

        <div class="cust-field-card cust-toggle-card">
          <div class="cust-field-icon-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </div>
          <div class="cust-field-main cust-toggle-main">
            <div class="cust-field-labels">
              <span class="cust-field-title">Include Foreign-Language Content</span>
              <p class="cust-field-hint">When off, main discovery rows only show content in your chosen language</p>
            </div>
            <label class="cust-switch" title="Toggle foreign content">
              <input type="checkbox" id="cust-foreign" ${window.customizeState.foreignNative ? 'checked' : ''}>
              <span class="cust-slider"></span>
            </label>
          </div>
        </div>
      </div>
    `;
    body.innerHTML = getStepWrapper('Region & Language', 'Set your local preferences and region priorities.', html);
    bindNav();
    
    document.getElementById('cust-country').addEventListener('change', (e) => {
      window.customizeState.country = e.target.value;
      window.customizeState.countries = [e.target.value];
    });
    document.getElementById('cust-locale').addEventListener('change', (e) => window.customizeState.locale = e.target.value);
    document.getElementById('cust-foreign').addEventListener('change', (e) => window.customizeState.foreignNative = e.target.checked);
  }

  const VOTE_SCALE_STEPS = [0.5, 1, 1.5, 2];
  const VOTE_SCALE_LABELS = [
    'More titles',
    'Balanced',
    'Well-known',
    'Hits only',
  ];
  const RATING_BUMP_STEPS = [0, 0.5, 1.0];

  function voteScaleIndex() {
    const i = VOTE_SCALE_STEPS.indexOf(window.customizeState.voteScale);
    return i >= 0 ? i : 1;
  }
  function voteScaleLabel() {
    return VOTE_SCALE_LABELS[voteScaleIndex()];
  }
  function voteScaleHint() {
    const hints = [
      'Shows more titles, including quieter ones with fewer votes.',
      'Keeps each row’s normal Studio filter (recommended for most people).',
      'Raises the bar so rows lean toward titles more people have rated.',
      'Strictest — mostly heavily rated, widely known titles.',
    ];
    return hints[voteScaleIndex()] || hints[1];
  }
  function ratingBumpIndex() {
    const i = RATING_BUMP_STEPS.indexOf(window.customizeState.ratingBump);
    return i >= 0 ? i : 0;
  }
  function ratingBumpLabel() {
    const v = window.customizeState.ratingBump;
    if (!v) return 'Off';
    if (v === 0.5) return 'A little pickier';
    return 'Much pickier';
  }

  function renderStep2() {
    const html = `
      <div class="cust-info-card">
        <div class="cust-info-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
        </div>
        <div class="cust-info-text">
          <strong>Direct Search Remains Unlocked</strong>
          <p>These filters only tailor your auto-populated home screen rows. You can still search for any title directement dans Kovelyx.</p>
        </div>
      </div>

      <div class="cust-filter-grid">
        <label class="cust-filter-card"><input type="checkbox" id="ex-animation" ${window.customizeState.excludeAnimation ? 'checked' : ''}><div class="cust-filter-body"><div class="cust-filter-emoji">🎨</div><div class="cust-filter-text"><h4>Masquer toute l’animation</h4><p>Exclut l’animation des rangées Découvrir. Le filtre Animés seul conserve Pixar, Disney et les autres dessins animés.</p></div></div></label>
        <label class="cust-filter-card">
          <input type="checkbox" id="ex-anime" ${window.customizeState.excludeAnime ? 'checked' : ''}>
          <div class="cust-filter-body">
            <div class="cust-filter-emoji">🌸</div>
            <div class="cust-filter-text">
              <h4>No Anime</h4>
              <p>Excludes Anime category & filters anime from discovery rows</p>
            </div>
          </div>
          <div class="cust-filter-badge">
            <span class="badge-off">Included</span>
            <span class="badge-on">Excluded</span>
          </div>
        </label>

        <label class="cust-filter-card">
          <input type="checkbox" id="ex-horror" ${window.customizeState.excludeHorror ? 'checked' : ''}>
          <div class="cust-filter-body">
            <div class="cust-filter-emoji">👻</div>
            <div class="cust-filter-text">
              <h4>No Horror</h4>
              <p>Excludes Horror folder & filters horror from discovery</p>
            </div>
          </div>
          <div class="cust-filter-badge">
            <span class="badge-off">Included</span>
            <span class="badge-on">Excluded</span>
          </div>
        </label>

        <label class="cust-filter-card">
          <input type="checkbox" id="ex-romance" ${window.customizeState.excludeRomance ? 'checked' : ''}>
          <div class="cust-filter-body">
            <div class="cust-filter-emoji">💖</div>
            <div class="cust-filter-text">
              <h4>No Romance</h4>
              <p>Excludes Romance folder & filters romance from discovery</p>
            </div>
          </div>
          <div class="cust-filter-badge">
            <span class="badge-off">Included</span>
            <span class="badge-on">Excluded</span>
          </div>
        </label>

        <label class="cust-filter-card">
          <input type="checkbox" id="ex-kids" ${window.customizeState.excludeKids ? 'checked' : ''}>
          <div class="cust-filter-body">
            <div class="cust-filter-emoji">🧸</div>
            <div class="cust-filter-text">
              <h4>No Kids Content</h4>
              <p>Excludes Kids & Family sections & filters family titles</p>
            </div>
          </div>
          <div class="cust-filter-badge">
            <span class="badge-off">Included</span>
            <span class="badge-on">Excluded</span>
          </div>
        </label>

        <label class="cust-filter-card">
          <input type="checkbox" id="ex-reality" ${window.customizeState.excludeReality ? 'checked' : ''}>
          <div class="cust-filter-body">
            <div class="cust-filter-emoji">📺</div>
            <div class="cust-filter-text">
              <h4>No Reality TV</h4>
              <p>Excludes Reality TV category & filters reality from discovery</p>
            </div>
          </div>
          <div class="cust-filter-badge">
            <span class="badge-off">Included</span>
            <span class="badge-on">Excluded</span>
          </div>
        </label>
      </div>

      <div class="cust-slider-panel">
        <div class="cust-slider-head">
          <h4>How picky should the rows be?</h4>
          <p>This only affects Discover-style rows that already have a “how many people rated this” floor. Your lists and Trakt shelves stay as-is. Drag right for safer, more popular picks; left for a wider net.</p>
        </div>
        <label class="cust-slider-row">
          <span class="cust-slider-label">Familiarity</span>
          <input type="range" id="cust-vote-scale" min="0" max="3" step="1" value="${voteScaleIndex()}">
          <span class="cust-slider-value" id="cust-vote-scale-val">${voteScaleLabel()}</span>
        </label>
        <p class="cust-slider-example" id="cust-vote-scale-hint">${voteScaleHint()}</p>
        <label class="cust-slider-row">
          <span class="cust-slider-label">Score boost</span>
          <input type="range" id="cust-rating-bump" min="0" max="2" step="1" value="${ratingBumpIndex()}">
          <span class="cust-slider-value" id="cust-rating-bump-val">${ratingBumpLabel()}</span>
        </label>
        <p class="cust-slider-example">Optional. Only raises rows that already require a minimum star score (like Moods). Leave Off unless you want those shelves even choosier.</p>
      </div>
    `;
    body.innerHTML = getStepWrapper('Negative Filters', 'Select any content types you want excluded from your folders.', html);
    bindNav();
    
    ['anime','animation','horror','romance','kids','reality'].forEach(key => {
      const el = document.getElementById('ex-'+key);
      if(el) {
        el.addEventListener('change', (e) => {
          if (key === 'anime') window.customizeState.excludeAnime = e.target.checked;
          if (key === 'animation') window.customizeState.excludeAnimation = e.target.checked;
          if (key === 'horror') window.customizeState.excludeHorror = e.target.checked;
          if (key === 'romance') window.customizeState.excludeRomance = e.target.checked;
          if (key === 'kids') window.customizeState.excludeKids = e.target.checked;
          if (key === 'reality') window.customizeState.excludeReality = e.target.checked;
        });
      }
    });

    const voteEl = document.getElementById('cust-vote-scale');
    const voteVal = document.getElementById('cust-vote-scale-val');
    const voteHint = document.getElementById('cust-vote-scale-hint');
    if (voteEl && voteVal) {
      voteEl.addEventListener('input', (e) => {
        window.customizeState.voteScale = VOTE_SCALE_STEPS[+e.target.value];
        voteVal.textContent = voteScaleLabel();
        if (voteHint) voteHint.textContent = voteScaleHint();
      });
    }
    const bumpEl = document.getElementById('cust-rating-bump');
    const bumpVal = document.getElementById('cust-rating-bump-val');
    if (bumpEl && bumpVal) {
      bumpEl.addEventListener('input', (e) => {
        window.customizeState.ratingBump = RATING_BUMP_STEPS[+e.target.value];
        bumpVal.textContent = ratingBumpLabel();
      });
    }
  }

  function getCategoryCover(cat) {
    if (!cat || !cat.folders) return '';
    for (let f of cat.folders) {
      if (f.coverImageUrl) return f.coverImageUrl;
      if (f.heroBackdropUrl) return f.heroBackdropUrl;
    }
    return '';
  }

  function renderStep3() {
    const data = window.collectionData || window.database || window.NUVIO_DATABASE || [];
    let catCardsHtml = '';
    
    data.forEach(cat => {
      const title = cat.title || '';
      if (role(cat,'streaming') || role(cat,'networks')) return;
      
      const isChecked = window.customizeState.selectedCategories.has(title) ? 'checked' : '';
      const coverUrl = getCategoryCover(cat);
      const folderCount = cat.folders ? cat.folders.length : 0;
      
      catCardsHtml += `
        <label class="cust-visual-card" data-drag-id="${escapeMarkup(title)}">
          <input type="checkbox" value="${escapeMarkup(title)}" ${isChecked}>
          <div class="cust-visual-card-bg" style="${coverUrl ? `background-image: url('${coverUrl}');` : ''}"></div>
          <div class="cust-visual-card-overlay"></div>
          <div class="cust-visual-card-content">
            <span class="cust-visual-card-title">${escapeMarkup(title)}</span>
            <span class="cust-visual-card-count">${folderCount} folders</span>
          </div>
          <div class="cust-card-check-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
        </label>
      `;
    });
    
    const extraHeader = `
      <div class="cust-quick-toggles">
        <button type="button" class="cust-mini-btn" id="cat-select-all">Select All</button>
        <button type="button" class="cust-mini-btn" id="cat-select-none">Deselect All</button>
        <span class="cust-reorder-tip">Drag cards to change row order</span>
      </div>
    `;
    const html = `<div class="cust-visual-grid" id="cat-grid">${catCardsHtml}</div>`;
    body.innerHTML = getStepWrapper('Catalogs & Categories', 'Everything is selected by default. Uncheck any categories you don\'t want. Drag to reorder rows.', html, extraHeader);
    bindNav();
    
    const inputs = document.querySelectorAll('#cat-grid input');
    inputs.forEach(el => {
      el.addEventListener('change', (e) => {
        if (e.target.checked) window.customizeState.selectedCategories.add(e.target.value);
        else window.customizeState.selectedCategories.delete(e.target.value);
      });
    });
    
    document.getElementById('cat-select-all')?.addEventListener('click', () => {
      inputs.forEach(el => {
        el.checked = true;
        window.customizeState.selectedCategories.add(el.value);
      });
    });
    document.getElementById('cat-select-none')?.addEventListener('click', () => {
      inputs.forEach(el => {
        el.checked = false;
        window.customizeState.selectedCategories.delete(el.value);
      });
    });
    enableDragReorder(document.getElementById('cat-grid'), 'categoryOrder');
  }

  function renderStep4() {
    const data = window.collectionData || window.database || window.NUVIO_DATABASE || [];
    let html = '';
    const streamingCat = data.find(c => role(c,'streaming'));
    
    if (streamingCat && streamingCat.folders) {
       html = '<div class="cust-logo-grid" id="stream-grid">';
       const folders = streamingCat.folders.slice();
       const sortMode = window.customizeState.streamingSort || 'popular';
       if (sortMode === 'az') {
         folders.sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''), undefined, { sensitivity: 'base' }));
       } else if (typeof window.sortStreamingByPopular === 'function') {
         window.sortStreamingByPopular(folders);
       }
       folders.forEach(f => {
          const title = f.title || '';
          const isChecked = window.customizeState.selectedStreaming.has(title) ? 'checked' : '';
          const logoUrl = /^https:\/\//i.test(f.titleLogoUrl||'') ? f.titleLogoUrl : '';
          const label=escapeMarkup(title);
          
          html += `
            <label class="cust-logo-card" data-drag-id="${escapeMarkup(title)}">
              <input type="checkbox" value="${escapeMarkup(title)}" ${isChecked}>
              <div class="cust-logo-content">
                <div class="cust-logo-wrap">
                  ${logoUrl ? `<img src="${escapeMarkup(logoUrl)}" alt="" loading="lazy" decoding="async" onerror="this.hidden=true;this.nextElementSibling.hidden=false;"><span class="cust-logo-fallback" aria-hidden="true" hidden>${label.slice(0,1)}</span>` : `<span class="cust-logo-fallback" aria-hidden="true">${label.slice(0,1)}</span>`}
                </div>
                <span class="cust-logo-title">${label}</span>
              </div>
              <div class="cust-card-check-badge">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
            </label>
          `;
       });
       html += '</div>';
    }
    
    const extraHeader = `
      <div class="cust-quick-toggles">
        <button type="button" class="cust-mini-btn ${window.customizeState.streamingSort === 'popular' ? 'is-active' : ''}" id="stream-sort-popular">Popular</button>
        <button type="button" class="cust-mini-btn ${window.customizeState.streamingSort === 'az' ? 'is-active' : ''}" id="stream-sort-az">A–Z</button>
        <button type="button" class="cust-mini-btn" id="stream-select-all">Select All</button>
        <button type="button" class="cust-mini-btn" id="stream-select-none">Deselect All</button>
        <span class="cust-reorder-tip">Drag to reorder</span>
      </div>
    `;
    body.innerHTML = getStepWrapper('Streaming Services', 'All streaming platforms are included. Uncheck any services you don\'t use. Drag to put favorites first.', html, extraHeader);
    bindNav();
    
    const inputs = document.querySelectorAll('#stream-grid input');
    inputs.forEach(el => {
      el.addEventListener('change', (e) => {
        if (e.target.checked) window.customizeState.selectedStreaming.add(e.target.value);
        else window.customizeState.selectedStreaming.delete(e.target.value);
      });
    });
    
    document.getElementById('stream-select-all')?.addEventListener('click', () => {
      inputs.forEach(el => {
        el.checked = true;
        window.customizeState.selectedStreaming.add(el.value);
      });
    });
    document.getElementById('stream-select-none')?.addEventListener('click', () => {
      inputs.forEach(el => {
        el.checked = false;
        window.customizeState.selectedStreaming.delete(el.value);
      });
    });
    document.getElementById('stream-sort-popular')?.addEventListener('click', () => {
      window.customizeState.streamingSort = 'popular';
      window.customizeState.streamingOrder = [];
      renderStep4();
    });
    document.getElementById('stream-sort-az')?.addEventListener('click', () => {
      window.customizeState.streamingSort = 'az';
      window.customizeState.streamingOrder = [];
      renderStep4();
    });
    enableDragReorder(document.getElementById('stream-grid'), 'streamingOrder');
  }

  function renderStep5() {
    const data = window.collectionData || window.database || window.NUVIO_DATABASE || [];
    let html = '';
    const netCat = data.find(c => role(c,'networks'));
    
    if (netCat && netCat.folders) {
       html = '<div class="cust-logo-grid" id="net-grid">';
       netCat.folders.forEach(f => {
          const title = f.title || '';
          const isChecked = window.customizeState.selectedNetworks.has(title) ? 'checked' : '';
          const logoUrl = /^https:\/\//i.test(f.titleLogoUrl||'') ? f.titleLogoUrl : '';
          const label=escapeMarkup(title);
          
          html += `
            <label class="cust-logo-card" data-drag-id="${escapeMarkup(title)}">
              <input type="checkbox" value="${escapeMarkup(title)}" ${isChecked}>
              <div class="cust-logo-content">
                <div class="cust-logo-wrap">
                  ${logoUrl ? `<img src="${escapeMarkup(logoUrl)}" alt="" loading="lazy" decoding="async" onerror="this.hidden=true;this.nextElementSibling.hidden=false;"><span class="cust-logo-fallback" aria-hidden="true" hidden>${label.slice(0,1)}</span>` : `<span class="cust-logo-fallback" aria-hidden="true">${label.slice(0,1)}</span>`}
                </div>
                <span class="cust-logo-title">${label}</span>
              </div>
              <div class="cust-card-check-badge">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
            </label>
          `;
       });
       html += '</div>';
    }
    
    const extraHeader = `
      <div class="cust-quick-toggles">
        <button type="button" class="cust-mini-btn" id="net-select-all">Select All</button>
        <button type="button" class="cust-mini-btn" id="net-select-none">Deselect All</button>
        <span class="cust-reorder-tip">Drag to reorder</span>
      </div>
    `;
    body.innerHTML = getStepWrapper('TV Networks', 'All TV networks are included. Uncheck any networks you don\'t watch. Drag to reorder.', html, extraHeader);
    bindNav();
    
    const inputs = document.querySelectorAll('#net-grid input');
    inputs.forEach(el => {
      el.addEventListener('change', (e) => {
        if (e.target.checked) window.customizeState.selectedNetworks.add(e.target.value);
        else window.customizeState.selectedNetworks.delete(e.target.value);
      });
    });
    
    document.getElementById('net-select-all')?.addEventListener('click', () => {
      inputs.forEach(el => {
        el.checked = true;
        window.customizeState.selectedNetworks.add(el.value);
      });
    });
    document.getElementById('net-select-none')?.addEventListener('click', () => {
      inputs.forEach(el => {
        el.checked = false;
        window.customizeState.selectedNetworks.delete(el.value);
      });
    });
    enableDragReorder(document.getElementById('net-grid'), 'networkOrder');
  }

  window.MaCollectionCustomizeTools={role,applySelection:applyCustomizeStateToSelectedMap,orderedByTitles};
  window.startCustomize = function(options={}) {
    const data = window.collectionData || window.database || window.NUVIO_DATABASE;
    if (!data || !data.length) {
      console.warn('No collection data available yet');
      return;
    }
    window.collectionData = data;
    
    // Le brouillon ne modifie ni les choix actifs ni les préférences exportées.
    // Une annulation restaure exactement l'objet qui était utilisé auparavant.
    if(originalState)window.customizeState=originalState;
    originalState=window.customizeState;
    window.customizeState={...originalState,countries:[...(originalState.countries||['FR'])]};
    opener=document.activeElement;
    afterCustomize=typeof options.onFinish==='function'?options.onFinish:null;
    window.__maCollectionAfterCustomize=null;
    initSelectAllDefaults(data);
    
    overlay.hidden = false;
    overlay.classList.add('open');
    overlay.classList.add('active');
    currentStep = 1;
    render();
    document.getElementById('cust-country')?.focus();
  };

  function cancelCustomize(){
    if(originalState)window.customizeState=originalState;
    originalState=null;afterCustomize=null;
    window.__maCollectionAfterCustomize=null;
    overlay.hidden=true;overlay.classList.remove('open','active');
    if(body)delete body.dataset.mcMotionStep;
    opener?.focus?.();opener=null;
  }
  document.getElementById('customize-close')?.addEventListener('click',cancelCustomize);
  document.addEventListener?.('keydown',event=>{
    if(event.key==='Escape'&&overlay.classList.contains('open')){
      event.preventDefault();event.stopPropagation();cancelCustomize();
    }
  },true);

})();

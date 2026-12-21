const LIMIT = 25;
const MAX_OFFSET = 100000;
const profileIdPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const types = new Map([
  ['library', 'library'], ['watch_progress', 'progress'], ['watched_items', 'watched']
]);
const number = value => Number.isSafeInteger(value) && value >= 0 ? value : null;
const text = value => typeof value === 'string' ? value.trim().slice(0, 500) : '';

function normalize(row) {
  const group = types.get(row?.category);
  if (!group || row.deleted !== false || !row.payload || !text(row.itemKey)) return null;
  const p = row.payload;
  const title = text(p.name) || text(p.title);
  const id = text(p.id) || text(p.parentMetaId);
  if (!title && !id) return null;
  const season = number(p.seasonNumber) ?? number(p.season);
  const episode = number(p.episodeNumber) ?? number(p.episode);
  const updatedAt = number(p.markedAtEpochMs ?? p.lastUpdatedEpochMs ?? p.savedAtEpochMs ?? row.updatedAt);
  const item = {title: title || id, id, type: text(p.contentType) || text(p.type), season, episode, updatedAt};
  if (group === 'progress') {
    item.positionMs = number(p.lastPositionMs);
    item.durationMs = number(p.durationMs);
    item.completed = p.isCompleted === true;
  }
  return {group, item};
}

async function readJson(fetchCloud, path) {
  const response = await fetchCloud(path);
  if (!response.ok) throw new Error('Le compte Kovelyx n’a pas pu lire ces données.');
  return response.json();
}

export async function readProfiles(fetchCloud) {
  const data = await readJson(fetchCloud, '/v1/profiles');
  if (!Array.isArray(data?.profiles)) throw new Error('Liste de profils invalide.');
  return data.profiles.filter(p => profileIdPattern.test(p?.id ?? '')).map(p => ({
    id: p.id, name: text(p.displayName) || 'Profil Kovelyx'
  }));
}

export async function readProfileHistory(fetchCloud, profileId) {
  if (!profileIdPattern.test(profileId)) throw new Error('Choisis un profil Kovelyx valide.');
  const lists = {library: [], progress: [], watched: []};
  const latest = new Map([...types.keys()].map(category => [category, new Map()]));
  let cursor = 'start';
  for (let offset = 0; offset <= MAX_OFFSET; offset += LIMIT) {
    const data = await readJson(fetchCloud, '/v1/sync?' + new URLSearchParams({
      profileId, offset: String(offset), limit: String(LIMIT),
      ...(cursor ? {profileCursor:cursor,mode:'history'} : {})
    }));
    if (!Array.isArray(data?.items) || data.items.length > LIMIT ||
        (data.offset !== undefined && data.offset !== offset) ||
        (data.partial !== undefined && data.partial !== (data.nextOffset !== null)) ||
        (data.nextOffset !== null && (data.nextOffset !== offset + LIMIT || data.items.length !== LIMIT))) {
      throw new Error('Le serveur a renvoyé une page de synchronisation invalide.');
    }
    // Older Workers use offsets. Once a cursor is supplied it must advance.
    if (data.nextCursor !== undefined || (offset && cursor)) {
      const next = data.nextCursor;
      if (offset && !cursor && next != null) throw new Error('Curseur de profil inattendu.');
      if (data.nextOffset === null ? next !== null :
          (typeof next !== 'string' || !/^[0-7]-(?:[0-9a-f]{2}){1,800}$/.test(next) ||
           (cursor !== 'start' && next <= cursor))) {
        throw new Error('Curseur de profil invalide.');
      }
    }
    cursor = data.nextCursor ?? '';
    for (const row of data.items) {
      if (!types.has(row?.category) || !text(row.itemKey)) continue;
      const bucket = latest.get(row.category);
      const previous = bucket.get(row.itemKey);
      const revision = number(row.revision) ?? 0;
      if (previous && (previous.revision > revision ||
          (previous.revision === revision && !row.deleted))) continue;
      // Preserve a deletion marker across overlapping pages without retaining raw payloads.
      const result = normalize(row);
      if (result || row.deleted === true) bucket.set(row.itemKey,{revision,result});
    }
    if (data.nextOffset === null) {
      for (const bucket of latest.values()) {
        for (const {result} of bucket.values()) if (result) lists[result.group].push(result.item);
      }
      for (const items of Object.values(lists)) items.sort((a,b) => (b.updatedAt ?? 0)-(a.updatedAt ?? 0));
      return lists;
    }
  }
  throw new Error('La bibliothèque dépasse la limite de lecture du Studio.');
}

// Only the fields emitted by exportHistory are displayed or exported again.
// The file is never sent to the server or saved to browser storage.
export async function readHistoryFile(file, signal) {
  const invalid = () => new Error('Choisis un export JSON ou une copie HTML de l’historique Kovelyx.');
  if (!file || !Number.isSafeInteger(file.size) || file.size < 1) throw invalid();
  if (file.size > 32 * 1024 * 1024) throw new Error('Historique trop volumineux (32 Mo maximum).');
  signal?.throwIfAborted();
  const raw = await file.text();
  signal?.throwIfAborted();
  // Read only the inert JSON from a portable copy. Never insert an imported
  // document into the DOM, execute scripts, or load its referenced URLs.
  const portable = raw.startsWith('<!doctype html>');
  let json = raw;
  if (portable) {
    const marker = '<script type="application/json" id="data">';
    const start = raw.indexOf(marker);
    const end = raw.indexOf('</script>', start + marker.length);
    if (start < 0 || end < 0 || start !== raw.lastIndexOf(marker) ||
        !raw.trimEnd().endsWith('</html>')) throw invalid();
    json = raw.slice(start + marker.length, end);
    if (json.includes('<')) throw invalid();
  }
  let input;
  try { input = JSON.parse(json); } catch { throw invalid(); }
  if (!portable && input?.schema !== 1) throw invalid();
  const lists = {library:[],progress:[],watched:[]};
  let count = 0;
  for (const group of Object.keys(lists)) {
    const rows = input?.[group];
    if (!Array.isArray(rows) || count + rows.length > MAX_OFFSET + LIMIT) throw invalid();
    for (const row of rows) {
      if (!text(row?.title) || typeof row.title !== 'string') throw invalid();
      const item = {title:text(row.title), id:portable ? '' : text(row.id), type:portable ? '' : text(row.type)};
      const fields = ['season','episode','updatedAt'];
      if (group === 'progress') {
        fields.push('positionMs','durationMs');
        if (typeof row.completed !== 'boolean') throw invalid();
        item.completed = row.completed;
      }
      for (const field of fields) {
        const value = row[field];
        if (value != null && number(value) === null) throw invalid();
        item[field] = number(value);
      }
      lists[group].push(item);
      if (++count % 2000 === 0) {
        await new Promise(resolve => setTimeout(resolve, 0));
        signal?.throwIfAborted();
      }
    }
  }
  return lists;
}

// Shared by the signed-in dialog and the standalone copy. Keep this function
// self-contained so a saved copy also works when the site is unavailable.
export function bindHistory(root, lists, canDisplay = () => true) {
  const el = key => root.querySelector('[data-history="' + key + '"]');
  const notice = message => { el('status').textContent = message; };
  const views = {library:'Bibliothèque', progress:'Progression', watched:'Titres vus'};
  const dateFormat = new Intl.DateTimeFormat('fr-FR', {dateStyle:'medium'});
  const formatDate = value => value > 0 && value <= 8.64e15 ? dateFormat.format(value) : '';
  const formatSearch = value => value.toLocaleLowerCase('fr').normalize('NFD').replace(/\p{M}/gu, '');
  const pageSize = 50;
  const titles = new WeakMap();
  let filtered, previousRows, previousSearch, displayed = 0, generation = 0;
  const refresh = () => renderRows();
  el('view').onchange = refresh;
  el('search').oninput = refresh;
  el('more').onclick = () => { if (!el('more').hidden) renderRows(true); };
  renderRows();

  async function renderRows(append = false) {
    if (!canDisplay()) return;
    const ticket = ++generation;
    const activeView = el('view').value;
    const start = append ? displayed : 0;
    if (!append) {
      const search = formatSearch(el('search').value.trim());
      const rows = lists[activeView];
      const narrow = rows === previousRows && search.startsWith(previousSearch);
      const source = narrow ? filtered : rows;
      const matches = search ? [] : rows;
      if (search) {
        // Publish only complete results. Yield while indexing large libraries
        // and abandon work on a new query, profile switch or closed dialog.
        const large = source.length > 2000;
        if (large) {
          el('more').hidden = true;
          notice('Recherche en cours…');
        }
        let sliceStart = performance.now();
        for (let i = 0; i < source.length; i++) {
          const row = source[i];
          if (!titles.has(row)) titles.set(row, formatSearch(row.title));
          if (titles.get(row).includes(search)) matches.push(row);
          if (large && (i + 1) % 256 === 0 && performance.now() - sliceStart >= 5) {
            await new Promise(resolve => setTimeout(resolve, 0));
            if (ticket !== generation || el('search').oninput !== refresh || !canDisplay()) return;
            sliceStart = performance.now();
          }
        }
      }
      previousRows = rows;
      previousSearch = search;
      filtered = matches;
    }
    displayed = start + pageSize;
    const fragment = document.createDocumentFragment();
    for (const item of filtered.slice(start, displayed)) {
      const li = document.createElement('li');
      const title = document.createElement('strong');
      title.textContent = item.title;
      const content = [item.season != null ? 'Saison ' + item.season : '', item.episode != null ? 'Épisode ' + item.episode : '', formatDate(item.updatedAt)];
      if (item.completed) content.push('Terminé');
      else if (item.durationMs > 0 && item.positionMs != null) content.push(Math.min(100,Math.round(item.positionMs/item.durationMs*100)) + ' %');
      const detail = document.createElement('span');
      detail.textContent = content.filter(Boolean).join(' · ');
      li.append(title, detail);
      fragment.append(li);
    }
    if (append) el('rows').append(fragment);
    else el('rows').replaceChildren(fragment);
    el('more').hidden = filtered.length <= displayed;
    notice(filtered.length ? views[activeView] + ' · ' + filtered.length + (filtered.length === 1 ? ' titre' : ' titres') : (el('search').value.trim() ? 'Aucun titre ne correspond à cette recherche.' : 'Aucun titre dans cette rubrique.'));
  }
}

// No profile identifier, account data, URLs or raw sync payloads. Treat
// even normalized titles as untrusted text, never HTML or executable code.
export function portableHistory(lists, view) {
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
  const fields = ['library','progress','watched','title','season','episode','updatedAt','completed','durationMs','positionMs'];
  const data = JSON.stringify(lists, fields).replaceAll('<', '\\u003c');
  const selected = key => view === key ? ' selected' : '';
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ma Collection · Historique Kovelyx</title>
<style nonce="${nonce}">
  body{color-scheme:dark;background:#10121b;color:#f5f6ff;font:1rem/1.5 system-ui,sans-serif;max-width:48rem;margin:auto;padding:1rem}
  h1{font-size:1.55rem} p,span{color:#c6cbe2} label,span{display:block}
  button,input,select{box-sizing:border-box;font:inherit;background:#222638;color:inherit;border:1px solid #737995;border-radius:.5rem;padding:.65rem;margin:.25rem 0 1rem;width:100%}
  button{cursor:pointer} :focus-visible{outline:3px solid #98d7ff}
  ul{list-style:none;padding:0} li{border-top:1px solid #393d51;padding:.8rem 0;overflow-wrap:anywhere}
</style></head><body>
<h1>Bibliothèque et historique Kovelyx</h1>
<p>Copie privée du ${new Date().toLocaleDateString('fr-FR')} · Hors connexion · Lecture seule</p>
<label>Rubrique<select data-history="view">
<option value="library"${selected('library')}>Bibliothèque</option>
<option value="progress"${selected('progress')}>Progression</option>
<option value="watched"${selected('watched')}>Titres vus</option>
</select></label>
<label>Rechercher un titre<input data-history="search" type="search" autocomplete="off"></label>
<p role="status" data-history="status"></p><ul data-history="rows"></ul>
<button data-history="more" hidden>Afficher plus de titres</button>
<noscript>Active JavaScript dans ton navigateur pour lire cette copie.</noscript>
<script type="application/json" id="data">${data}</script>
<script nonce="${nonce}">(${bindHistory.toString()})(document, JSON.parse(document.getElementById('data').textContent))</script>
</body></html>`;
}

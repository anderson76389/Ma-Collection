import {readProfiles, readProfileHistory, readHistoryFile} from './profile-history.mjs?v=4';

const views = {library:'Bibliothèque', progress:'Progression', watched:'Titres vus'};
const dateFormat = new Intl.DateTimeFormat('fr-FR', {dateStyle:'medium'});
let dialog, profiles, lists, activeView, generation = 0, displayed = 0, opener;

const api = () => window.MaCollectionAccount;
const el = key => dialog.querySelector('[data-history="' + key + '"]');
const notice = message => { el('status').textContent = message; };
const formatSearch = value => value.toLocaleLowerCase('fr').normalize('NFD').replace(/\p{M}/gu, '');
const formatDate = value => value > 0 && value <= 8.64e15 ? dateFormat.format(value) : '';
const pageSize = 50;
let controller, sameSession, filtered;
let titles = new WeakMap();
let previousRows, previousSearch, localFile = false;

function nextRequest() {
  controller?.abort();
  controller = new AbortController();
  return ++generation;
}

function invalidateSession() {
  if (!dialog?.open) return;
  generation++;
  controller?.abort();
  sameSession = null;
  clearLists();
  profiles = [];
  el('profile').length = 1;
  el('profile').disabled = true;
  notice('Session modifiée. Actualise les profils.');
}

function canDisplay() {
  if (dialog.open && (localFile || sameSession?.())) return true;
  invalidateSession();
  return false;
}

window.addEventListener('mc-cloud-session-changed', invalidateSession);

function clearLists() {
  localFile = false;
  lists = null;
  el('profile').options[0].textContent = 'Choisir un profil';
  filtered = previousRows = previousSearch = null;
  titles = new WeakMap();
  displayed = pageSize;
  el('search').value = '';
  for (const key of ['search','view','export']) el(key).disabled = true;
  el('rows').replaceChildren();
  el('more').hidden = true;
}

function mount() {
  dialog = document.createElement('dialog');
  dialog.className = 'mc-profile-panel mc-history';
  dialog.id = 'mc-profile-history';
  dialog.setAttribute('aria-labelledby', 'mc-profile-history-title');
  dialog.innerHTML = `<header>
    <h2 id="mc-profile-history-title">Bibliothèque et historique Kovelyx</h2>
    <button type="button" data-history="close">Fermer</button>
  </header>
  <p>Retrouve les titres enregistrés et vus, et la progression de lecture synchronisée sur ton profil Kovelyx.</p>
  <div class="mc-profile-toolbar">
    <button type="button" data-history="account">Compte Kovelyx</button>
    <button type="button" data-history="profiles">Actualiser les profils</button>
    <button type="button" data-history="open-file">Ouvrir un historique local (.json)</button>
    <input type="file" data-history="file" accept=".json,application/json" hidden>
  </div>
  <div class="mc-profile-fields">
    <label>Profil <select data-history="profile" disabled><option value="">Choisir un profil</option></select></label>
    <label>Rubrique <select data-history="view" disabled>
      <option value="library">Bibliothèque</option>
      <option value="progress">Progression</option>
      <option value="watched">Titres vus</option>
    </select></label>
  </div>
  <label>Rechercher un titre <input type="search" data-history="search" disabled></label>
  <p role="status" data-history="status"></p>
  <ul data-history="rows"></ul>
  <div class="mc-profile-toolbar">
    <button type="button" data-history="more" hidden>Afficher plus de titres</button>
    <button type="button" data-history="export" disabled>Télécharger l’historique et la bibliothèque (.json)</button>
  </div>`;
  document.body.append(dialog);
  el('close').onclick = () => dialog.close();
  el('account').onclick = () => { dialog.close(); window.MaCollectionAccountUi?.openModal('cloud'); };
  el('profiles').onclick = loadProfiles;
  el('open-file').onclick = () => el('file').click();
  el('file').onchange = () => {
    const file = el('file').files[0];
    el('file').value = '';
    if (file) void openLocal(file);
  };
  el('profile').onchange = loadHistory;
  el('view').onchange = () => { activeView = el('view').value; renderRows(); };
  el('search').oninput = () => renderRows();
  el('more').onclick = () => { renderRows(true); };
  el('export').onclick = exportHistory;
  dialog.addEventListener('close', () => {
    // A close notification can arrive after a new opening.
    if (dialog.open) return;
    generation++;
    controller?.abort();
    sameSession = null;
    clearLists();
    profiles = [];
    el('profile').length = 1;
    const active = document.activeElement;
    if (active === document.body || dialog.contains(active)) opener?.focus();
  });
}

function bindSession() {
  const account = api();
  const session = account?.status();
  if (!session?.cloudSignedIn) throw new Error('Connecte-toi à Kovelyx pour consulter tes profils.');
  const server = () => window.MaCollectionBackendConfig.current().url;
  const origin = server();
  return () => {
    const current = account.status();
    return api() === account && current.cloudSignedIn && current.cloudEmail === session.cloudEmail &&
      current.cloudUserId === session.cloudUserId && current.cloudSessionEpoch === session.cloudSessionEpoch &&
      server() === origin;
  };
}

function sessionFetch(ticket) {
  const {signal} = controller;
  function check() {
    if (ticket !== generation || signal.aborted || !canDisplay())
      throw new Error('Session modifiée. Actualise les profils.');
  }
  return async path => {
    check();
    const response = await api().cloudFetch(path,{signal});
    check();
    return {ok:response.ok, async json() {
      const data = await response.json();
      check();
      return data;
    }};
  };
}

async function loadProfiles() {
  const ticket = nextRequest();
  clearLists();
  profiles = [];
  el('profile').length = 1;
  el('profile').disabled = true;
  notice('Chargement des profils…');
  try {
    sameSession = bindSession();
    const result = await readProfiles(sessionFetch(ticket));
    if (ticket !== generation || !canDisplay()) return;
    profiles = result;
    for (const {id,name} of profiles) el('profile').add(new Option(name,id));
    el('profile').disabled = !profiles.length;
    notice(profiles.length ? 'Choisis un profil pour afficher ses données.' : 'Aucun profil Kovelyx disponible.');
  } catch (error) {
    if (ticket === generation && dialog.open) notice(error.message || 'Impossible de lire les profils.');
  }
}

async function loadHistory() {
  const ticket = nextRequest();
  clearLists();
  const profile = profiles.find(p => p.id === el('profile').value);
  if (!profile) { notice('Choisis un profil pour afficher ses données.'); return; }
  notice('Lecture du profil…');
  try {
    const result = await readProfileHistory(sessionFetch(ticket),profile.id);
    if (ticket !== generation || !canDisplay()) return;
    displayHistory(result);
  } catch (error) {
    if (ticket === generation && dialog.open) notice(error.message || 'Impossible de lire ce profil.');
  }
}

function displayHistory(result) {
  lists = result;
  for (const key of ['search','view','export']) el(key).disabled = false;
  activeView = el('view').value;
  renderRows();
}

async function openLocal(file) {
  const ticket = nextRequest();
  sameSession = null;
  clearLists();
  profiles = [];
  el('profile').length = 1;
  el('profile').disabled = true;
  notice('Lecture du fichier sur cet appareil…');
  try {
    const result = await readHistoryFile(file, controller.signal);
    if (ticket !== generation || !dialog.open) return;
    localFile = true;
    el('profile').options[0].textContent = 'Fichier local · lecture seule';
    if (!result[el('view').value].length)
      el('view').value = Object.keys(views).find(key => result[key].length) || 'library';
    displayHistory(result);
  } catch (error) {
    if (ticket === generation && dialog.open) notice(error.message || 'Historique illisible.');
  }
}

function renderRows(append = false) {
  if (!lists || !canDisplay()) return;
  const start = append ? displayed : 0;
  if (!append) {
    const search = formatSearch(el('search').value.trim());
    const rows = lists[activeView];
    // Keep search synchronous for keyboard navigation. Extending a query can
    // only remove matches. Backspace and view changes start from the full list.
    const narrow = rows === previousRows && search.startsWith(previousSearch);
    if (narrow && search === previousSearch && displayed === pageSize) return;
    const source = narrow ? filtered : rows;
    previousRows = rows;
    previousSearch = search;
    filtered = !search ? rows : source.filter(row => {
      if (!titles.has(row)) titles.set(row, formatSearch(row.title));
      return titles.get(row).includes(search);
    });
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

function exportHistory() {
  if (!lists || !canDisplay()) return;
  const file = new Blob([JSON.stringify({schema:1, ...lists},null,2)],{type:'application/json'});
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Kovelyx-bibliotheque-historique.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function open() {
  if (!dialog) mount();
  if (dialog.open) return;
  opener = document.activeElement;
  dialog.showModal();
  loadProfiles();
}

document.getElementById('home-profile-history')?.addEventListener('click', open);
window.MaCollectionProfileHistory = Object.freeze({open});

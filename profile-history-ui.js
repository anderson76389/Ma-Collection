import {readProfiles, readProfileHistory, readHistoryFile, bindHistory, portableHistory} from './profile-history.mjs?v=6';

let dialog, profiles, lists, generation = 0, opener;
const api = () => window.MaCollectionAccount;
const el = key => dialog.querySelector('[data-history="' + key + '"]');
const notice = message => { el('status').textContent = message; };
let controller, sameSession, localFile = false;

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
  el('view').onchange = el('search').oninput = el('more').onclick = null;
  el('search').value = '';
  for (const key of ['search','view','export','portable']) el(key).disabled = true;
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
    <button type="button" data-history="open-file">Ouvrir un historique local (.json ou .html)</button>
    <input type="file" data-history="file" accept=".json,.html,application/json,text/html" hidden>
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
    <button type="button" data-history="portable" disabled>Télécharger une copie hors connexion (.html)</button>
  </div>
  <p>La copie HTML s’ouvre dans ton navigateur, sans connexion ni compte. Elle contient tout l’historique et la bibliothèque du profil en clair. Garde-la sur un appareil privé.</p>`;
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
  el('export').onclick = () => exportHistory(false);
  el('portable').onclick = () => exportHistory(true);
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
  for (const key of ['search','view','export','portable']) el(key).disabled = false;
  bindHistory(dialog, lists, canDisplay);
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
      el('view').value = Object.keys(result).find(key => result[key].length) || 'library';
    displayHistory(result);
  } catch (error) {
    if (ticket === generation && dialog.open) notice(error.message || 'Historique illisible.');
  }
}

function exportHistory(portable) {
  if (!lists || !canDisplay()) return;
  const file = portable
    ? new Blob([portableHistory(lists, el('view').value)], {type:'text/html;charset=utf-8'})
    : new Blob([JSON.stringify({schema:1, ...lists},null,2)],{type:'application/json'});
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Kovelyx-bibliotheque-historique.' + (portable ? 'html' : 'json');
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

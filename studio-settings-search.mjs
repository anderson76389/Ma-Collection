const syncWords = 'sync synchro syncro synchroniser synchronisation cloud kovelyx appareils profils';
const aliases = {
  parametres:'sombre clair contraste couleur tv mobile',
  copy:'connexion compte profils',
  partage:'export',
  tuneFilters:'region langue filtres',
  tmdbLock:'verrouillage verrouiller verrouillée lock tdmb clef cloud profils appareils kovelyx ma collection',
  catalogueSync:syncWords+' publier fusionner catégories dossiers accueil ordre visibilité ma collection',
  historyExport:syncWords+' progression lecture reprise historiques de visionnage vus favoris'
};

const shortcuts = [
  ['tmdbLock','','Verrouiller la clé API TMDB par profil','Gérer la clé partagée sur mes appareils.','tmdb-lock'],
  ['catalogueSync','','Synchroniser mes catalogues Kovelyx','Choisir les profils et vérifier les changements avant publication.','catalogue-sync']
];
const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/[^a-z0-9]+/g,' ').trim();

export function searchSettings(input, destinations) {
  const words = normalize(input).split(' ').filter(Boolean);
  if (!words.length) return [];
  const terms = words.filter(word => !['de','des','du','la','le','les','et','mes','mon','sur','l'].includes(word));
  if (!terms.length) return [];
  return [...shortcuts,...destinations].filter(([key,,title,description]) => {
    const index = normalize(title+' '+description+' '+(aliases[key] || ''));
    return terms.every(term => index.includes(term));
  });
}

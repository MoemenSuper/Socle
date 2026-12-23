// Accès à l'API REST. Toutes les vues lisent les données dans `bd`.

export const bd = {};

/** Erreur renvoyée par l'API : `champs` contient les erreurs de validation (400). */
export class ErreurApi extends Error {
  constructor(message, code, champs) { super(message); this.code = code; this.champs = champs; }
}

export async function api(methode, chemin, corps) {
  let rep;
  try {
    rep = await fetch('/api/' + chemin, {
      method: methode,
      headers: corps ? { 'Content-Type': 'application/json' } : undefined,
      body: corps ? JSON.stringify(corps) : undefined,
    });
  } catch {
    throw new ErreurApi('Le serveur ne répond pas. Vérifiez que l\'application est démarrée.', 0);
  }
  const texte = await rep.text();
  let data = texte;
  try { data = JSON.parse(texte); } catch { /* le message d'erreur est du texte simple */ }
  if (rep.ok) return data;
  if (rep.status === 400 && data && typeof data === 'object' && !data.status) {
    throw new ErreurApi('Certains champs sont à corriger.', 400, data);
  }
  if (typeof data === 'string' && data) throw new ErreurApi(data, rep.status);
  throw new ErreurApi(rep.status === 404 ? 'Cet élément n\'existe plus.' : `L'opération a échoué (code ${rep.status}).`, rep.status);
}

const SOURCES = {
  types: 'types-equipement', equipements: 'equipements', departements: 'departements', employes: 'employes',
  affectations: 'affectations', tickets: 'tickets', techniciens: 'techniciens', maintenances: 'maintenances',
  parDepartement: 'tickets/par-departement', durees: 'tickets/duree-moyenne', enRetard: 'maintenances/en-retard',
};

export async function charger() {
  const noms = Object.keys(SOURCES);
  const res = await Promise.all(noms.map(n => api('GET', SOURCES[n])));
  noms.forEach((n, i) => { bd[n] = res[i]; });
  const alpha = f => (a, b) => (f(a) ?? '').localeCompare(f(b) ?? '', 'fr');
  bd.types.sort(alpha(t => t.libelle));
  bd.departements.sort(alpha(d => d.nom));
  bd.employes.sort(alpha(p => p.nom));
  bd.techniciens.sort(alpha(p => p.nom));
  bd.equipements.sort(alpha(q => `${q.marque} ${q.modele} ${q.numeroSerie}`));
}

export const trouver = (liste, id) => bd[liste].find(x => x.id === Number(id));
/** Affectation en cours d'un équipement (dateFin vide). */
export const affectationDe = idEq => bd.affectations.find(a => a.equipement.id === idEq && !a.dateFin);

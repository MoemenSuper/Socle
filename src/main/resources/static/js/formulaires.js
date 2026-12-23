// Tous les formulaires d'ajout et de modification.
import { api, bd, affectationDe } from './api.js';
import { iso, nomEq, nomP, ETATS, PRIORITES, SPECIALITES } from './outils.js';
import { saisir } from './navigation.js';

const ref = id => id ? { id: Number(id) } : null;
const optEq = q => [q.id, `${nomEq(q)} (${q.numeroSerie})`];
const optP = p => [p.id, nomP(p)];
const envoi = (chemin, objet, corps = v => v) => v =>
  api(objet ? 'PUT' : 'POST', objet ? `${chemin}/${objet.id}` : chemin, corps(v)).then(r => r || true);

export function equipement(q) {
  return saisir({
    titre: q ? 'Modifier l\'équipement' : 'Ajouter un équipement', bouton: q ? 'Enregistrer' : 'Ajouter',
    champs: [
      { nom: 'marque', label: 'Marque', requis: true, demi: true, valeur: q?.marque },
      { nom: 'modele', label: 'Modèle', requis: true, demi: true, valeur: q?.modele },
      { nom: 'numeroSerie', label: 'Numéro de série', requis: true, demi: true, valeur: q?.numeroSerie },
      { nom: 'type', label: 'Type', type: 'select', requis: true, demi: true, vide: 'Choisir', options: bd.types.map(t => [t.id, t.libelle]), valeur: q?.type?.id },
      { nom: 'dateAchat', label: 'Date d\'achat', type: 'date', demi: true, valeur: q?.dateAchat },
      { nom: 'dateFinGarantie', label: 'Fin de garantie', type: 'date', demi: true, valeur: q?.dateFinGarantie },
      { nom: 'etat', label: 'État', type: 'select', requis: true, options: Object.entries(ETATS), valeur: q?.etat ?? 'EN_STOCK' },
    ],
    envoyer: envoi('equipements', q, v => ({ ...v, type: ref(v.type) })),
  }, q ? 'Équipement modifié' : 'Équipement ajouté au parc');
}

export const type = t => saisir({
  titre: t ? 'Renommer le type' : 'Ajouter un type', bouton: t ? 'Renommer' : 'Ajouter',
  champs: [{ nom: 'libelle', label: 'Libellé', requis: true, valeur: t?.libelle }], envoyer: envoi('types-equipement', t),
}, t ? 'Type renommé' : 'Type ajouté');

export const departement = d => saisir({
  titre: d ? 'Modifier le département' : 'Ajouter un département', bouton: d ? 'Enregistrer' : 'Ajouter',
  champs: [{ nom: 'nom', label: 'Nom', requis: true, valeur: d?.nom }, { nom: 'localisation', label: 'Localisation', valeur: d?.localisation }],
  envoyer: envoi('departements', d),
}, d ? 'Département modifié' : 'Département ajouté');

const identite = p => [
  { nom: 'prenom', label: 'Prénom', requis: true, demi: true, valeur: p?.prenom },
  { nom: 'nom', label: 'Nom', requis: true, demi: true, valeur: p?.nom },
  { nom: 'email', label: 'E-mail', type: 'email', valeur: p?.email },
];
export const employe = (p, idDep) => saisir({
  titre: p ? 'Modifier l\'employé' : 'Ajouter un employé', bouton: p ? 'Enregistrer' : 'Ajouter',
  champs: [...identite(p),
    { nom: 'matricule', label: 'Matricule', requis: true, demi: true, valeur: p?.matricule },
    { nom: 'poste', label: 'Poste', demi: true, valeur: p?.poste },
    { nom: 'departement', label: 'Département', type: 'select', requis: true, vide: 'Choisir', options: bd.departements.map(d => [d.id, d.nom]), valeur: p?.departement?.id ?? idDep }],
  envoyer: envoi('employes', p, v => ({ ...v, departement: ref(v.departement) })),
}, p ? 'Employé modifié' : 'Employé ajouté');

export const technicien = p => saisir({
  titre: p ? 'Modifier le technicien' : 'Ajouter un technicien', bouton: p ? 'Enregistrer' : 'Ajouter',
  champs: [...identite(p),
    { nom: 'specialite', label: 'Spécialité', type: 'select', requis: true, demi: true, vide: 'Choisir', options: Object.entries(SPECIALITES), valeur: p?.specialite },
    { nom: 'telephone', label: 'Téléphone', type: 'tel', demi: true, valeur: p?.telephone }],
  envoyer: envoi('techniciens', p),
}, p ? 'Technicien modifié' : 'Technicien ajouté');

/** `rendre` : affectation en cours à clôturer d'abord, quand l'équipement change de mains. */
export function affectation({ equipement: q, employe: p, departement: d, rendre } = {}) {
  let rendu = !rendre;
  const libres = bd.equipements.filter(x => (rendre ? x.id === q.id : !affectationDe(x.id)) && ['EN_STOCK', 'EN_SERVICE'].includes(x.etat)),
    gens = d ? bd.employes.filter(x => x.departement?.id === d.id) : bd.employes;
  return saisir({
    titre: d ? `Affecter au département ${d.nom}` : 'Affecter un équipement', bouton: 'Affecter',
    intro: rendre ? `${nomP(rendre.employe)} rendra ${nomEq(q)} à la date d'aujourd'hui.` : libres.length ? 'Seuls les équipements disponibles sont proposés.' : 'Aucun équipement disponible en ce moment.',
    champs: [
      { nom: 'equipement', label: 'Équipement', type: 'select', requis: true, vide: 'Choisir', options: libres.map(optEq), valeur: q?.id },
      { nom: 'employe', label: 'Employé', type: 'select', requis: true, vide: 'Choisir', options: gens.map(optP), valeur: p?.id ?? (gens.length === 1 ? gens[0].id : undefined) },
      { nom: 'dateDebut', label: 'À partir du', type: 'date', requis: true, valeur: iso() }],
    envoyer: async v => {
      if (!rendu) { await api('PUT', `affectations/${rendre.id}/restitution`); rendu = true; }
      return api('POST', 'affectations', { ...v, equipement: ref(v.equipement), employe: ref(v.employe) });
    },
  }, 'Équipement affecté');
}

export const ticket = (t, idEq) => saisir({
  titre: t ? 'Modifier le ticket' : 'Déclarer un problème', bouton: t ? 'Enregistrer' : 'Ouvrir le ticket',
  champs: [
    { nom: 'titre', label: 'Titre', requis: true, valeur: t?.titre },
    { nom: 'description', label: 'Description', type: 'long', valeur: t?.description },
    { nom: 'equipement', label: 'Équipement concerné', type: 'select', requis: true, vide: 'Choisir', options: bd.equipements.map(optEq), valeur: t?.equipement?.id ?? idEq },
    { nom: 'declarant', label: 'Déclaré par', type: 'select', requis: true, demi: true, vide: 'Choisir', options: bd.employes.map(optP), valeur: t?.declarant?.id ?? affectationDe(Number(idEq))?.employe.id },
    { nom: 'priorite', label: 'Priorité', type: 'select', requis: true, demi: true, options: Object.entries(PRIORITES), valeur: t?.priorite ?? 'MOYENNE' }],
  envoyer: envoi('tickets', t, v => ({ ...v, equipement: ref(v.equipement), declarant: ref(v.declarant) })),
}, t ? 'Ticket modifié' : 'Ticket ouvert');

const optTech = () => bd.techniciens.map(p => [p.id, `${nomP(p)} (${SPECIALITES[p.specialite]})`]);
export const assigner = t => saisir({
  titre: 'Assigner un technicien', intro: t.titre, bouton: 'Assigner',
  champs: [{ nom: 'technicien', label: 'Technicien', type: 'select', requis: true, vide: 'Choisir', options: optTech(), valeur: t.technicien?.id }],
  envoyer: v => api('PUT', `tickets/${t.id}/technicien/${v.technicien}`),
}, 'Technicien assigné');

export const intervention = t => saisir({
  titre: 'Ajouter une intervention', intro: t.titre, bouton: 'Ajouter',
  champs: [
    { nom: 'dateIntervention', label: 'Date', type: 'date', requis: true, demi: true, valeur: iso() },
    { nom: 'dureeMinutes', label: 'Durée en minutes', type: 'number', requis: true, demi: true, valeur: 30 },
    { nom: 'technicien', label: 'Technicien', type: 'select', requis: true, vide: 'Choisir', options: optTech(), valeur: t.technicien?.id },
    { nom: 'description', label: 'Travail effectué', type: 'long' }],
  envoyer: v => api('POST', `tickets/${t.id}/interventions`, { ...v, technicien: ref(v.technicien) }),
}, 'Intervention ajoutée');

export const maintenance = (m, idEq) => saisir({
  titre: m ? 'Modifier la visite' : 'Planifier une visite', bouton: m ? 'Enregistrer' : 'Planifier',
  champs: [
    { nom: 'equipement', label: 'Équipement', type: 'select', requis: true, vide: 'Choisir', options: bd.equipements.filter(q => q.etat !== 'REFORME' || q.id === m?.equipement.id).map(optEq), valeur: m?.equipement.id ?? idEq },
    { nom: 'technicien', label: 'Technicien', type: 'select', requis: true, vide: 'Choisir', options: optTech(), valeur: m?.technicien.id },
    { nom: 'datePrevue', label: 'Date prévue', type: 'date', requis: true, demi: true, valeur: m?.datePrevue ?? iso() },
    { nom: 'periodiciteJours', label: 'Répéter tous les (jours)', type: 'number', requis: true, demi: true, valeur: m?.periodiciteJours ?? 90 }],
  envoyer: envoi('maintenances', m, v => ({ ...v, equipement: ref(v.equipement), technicien: ref(v.technicien), statut: m?.statut ?? 'PLANIFIEE', dateRealisation: m?.dateRealisation ?? null })),
}, m ? 'Visite modifiée' : 'Visite planifiée');

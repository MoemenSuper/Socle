// Liste des équipements, fiche détaillée et gestion des types.
import { api, bd, trouver, affectationDe } from '../api.js';
import { e, icone, etat, nomEq, nomP, genre, pluriel, relatif, dateLongue, dateCourte, joursAvant, enDate, ETATS, STATUTS, STATUTS_M } from '../outils.js';
import { pages, fiches, actions, fiche, supprimer, tenter } from '../navigation.js';
import { fermerVolet, glyphe } from '../ui.js';
import * as form from '../formulaires.js';
import { leParc } from './accueil.js';
import { Parc } from '../parc3d.js';

let modele = null, toile = null;
/** Place dans la fiche l'appareil en 3D, sur son socle. */
function montrerModele(q) {
  const lieu = document.querySelector('#volet .f-modele'); if (!lieu) return;
  try {
    toile ??= Object.assign(document.createElement('canvas'), { ariaHidden: 'true' });
    modele ??= new Parc(toile, { solo: true });
    lieu.append(toile); modele.theme(document.documentElement.dataset.theme === 'sombre'); modele.maj([{ id: q.id, nom: '', items: [q] }]);
  } catch { lieu.remove(); }
}

const f = { texte: '', etat: '', type: '' };
const simple = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Barre de garantie : la partie pleine est ce qu'il reste. */
function garantie(q) {
  if (!q.dateFinGarantie) return '<span class="discret">Non renseignée</span>';
  const total = q.dateAchat ? (enDate(q.dateFinGarantie) - enDate(q.dateAchat)) / 864e5 : 1095, j = joursAvant(q.dateFinGarantie);
  const v = Math.max(0, Math.min(1, j / Math.max(1, total)));
  return `<span class="garantie ${j < 0 ? 'finie' : j < 60 ? 'proche' : ''}"><i style="--v:${v}"></i>${j < 0 ? 'Expirée' : relatif(q.dateFinGarantie)}</span>`;
}

function lignes() {
  const t = simple(f.texte);
  const l = bd.equipements.filter(q => (!f.etat || q.etat === f.etat) && (!f.type || q.type?.id === Number(f.type))
    && (!t || simple(`${nomEq(q)} ${q.numeroSerie} ${q.type?.libelle} ${nomP(affectationDe(q.id)?.employe)}`).includes(t)));
  if (!l.length) return `<tr><td colspan="5"><p class="vide">${bd.equipements.length ? 'Aucun équipement ne correspond à cette recherche.' : 'Le parc est vide. Ajoutez un premier équipement.'}</p></td></tr>`;
  return l.map((q, i) => { const a = affectationDe(q.id); return `<tr data-a="equipement" data-id="${q.id}" style="--i:${Math.min(i, 14)}">
    <td><span class="cel-nom">${glyphe(q.type)}<span><button class="nu">${e(nomEq(q))}</button><small class="serie">${e(q.numeroSerie)}</small></span></span></td>
    <td data-l="Type">${e(q.type?.libelle)}</td><td data-l="Détenteur">${a ? e(nomP(a.employe)) : '<span class="discret">Personne</span>'}</td>
    <td data-l="Garantie">${garantie(q)}</td><td data-l="État">${etat(q.etat)}</td></tr>`; }).join('');
}

pages.equipements = {
  titre: 'Équipements',
  html: () => `<header class="tete"><div><h1>Équipements</h1><p>${pluriel(bd.equipements.length, 'appareil')} dans le parc</p></div>
      <div class="tete-actions"><button class="btn" data-a="types">Types</button><button class="btn btn-plein" data-a="equipement-form">${icone('plus')}Ajouter un équipement</button></div></header>
    <div class="outils"><label class="cherche">${icone('recherche')}<span class="sr">Rechercher</span><input type="search" id="q-eq" placeholder="Nom, numéro de série, détenteur" value="${e(f.texte)}"></label>
      <div class="segments" role="group" aria-label="État">${[['', 'Tous'], ...Object.entries(ETATS)].map(([k, l]) => `<button data-a="eq-etat" data-id="${k}" aria-pressed="${f.etat === k}">${l}</button>`).join('')}</div>
      <label class="sr" for="t-eq">Type</label><select id="t-eq"><option value="">Tous les types</option>${bd.types.map(t => `<option value="${t.id}" ${f.type === String(t.id) ? 'selected' : ''}>${e(t.libelle)}</option>`).join('')}</select></div>
    <table class="table"><thead><tr><th>Appareil</th><th>Type</th><th>Détenteur</th><th>Garantie</th><th>État</th></tr></thead><tbody>${lignes()}</tbody></table>`,
  monter(r) {
    const maj = () => { r.querySelector('tbody').innerHTML = lignes(); };
    r.querySelector('#q-eq').oninput = ev => { f.texte = ev.target.value; maj(); };
    r.querySelector('#t-eq').onchange = ev => { f.type = ev.target.value; maj(); };
    pages.equipements.maj = maj;
  },
};
actions['eq-etat'] = (id, el) => { f.etat = id; el.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)); pages.equipements.maj(); };

const evenement = (date, titre, detail, classe = '') => ({ date, html: `<li class="${classe}"><time datetime="${date}">${dateCourte(date)}<small>${date.slice(0, 4)}</small></time><div>${titre}<small>${detail}</small></div></li>` });
function histoire(q) {
  const l = [];
  for (const a of bd.affectations.filter(x => x.equipement.id === q.id)) {
    l.push(evenement(a.dateDebut, `Affecté à <b>${e(nomP(a.employe))}</b>`, e(a.employe.departement?.nom)));
    if (a.dateFin) l.push(evenement(a.dateFin, `Rendu par <b>${e(nomP(a.employe))}</b>`, ''));
  }
  for (const t of bd.tickets.filter(x => x.equipement.id === q.id)) l.push(evenement(t.dateCreation, `<button class="lien" data-a="ticket" data-id="${t.id}">${e(t.titre)}</button>`, `Ticket ${STATUTS[t.statut].toLowerCase()}`, t.statut === 'RESOLU' ? '' : 'ev-ticket'));
  for (const m of bd.maintenances.filter(x => x.equipement.id === q.id)) l.push(evenement(m.dateRealisation ?? m.datePrevue, `<button class="lien" data-a="maintenance" data-id="${m.id}">Visite de maintenance</button>`, `${STATUTS_M[m.statut]}, ${e(nomP(m.technicien))}`, m.statut === 'PLANIFIEE' ? 'ev-prevu' : ''));
  if (q.dateAchat) l.push(evenement(q.dateAchat, 'Acheté', ''));
  return l.sort((a, b) => b.date.localeCompare(a.date)).map(x => x.html).join('');
}

fiches.equipement = {
  html(id) {
    const q = trouver('equipements', id); if (!q) return '';
    const a = affectationDe(id), libre = !a && ['EN_STOCK', 'EN_SERVICE'].includes(q.etat);
    return `<div class="f-modele"></div><header class="f-tete"><div><h2>${e(nomEq(q))}</h2><p class="serie">${e(q.numeroSerie)}</p>${etat(q.etat)}</div></header>
      <div class="f-detenteur">${a ? `<div><b>${e(nomP(a.employe))}</b><small>${e(a.employe.departement?.nom)}, depuis le ${dateLongue(a.dateDebut)}</small></div><button class="btn" data-a="restituer" data-id="${a.id}">${icone('retour')}Restituer</button>`
        : `<div><b>Personne ne l'utilise</b><small>${libre ? 'Disponible pour une affectation' : 'Un équipement en panne ou réformé ne peut pas être affecté'}</small></div>${libre ? `<button class="btn btn-plein" data-a="affecter" data-id="${id}">Affecter</button>` : ''}`}</div>
      <dl class="f-infos"><div><dt>Type</dt><dd>${e(q.type?.libelle)}</dd></div><div><dt>Achat</dt><dd>${dateLongue(q.dateAchat)}</dd></div><div class="large"><dt>${q.dateFinGarantie ? 'Garantie jusqu\'au ' + dateLongue(q.dateFinGarantie) : 'Garantie'}</dt><dd>${garantie(q)}</dd></div></dl>
      <div class="f-actions"><button class="btn" data-a="ticket-form" data-id="${id}">${icone('alerte')}Déclarer un problème</button><button class="btn" data-a="maintenance-form" data-id="${id}">${icone('calendrier')}Planifier une visite</button></div>
      <h3>Historique</h3><ol class="histoire">${histoire(q)}</ol>
      <footer class="f-pied"><button class="btn" data-a="equipement-form" data-id="${id}">${icone('crayon')}Modifier</button><button class="btn btn-danger" data-a="equipement-suppr" data-id="${id}">${icone('corbeille')}Supprimer</button></footer>`;
  },
  ouvrir: id => { montrerModele(trouver('equipements', id)); leParc()?.viser(id); }, fermer: () => leParc()?.viser(null),
};

fiches.types = {
  html: () => `<header class="f-tete"><div><h2>Types d'équipement</h2><p>La forme dans le parc 3D dépend du nom du type.</p></div></header>
    <ul class="lignes f-liste">${bd.types.map(t => `<li><span class="ligne">${glyphe(t)}<span class="l-titre"><b>${e(t.libelle)}</b><small>${pluriel(bd.equipements.filter(q => q.type?.id === t.id).length, 'équipement')}</small></span>
      <button class="rond" data-a="type-form" data-id="${t.id}" aria-label="Renommer ${e(t.libelle)}">${icone('crayon')}</button><button class="rond" data-a="type-suppr" data-id="${t.id}" aria-label="Supprimer ${e(t.libelle)}">${icone('corbeille')}</button></span></li>`).join('')}</ul>
    <footer class="f-pied"><button class="btn btn-plein" data-a="type-form">${icone('plus')}Ajouter un type</button></footer>`,
};

actions.equipement = id => fiche('equipement', id);
actions.types = () => fiche('types', 0);
actions['equipement-form'] = id => form.equipement(id && trouver('equipements', id));
actions['type-form'] = id => form.type(id && trouver('types', id));
actions.affecter = id => form.affectation({ equipement: id && trouver('equipements', id) });
actions.restituer = id => tenter(() => api('PUT', `affectations/${id}/restitution`), 'Équipement restitué');
actions['equipement-suppr'] = async id => {
  const q = trouver('equipements', id);
  if (await supprimer(`Supprimer ${nomEq(q)} ?`, `Le numéro de série ${q.numeroSerie} sera retiré du parc définitivement.`, () => api('DELETE', 'equipements/' + id), 'Équipement supprimé')) fermerVolet();
};
actions['type-suppr'] = id => supprimer('Supprimer ce type ?', `« ${trouver('types', id).libelle} » ne sera plus proposé.`, () => api('DELETE', 'types-equipement/' + id), 'Type supprimé');

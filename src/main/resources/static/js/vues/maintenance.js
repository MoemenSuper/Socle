// Calendrier des visites de maintenance.
import { api, bd, trouver } from '../api.js';
import { e, icone, nomEq, nomP, genre, iso, plusJours, dateLongue, relatif, joursAvant, pluriel, STATUTS_M } from '../outils.js';
import { pages, fiches, actions, fiche, rendre, supprimer, tenter } from '../navigation.js';
import { transition, fermerVolet } from '../ui.js';
import * as form from '../formulaires.js';

let mois = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
const F_MOIS = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }), JOURS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
const F_JOUR = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric' });

function calendrier() {
  const debut = plusJours(mois, -((mois.getDay() + 6) % 7)), auj = iso();
  const nb = Math.ceil(((mois.getDay() + 6) % 7 + new Date(mois.getFullYear(), mois.getMonth() + 1, 0).getDate()) / 7) * 7;
  return `<div class="calendrier"><div class="cal-jours" aria-hidden="true">${JOURS.map(j => `<span>${j}</span>`).join('')}</div><ol>${Array.from({ length: nb }, (_, i) => {
    const d = plusJours(debut, i), s = iso(d), l = bd.maintenances.filter(m => (m.dateRealisation ?? m.datePrevue) === s);
    return `<li class="${d.getMonth() !== mois.getMonth() ? 'hors' : ''} ${s === auj ? 'auj' : ''} ${l.length ? 'plein' : ''}"><time datetime="${s}"><span class="cj">${d.getDate()}</span><span class="cl">${F_JOUR.format(d)}</span></time>${l.map(m => `<button data-a="maintenance" data-id="${m.id}" class="visite v-${m.statut} ${m.statut === 'PLANIFIEE' && s < auj ? 'retard' : ''}" title="${e(nomEq(m.equipement))}">${icone(genre(m.equipement.type), 14)}<span>${e(nomEq(m.equipement))}</span></button>`).join('')}</li>`; }).join('')}</ol></div>`;
}

pages.maintenance = {
  titre: 'Maintenance',
  html: () => { const r = [...bd.enRetard].sort((a, b) => a.datePrevue.localeCompare(b.datePrevue)); return `<header class="tete"><div><h1>Maintenance</h1><p>${r.length ? `${pluriel(r.length, 'visite')} en retard` : 'Aucune visite en retard'}</p></div>
      <div class="tete-actions"><button class="btn btn-plein" data-a="maintenance-form">${icone('plus')}Planifier une visite</button></div></header>
    ${r.length ? `<ul class="retards">${r.map((m, i) => `<li style="--i:${i}"><span class="glyphe">${icone(genre(m.equipement.type))}</span><button class="nu l-titre" data-a="maintenance" data-id="${m.id}"><b>${e(nomEq(m.equipement))}</b><small>Prévue ${relatif(m.datePrevue)}, ${e(nomP(m.technicien))}</small></button><button class="btn" data-a="realiser" data-id="${m.id}">${icone('coche')}Visite faite</button></li>`).join('')}</ul>` : ''}
    <div class="cal-tete"><h2>${F_MOIS.format(mois)}</h2><button class="btn" data-a="mois" data-id="0">Aujourd'hui</button><button class="rond" data-a="mois" data-id="-1" aria-label="Mois précédent">${icone('gauche')}</button><button class="rond" data-a="mois" data-id="1" aria-label="Mois suivant">${icone('droite')}</button></div>${calendrier()}`; },
};
actions.mois = id => {
  const n = Number(id), avant = mois; mois = n ? new Date(mois.getFullYear(), mois.getMonth() + n, 1) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  if (+avant === +mois) return;
  transition(rendre, mois > avant ? 'mois-suivant' : 'mois-precedent').then(() => document.querySelector(`[data-a="mois"][data-id="${id}"]`)?.focus());
};

fiches.maintenance = {
  html(id) {
    const m = trouver('maintenances', id); if (!m) return '';
    const p = m.statut === 'PLANIFIEE', j = joursAvant(m.datePrevue);
    return `<header class="f-tete"><div><h2>Visite de maintenance</h2><p>${STATUTS_M[m.statut]}${p && j < 0 ? ', en retard' : ''}</p></div></header>
      <p class="f-date-grande ${p && j < 0 ? 'retard' : ''}">${dateLongue(m.dateRealisation ?? m.datePrevue)}<small>${relatif(m.dateRealisation ?? m.datePrevue)}, à refaire tous les ${m.periodiciteJours} jours</small></p>
      <ul class="lignes f-liste"><li><button data-a="equipement" data-id="${m.equipement.id}"><span class="glyphe">${icone(genre(m.equipement.type))}</span><span class="l-titre"><b>${e(nomEq(m.equipement))}</b><small class="serie">${e(m.equipement.numeroSerie)}</small></span></button></li>
        <li><button data-a="technicien" data-id="${m.technicien.id}"><span class="glyphe">${icone('personne')}</span><span class="l-titre"><b>${e(nomP(m.technicien))}</b><small>Technicien</small></span></button></li></ul>
      ${p ? `<div class="f-actions"><button class="btn btn-plein" data-a="realiser" data-id="${id}">${icone('coche')}Visite faite</button><button class="btn" data-a="visite-annuler" data-id="${id}">Annuler la visite</button></div><p class="discret">La visite suivante sera planifiée automatiquement.</p>` : ''}
      <footer class="f-pied">${p ? `<button class="btn" data-a="maintenance-modif" data-id="${id}">${icone('crayon')}Modifier</button>` : ''}<button class="btn btn-danger" data-a="maintenance-suppr" data-id="${id}">${icone('corbeille')}Supprimer</button></footer>`;
  },
};
actions.maintenance = id => fiche('maintenance', id);
actions['maintenance-form'] = idEq => form.maintenance(null, idEq);
actions['maintenance-modif'] = id => form.maintenance(trouver('maintenances', id));
actions.realiser = id => { const m = trouver('maintenances', id); return tenter(() => api('PUT', `maintenances/${id}/realisation`), `Visite faite. Prochaine le ${dateLongue(iso(plusJours(new Date(), m.periodiciteJours)))}`); };
actions['visite-annuler'] = id => tenter(() => api('PUT', 'maintenances/' + id, { ...trouver('maintenances', id), statut: 'ANNULEE' }), 'Visite annulée');
actions['maintenance-suppr'] = async id => { if (await supprimer('Supprimer cette visite ?', 'Elle disparaîtra du calendrier.', () => api('DELETE', 'maintenances/' + id), 'Visite supprimée')) fermerVolet(); };

// Les techniciens : charge actuelle et durée moyenne de leurs interventions.
import { api, bd, trouver } from '../api.js';
import { e, icone, priorite, nomEq, nomP, initiales, pluriel, relatif, joursAvant, SPECIALITES, STATUTS, RANG } from '../outils.js';
import { pages, fiches, actions, fiche, supprimer } from '../navigation.js';
import { fermerVolet } from '../ui.js';
import * as form from '../formulaires.js';

const enCharge = id => bd.tickets.filter(t => t.technicien?.id === id && t.statut !== 'RESOLU').sort((a, b) => RANG[b.priorite] - RANG[a.priorite]);
const visites = id => bd.maintenances.filter(m => m.technicien.id === id && m.statut === 'PLANIFIEE').sort((a, b) => a.datePrevue.localeCompare(b.datePrevue));
const duree = id => bd.durees.find(d => d[0] === id)?.[2];

pages.techniciens = {
  titre: 'Techniciens',
  html: () => { const max = Math.max(1, ...bd.durees.map(d => d[2])); return `<header class="tete"><div><h1>Techniciens</h1><p>${pluriel(bd.techniciens.length, 'personne')} au support</p></div>
      <div class="tete-actions"><button class="btn btn-plein" data-a="technicien-form">${icone('plus')}Ajouter un technicien</button></div></header>
    ${bd.techniciens.length ? '' : '<p class="vide">Ajoutez un technicien pour pouvoir assigner les tickets.</p>'}
    <div class="techniciens">${bd.techniciens.map((p, i) => { const t = enCharge(p.id), v = visites(p.id), d = duree(p.id); return `<article class="tech" style="--i:${i}">
      <header><span class="avatar grand">${e(initiales(p))}</span><div><h2><button class="nu" data-a="technicien" data-id="${p.id}">${e(nomP(p))}</button></h2><p>${SPECIALITES[p.specialite]}</p></div></header>
      <div class="t-duree"><p>${d ? `<b>${Math.round(d)}</b> min par intervention en moyenne` : 'Pas encore d\'intervention'}</p><span class="b-rail"><i style="--v:${(d ?? 0) / max}"></i></span></div>
      <h3>${t.length ? pluriel(t.length, 'ticket') + ' en charge' : 'Aucun ticket en charge'}</h3>
      <ul class="lignes">${t.slice(0, 3).map(x => `<li><button data-a="ticket" data-id="${x.id}">${priorite(x.priorite)}<span class="l-titre"><b>${e(x.titre)}</b><small>${STATUTS[x.statut]}</small></span></button></li>`).join('')}</ul>
      <p class="t-visite">${icone('calendrier', 16)}${v.length ? `${joursAvant(v[0].datePrevue) < 0 ? 'Visite en retard, prévue' : 'Prochaine visite'} ${relatif(v[0].datePrevue)}, ${e(nomEq(v[0].equipement))}` : 'Aucune visite prévue'}</p></article>`; }).join('')}</div>`; },
};

fiches.technicien = {
  html(id) {
    const p = trouver('techniciens', id); if (!p) return '';
    const t = enCharge(id), v = visites(id), ligne = (a, x, titre, detail) => `<li><button data-a="${a}" data-id="${x.id}"><span class="l-titre"><b>${titre}</b><small>${detail}</small></span></button></li>`;
    return `<header class="f-tete"><span class="avatar grand">${e(initiales(p))}</span><div><h2>${e(nomP(p))}</h2><p>${SPECIALITES[p.specialite]}</p></div></header>
      <p class="f-contact">${[p.telephone && `<a href="tel:${e(p.telephone.replace(/\s/g, ''))}">${e(p.telephone)}</a>`, p.email && `<a href="mailto:${e(p.email)}">${e(p.email)}</a>`].filter(Boolean).join('')}</p>
      <h3>Tickets en charge</h3>${t.length ? `<ul class="lignes f-liste">${t.map(x => ligne('ticket', x, e(x.titre), STATUTS[x.statut])).join('')}</ul>` : '<p class="vide">Aucun ticket en charge.</p>'}
      <h3>Visites prévues</h3>${v.length ? `<ul class="lignes f-liste">${v.map(x => ligne('maintenance', x, e(nomEq(x.equipement)), relatif(x.datePrevue))).join('')}</ul>` : '<p class="vide">Aucune visite prévue.</p>'}
      <footer class="f-pied"><button class="btn" data-a="technicien-form" data-id="${id}">${icone('crayon')}Modifier</button><button class="btn btn-danger" data-a="technicien-suppr" data-id="${id}">${icone('corbeille')}Supprimer</button></footer>`;
  },
};
actions.technicien = id => fiche('technicien', id);
actions['technicien-form'] = id => form.technicien(id && trouver('techniciens', id));
actions['technicien-suppr'] = async id => { if (await supprimer(`Supprimer ${nomP(trouver('techniciens', id))} ?`, 'Sa fiche sera effacée définitivement.', () => api('DELETE', 'techniciens/' + id), 'Technicien supprimé')) fermerVolet(); };

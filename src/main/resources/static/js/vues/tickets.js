// Tableau des tickets : glisser une carte change son statut, et l'API vérifie les règles.
import { api, bd, trouver } from '../api.js';
import { e, icone, priorite, nomEq, nomP, initiales, genre, pluriel, relatif, dateLongue, STATUTS, RANG } from '../outils.js';
import { pages, fiches, actions, fiche, rafraichir, supprimer } from '../navigation.js';
import { message, fermerVolet, voletOuvert } from '../ui.js';
import * as form from '../formulaires.js';

const VIDES = { OUVERT: 'Aucun ticket en attente', ASSIGNE: 'Aucun ticket assigné', EN_COURS: 'Aucune réparation en cours', RESOLU: 'Rien de résolu pour l\'instant' };

const carte = (t, i) => `<li class="carte" draggable="true" data-id="${t.id}" data-a="ticket" style="--n:ticket-${t.id};--i:${i}">
  <div class="c-haut">${priorite(t.priorite)}<small>${relatif(t.dateCloture ?? t.dateCreation)}</small></div>
  <button class="nu">${e(t.titre)}</button>
  <p>${icone(genre(t.equipement.type), 15)}${e(nomEq(t.equipement))}</p>
  <div class="c-bas">${t.technicien ? `<span class="avatar mini">${e(initiales(t.technicien))}</span>${e(nomP(t.technicien))}` : '<i>À assigner</i>'}${t.interventions.length ? `<span class="c-int">${icone('cle', 14)}${t.interventions.length}<span class="sr"> ${t.interventions.length > 1 ? 'interventions' : 'intervention'}</span></span>` : ''}</div></li>`;

pages.tickets = {
  titre: 'Tickets',
  html: () => { const reste = bd.tickets.filter(t => t.statut !== 'RESOLU').length; return `<header class="tete"><div><h1>Tickets</h1><p>${reste ? `${pluriel(reste, 'ticket')} à résoudre` : 'Tout est résolu'}</p></div>
      <div class="tete-actions"><button class="btn btn-plein" data-a="ticket-form">${icone('plus')}Déclarer un problème</button></div></header>
    <div class="tableau">${Object.entries(STATUTS).map(([s, l]) => {
      const liste = bd.tickets.filter(t => t.statut === s).sort((a, b) => s === 'RESOLU' ? (b.dateCloture ?? '').localeCompare(a.dateCloture ?? '') : RANG[b.priorite] - RANG[a.priorite] || a.dateCreation.localeCompare(b.dateCreation));
      return `<section class="colonne col-${s}" data-statut="${s}"><h2>${l}<span>${liste.length}</span></h2><ul>${liste.map(carte).join('')}</ul>${liste.length ? '' : `<p class="vide">${VIDES[s]}</p>`}</section>`; }).join('')}</div>`; },
  monter(r) {
    let prise = null;
    r.addEventListener('dragstart', ev => { prise = ev.target.closest?.('.carte'); if (!prise) return; ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', prise.dataset.id); requestAnimationFrame(() => prise?.classList.add('prise')); });
    r.addEventListener('dragend', () => { prise?.classList.remove('prise'); prise = null; r.querySelectorAll('.cible').forEach(c => c.classList.remove('cible')); });
    r.querySelectorAll('.colonne').forEach(c => {
      c.addEventListener('dragover', ev => { if (!prise) return; ev.preventDefault(); c.classList.toggle('cible', !c.contains(prise)); });
      c.addEventListener('dragleave', ev => { if (!c.contains(ev.relatedTarget)) c.classList.remove('cible'); });
      c.addEventListener('drop', ev => { if (!prise) return; ev.preventDefault(); const id = prise.dataset.id; if (!c.contains(prise)) deplacer(id, c.dataset.statut); });
    });
  },
};

export async function deplacer(id, statut) {
  const t = trouver('tickets', id);
  if (t.statut === statut) return;
  if (statut === 'ASSIGNE' && !t.technicien) { form.assigner(t); return; }
  try { await api('PUT', `tickets/${id}/statut?statut=${statut}`); await rafraichir(); }
  catch (err) {
    const c = document.querySelector(`.carte[data-id="${id}"]`);
    c?.classList.remove('refus'); void c?.offsetWidth; c?.classList.add('refus');
    const suite = voletOuvert() ? {} : !t.technicien ? { action: 'Assigner', faire: () => form.assigner(t) } : { action: 'Ajouter une intervention', faire: () => form.intervention(t) };
    message(err.message, { erreur: true, ...(err.code === 409 ? suite : {}) });
  }
}

fiches.ticket = {
  html(id) {
    const t = trouver('tickets', id); if (!t) return '';
    const etapes = Object.keys(STATUTS), rang = etapes.indexOf(t.statut), total = t.interventions.reduce((s, i) => s + i.dureeMinutes, 0), clos = t.statut === 'RESOLU';
    return `<header class="f-tete"><div>${priorite(t.priorite)}<h2>${e(t.titre)}</h2><p>Déclaré par <button class="lien" data-a="employe" data-id="${t.declarant.id}">${e(nomP(t.declarant))}</button> ${relatif(t.dateCreation)}</p></div></header>
      <div class="etapes" role="group" aria-label="Statut du ticket" style="--p:${rang / 3}">${etapes.map((s, i) => `<button data-a="ticket-statut" data-id="${id}" data-statut="${s}" class="${i <= rang ? 'faite' : ''}" ${i === rang ? 'aria-current="step"' : ''}><i>${i < rang || clos ? icone('coche', 13) : ''}</i>${STATUTS[s]}</button>`).join('')}</div>
      ${t.description ? `<p class="f-desc">${e(t.description)}</p>` : ''}
      <ul class="lignes f-liste"><li><button data-a="equipement" data-id="${t.equipement.id}"><span class="glyphe">${icone(genre(t.equipement.type))}</span><span class="l-titre"><b>${e(nomEq(t.equipement))}</b><small class="serie">${e(t.equipement.numeroSerie)}</small></span></button></li>
        <li><span class="ligne"><span class="glyphe">${icone('personne')}</span><span class="l-titre"><b>${t.technicien ? e(nomP(t.technicien)) : 'Aucun technicien'}</b><small>${t.technicien ? 'Technicien assigné' : 'Le ticket reste ouvert tant que personne n\'est assigné'}</small></span>${clos ? '' : `<button class="btn" data-a="assigner" data-id="${id}">${t.technicien ? 'Changer' : 'Assigner'}</button>`}</span></li></ul>
      <h3>Interventions${total ? `<span>${total} min au total</span>` : ''}</h3>
      ${t.interventions.length ? `<ol class="histoire">${[...t.interventions].sort((a, b) => b.dateIntervention.localeCompare(a.dateIntervention) || b.id - a.id).map(i => `<li><time>${i.dureeMinutes} min</time><div><b>${e(i.description || 'Intervention')}</b><small>${e(nomP(i.technicien))}, ${dateLongue(i.dateIntervention)}</small></div>${clos ? '' : `<button class="rond" data-a="intervention-suppr" data-id="${id}" data-int="${i.id}" aria-label="Supprimer cette intervention">${icone('corbeille', 16)}</button>`}</li>`).join('')}</ol>` : '<p class="vide">Il en faut au moins une pour résoudre le ticket.</p>'}
      ${clos ? `<p class="f-clos">${icone('coche')}Résolu le ${dateLongue(t.dateCloture)}</p>` : `<div class="f-actions"><button class="btn btn-plein" data-a="intervention-form" data-id="${id}">${icone('plus')}Ajouter une intervention</button></div>`}
      <footer class="f-pied"><button class="btn" data-a="ticket-modif" data-id="${id}">${icone('crayon')}Modifier</button><button class="btn btn-danger" data-a="ticket-suppr" data-id="${id}">${icone('corbeille')}Supprimer</button></footer>`;
  },
};

actions.ticket = id => fiche('ticket', id);
actions['ticket-form'] = idEq => form.ticket(null, idEq);
actions['ticket-modif'] = id => form.ticket(trouver('tickets', id));
actions['ticket-statut'] = (id, el) => deplacer(id, el.dataset.statut);
actions.assigner = id => form.assigner(trouver('tickets', id));
actions['intervention-form'] = id => form.intervention(trouver('tickets', id));
actions['intervention-suppr'] = (id, el) => supprimer('Supprimer cette intervention ?', 'Le temps passé sera retiré du ticket.', () => api('DELETE', `tickets/${id}/interventions/${el.dataset.int}`), 'Intervention supprimée');
actions['ticket-suppr'] = async id => { if (await supprimer('Supprimer ce ticket ?', 'Ses interventions seront supprimées avec lui.', () => api('DELETE', 'tickets/' + id), 'Ticket supprimé')) fermerVolet(); };

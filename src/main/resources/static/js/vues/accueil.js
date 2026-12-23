// Vue d'ensemble : le parc en 3D, puis ce qui demande une action.
import { api, bd, trouver, affectationDe } from '../api.js';
import { e, icone, priorite, etat, nomEq, nomP, genre, pluriel, relatif, dateCourte, joursAvant, ETATS, RANG } from '../outils.js';
import { pages, actions, fiche, tenter } from '../navigation.js';
import { message, glyphe } from '../ui.js';
import * as form from '../formulaires.js';
import { Parc } from '../parc3d.js';

let parc = null, canvas = null, filtre = null;
export const leParc = () => parc;

/** Un socle par département, plus la réserve pour ce qui n'est affecté à personne. */
function groupes() {
  const parDep = new Map(bd.departements.map(d => [d.id, { id: 'd' + d.id, nom: d.nom, items: [] }]));
  const reserve = { id: 'reserve', nom: 'Réserve', reserve: true, items: [] };
  for (const q of bd.equipements) (parDep.get(affectationDe(q.id)?.employe.departement?.id) ?? reserve).items.push(q);
  return [...parDep.values(), reserve];
}

/** Un appareil a été déposé sur un socle : on l'affecte, on le transfère ou on le rend. */
async function deposer(q, idSocle) {
  const a = affectationDe(q.id), refuser = texte => { parc.refuser(q.id); message(texte, { erreur: true }); };
  if (idSocle === 'reserve') {
    if (!await tenter(() => api('PUT', `affectations/${a.id}/restitution`), `${nomEq(q)} est de retour en réserve`)) parc.refuser(q.id);
  } else {
    const d = trouver('departements', idSocle.slice(1));
    if (q.etat === 'EN_PANNE' || q.etat === 'REFORME') return refuser('Un équipement en panne ou réformé ne peut pas être affecté');
    if (!bd.employes.some(p => p.departement?.id === d.id)) return refuser(`Aucun employé dans le département ${d.nom}`);
    await form.affectation({ equipement: q, departement: d, rendre: a });
  }
  parc.relacher(q.id);
}

const compter = s => bd.equipements.filter(q => q.etat === s).length;

function phrase() {
  const n = bd.equipements.length, p = compter('EN_PANNE');
  if (!n) return 'Le parc est vide pour l\'instant.';
  if (!p) return `${pluriel(n, 'équipement')}, aucun en panne.`;
  return `${pluriel(n, 'équipement')}, <em>${p} en panne.</em>`;
}
function suite() {
  const sans = bd.tickets.filter(t => t.statut === 'OUVERT').length, r = bd.enRetard.length, m = [];
  if (sans) m.push(`${pluriel(sans, 'ticket')} ${sans > 1 ? 'attendent' : 'attend'} un technicien`);
  if (r) m.push(`${pluriel(r, 'visite')} de maintenance ${r > 1 ? 'sont' : 'est'} en retard`);
  const t = m.join(' et ');
  return t ? t[0].toUpperCase() + t.slice(1) + '.' : 'Aucun ticket en attente, aucune visite en retard.';
}

function aTraiter() {
  const l = bd.tickets.filter(t => t.statut !== 'RESOLU').sort((a, b) => RANG[b.priorite] - RANG[a.priorite] || a.dateCreation.localeCompare(b.dateCreation)).slice(0, 6);
  if (!l.length) return '<p class="vide">Tous les tickets sont résolus.</p>';
  return `<ul class="lignes">${l.map((t, i) => `<li style="--i:${i}"><button data-a="ticket" data-id="${t.id}">
    ${priorite(t.priorite)}<span class="l-titre"><b>${e(t.titre)}</b><small>${e(nomEq(t.equipement))}, ${e(nomP(t.declarant))}</small></span>
    <span class="l-fin">${t.technicien ? e(nomP(t.technicien)) : '<i>À assigner</i>'}<small>${relatif(t.dateCreation)}</small></span></button></li>`).join('')}</ul>`;
}

/** Frise des 30 prochains jours. Les visites en retard sont ramenées au bord gauche. */
function frise() {
  const l = bd.maintenances.filter(m => m.statut === 'PLANIFIEE' && joursAvant(m.datePrevue) <= 30).sort((a, b) => a.datePrevue.localeCompare(b.datePrevue));
  if (!l.length) return '<p class="vide">Aucune visite prévue dans les 30 prochains jours.</p>';
  return `<ol class="frise">${l.map((m, i) => { const j = joursAvant(m.datePrevue); return `<li style="--i:${i};--x:${Math.max(0, j) / 30}" class="${j < 0 ? 'retard' : ''}">
    <button data-a="maintenance" data-id="${m.id}"><span class="f-date">${dateCourte(m.datePrevue)}</span><span class="f-rail"><i></i></span><span class="f-nom"><b>${e(nomEq(m.equipement))}</b><small>${j < 0 ? 'En retard, ' : ''}${relatif(m.datePrevue)}</small></span></button></li>`; }).join('')}</ol>`;
}

function parDepartement() {
  const l = [...bd.parDepartement].sort((a, b) => b[1] - a[1]), max = l[0]?.[1];
  if (!max) return '<p class="vide">Aucun ticket déclaré.</p>';
  return `<ul class="barres">${l.map(([nom, n], i) => `<li style="--i:${i};--v:${n / max}"><span>${e(nom)}</span><span class="b-rail"><i></i></span><b>${n}</b></li>`).join('')}</ul>`;
}

function garanties() {
  const l = bd.equipements.filter(q => q.etat !== 'REFORME' && q.dateFinGarantie && joursAvant(q.dateFinGarantie) <= 240)
    .sort((a, b) => a.dateFinGarantie.localeCompare(b.dateFinGarantie)).slice(0, 5);
  if (!l.length) return '<p class="vide">Aucune garantie n\'expire dans les huit prochains mois.</p>';
  return `<ul class="lignes">${l.map((q, i) => `<li style="--i:${i}"><button data-a="equipement" data-id="${q.id}">${glyphe(q.type)}
    <span class="l-titre"><b>${e(nomEq(q))}</b><small class="serie">${e(q.numeroSerie)}</small></span><span class="l-fin ${joursAvant(q.dateFinGarantie) < 60 ? 'proche' : ''}">${relatif(q.dateFinGarantie)}</span></button></li>`).join('')}</ul>`;
}

pages[''] = {
  titre: 'Vue d\'ensemble',
  html: () => `<section class="scene">
    <div class="scene-3d"></div>
    <div class="scene-texte"><h1>${phrase()}</h1><p>${suite()}</p>
      <div class="legende" role="group" aria-label="Filtrer le parc par état">${Object.entries(ETATS).map(([k, l]) => `<button data-a="filtre-parc" data-id="${k}" aria-pressed="${filtre === k}" class="puce puce-${k}"><i></i>${l}<b>${compter(k)}</b></button>`).join('')}</div>
      <p class="scene-aide">Glissez un appareil vers un autre socle pour l'affecter ou le rendre. Glissez le fond pour tourner.</p></div>
    <div class="etiquette" hidden></div></section>
    <div class="grille-accueil">
      <section class="g-tickets"><header><h2>Tickets à traiter</h2><a href="#/tickets">Tous les tickets</a></header>${aTraiter()}</section>
      <section class="g-frise"><header><h2>Maintenance, 30 jours</h2><a href="#/maintenance">Calendrier</a></header>${frise()}</section>
      <section class="g-dep"><header><h2>Tickets par département</h2></header>${parDepartement()}</section>
      <section class="g-gar"><header><h2>Garanties bientôt finies</h2><a href="#/equipements">Équipements</a></header>${garanties()}</section>
    </div>`,
  monter(racine) {
    const lieu = racine.querySelector('.scene-3d'), etiq = racine.querySelector('.etiquette');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'Parc informatique en 3D, un socle par département');
      try {
        parc = new Parc(canvas, { survol: (...a) => canvas.survol(...a), choix: id => fiche('equipement', id), deposer });
        parc.theme(document.documentElement.dataset.theme === 'sombre');
      } catch (err) { console.warn(err.message); parc = null; }
    }
    if (!parc) { racine.querySelector('.scene').classList.add('sans-3d'); return; }
    canvas.survol = (q, pos, suit) => {
      etiq.hidden = !q; if (!q) return;
      if (suit && !etiq.innerHTML) suit = false;
      if (!suit) { const a = affectationDe(q.id); etiq.innerHTML = `<b>${e(nomEq(q))}</b><span>${a ? e(nomP(a.employe)) : 'Non affecté'}</span>${etat(q.etat)}`; }
      etiq.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%, -100%)`;
    };
    lieu.append(canvas); parc.maj(groupes());
  },
};

actions['filtre-parc'] = (id, el) => {
  filtre = filtre === id ? null : id; parc?.filtrer(filtre);
  el.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === filtre));
};

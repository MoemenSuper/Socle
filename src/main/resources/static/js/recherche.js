// Recherche globale (Ctrl K) : écrans, actions, équipements, personnes et tickets.
import { bd } from './api.js';
import { e, icone, nomEq, nomP, genre, STATUTS, SPECIALITES } from './outils.js';
import { actions, pages } from './navigation.js';

const simple = s => (s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
let choix = [], actif = 0;
const boite = () => document.getElementById('recherche');

function tout() {
  const va = (a, id) => () => actions[a](id);
  return [
    ...Object.entries(pages).map(([c, p]) => ({ g: 'Aller à', t: p.titre, i: 'droite', faire: () => { location.hash = '#/' + c; } })),
    { g: 'Faire', t: 'Déclarer un problème', i: 'plus', faire: va('ticket-form') }, { g: 'Faire', t: 'Ajouter un équipement', i: 'plus', faire: va('equipement-form') },
    { g: 'Faire', t: 'Affecter un équipement', i: 'plus', faire: va('affecter') }, { g: 'Faire', t: 'Planifier une visite', i: 'plus', faire: va('maintenance-form') },
    ...bd.equipements.map(q => ({ g: 'Équipements', t: nomEq(q), d: q.numeroSerie, i: genre(q.type), faire: va('equipement', q.id) })),
    ...bd.employes.map(p => ({ g: 'Employés', t: nomP(p), d: p.departement?.nom, i: 'personne', faire: va('employe', p.id) })),
    ...bd.techniciens.map(p => ({ g: 'Techniciens', t: nomP(p), d: SPECIALITES[p.specialite], i: 'cle', faire: va('technicien', p.id) })),
    ...bd.tickets.map(t => ({ g: 'Tickets', t: t.titre, d: STATUTS[t.statut], i: 'ticket', faire: va('ticket', t.id) })),
  ];
}
function lister(texte) {
  const mots = simple(texte).split(/\s+/).filter(Boolean), l = tout();
  choix = mots.length ? l.filter(x => mots.every(m => simple(`${x.t} ${x.d ?? ''}`).includes(m))).slice(0, 12) : l.filter(x => ['Aller à', 'Faire'].includes(x.g));
  actif = 0; let g = '';
  boite().querySelector('ul').innerHTML = choix.map((x, i) => `${x.g !== g ? `<li class="r-groupe" role="presentation">${g = x.g}</li>` : ''}<li role="option" id="r-${i}" data-i="${i}" aria-selected="${!i}">${icone(x.i)}<span>${e(x.t)}</span><small>${e(x.d)}</small></li>`).join('') || '<li class="vide" role="presentation">Aucun résultat.</li>';
  viser(0);
}
function viser(i) {
  if (!choix.length) return; actif = (i + choix.length) % choix.length;
  boite().querySelectorAll('[role=option]').forEach(o => o.setAttribute('aria-selected', o.dataset.i === String(actif)));
  boite().querySelector('#r-' + actif).scrollIntoView({ block: 'nearest' }); boite().querySelector('input').setAttribute('aria-activedescendant', 'r-' + actif);
}
function lancer(i) { const c = choix[i]; if (!c) return; boite().close(); c.faire(); }
export function ouvrirRecherche() { const b = boite(); if (b.open || !bd.equipements) return; b.showModal(); const i = b.querySelector('input'); i.value = ''; lister(''); i.focus(); }

export function preparerRecherche() {
  const b = boite();
  b.querySelector('input').addEventListener('input', ev => lister(ev.target.value));
  b.addEventListener('keydown', ev => { const f = { ArrowDown: () => viser(actif + 1), ArrowUp: () => viser(actif - 1), Enter: () => lancer(actif) }[ev.key]; if (f) { ev.preventDefault(); f(); } });
  b.addEventListener('click', ev => { if (ev.target === b) b.close(); const o = ev.target.closest('[role=option]'); if (o) lancer(Number(o.dataset.i)); });
  b.addEventListener('pointermove', ev => { const o = ev.target.closest('[role=option]'); if (o && Number(o.dataset.i) !== actif) viser(Number(o.dataset.i)); });
}

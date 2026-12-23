// Point d'entrée : charge les données, dessine l'écran demandé, écoute les clics.
import { charger } from './api.js';
import { e, icone, calme } from './outils.js';
import { actions, chemin, rendre } from './navigation.js';
import { transition, fermerVolet } from './ui.js';
import { ouvrirRecherche, preparerRecherche } from './recherche.js';
import { leParc } from './vues/accueil.js';
import './vues/equipements.js';
import './vues/equipe.js';
import './vues/affectations.js';
import './vues/tickets.js';
import './vues/techniciens.js';
import './vues/maintenance.js';

const racine = document.documentElement, vue = document.getElementById('vue'), volet = document.getElementById('volet');

let pret = false;
function marquer() {
  const nav = document.querySelector('nav'), lien = nav.querySelector(`a[href="#/${chemin()}"]`), trait = nav.querySelector('.nav-actif');
  nav.querySelectorAll('a').forEach(a => a === lien ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const premier = !trait.style.width;
  if (premier) { trait.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { trait.style.transition = ''; })); } // pas de glissement au premier affichage
  trait.style.width = lien.offsetWidth + 'px'; trait.style.transform = `translateX(${lien.offsetLeft}px)`;
  nav.scrollTo({ left: lien.offsetLeft - nav.clientWidth / 2 + lien.offsetWidth / 2, behavior: premier || calme() ? 'auto' : 'smooth' });
}

function theme(sombre) { racine.dataset.theme = sombre ? 'sombre' : 'clair'; document.getElementById('theme').innerHTML = icone(sombre ? 'soleil' : 'lune'); leParc()?.theme(sombre); if (pret) rendre(); }
actions.theme = (_, el) => {
  const sombre = racine.dataset.theme !== 'sombre', r = el.getBoundingClientRect();
  racine.style.setProperty('--tx', r.left + r.width / 2 + 'px'); racine.style.setProperty('--ty', r.top + r.height / 2 + 'px');
  localStorage.setItem('theme', sombre ? 'sombre' : 'clair');
  transition(() => theme(sombre), 'theme');
};
actions.recherche = ouvrirRecherche;
actions['fermer-volet'] = fermerVolet;
actions.reessayer = demarrer;

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-a]');
  if (el) actions[el.dataset.a]?.(el.dataset.id, el);
});
document.addEventListener('keydown', ev => { if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); if (!document.querySelector('dialog[open]')) ouvrirRecherche(); } });
volet.addEventListener('cancel', ev => { ev.preventDefault(); fermerVolet(); });
volet.addEventListener('pointerdown', ev => { if (ev.target === volet && ev.clientX < volet.getBoundingClientRect().left) fermerVolet(); });

window.addEventListener('hashchange', () => {
  if (!pret) return;
  if (volet.open) fermerVolet();
  transition(() => { rendre(); marquer(); window.scrollTo(0, 0); }, 'page').then(() => vue.focus({ preventScroll: true }));
});
window.addEventListener('resize', marquer);

async function demarrer() {
  vue.innerHTML = '<p class="attente" role="status">Chargement du parc</p>';
  try { await Promise.all([charger(), document.fonts.load('700 20px Outfit')]); }
  catch (err) { vue.innerHTML = `<div class="panne"><h1>Le parc n'a pas pu être chargé.</h1><p>${e(err.message)}</p><button class="btn btn-plein" data-a="reessayer">Réessayer</button></div>`; return; }
  pret = true; rendre(); marquer();
}

theme(racine.dataset.theme === 'sombre');
preparerRecherche();
document.fonts.ready.then(() => { if (pret) marquer(); });
demarrer();

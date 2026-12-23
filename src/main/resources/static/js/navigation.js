// Registre des écrans, des fiches et des actions, plus le rechargement des données.
import { charger } from './api.js';
import { transition, message, formulaire, confirmer, ouvrirVolet, voletOuvert, fermerVolet } from './ui.js';

export const pages = {};    // chemin -> { titre, html(), monter(racine) }
export const fiches = {};   // type -> { html(id), ouvrir(id), fermer() }
export const actions = {};  // valeur de data-a -> fonction(id, élément)
let ouverte = null;

export const chemin = () => { const c = location.hash.replace(/^#\/?/, ''); return pages[c] ? c : ''; };

export function rendre() {
  const page = pages[chemin()], racine = document.getElementById('vue');
  document.title = page.titre + ' | Socle';
  racine.innerHTML = page.html();
  page.monter?.(racine);
}

export function fiche(type, id) {
  const f = fiches[type], html = f.html(Number(id));
  if (!html) { fermerVolet(); return; }
  ouvrirVolet(html, { cle: type + id, fermer: () => { ouverte = null; f.fermer?.(); } });
  ouverte = { type, id: Number(id) }; // après ouvrirVolet, qui ferme d'abord la fiche précédente
  f.ouvrir?.(Number(id));
}

/** Relit l'API puis redessine l'écran et la fiche ouverte. */
export async function rafraichir() {
  await charger();
  document.querySelectorAll('.message-erreur').forEach(m => m.remove());
  transition(rendre, 'cartes');
  if (ouverte && voletOuvert()) fiche(ouverte.type, ouverte.id);
}

/** Lance une opération, affiche le message de l'API si elle est refusée. */
export async function tenter(operation, succes) {
  try { await operation(); await rafraichir(); if (succes) message(succes); return true; }
  catch (err) { message(err.message, { erreur: true }); return false; }
}

export async function saisir(definition, succes) {
  if (await formulaire(definition)) await tenter(async () => {}, succes);
}

export async function supprimer(titre, texte, operation, succes) {
  if (await confirmer(titre, texte, 'Supprimer')) return tenter(operation, succes);
  return false;
}

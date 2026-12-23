// Petites fonctions partagées : texte, dates, libellés, icônes.

const ENTITES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Échappe un texte avant de l'insérer dans du HTML (protection XSS). */
export const e = v => String(v ?? '').replace(/[&<>"']/g, c => ENTITES[c]);

const deuxChiffres = n => String(n).padStart(2, '0');
/** Date locale au format attendu par LocalDate : 2026-12-23. */
export const iso = (d = new Date()) => `${d.getFullYear()}-${deuxChiffres(d.getMonth() + 1)}-${deuxChiffres(d.getDate())}`;
export const enDate = s => { const [a, m, j] = s.split('-').map(Number); return new Date(a, m - 1, j); };
export const plusJours = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** Nombre de jours entre aujourd'hui et la date (négatif = passé). */
export const joursAvant = s => Math.round((enDate(s) - enDate(iso())) / 864e5);
const fmt = o => new Intl.DateTimeFormat('fr-FR', o);
const F_LONG = fmt({ day: 'numeric', month: 'long', year: 'numeric' });
const F_COURT = fmt({ day: 'numeric', month: 'short' });
export const dateLongue = s => s ? F_LONG.format(enDate(s)) : 'Non renseignée';
export const dateCourte = s => F_COURT.format(enDate(s));
export const relatif = s => {
  const n = joursAvant(s);
  if (n === 0) return "aujourd'hui";
  if (n === 1) return 'demain';
  if (n === -1) return 'hier';
  const a = Math.abs(n);
  const t = a < 60 ? `${a} jours` : a < 730 ? `${Math.round(a / 30.4)} mois` : `${Math.floor(a / 365)} ans`;
  return n > 0 ? `dans ${t}` : `il y a ${t}`;
};
export const pluriel = (n, mot, p = mot + 's') => `${n} ${n > 1 ? p : mot}`;

export const ETATS = { EN_SERVICE: 'En service', EN_PANNE: 'En panne', EN_STOCK: 'En stock', REFORME: 'Réformé' };
export const PRIORITES = { CRITIQUE: 'Critique', HAUTE: 'Haute', MOYENNE: 'Moyenne', BASSE: 'Basse' };
export const RANG = { CRITIQUE: 4, HAUTE: 3, MOYENNE: 2, BASSE: 1 };
export const STATUTS = { OUVERT: 'Ouvert', ASSIGNE: 'Assigné', EN_COURS: 'En cours', RESOLU: 'Résolu' };
export const STATUTS_M = { PLANIFIEE: 'Planifiée', REALISEE: 'Réalisée', ANNULEE: 'Annulée' };
export const SPECIALITES = { MATERIEL: 'Matériel', RESEAU: 'Réseau', LOGICIEL: 'Logiciel' };

export const nomEq = q => [q?.marque, q?.modele].filter(Boolean).join(' ') || q?.numeroSerie || 'Équipement';
export const nomP = p => p ? [p.prenom, p.nom].filter(Boolean).join(' ') || 'Sans nom' : '';
export const initiales = p => ((p.prenom?.[0] ?? '') + (p.nom?.[0] ?? '')).toUpperCase() || '?';

/** Forme de l'appareil, déduite du libellé du type (la liste des types est ouverte). */
export function genre(type) {
  const t = (type?.libelle ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (/portable|laptop/.test(t)) return 'portable';
  if (/ecran|moniteur/.test(t)) return 'ecran';
  if (/imprim|scan/.test(t)) return 'imprimante';
  if (/tel|phone|tablette/.test(t)) return 'telephone';
  if (/serveur|nas|baie/.test(t)) return 'serveur';
  if (/fixe|tour|bureau|unite/.test(t)) return 'fixe';
  return 'autre';
}

// Tracés issus de Lucide (licence ISC), intégrés pour fonctionner sans connexion.
const T = {
  portable: '<path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9"/><path d="M2 20h20l-2-4H4z"/>',
  ecran: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/>',
  fixe: '<rect width="12" height="20" x="6" y="2" rx="2"/><path d="M10 6h4M10 10h4M12 17h.01"/>',
  imprimante: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3h12v6"/><rect width="12" height="8" x="6" y="14" rx="1"/>',
  telephone: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
  serveur: '<rect width="20" height="8" x="2" y="2" rx="2"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 6h.01M6 18h.01"/>',
  autre: '<path d="m21 8-9-5-9 5v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  recherche: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  soleil: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/>',
  lune: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  croix: '<path d="M18 6 6 18M6 6l12 12"/>',
  crayon: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  corbeille: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
  coche: '<path d="M20 6 9 17l-5-5"/>',
  alerte: '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3z"/><path d="M12 9v4M12 17h.01"/>',
  gauche: '<path d="m15 18-6-6 6-6"/>',
  droite: '<path d="m9 18 6-6-6-6"/>',
  retour: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  cle: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
  personne: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  calendrier: '<path d="M8 2v4M16 2v4M3 10h18"/><rect width="18" height="18" x="3" y="4" rx="2"/>',
  ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/><path d="M13 5v2M13 17v2M13 11v2"/>',
};
export const icone = (n, t = 18) =>
  `<svg class="ic" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${T[n] ?? T.autre}</svg>`;

/** Barres de signal : la priorité se lit par la hauteur, pas seulement par la couleur. */
export const priorite = p => `<span class="prio prio-${p}"><svg width="16" height="14" viewBox="0 0 16 14" aria-hidden="true">${
  [1, 2, 3, 4].map(i => `<rect x="${(i - 1) * 4.2}" y="${14 - i * 3.4}" width="3" height="${i * 3.4}" rx="1" opacity="${i <= RANG[p] ? 1 : .22}"/>`).join('')
}</svg>${PRIORITES[p]}</span>`;
export const etat = s => `<span class="etat etat-${s}">${ETATS[s] ?? 'Inconnu'}</span>`;
export const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

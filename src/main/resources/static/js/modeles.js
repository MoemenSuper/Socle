// Modèles 3D des appareils, assemblés avec des boîtes.
// Une boîte : [x, y, z, demi-largeur, demi-hauteur, demi-profondeur, matière, inclinaison].
// L'avant de l'appareil regarde vers +z. Les matières sont définies dans parc3d.js.
import { genre } from './outils.js';

/** Incline des boîtes autour d'une charnière horizontale (écran de portable, moniteur). */
const incliner = (boites, y0, z0, angle) => boites.map(([x, y, z, l, h, p, m]) =>
  [x, y0 + y * Math.cos(angle) - z * Math.sin(angle), z0 + y * Math.sin(angle) + z * Math.cos(angle), l, h, p, m, angle]);

/** Ce qui est affiché à l'écran : trois contenus possibles. (x, y) est le centre, l et h les demi-tailles. */
function affichage(x, y, z, l, h, choix) {
  const b = (dx, dy, dl, dh, m, n = 1) => [x + dx * l, y + dy * h, z + n * .0022, dl * l, dh * h, .001, m];
  const barre = b(0, -.93, .5, .045, 'uiFond', 1);
  if (choix === 0) return [barre, b(.06, .08, .8, .74, 'ui'), b(-.6, .08, .16, .74, 'uiFond', 2), // tableau avec menu
    ...[.6, .36, .12, -.12, -.36].map((d, i) => b(.14, d, [.5, .42, .5, .34, .46][i], .055, i ? 'uiGris' : 'uiFond', 2))];
  if (choix === 1) return [barre, b(0, .08, .84, .74, 'ui'), b(-.3, .66, .44, .06, 'uiFond', 2), // graphique
    ...[.35, .55, .42, .8, .62, .95].map((v, i) => b(-.6 + i * .24, -.52 + v * .48, .075, v * .48, i === 5 ? 'uiFond' : 'uiVert', 2))];
  return [barre, b(-.36, .1, .52, .72, 'ui'), b(.56, .4, .32, .42, 'ui'), b(.56, -.42, .32, .2, 'uiFond'), // document et panneau
    ...[.62, .4, .18, -.04, -.26].map((d, i) => b(-.36 - (i % 2) * .05, d, .4 - (i % 2) * .05, .05, i ? 'uiGris' : 'uiFond', 2))];
}

function portable({ coque, dessus = coque, clavier, touche, pave, ep = .024, bord = .016, encoche, point }, c, fin) {
  const y = ep * 2, L = .35, P = .235, z = .1, H = .225;
  const b = [[0, ep, z, L, ep, P, coque], [0, y, z - .05, L - .035, .002, .105, clavier], [0, y + .001, z + .145, .105, .002, .068, pave]];
  if (fin) { // touches une par une quand on regarde de près
    for (let r = 0; r < 5; r++) for (let k = 0; k < 13; k++) if (r < 4 || k < 3 || k > 8) b.push([-.288 + k * .048, y + .005, z - .134 + r * .042, .0195, .005, .0165, touche]);
    b.push([-.012, y + .005, z + .034, .13, .005, .0165, touche]);
  } else for (let r = 0; r < 5; r++) b.push([0, y + .004, z - .134 + r * .042, L - .05, .004, .015, touche]);
  if (point) b.push([0, y + .011, z - .029, .009, .008, .009, 'rouge'], [0, y + .004, z + .066, .1, .004, .013, touche], [-.03, y + .0085, z + .066, .03, .001, .002, 'rouge']);
  const e = [[0, H, 0, L, H, .011, dessus], [0, H, .0105, L - .006, H - .006, .002, 'noir'], [0, H + .006, .0125, L - bord, H - bord - .008, .001, 'ecran'],
    ...affichage(0, H + .006, .0125, L - bord, H - bord - .008, c)];
  if (encoche) e.push([0, H * 2 - bord - .007, .0165, .036, .01, .002, 'noir']);
  else e.push([0, H * 2 - .009, .0128, .005, .004, .001, 'verre']);
  return [...b, [0, y, z - P + .012, L - .07, .008, .01, 'noir'], ...incliner(e, y, z - P + .012, -.24)];
}

function moniteur({ coque, pied, bord }, c) {
  const l = .44, h = .255;
  const e = [[0, 0, 0, l, h, .016, coque], [0, 0, -.026, l * .55, h * .5, .016, coque], [0, 0, .0155, l - .005, h - .005, .002, 'noir'], [0, .006, .0178, l - bord, h - bord - .006, .001, 'ecran'],
    ...affichage(0, .006, .0178, l - bord, h - bord - .006, c), [l - .04, -h + .009, .018, .006, .003, .001, 'ecran']];
  return [[0, .011, 0, .17, .011, .125, pied], [0, .24, -.06, .034, .23, .016, pied], [0, .09, -.043, .02, .02, .002, 'noir'], [0, .5, -.04, .06, .06, .02, pied], ...incliner(e, .5, 0, -.07)];
}

function tour({ coque, face, trait, ailettes }, fin) {
  const l = .165, h = .37, p = .34, n = fin ? ailettes : Math.min(ailettes, 7), b = [
    [0, h + .015, 0, l, h, p, coque], [0, .012, 0, l - .02, .012, p - .03, 'noir'], [0, h + .015, p, l - .008, h - .008, .008, face],
    [0, h * 2 - .06, p + .009, l - .03, .014, .002, trait], [l - .045, h * 2 - .12, p + .01, .014, .014, .003, 'ecran'],
    ...[0, 1, 2].map(i => [-l + .05 + i * .036, h * 2 - .12, p + .009, .011, .006, .002, 'noir'])];
  for (let i = 0; i < n; i++) b.push([0, .07 + i * (.46 / (n - 1)), p + .01, l - .028, .13 / n, .004, trait]);
  return b;
}

function laser(fin) { // imprimante laser blanche, bac sombre, sortie papier sur le dessus
  return [[0, .035, 0, .36, .035, .29, 'gris'], [0, .175, 0, .37, .11, .3, 'blanc'], [0, .335, -.015, .37, .055, .285, 'gris'], [0, .125, .301, .29, .045, .004, 'blanc2'], [0, .15, .306, .07, .01, .004, 'gris'],
    [0, .245, .3, .35, .006, .003, 'noir'], [-.06, .392, -.02, .25, .004, .2, 'noir'], [-.06, .4, .01, .19, .004, .17, 'papier'], [-.06, .412, -.16, .2, .02, .012, 'gris'],
    [.285, .4, .13, .06, .014, .1, 'noir'], [.285, .416, .1, .042, .002, .038, 'ecran'], ...(fin ? [0, 1, 2] : [0]).map(i => [.255 + i * .03, .416, .19, .009, .004, .009, i === 2 ? 'ecran' : 'blanc2']),
    [0, .06, .32, .22, .004, .06, 'papier']];
}

function reservoirs() { // multifonction noire à réservoirs d'encre visibles
  return [[0, .17, 0, .38, .17, .29, 'mat'], [0, .37, 0, .38, .035, .29, 'touche'], [0, .408, .0, .34, .004, .25, 'noir'], [0, .43, -.18, .27, .022, .07, 'mat'],
    [-.05, .27, .3, .2, .05, .012, 'touche'], [-.05, .28, .313, .075, .032, .002, 'ecran'], [.09, .28, .313, .012, .012, .002, 'blanc2'], [.125, .28, .313, .012, .012, .002, 'blanc2'],
    [-.08, .11, .291, .24, .035, .003, 'noir'], [-.08, .085, .37, .21, .005, .09, 'papier'], [.275, .13, .3, .09, .09, .014, 'verre'],
    ...['encreN', 'encreC', 'encreM', 'encreJ'].map((m, i) => [.212 + i * .042, .115, .3145, .0155, [.05, .062, .04, .056][i], .003, m])];
}

function telephone(fin) {
  const l = .135, h = .275, icones = [];
  for (let r = 0; r < (fin ? 4 : 2); r++) for (let k = 0; k < 4; k++) icones.push([-.078 + k * .052, -.03 - r * .058, .0148, .016, .016, .001, ['ui', 'uiFond', 'ui', 'uiGris'][(r + k) % 4]]);
  return [[0, .018, .02, .13, .018, .12, 'metal'], [0, .045, .045, .1, .014, .03, 'metal2'],
    ...incliner([[0, h, 0, l, h, .014, 'nuit'], [0, h, .0125, l - .003, h - .003, .002, 'noir'], [0, h, .0138, l - .01, h - .012, .001, 'ecran'], [0, h * 2 - .03, .016, .007, .007, .001, 'noir'],
      [0, h + .15, .015, .06, .022, .001, 'ui'], [0, h + .105, .015, .035, .006, .001, 'ui'], ...icones.map(([x, y, ...r]) => [x, y + h + .02, ...r]), [-.078, h * 2 - .06, -.016, .02, .02, .006, 'noir'], [-.078, h * 2 - .115, -.016, .02, .02, .006, 'noir']], .04, .03, -.2)];
}

function serveur({ coque, accent }, fin) { // baie de cinq unités, disques en façade
  const b = [[0, .53, 0, .31, .53, .33, coque], [-.297, .53, .335, .014, .52, .012, 'metal2'], [.297, .53, .335, .014, .52, .012, 'metal2']];
  for (let u = 0; u < 5; u++) {
    const y = .125 + u * .2, n = fin ? 8 : 4;
    b.push([0, y, .33, .275, .088, .008, 'noir'], [-.245, y, .341, .018, .075, .004, accent], [.245, y + .045, .342, .01, .01, .003, 'ecran']);
    for (let k = 0; k < n; k++) {
      const pas = .42 / n, x = -.195 + pas * (k + .5);
      b.push([x, y, .341, pas * .42, .072, .005, 'gris'], [x, y - .05, .3475, pas * .22, .007, .001, (k + u) % 3 ? 'ecran' : 'uiVert']);
      if (fin) b.push([x, y + .02, .3465, pas * .28, .035, .001, 'noir']);
    }
  }
  return b;
}

const autre = () => [[0, .24, 0, .28, .24, .28, 'corps'], [0, .49, 0, .06, .008, .28, 'ecran']];

// [genre, marque ou modèle reconnu, clé, construction]. La première ligne qui correspond est utilisée.
const CATALOGUE = [
  ['portable', /apple|macbook/, (c, f) => portable({ coque: 'metal', clavier: 'noir', touche: 'touche', pave: 'metal2', ep: .017, bord: .009, encoche: true }, c, f)],
  ['portable', /thinkpad|lenovo/, (c, f) => portable({ coque: 'mat', clavier: 'noir', touche: 'touche', pave: 'touche', ep: .027, bord: .017, point: true }, c, f)],
  ['portable', /hp|elitebook|probook/, (c, f) => portable({ coque: 'metal2', clavier: 'gris', touche: 'mat', pave: 'metal' }, c, f)],
  ['portable', /./, (c, f) => portable({ coque: 'gris', clavier: 'noir', touche: 'touche', pave: 'mat' }, c, f)],
  ['ecran', /ultrasharp/, c => moniteur({ coque: 'metal', pied: 'metal', bord: .01 }, c)],
  ['ecran', /hp/, c => moniteur({ coque: 'mat', pied: 'metal2', bord: .012 }, c)],
  ['ecran', /./, c => moniteur({ coque: 'mat', pied: 'mat', bord: .016 }, c)],
  ['fixe', /z2|z4|z8/, (c, f) => tour({ coque: 'mat', face: 'noir', trait: 'touche', ailettes: 16 }, f)],
  ['fixe', /dell/, (c, f) => tour({ coque: 'gris', face: 'mat', trait: 'noir', ailettes: 22 }, f)],
  ['fixe', /./, (c, f) => tour({ coque: 'mat', face: 'gris', trait: 'metal2', ailettes: 9 }, f)],
  ['imprimante', /epson|ecotank/, reservoirs],
  ['imprimante', /./, (c, f) => laser(f)],
  ['telephone', /./, (c, f) => telephone(f)],
  ['serveur', /lenovo|thinksystem/, (c, f) => serveur({ coque: 'mat', accent: 'rouge' }, f)],
  ['serveur', /./, (c, f) => serveur({ coque: 'gris', accent: 'metal' }, f)],
  ['autre', /./, autre],
];

const ligne = q => { const g = genre(q.type), nom = `${q.marque ?? ''} ${q.modele ?? ''} -`.toLowerCase(); return CATALOGUE.findIndex(([k, r]) => k === g && r.test(nom)); };
const pret = new Map();
/** Identifie le modèle d'un équipement : deux appareils identiques partagent la même image. */
export const cleModele = q => ligne(q);
/** Boîtes d'un équipement. `fin` ajoute les petits détails, pour les vues rapprochées. */
export function modele(q, fin) {
  const n = ligne(q), contenu = (q.id ?? 0) % 3, cle = `${n}-${contenu}-${fin}`;
  if (!pret.has(cle)) pret.set(cle, CATALOGUE[n][2](contenu, fin));
  return pret.get(cle);
}

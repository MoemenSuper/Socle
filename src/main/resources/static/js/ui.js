// Éléments d'interface réutilisés partout : transitions, messages, volet, formulaires.
import { e, icone, calme, genre } from './outils.js';
import { vignette } from './parc3d.js';

/** Vignette 3D d'un équipement (ou d'un type), ou son icône si la 3D est indisponible. */
export function glyphe(x) {
  const q = 'libelle' in x ? { type: x } : x, src = vignette(q);
  return `<span class="glyphe">${src ? `<img src="${src}" alt="" width="40" height="40" draggable="false">` : icone(genre(q.type))}</span>`;
}

/** Applique un changement du DOM avec une transition de vue si le navigateur le permet. */
export function transition(changer, genre = '') {
  // Une boîte de dialogue ouverte reste devant : pas de transition dans ce cas
  if (!document.startViewTransition || calme() || document.hidden || document.querySelector('dialog[open]')) { changer(); return Promise.resolve(); }
  document.documentElement.dataset.transition = genre;
  const t = document.startViewTransition(changer);
  t.ready.catch(() => {});
  return t.finished.catch(() => {}).finally(() => { delete document.documentElement.dataset.transition; });
}

const zone = () => document.getElementById('messages');
export function message(texte, { erreur = false, action, faire } = {}) {
  const n = document.createElement('div');
  n.className = 'message' + (erreur ? ' message-erreur' : '');
  n.innerHTML = `${icone(erreur ? 'alerte' : 'coche')}<p>${e(texte)}</p>${action ? `<button class="lien">${e(action)}</button>` : ''}`;
  const partir = () => { n.classList.add('part'); setTimeout(() => n.remove(), 220); };
  n.querySelector('button')?.addEventListener('click', () => { partir(); faire(); });
  // Un <dialog> modal passe au-dessus de tout : la zone de messages y remonte aussi (popover)
  const z = zone(); if (z.matches(':popover-open')) z.hidePopover(); z.showPopover();
  z.append(n); setTimeout(partir, erreur ? 7000 : 3600);
}

// ---- Volet latéral ----
const volet = () => document.getElementById('volet');
let surFermeture = null;
export const voletOuvert = () => volet().open && !volet().classList.contains('part');
export function ouvrirVolet(html, { cle, fermer } = {}) {
  const v = volet(), meme = voletOuvert() && v.dataset.cle === cle, haut = v.scrollTop;
  if (voletOuvert() && !meme) surFermeture?.();
  surFermeture = fermer ?? null; v.dataset.cle = cle ?? ''; v.classList.remove('part');
  v.innerHTML = `<button class="rond volet-fermer" data-a="fermer-volet" aria-label="Fermer la fiche">${icone('croix')}</button>${html}`;
  if (!v.open) v.showModal();
  v.classList.toggle('sans-entree', meme); v.scrollTop = meme ? haut : 0;
}
export function fermerVolet() {
  const v = volet(); if (!voletOuvert()) return;
  surFermeture?.(); surFermeture = null; v.classList.add('part');
  setTimeout(() => { if (v.classList.contains('part')) { v.classList.remove('part'); v.close(); } }, calme() ? 0 : 240);
}

// ---- Boîtes de dialogue ----
function dialogue(html, classe = '') {
  const d = document.createElement('dialog');
  d.className = 'boite ' + classe; d.innerHTML = `<div class="boite-corps">${html}</div>`; document.body.append(d); d.showModal();
  d.fermer = () => { d.classList.add('part'); setTimeout(() => { d.close(); d.remove(); }, calme() ? 0 : 180); };
  d.addEventListener('cancel', ev => { ev.preventDefault(); d.fermer(); d.dispatchEvent(new Event('abandon')); });
  d.addEventListener('pointerdown', ev => { if (ev.target === d) { d.fermer(); d.dispatchEvent(new Event('abandon')); } });
  return d;
}

export function confirmer(titre, texte, bouton) {
  return new Promise(ok => {
    const d = dialogue(`<h2>${e(titre)}</h2><p>${e(texte)}</p><div class="actions"><button class="btn" data-r="0">Annuler</button><button class="btn btn-danger" data-r="1">${e(bouton)}</button></div>`, 'boite-petite');
    d.addEventListener('abandon', () => ok(false));
    d.addEventListener('click', ev => { const b = ev.target.closest('[data-r]'); if (b) { d.fermer(); ok(b.dataset.r === '1'); } });
  });
}

function champ(c) {
  const id = 'c-' + c.nom, a = `id="${id}" name="${c.nom}" ${c.requis ? 'required' : ''} aria-describedby="${id}-err"`, v = c.valeur ?? '';
  let saisie;
  if (c.type === 'select') saisie = `<select ${a}>${c.vide !== undefined ? `<option value="">${e(c.vide)}</option>` : ''}${c.options.map(([k, l]) => `<option value="${e(k)}" ${String(k) === String(v) ? 'selected' : ''}>${e(l)}</option>`).join('')}</select>`;
  else if (c.type === 'long') saisie = `<textarea ${a} rows="3" maxlength="250">${e(v)}</textarea>`;
  else saisie = `<input ${a} type="${c.type ?? 'text'}" value="${e(v)}" ${c.type === 'number' ? 'min="1" step="1"' : 'maxlength="250"'} autocomplete="off">`;
  return `<div class="champ ${c.demi ? 'demi' : ''}"><label for="${id}">${e(c.label)}${c.requis ? '' : ' <span>facultatif</span>'}</label>${saisie}<p class="err" id="${id}-err"></p></div>`;
}

/** Ouvre un formulaire. `envoyer(valeurs)` appelle l'API ; les erreurs 400 s'affichent sous leur champ. */
export function formulaire({ titre, intro, champs, bouton, envoyer }) {
  return new Promise(fini => {
    const d = dialogue(`<form novalidate><h2>${e(titre)}</h2>${intro ? `<p>${e(intro)}</p>` : ''}<p class="err err-generale" role="alert"></p>
      <div class="champs">${champs.map(champ).join('')}</div>
      <div class="actions"><button type="button" class="btn" data-annuler>Annuler</button><button class="btn btn-plein">${e(bouton)}</button></div></form>`);
    const f = d.querySelector('form'), general = d.querySelector('.err-generale');
    const erreur = (nom, txt) => { const i = f.elements[nom]; if (!i) return false; i.setAttribute('aria-invalid', txt ? 'true' : 'false'); document.getElementById(`c-${nom}-err`).textContent = txt; return true; };
    f.querySelector('.champ :invalid')?.focus(); // premier champ encore vide
    d.addEventListener('abandon', () => fini(null));
    d.querySelector('[data-annuler]').onclick = () => { d.fermer(); fini(null); };
    f.addEventListener('input', ev => erreur(ev.target.name, ''));
    f.addEventListener('submit', async ev => {
      ev.preventDefault(); general.textContent = '';
      let premier = null;
      for (const c of champs) { const i = f.elements[c.nom], faux = !i.validity.valid || (c.requis && !i.value.trim()); erreur(c.nom, faux ? (i.value ? 'Valeur incorrecte' : 'À renseigner') : ''); if (faux) premier ??= i; }
      if (premier) { premier.focus(); return; }
      const vals = Object.fromEntries(champs.map(c => { const v = f.elements[c.nom].value.trim(); return [c.nom, v === '' ? null : c.type === 'number' ? Number(v) : v]; }));
      const b = f.querySelector('.btn-plein'); b.disabled = true;
      try { const r = await envoyer(vals); d.fermer(); fini(r ?? true); }
      catch (err) {
        const reste = Object.entries(err.champs ?? {}).filter(([n, txt]) => !erreur(n, txt)).map(([, txt]) => txt);
        general.textContent = err.champs ? reste.join(' ') : err.message; f.animate([{ translate: 0 }, { translate: '-7px' }, { translate: '6px' }, { translate: '-3px' }, { translate: 0 }], calme() ? 0 : 320);
      } finally { b.disabled = false; }
    });
  });
}

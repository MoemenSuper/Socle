// Qui a eu quoi, et quand : une barre par affectation sur les douze derniers mois.
import { bd } from '../api.js';
import { e, icone, nomEq, nomP, genre, pluriel, iso, enDate, plusJours, dateLongue } from '../outils.js';
import { pages, actions } from '../navigation.js';

let toutes = true;
const MOIS = new Intl.DateTimeFormat('fr-FR', { month: 'short' });

function gantt() {
  const fin = plusJours(new Date(), 7), debut = new Date(fin.getFullYear(), fin.getMonth() - 11, 1), total = fin - debut;
  const x = d => Math.max(0, Math.min(1, (d - debut) / total)) * 100;
  const mois = Array.from({ length: 12 }, (_, i) => new Date(debut.getFullYear(), debut.getMonth() + i, 1));
  const parEq = new Map();
  for (const a of bd.affectations) if ((toutes || !a.dateFin) && (!a.dateFin || enDate(a.dateFin) >= debut)) parEq.set(a.equipement.id, [...(parEq.get(a.equipement.id) ?? []), a]);
  const lignes = bd.equipements.filter(q => parEq.has(q.id));
  if (!lignes.length) return '<p class="vide">Aucune affectation à afficher.</p>';
  return `<div class="gantt" style="--auj:${x(enDate(iso()))}%"><div class="g-mois"><span></span><div>${mois.map(m => `<span style="left:${x(m)}%">${MOIS.format(m)}</span>`).join('')}</div></div>
    ${lignes.map((q, i) => `<div class="g-ligne" style="--i:${Math.min(i, 16)}"><button class="g-eq" data-a="equipement" data-id="${q.id}">${icone(genre(q.type))}<span>${e(nomEq(q))}</span></button><div class="g-rail">${mois.map(m => `<s style="left:${x(m)}%"></s>`).join('')}${
      parEq.get(q.id).map(a => { const g = x(enDate(a.dateDebut)), d = x(a.dateFin ? enDate(a.dateFin) : enDate(iso())), txt = `${nomP(a.employe)}, du ${dateLongue(a.dateDebut)} ${a.dateFin ? 'au ' + dateLongue(a.dateFin) : 'à aujourd\'hui'}`;
        return `<button class="g-barre ${a.dateFin ? '' : 'active'}" style="left:${g}%;width:${Math.max(.8, d - g)}%" data-a="employe" data-id="${a.employe.id}" title="${e(txt)}" aria-label="${e(txt)}"><span>${e(nomP(a.employe))}</span></button>`; }).join('')}</div></div>`).join('')}</div>`;
}

pages.affectations = {
  titre: 'Affectations',
  html: () => { const n = bd.affectations.filter(a => !a.dateFin).length; return `<header class="tete"><div><h1>Affectations</h1><p>${pluriel(n, 'équipement')} entre les mains de ${pluriel(new Set(bd.affectations.filter(a => !a.dateFin).map(a => a.employe.id)).size, 'employé')}</p></div>
      <div class="tete-actions"><div class="segments" role="group" aria-label="Période"><button data-a="aff-toutes" data-id="1" aria-pressed="${toutes}">12 mois</button><button data-a="aff-toutes" data-id="" aria-pressed="${!toutes}">En cours</button></div><button class="btn btn-plein" data-a="affecter">${icone('plus')}Affecter un équipement</button></div></header>${gantt()}`; },
};
actions['aff-toutes'] = (id, el) => { toutes = !!id; el.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)); document.querySelector('#vue .gantt, #vue > .vide').outerHTML = gantt(); };

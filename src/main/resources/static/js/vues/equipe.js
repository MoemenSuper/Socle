// Départements et employés, avec le matériel que chacun détient.
import { api, bd, trouver } from '../api.js';
import { e, icone, nomEq, nomP, initiales, genre, pluriel, dateLongue, relatif, STATUTS } from '../outils.js';
import { pages, fiches, actions, fiche, supprimer } from '../navigation.js';
import { fermerVolet } from '../ui.js';
import * as form from '../formulaires.js';

const detenus = id => bd.affectations.filter(a => a.employe.id === id && !a.dateFin);
const carte = (p, i) => { const d = detenus(p.id); return `<li style="--i:${i}"><button class="personne" data-a="employe" data-id="${p.id}"><span class="avatar">${e(initiales(p))}</span>
  <span class="l-titre"><b>${e(nomP(p))}</b><small>${e(p.poste)}</small></span><span class="materiel" aria-label="${pluriel(d.length, 'équipement')}">${d.map(a => icone(genre(a.equipement.type))).join('') || '<small>Aucun matériel</small>'}</span></button></li>`; };

pages.equipe = {
  titre: 'Employés',
  html: () => `<header class="tete"><div><h1>Employés</h1><p>${pluriel(bd.employes.length, 'personne')} dans ${pluriel(bd.departements.length, 'département')}</p></div>
      <div class="tete-actions"><button class="btn" data-a="departement-form">Ajouter un département</button><button class="btn btn-plein" data-a="employe-form">${icone('plus')}Ajouter un employé</button></div></header>
    ${bd.departements.length ? '' : '<p class="vide">Ajoutez un premier département pour y rattacher des employés.</p>'}
    <div class="departements">${bd.departements.map((d, k) => { const l = bd.employes.filter(p => p.departement?.id === d.id); return `<section class="dep" style="--i:${k}">
      <header><div><h2>${e(d.nom)}</h2><p>${e(d.localisation)}</p></div><button class="rond" data-a="departement-form" data-id="${d.id}" aria-label="Modifier ${e(d.nom)}">${icone('crayon')}</button><button class="rond" data-a="departement-suppr" data-id="${d.id}" aria-label="Supprimer ${e(d.nom)}">${icone('corbeille')}</button></header>
      <ul>${l.map(carte).join('') || '<li class="vide">Aucun employé dans ce département.</li>'}</ul></section>`; }).join('')}</div>`,
};

fiches.employe = {
  html(id) {
    const p = trouver('employes', id); if (!p) return '';
    const d = detenus(id), anciens = bd.affectations.filter(a => a.employe.id === id && a.dateFin), t = bd.tickets.filter(x => x.declarant.id === id);
    return `<header class="f-tete"><span class="avatar grand">${e(initiales(p))}</span><div><h2>${e(nomP(p))}</h2><p>${e([p.poste, p.departement?.nom].filter(Boolean).join(', '))}</p><p class="serie">${e(p.matricule)}</p></div></header>
      ${p.email ? `<p class="f-contact"><a href="mailto:${e(p.email)}">${e(p.email)}</a></p>` : ''}
      <h3>Matériel détenu</h3>${d.length ? `<ul class="lignes f-liste">${d.map(a => `<li><span class="ligne"><button class="nu-ligne" data-a="equipement" data-id="${a.equipement.id}"><span class="glyphe">${icone(genre(a.equipement.type))}</span><span class="l-titre"><b>${e(nomEq(a.equipement))}</b><small>Depuis le ${dateLongue(a.dateDebut)}</small></span></button><button class="rond" data-a="restituer" data-id="${a.id}" aria-label="Restituer ${e(nomEq(a.equipement))}" title="Restituer">${icone('retour')}</button></span></li>`).join('')}</ul>` : '<p class="vide">Aucun équipement affecté.</p>'}
      <div class="f-actions"><button class="btn" data-a="affecter-a" data-id="${id}">${icone('plus')}Affecter un équipement</button></div>
      ${t.length ? `<h3>Tickets déclarés</h3><ul class="lignes f-liste">${t.map(x => `<li><button data-a="ticket" data-id="${x.id}"><span class="l-titre"><b>${e(x.titre)}</b><small>${STATUTS[x.statut]}, ${relatif(x.dateCreation)}</small></span></button></li>`).join('')}</ul>` : ''}
      ${anciens.length ? `<h3>Matériel rendu</h3><ul class="lignes f-liste">${anciens.map(a => `<li><button data-a="equipement" data-id="${a.equipement.id}"><span class="glyphe">${icone(genre(a.equipement.type))}</span><span class="l-titre"><b>${e(nomEq(a.equipement))}</b><small>Rendu le ${dateLongue(a.dateFin)}</small></span></button></li>`).join('')}</ul>` : ''}
      <footer class="f-pied"><button class="btn" data-a="employe-form" data-id="${id}">${icone('crayon')}Modifier</button><button class="btn btn-danger" data-a="employe-suppr" data-id="${id}">${icone('corbeille')}Supprimer</button></footer>`;
  },
};

actions.employe = id => fiche('employe', id);
actions['employe-form'] = id => form.employe(id && trouver('employes', id));
actions['departement-form'] = id => form.departement(id && trouver('departements', id));
actions['affecter-a'] = id => form.affectation({ employe: trouver('employes', id) });
actions['employe-suppr'] = async id => { if (await supprimer(`Supprimer ${nomP(trouver('employes', id))} ?`, 'Sa fiche sera effacée définitivement.', () => api('DELETE', 'employes/' + id), 'Employé supprimé')) fermerVolet(); };
actions['departement-suppr'] = id => supprimer(`Supprimer ${trouver('departements', id).nom} ?`, 'Un département qui compte des employés ne peut pas être supprimé.', () => api('DELETE', 'departements/' + id), 'Département supprimé');

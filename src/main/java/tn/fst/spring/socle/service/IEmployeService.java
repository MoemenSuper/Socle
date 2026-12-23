package tn.fst.spring.socle.service;

import tn.fst.spring.socle.entity.Employe;

import java.util.List;
import java.util.Optional;

public interface IEmployeService {
    Employe ajouterEmploye(Employe employe);

    List<Employe> obtenirTousLesEmployes();

    Optional<Employe> obtenirEmployeParId(Long id);

    Employe modifierEmploye(Long id, Employe employe);

    void supprimerEmploye(Long id);

    List<Employe> obtenirEmployesParDepartement(Long departementId);
}

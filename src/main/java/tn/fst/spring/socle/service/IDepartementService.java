package tn.fst.spring.socle.service;

import tn.fst.spring.socle.entity.Departement;

import java.util.List;
import java.util.Optional;

public interface IDepartementService {
    Departement ajouterDepartement(Departement departement);

    List<Departement> obtenirTousLesDepartements();

    Optional<Departement> obtenirDepartementParId(Long id);

    Departement modifierDepartement(Long id, Departement departement);

    void supprimerDepartement(Long id);
}

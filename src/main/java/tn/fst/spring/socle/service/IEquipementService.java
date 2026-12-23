package tn.fst.spring.socle.service;

import tn.fst.spring.socle.entity.Equipement;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface IEquipementService {
    Equipement ajouterEquipement(Equipement equipement);

    List<Equipement> obtenirTousLesEquipements();

    Optional<Equipement> obtenirEquipementParId(Long id);

    Equipement modifierEquipement(Long id, Equipement equipement);

    void supprimerEquipement(Long id);

    List<Equipement> obtenirGarantiesExpirantAvant(LocalDate date);
}

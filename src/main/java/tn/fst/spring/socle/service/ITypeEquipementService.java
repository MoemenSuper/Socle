package tn.fst.spring.socle.service;

import tn.fst.spring.socle.entity.TypeEquipement;

import java.util.List;
import java.util.Optional;

public interface ITypeEquipementService {
    TypeEquipement ajouterTypeEquipement(TypeEquipement typeEquipement);

    List<TypeEquipement> obtenirTousLesTypesEquipement();

    Optional<TypeEquipement> obtenirTypeEquipementParId(Long id);

    TypeEquipement modifierTypeEquipement(Long id, TypeEquipement typeEquipement);

    void supprimerTypeEquipement(Long id);
}

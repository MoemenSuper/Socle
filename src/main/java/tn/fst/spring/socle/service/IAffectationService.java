package tn.fst.spring.socle.service;
import tn.fst.spring.socle.entity.Affectation;
import tn.fst.spring.socle.entity.Equipement;
import java.util.List;
import java.util.Optional;

public interface IAffectationService {
    Affectation ajouterAffectation(Affectation affectation);

    List<Affectation> obtenirToutesLesAffectations();

    Optional<Affectation> obtenirAffectationParId(Long id);

    Affectation modifierAffectation(Long id, Affectation affectation);

    void supprimerAffectation(Long id);

    Affectation restituerEquipement(Long id);

    List<Affectation> obtenirHistoriqueEquipement(Long equipementId);

    List<Equipement> obtenirEquipementsDetenusParEmploye(Long employeId);
}

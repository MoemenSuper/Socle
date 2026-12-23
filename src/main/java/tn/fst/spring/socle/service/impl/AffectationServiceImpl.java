package tn.fst.spring.socle.service.impl;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.fst.spring.socle.entity.Affectation;
import tn.fst.spring.socle.entity.Employe;
import tn.fst.spring.socle.entity.Equipement;
import tn.fst.spring.socle.entity.EtatEquipement;
import tn.fst.spring.socle.repository.AffectationRepository;
import tn.fst.spring.socle.repository.EmployeRepository;
import tn.fst.spring.socle.repository.EquipementRepository;
import tn.fst.spring.socle.service.IAffectationService;

import jakarta.persistence.EntityNotFoundException;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class AffectationServiceImpl implements IAffectationService {
    private final AffectationRepository affectationRepository;
    private final EquipementRepository equipementRepository;
    private final EmployeRepository employeRepository;

    public AffectationServiceImpl(AffectationRepository affectationRepository,
                                  EquipementRepository equipementRepository,
                                  EmployeRepository employeRepository) {
        this.affectationRepository = affectationRepository;
        this.equipementRepository = equipementRepository;
        this.employeRepository = employeRepository;
    }

    @Override
    @Transactional
    public Affectation ajouterAffectation(Affectation affectation) {
        Equipement equipement = equipementRepository.findById(affectation.getEquipement().getId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Équipement introuvable avec l'identifiant : " + affectation.getEquipement().getId()));

        Employe employe = employeRepository.findById(affectation.getEmploye().getId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Employé introuvable avec l'identifiant : " + affectation.getEmploye().getId()));

        // RG3 : on n'affecte pas un équipement EN_PANNE ou REFORME
        if (equipement.getEtat() == EtatEquipement.EN_PANNE || equipement.getEtat() == EtatEquipement.REFORME) {
            throw new IllegalStateException("Impossible d'affecter un équipement EN_PANNE ou REFORME");
        }

        // RG2 : un équipement a au plus une affectation en cours
        if (affectationRepository.existsByEquipementIdAndDateFinIsNull(equipement.getId())) {
            throw new IllegalStateException("Cet équipement a déjà une affectation en cours");
        }

        affectation.setEquipement(equipement);
        affectation.setEmploye(employe);
        equipement.setEtat(EtatEquipement.EN_SERVICE);
        equipementRepository.save(equipement);
        return affectationRepository.save(affectation);
    }

    @Override
    public List<Affectation> obtenirToutesLesAffectations() {
        return affectationRepository.findAll();
    }

    @Override
    public Optional<Affectation> obtenirAffectationParId(Long id) {
        return affectationRepository.findById(id);
    }

    @Override
    public Affectation modifierAffectation(Long id, Affectation affectation) {
        Affectation affectationExistante = affectationRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Affectation introuvable avec l'identifiant : " + id));

        affectationExistante.setDateDebut(affectation.getDateDebut());
        affectationExistante.setDateFin(affectation.getDateFin());
        affectationExistante.setEquipement(affectation.getEquipement());
        affectationExistante.setEmploye(affectation.getEmploye());

        return affectationRepository.save(affectationExistante);
    }

    @Override
    public void supprimerAffectation(Long id) {
        Affectation affectation = affectationRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Affectation introuvable avec l'identifiant : " + id));

        affectationRepository.delete(affectation);
    }

    @Override
    @Transactional
    public Affectation restituerEquipement(Long id) {
        Affectation affectation = affectationRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Affectation introuvable avec l'identifiant : " + id));

        if (!affectation.estActive()) {
            throw new IllegalStateException("Cet équipement a déjà été restitué");
        }

        Equipement equipement = affectation.getEquipement();
        if (equipement.getEtat() == EtatEquipement.EN_SERVICE) {
            equipement.setEtat(EtatEquipement.EN_STOCK);
            equipementRepository.save(equipement);
        }

        affectation.setDateFin(LocalDate.now());
        return affectationRepository.save(affectation);
    }

    @Override
    public List<Affectation> obtenirHistoriqueEquipement(Long equipementId) {
        return affectationRepository.findByEquipementId(equipementId);
    }

    @Override
    public List<Equipement> obtenirEquipementsDetenusParEmploye(Long employeId) {
        return affectationRepository.findEquipementsDetenusParEmploye(employeId);
    }
}

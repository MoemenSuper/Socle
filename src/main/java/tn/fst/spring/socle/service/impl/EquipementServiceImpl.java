package tn.fst.spring.socle.service.impl;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import tn.fst.spring.socle.entity.Equipement;
import tn.fst.spring.socle.entity.EtatEquipement;
import tn.fst.spring.socle.repository.EquipementRepository;
import tn.fst.spring.socle.service.IEquipementService;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class EquipementServiceImpl implements IEquipementService {
    private final EquipementRepository equipementRepository;

    @Override
    public Equipement ajouterEquipement(Equipement equipement) {
        verifierUnicite(equipement.getNumeroSerie(), null);
        if (equipement.getEtat() == null) {
            equipement.setEtat(EtatEquipement.EN_STOCK);
        }
        return equipementRepository.save(equipement);
    }

    @Override
    public List<Equipement> obtenirTousLesEquipements() {
        return equipementRepository.findAll();
    }

    @Override
    public Optional<Equipement> obtenirEquipementParId(Long id) {
        return equipementRepository.findById(id);
    }

    @Override
    public Equipement modifierEquipement(Long id, Equipement equipement) {
        Equipement existant = trouver(id);
        verifierUnicite(equipement.getNumeroSerie(), id);

        existant.setNumeroSerie(equipement.getNumeroSerie());
        existant.setMarque(equipement.getMarque());
        existant.setModele(equipement.getModele());
        existant.setDateAchat(equipement.getDateAchat());
        existant.setDateFinGarantie(equipement.getDateFinGarantie());
        existant.setEtat(equipement.getEtat());
        existant.setType(equipement.getType());
        return equipementRepository.save(existant);
    }

    @Override
    public void supprimerEquipement(Long id) {
        equipementRepository.delete(trouver(id));
    }

    @Override
    public List<Equipement> obtenirGarantiesExpirantAvant(LocalDate date) {
        return equipementRepository.findByDateFinGarantieBefore(date);
    }

    // RG1 : le numéro de série est unique
    private void verifierUnicite(String numeroSerie, Long id) {
        Optional<Equipement> autre = equipementRepository.findByNumeroSerie(numeroSerie);
        if (autre.isPresent() && !autre.get().getId().equals(id)) {
            throw new IllegalStateException("Le numéro de série " + numeroSerie + " est déjà utilisé");
        }
    }

    private Equipement trouver(Long id) {
        return equipementRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Équipement introuvable avec l'identifiant : " + id));
    }
}

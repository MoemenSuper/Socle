package tn.fst.spring.socle.service.impl;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import tn.fst.spring.socle.entity.Departement;
import tn.fst.spring.socle.repository.DepartementRepository;
import tn.fst.spring.socle.service.IDepartementService;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class DepartementServiceImpl implements IDepartementService {
    private final DepartementRepository departementRepository;

    @Override
    public Departement ajouterDepartement(Departement departement) {
        if (departementRepository.existsByNom(departement.getNom())) {
            throw new IllegalStateException("Ce département existe déjà");
        }
        return departementRepository.save(departement);
    }

    @Override
    public List<Departement> obtenirTousLesDepartements() {
        return departementRepository.findAll();
    }

    @Override
    public Optional<Departement> obtenirDepartementParId(Long id) {
        return departementRepository.findById(id);
    }

    @Override
    public Departement modifierDepartement(Long id, Departement departement) {
        Departement existant = trouver(id);
        if (!existant.getNom().equals(departement.getNom())
                && departementRepository.existsByNom(departement.getNom())) {
            throw new IllegalStateException("Ce département existe déjà");
        }

        existant.setNom(departement.getNom());
        existant.setLocalisation(departement.getLocalisation());
        return departementRepository.save(existant);
    }

    @Override
    public void supprimerDepartement(Long id) {
        departementRepository.delete(trouver(id));
    }

    private Departement trouver(Long id) {
        return departementRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Département introuvable avec l'identifiant : " + id));
    }
}

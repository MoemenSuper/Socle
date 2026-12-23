package tn.fst.spring.socle.service.impl;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import tn.fst.spring.socle.entity.TypeEquipement;
import tn.fst.spring.socle.repository.TypeEquipementRepository;
import tn.fst.spring.socle.service.ITypeEquipementService;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class TypeEquipementServiceImpl implements ITypeEquipementService {
    private final TypeEquipementRepository typeEquipementRepository;

    @Override
    public TypeEquipement ajouterTypeEquipement(TypeEquipement typeEquipement) {
        if (typeEquipementRepository.existsByLibelle(typeEquipement.getLibelle())) {
            throw new IllegalStateException("Ce type existe déjà");
        }
        return typeEquipementRepository.save(typeEquipement);
    }

    @Override
    public List<TypeEquipement> obtenirTousLesTypesEquipement() {
        return typeEquipementRepository.findAll();
    }

    @Override
    public Optional<TypeEquipement> obtenirTypeEquipementParId(Long id) {
        return typeEquipementRepository.findById(id);
    }

    @Override
    public TypeEquipement modifierTypeEquipement(Long id, TypeEquipement typeEquipement) {
        TypeEquipement existant = trouver(id);
        if (!existant.getLibelle().equals(typeEquipement.getLibelle())
                && typeEquipementRepository.existsByLibelle(typeEquipement.getLibelle())) {
            throw new IllegalStateException("Ce type existe déjà");
        }

        existant.setLibelle(typeEquipement.getLibelle());
        return typeEquipementRepository.save(existant);
    }

    @Override
    public void supprimerTypeEquipement(Long id) {
        typeEquipementRepository.delete(trouver(id));
    }

    private TypeEquipement trouver(Long id) {
        return typeEquipementRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Type d'équipement introuvable avec l'identifiant : " + id));
    }
}

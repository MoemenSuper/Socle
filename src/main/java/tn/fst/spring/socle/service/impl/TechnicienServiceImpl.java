package tn.fst.spring.socle.service.impl;

import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import tn.fst.spring.socle.entity.Technicien;
import tn.fst.spring.socle.repository.TechnicienRepository;
import tn.fst.spring.socle.service.ITechnicienService;

import java.util.List;
import java.util.Optional;

@Service
public class TechnicienServiceImpl implements ITechnicienService {

    private final TechnicienRepository technicienRepository;

    public TechnicienServiceImpl(TechnicienRepository technicienRepository) {
        this.technicienRepository = technicienRepository;
    }

    @Override
    public Technicien ajouterTechnicien(Technicien technicien) {
        return technicienRepository.save(technicien);
    }

    @Override
    public List<Technicien> obtenirTousLesTechniciens() {
        return technicienRepository.findAll();
    }

    @Override
    public Optional<Technicien> obtenirTechnicienParId(Long id) {
        return technicienRepository.findById(id);
    }

    @Override
    public Technicien modifierTechnicien(Long id, Technicien technicien) {
        Technicien existant = technicienRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Technicien introuvable avec l'identifiant : " + id));

        existant.setNom(technicien.getNom());
        existant.setPrenom(technicien.getPrenom());
        existant.setEmail(technicien.getEmail());
        existant.setSpecialite(technicien.getSpecialite());
        existant.setTelephone(technicien.getTelephone());

        return technicienRepository.save(existant);
    }

    @Override
    public void supprimerTechnicien(Long id) {
        technicienRepository.deleteById(id);
    }
}

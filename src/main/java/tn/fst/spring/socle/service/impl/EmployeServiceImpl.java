package tn.fst.spring.socle.service.impl;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import tn.fst.spring.socle.entity.Employe;
import tn.fst.spring.socle.repository.EmployeRepository;
import tn.fst.spring.socle.service.IEmployeService;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class EmployeServiceImpl implements IEmployeService {
    private final EmployeRepository employeRepository;

    @Override
    public Employe ajouterEmploye(Employe employe) {
        verifierUnicite(employe.getMatricule(), null);
        return employeRepository.save(employe);
    }

    @Override
    public List<Employe> obtenirTousLesEmployes() {
        return employeRepository.findAll();
    }

    @Override
    public Optional<Employe> obtenirEmployeParId(Long id) {
        return employeRepository.findById(id);
    }

    @Override
    public Employe modifierEmploye(Long id, Employe employe) {
        Employe existant = trouver(id);
        verifierUnicite(employe.getMatricule(), id);

        existant.setNom(employe.getNom());
        existant.setPrenom(employe.getPrenom());
        existant.setEmail(employe.getEmail());
        existant.setMatricule(employe.getMatricule());
        existant.setPoste(employe.getPoste());
        existant.setDepartement(employe.getDepartement());
        return employeRepository.save(existant);
    }

    @Override
    public void supprimerEmploye(Long id) {
        employeRepository.delete(trouver(id));
    }

    @Override
    public List<Employe> obtenirEmployesParDepartement(Long departementId) {
        return employeRepository.findByDepartementId(departementId);
    }

    // RG1 : le matricule est unique
    private void verifierUnicite(String matricule, Long id) {
        Optional<Employe> autre = employeRepository.findByMatricule(matricule);
        if (autre.isPresent() && !autre.get().getId().equals(id)) {
            throw new IllegalStateException("Le matricule " + matricule + " est déjà utilisé");
        }
    }

    private Employe trouver(Long id) {
        return employeRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Employé introuvable avec l'identifiant : " + id));
    }
}

package tn.fst.spring.socle.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tn.fst.spring.socle.entity.Employe;

import java.util.List;
import java.util.Optional;

public interface EmployeRepository extends JpaRepository<Employe, Long> {
    Optional<Employe> findByMatricule(String matricule);

    List<Employe> findByDepartementId(Long departementId);
}

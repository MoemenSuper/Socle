package tn.fst.spring.socle.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tn.fst.spring.socle.entity.Departement;

public interface DepartementRepository extends JpaRepository<Departement, Long> {
    boolean existsByNom(String nom);
}

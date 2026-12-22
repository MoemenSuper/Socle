package tn.fst.spring.socle.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tn.fst.spring.socle.entity.Employe;

public interface EmployeRepository extends JpaRepository<Employe, Long> {
}

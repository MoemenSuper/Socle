package tn.fst.spring.socle.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tn.fst.spring.socle.entity.Technicien;

@Repository
public interface TechnicienRepository extends JpaRepository<Technicien, Long> {

}

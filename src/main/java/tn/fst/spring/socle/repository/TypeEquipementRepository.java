package tn.fst.spring.socle.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tn.fst.spring.socle.entity.TypeEquipement;

public interface TypeEquipementRepository extends JpaRepository<TypeEquipement, Long> {
    boolean existsByLibelle(String libelle);
}

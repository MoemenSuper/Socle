package tn.fst.spring.socle.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tn.fst.spring.socle.entity.Affectation;
import tn.fst.spring.socle.entity.Equipement;

import java.util.List;
public interface AffectationRepository extends JpaRepository<Affectation, Long> {
    boolean existsByEquipementIdAndDateFinIsNull(Long equipementId);

    List<Affectation> findByEquipementId(Long equipementId);

    @Query("SELECT a.equipement FROM Affectation a WHERE a.employe.id = :id AND a.dateFin IS NULL")
    List<Equipement> findEquipementsDetenusParEmploye(@Param("id") Long id);
}

package tn.fst.spring.socle.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import tn.fst.spring.socle.entity.Intervention;

import java.util.List;

public interface InterventionRepository extends JpaRepository<Intervention, Long> {
    @Query("SELECT i.technicien.id, i.technicien.nom, AVG(i.dureeMinutes) FROM Intervention i GROUP BY i.technicien.id, i.technicien.nom")
    List<Object[]> calculerDureeMoyenneParTechnicien();
}

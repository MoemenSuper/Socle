package tn.fst.spring.socle.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import tn.fst.spring.socle.entity.Maintenance;
import tn.fst.spring.socle.entity.StatutMaintenance;

import java.time.LocalDate;
import java.util.List;
public interface MaintenanceRepository extends JpaRepository<Maintenance, Long> {
    List<Maintenance> findByStatutAndDatePrevueBefore(
        StatutMaintenance statut,
        LocalDate datePrevue
    );
}

package tn.fst.spring.socle.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tn.fst.spring.socle.entity.Equipement;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface EquipementRepository extends JpaRepository<Equipement, Long> {
    Optional<Equipement> findByNumeroSerie(String numeroSerie);

    List<Equipement> findByDateFinGarantieBefore(LocalDate date);
}

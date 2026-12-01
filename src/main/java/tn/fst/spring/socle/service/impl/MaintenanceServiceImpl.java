package tn.fst.spring.socle.service.impl;

import org.springframework.stereotype.Service;
import tn.fst.spring.socle.entity.Maintenance;
import tn.fst.spring.socle.entity.StatutMaintenance;
import tn.fst.spring.socle.repository.MaintenanceRepository;
import tn.fst.spring.socle.service.IMaintenanceService;

import jakarta.persistence.EntityNotFoundException;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class MaintenanceServiceImpl implements IMaintenanceService {
    private final MaintenanceRepository maintenanceRepository;

    public MaintenanceServiceImpl(MaintenanceRepository maintenanceRepository) {
        this.maintenanceRepository = maintenanceRepository;
    }

    @Override
    public Maintenance ajouterMaintenance(Maintenance maintenance) {
        return maintenanceRepository.save(maintenance);
    }

    @Override
    public List<Maintenance> obtenirToutesLesMaintenances() {
        return maintenanceRepository.findAll();
    }

    @Override
    public Optional<Maintenance> obtenirMaintenanceParId(Long id) {
        return maintenanceRepository.findById(id);
    }

    @Override
    public Maintenance modifierMaintenance(Long id, Maintenance maintenance) {
        Maintenance maintenanceExistante = maintenanceRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Maintenance introuvable avec l'identifiant : " + id));

        maintenanceExistante.setDatePrevue(maintenance.getDatePrevue());
        maintenanceExistante.setDateRealisation(maintenance.getDateRealisation());
        maintenanceExistante.setPeriodiciteJours(maintenance.getPeriodiciteJours());
        maintenanceExistante.setStatut(maintenance.getStatut());

        return maintenanceRepository.save(maintenanceExistante);
    }

    @Override
    public void supprimerMaintenance(Long id) {
        Maintenance maintenance = maintenanceRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Maintenance introuvable avec l'identifiant : " + id));

        maintenanceRepository.delete(maintenance);
    }

    @Override
    public List<Maintenance> obtenirMaintenancesEnRetard() {
        return maintenanceRepository.findByStatutAndDatePrevueBefore(
                StatutMaintenance.PLANIFIEE,
                LocalDate.now());
    }
}
